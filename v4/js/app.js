// ═══════════════════════════════════════════════════════════════════════════
// ПОЗЫВНОЙ: ИНЕЙ (v4) — Игровой контроллер тактильной сплит-консоли (Port 4720)
// Сцена + ЭКГ + Конструктор блефа с ловушками + MedOS + Смартфон + Улики
// ═══════════════════════════════════════════════════════════════════════════

(() => {
  const DATA = window.INEY_V4_DATA;
  const SND = window.SoundV4;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const SAVE_KEY = "iney-tactical-v4-save";
  const PREF_KEY = "iney-tactical-v4-prefs";

  function loadPrefs() {
    try {
      return Object.assign(
        { showRuHints: true, musicVol: 0.44, voiceVol: 1.0, sfxVol: 0.72, muted: false },
        JSON.parse(localStorage.getItem(PREF_KEY) || "{}")
      );
    } catch {
      return { showRuHints: true, musicVol: 0.44, voiceVol: 1.0, sfxVol: 0.72, muted: false };
    }
  }

  function savePrefs() {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch {}
    SND.loadSettings(prefs);
  }

  function freshState() {
    return {
      act: 0, // 0=menu, 1=prep before doctor, 2=doctor interrogation, 3=45s MedOS admin heist, 4=Vance phone call, 5=debrief
      beatIdx: 0,
      bpm: 72,
      peakBpm: 72,
      coverIntegrity: 100,

      // Состояние правой консоли гаджетов («столик под рукой»)
      kitTab: "medos",       // "medos" | "phone" | "tray"
      medSubTab: "profile",  // "profile" | "labs" | "night"
      peptideAnalyzed: false,
      nightAudioPlayed: false,

      phoneUnlocked: false,
      phoneApp: "messages",  // "messages" | "photos" | "contacts"
      activeChatId: "kevin",
      pinFailures: 0,

      badgeFlipped: false,
      receiptDestroyed: false,
      blisterDisposed: false,

      // Открытые факты легенды из COVER_SLOTS
      knownCover: [],
      thoughtBanner: DATA.THOUGHTS.wake,

      // Акт 3 — ручная зачистка MedOS
      adminUnlocked: false,
      selectingAuditReason: false,
      auditClean: true,
      audioPurged: false,
      packetSynced: false,
      tracksCovered: true,

      // Статистика и словарь
      trapsHit: 0,
      voiceBluffs: 0,
      phrasesSpoken: 0,
      vault: {}
    };
  }

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      return raw ? Object.assign(freshState(), raw) : freshState();
    } catch {
      return freshState();
    }
  }

  function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {}
  }

  let prefs = loadPrefs();
  let state = loadState();

  // Временные UI-переменные текущего экрана
  let pinBuffer = "";
  let pinError = false;
  let menuCardFlipped = false;
  let menuRadioPlaying = false;
  let stopMenuMic = null;
  let menuMicLevel = 0;
  let mouseJitter = 0;

  let currentCameraShot = "art/gn-room-pov.jpg";
  let currentSpeaker = null; // { name, role, en, ru, kind }
  let pickedSlots = [];      // индексы выбранных чипов в текущем раунде Bluff Composer
  let trippedSlots = {};     // { slotIdx: true }
  let trapFeedback = "";
  let freeInputOpen = false;
  let breathCalmed = false;
  let breathCursorPos = 50;
  let breathDir = 1;
  let breathRaf = null;
  let busyLock = false;

  let heistSeconds = 45;
  let heistInterval = null;
  let stopPhoneRing = null;
  let vanceAnswered = false;
  let activePttToggle = null;

  // ───────── ЖИВОЙ ОСЦИЛЛОГРАФ ЭКГ / ПОЛИГРАФА (60 FPS CANVAS) ─────────
  const ekgHistory = new Array(150).fill(0);
  let ekgPhase = 0;
  let lastBeatBeep = 0;

  function samplePQRST(p) {
    // p в диапазоне 0..1 одного сердечного цикла
    if (p > 0.10 && p < 0.18) return Math.sin(((p - 0.10) / 0.08) * Math.PI) * 0.18;
    if (p >= 0.22 && p < 0.25) return -0.22 * ((p - 0.22) / 0.03);
    if (p >= 0.25 && p < 0.30) return 1.0 - Math.abs((p - 0.275) / 0.025);
    if (p >= 0.30 && p < 0.34) return -0.34 * (1 - (p - 0.30) / 0.04);
    if (p >= 0.44 && p < 0.56) return Math.sin(((p - 0.44) / 0.12) * Math.PI) * 0.28;
    return 0;
  }

  function startEkgLoop() {
    let lastTs = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.06, (now - lastTs) / 1000);
      lastTs = now;
      const bpm = state.act === 0 ? 70 + Math.round(menuMicLevel * 45 + mouseJitter * 18) : state.bpm;
      mouseJitter *= 0.92;

      const prevPhase = ekgPhase;
      ekgPhase = (ekgPhase + dt * (bpm / 60)) % 1;
      if (ekgPhase < prevPhase && state.act > 0 && state.act < 5 && bpm >= 112 && now - lastBeatBeep > 420) {
        lastBeatBeep = now;
        SND.sfx("ekgSpikeBeep");
      }

      const noise = (Math.random() - 0.5) * (state.act === 0 ? 0.06 + menuMicLevel * 0.55 : bpm >= 105 ? 0.12 : 0.03);
      const val = samplePQRST(ekgPhase) + noise;
      ekgHistory.push(val);
      if (ekgHistory.length > 150) ekgHistory.shift();

      drawEkgCanvas(document.getElementById("menu-ekg-canvas"), bpm);
      drawEkgCanvas(document.getElementById("hud-ekg-canvas"), bpm);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function drawEkgCanvas(cv, bpm) {
    if (!cv) return;
    const w = cv.width;
    const h = cv.height;
    const c = cv.getContext("2d");
    c.clearRect(0, 0, w, h);

    // Сетка осциллографа
    c.strokeStyle = "rgba(56, 189, 248, 0.09)";
    c.lineWidth = 1;
    for (let x = 0; x < w; x += 18) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
    }

    const color = bpm >= 108 ? "#ef4444" : bpm >= 88 ? "#f3a83b" : "#34d399";
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.beginPath();
    const mid = h * 0.62;
    const amp = h * 0.44;
    for (let i = 0; i < ekgHistory.length; i++) {
      const x = (i / (ekgHistory.length - 1)) * w;
      const y = mid - ekgHistory[i] * amp;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
  }

  // ───────── КЛИКАБЕЛЬНЫЙ АНГЛИЙСКИЙ СЛОВАРЬ ─────────
  const MULTI_PHRASES = Object.keys(DATA.GLOSSARY)
    .filter((k) => k.includes(" "))
    .sort((a, b) => b.length - a.length);

  function lookupWordRu(raw) {
    const clean = String(raw || "").toLowerCase().replace(/[’']/g, "'").replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
    if (!clean) return null;
    if (DATA.GLOSSARY[clean]) return [clean, DATA.GLOSSARY[clean]];
    const base = clean.replace(/'s$/, "").replace(/ies$/, "y").replace(/(ing|ed|es|s)$/, "");
    if (DATA.GLOSSARY[base]) return [base, DATA.GLOSSARY[base]];
    if (DATA.GLOSSARY[base + "e"]) return [base + "e", DATA.GLOSSARY[base + "e"]];
    const common = {
      i: "я", "i'm": "я (I am)", "i'll": "я сейчас", you: "ты, вы", your: "твой, ваш",
      my: "мой, моя", me: "мне, меня", we: "мы", our: "наш", his: "его", her: "её",
      alex: "Алекс (имя по легенде)", frost: "Фрост (фамилия по легенде)",
      rubicon: "Rubicon (ИИ-корпорация)", kevin: "Кевин Брукс (напарник)",
      arthur: "Артур Вэнс (шеф безопасности)", vance: "Вэнс (шеф безопасности)",
      is: "есть", are: "есть", was: "был", were: "были", the: "артикль", a: "артикль",
      an: "артикль", and: "и", or: "или", to: "к, в, чтобы", in: "в", on: "на", at: "в, у",
      from: "из, от", for: "для", with: "с", of: "из", that: "этот, что", this: "этот",
      it: "это", how: "как", what: "что", where: "где, откуда", who: "кто", why: "почему",
      when: "когда", which: "какой", before: "перед, до", after: "после", around: "около",
      right: "прямо; верно", now: "сейчас", just: "просто, только что", still: "всё ещё",
      two: "два", four: "четыре", five: "пять", eight: "восемь", nine: "девять",
      twenty: "двадцать", forty: "сорок", seconds: "секунд", minutes: "минут",
      doc: "док (разг. к врачу)", boss: "шеф", yesterday: "вчера", today: "сегодня",
      tomorrow: "завтра", together: "вместе", finally: "наконец", wait: "подожди(те)",
      stop: "стоп", sure: "конечно", good: "хорошо", clean: "чисто", old: "старые",
      took: "брал, проходил", love: "люблю", left: "ушёл, покинул", stayed: "оставался",
      went: "поехал, пошёл", need: "нужно", home: "домой", rest: "отдых, отдохнуть",
      car: "машина", downstairs: "внизу", outside: "снаружи, у входа", walking: "выхожу, иду"
    };
    if (common[clean]) return [clean, common[clean]];
    return [clean, "нажми ЗВУК для произношения"];
  }

  function enHTML(text) {
    const str = String(text || "");
    const tokens = [];
    let i = 0;
    const lower = str.toLowerCase();
    while (i < str.length) {
      let matched = null;
      for (const ph of MULTI_PHRASES) {
        if (lower.startsWith(ph, i)) {
          const bOk = i === 0 || !/[a-z]/i.test(str[i - 1]);
          const aIdx = i + ph.length;
          const aOk = aIdx >= str.length || !/[a-z]/i.test(str[aIdx]);
          if (bOk && aOk) { matched = str.slice(i, aIdx); break; }
        }
      }
      if (matched) {
        tokens.push(`<span class="ew" data-ew="${esc(matched)}">${esc(matched)}</span>`);
        i += matched.length;
        continue;
      }
      const m = str.slice(i).match(/^[A-Za-z0-9][A-Za-z0-9'’-]*|[0-9]+/);
      if (m) {
        const w = m[0];
        tokens.push(`<span class="ew" data-ew="${esc(w)}">${esc(w)}</span>`);
        i += w.length;
      } else {
        tokens.push(esc(str[i]));
        i += 1;
      }
    }
    return tokens.join("");
  }

  function ruOf(enText) {
    const k = String(enText || "").replace(/\s+/g, " ").trim().toLowerCase();
    return DATA.RU_LINES[k] || "";
  }

  function showWordPop(targetEl, rawWord) {
    const pop = document.getElementById("word-pop");
    if (!pop || !targetEl) return;
    const res = lookupWordRu(rawWord);
    if (!res) return;
    const [key, ru] = res;
    SND.sfx("hover");
    SND.sayWord(rawWord);

    if (DATA.GLOSSARY[key]) {
      const prev = state.vault[key] || { ru, count: 0 };
      prev.count += 1;
      prev.ru = ru;
      state.vault[key] = prev;
      saveState();
      renderTopBar();
    }

    pop.innerHTML = `
      <div class="wp-head">
        <span>${esc(rawWord)}</span>
        <button type="button" class="wp-say" data-say-word="${esc(rawWord)}">ЗВУК</button>
      </div>
      <div class="wp-ru">${esc(ru)}</div>
    `;
    pop.hidden = false;
    const r = targetEl.getBoundingClientRect();
    const pw = Math.min(260, pop.offsetWidth || 185);
    const left = Math.max(12, Math.min(window.innerWidth - pw - 12, r.left + r.width / 2 - pw / 2));
    const top = r.top > 82 ? r.top - (pop.offsetHeight || 58) - 8 : r.bottom + 8;
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  function hideWordPop() {
    const pop = document.getElementById("word-pop");
    if (pop) pop.hidden = true;
  }

  // ───────── УПРАВЛЕНИЕ ПУЛЬСОМ, ПРИКРЫТИЕМ И УЛИКАМИ ЛЕГЕНДЫ ─────────
  function setBpm(val, { silent = false } = {}) {
    const next = Math.max(64, Math.min(142, Math.round(val)));
    const wasSpike = state.bpm >= 108;
    state.bpm = next;
    state.peakBpm = Math.max(state.peakBpm || 72, next);
    saveState();
    if (next >= 108 && !wasSpike && !silent) SND.sfx("bpmSpike");
    renderTopBar();
  }

  function adjustCover(delta) {
    state.coverIntegrity = Math.max(0, Math.min(100, state.coverIntegrity + delta));
    saveState();
    renderTopBar();
  }

  function unlockCoverSlots(ids) {
    if (!Array.isArray(ids)) return false;
    let added = false;
    for (const id of ids) {
      if (!state.knownCover.includes(id)) {
        state.knownCover.push(id);
        added = true;
      }
    }
    if (added) {
      SND.sfx("clueLock");
      saveState();
      renderTopBar();
    }
    return added;
  }

  function triggerThought(thoughtKey) {
    const txt = DATA.THOUGHTS[thoughtKey];
    if (!txt) return;
    state.thoughtBanner = txt;
    saveState();
    const box = document.getElementById("live-thought-text");
    if (box) box.textContent = txt;
    // Озвучиваем мысль, только если сейчас не идёт реплика врача/Вэнса
    if (!busyLock) {
      SND.say("mind", txt);
    }
  }

  // ───────── ВЕРХНЯЯ ПАНЕЛЬ ТЕЛЕМЕТРИИ ─────────
  function renderTopBar() {
    const bar = document.getElementById("top-bar");
    if (!bar) return;
    if (state.act === 0) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const bpmCls = state.bpm >= 108 ? "spike" : state.bpm >= 88 ? "elevated" : "";
    const covCls = state.coverIntegrity <= 35 ? "low" : state.coverIntegrity <= 65 ? "mid" : "";
    const vaultCount = Object.keys(state.vault || {}).length;

    bar.innerHTML = `
      <div class="tb-left">
        <div class="ekg-widget" title="Пульс на прикроватном датчике">
          <canvas id="hud-ekg-canvas" width="116" height="30"></canvas>
          <span class="ekg-num ${bpmCls}">${state.bpm} BPM</span>
        </div>
        <div class="cover-meter" title="Прочность легенды перед врачом и охраной">
          <span>ПРИКРЫТИЕ:</span>
          <div class="cm-bar"><div class="cm-fill ${covCls}" style="width:${state.coverIntegrity}%"></div></div>
          <b>${state.coverIntegrity}%</b>
        </div>
      </div>

      <div class="tb-center">
        <span class="tb-clue-pill">ЛЕГЕНДА: ${state.knownCover.length}/${DATA.COVER_SLOTS.length}</span>
        ${state.adminUnlocked ? `<span class="tb-clue-pill" style="color:var(--jade);border-color:var(--jade);background:var(--jade-dim)">NFC ВРАЧА ОТКРЫТ</span>` : ""}
      </div>

      <div class="tb-right">
        <button type="button" class="t-btn" data-top="vault">Словарь (${vaultCount})</button>
        <button type="button" class="t-btn" data-top="mute">${prefs.muted ? "Звук ВЫКЛ" : "Звук ВКЛ"}</button>
        <button type="button" class="t-btn" data-top="menu">Меню</button>
      </div>
    `;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. ГЛАВНОЕ МЕНЮ — ИНТЕРАКТИВНЫЙ СТОЛ ВЕЩДОКОВ С ШОССЕ 9
  // ═══════════════════════════════════════════════════════════════════════════
  function cleanupTimers() {
    if (heistInterval) { clearInterval(heistInterval); heistInterval = null; }
    if (breathRaf) { cancelAnimationFrame(breathRaf); breathRaf = null; }
    if (stopPhoneRing) { stopPhoneRing(); stopPhoneRing = null; }
    if (stopMenuMic) { stopMenuMic(); stopMenuMic = null; menuMicLevel = 0; }
    activePttToggle = null;
    SND.stopListening();
    SND.stopVoice();
  }

  function showMenu() {
    cleanupTimers();
    const savedAct = state.act;
    state.act = 0;
    renderTopBar();
    SND.playMusic("menu");

    const hasProgress = savedAct >= 1 && savedAct < 5;
    const root = document.getElementById("app-root");
    root.innerHTML = `
      <section class="menu-screen" style="background-image:url('art/v4-menu-bg.jpg')">
        <div class="menu-left">
          <div class="issue-tag">СЕЗОН «СЛЕПАЯ ЗОНА» · ВЫПУСК 01</div>
          <h1 class="menu-title">ПОЗЫВНОЙ:<br>ИНЕЙ</h1>
          <p class="menu-sub">
            01:40 ночи, Шоссе 9, штат Огайо. Ты сам стёр себе память на 72 часа перед проверкой на полиграфе ИИ-корпорации <b>Rubicon</b>. Утром в клинике у тебя под рукой только чужой телефон, медкарта и живой английский.
          </p>

          <div class="menu-poly-box">
            <div class="mp-head">
              <span>ДАТЧИК ПУЛЬСА И ГОЛОСА</span>
              <b id="menu-mic-label">КАЛИБРОВКА ГОТОВА</b>
            </div>
            <canvas id="menu-ekg-canvas" width="380" height="44"></canvas>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <span style="font-size:11.5px;color:var(--muted)">Зажми <b>Space</b> в диалогах для ответа голосом</span>
              <button type="button" class="t-btn cyan" id="btn-menu-mic" style="padding:5px 10px;font-size:11px">Тест микрофона</button>
            </div>
          </div>

          <div class="menu-actions">
            ${hasProgress ? `
              <button type="button" class="t-btn amber menu-play-btn" data-menu="resume" data-resume-act="${savedAct}">
                <span>Продолжить сцену</span><span>→</span>
              </button>
              <button type="button" class="t-btn menu-play-btn" data-menu="new">
                <span>Начать заново · Палата 204</span><span>↺</span>
              </button>
            ` : `
              <button type="button" class="t-btn amber menu-play-btn" data-menu="new">
                <span>Открыть глаза · Палата 204</span><span>→</span>
              </button>
            `}
            <div class="menu-sec-row">
              <button type="button" class="t-btn" data-menu="chapters">Главы сезона (6)</button>
              <button type="button" class="t-btn" data-menu="settings">Настройки звука</button>
            </div>
          </div>
        </div>

        <div class="menu-right">
          <div style="width:min(460px,100%);display:flex;justify-content:space-between;align-items:center">
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-soft);letter-spacing:0.08em">ВЕЩДОК #01 · НАЖМИ НА КАРТОЧКУ ДЛЯ УФ-ПРОВЕРКИ</span>
            <button type="button" class="t-btn cyan" id="btn-flip-id" style="padding:5px 10px;font-size:10.5px">Перевернуть · УФ</button>
          </div>

          <div class="id-card-scene" id="menu-id-scene" title="Нажми, чтобы перевернуть удостоверение под УФ-лампой">
            <div class="id-card-3d ${menuCardFlipped ? "flipped" : ""}" id="menu-id-3d">
              <div class="id-face id-front">
                <div class="idf-top">
                  <span class="idf-state">STATE OF OHIO</span>
                  <span class="idf-type">DRIVER LICENSE · USA</span>
                </div>
                <div class="idf-body">
                  <div class="idf-photo"><img src="art/v4-alex-id.jpg" alt="Alex Frost" /></div>
                  <div class="idf-fields">
                    <div class="full"><small>Full Name</small><b>FROST, ALEX</b></div>
                    <div><small>Date of Birth</small><b>04 / 19 / 1994</b></div>
                    <div><small>Clearance</small><b>RUBICON LVL-4</b></div>
                    <div class="full"><small>City / Address</small><b>412 ELMWOOD AVE, COLUMBUS, OH</b></div>
                  </div>
                </div>
                <div class="idf-foot">
                  <span>DLN: OH-940419-204</span>
                  <span>ORGAN DONOR · CLASS D</span>
                </div>
              </div>

              <div class="id-face id-back">
                <div class="idb-uv-tag">
                  <span>УЛЬТРАФИОЛЕТОВЫЙ СЛОЙ · 365 NM</span>
                  <span>СЕКРЕТНО</span>
                </div>
                <div class="idb-secret">
                  <h3>ПОЗЫВНОЙ: ИНЕЙ</h3>
                  <p>1. В 01:32 принята капсула AMN-7 — личная память заблокирована на 72 часа ради утреннего полиграфа Вэнса.</p>
                  <p>2. Думай и изучай улики по-русски, но вслух с персоналом говори строго по легенде Алекса Фроста.</p>
                </div>
                <div class="idb-foot">
                  <span>ПАРОЛЬ ШКАФА B-12: NE_BUDI_...</span>
                  <span>УДАЛИТЬ НОЧНЫЕ ХВОСТЫ ДО 09:00</span>
                </div>
              </div>
            </div>
          </div>

          <div class="scanner-card">
            <div class="sc-top">
              <div>
                <div class="sc-freq">${esc(DATA.MENU_DISPATCH.freq)}</div>
                <small style="font-family:var(--font-mono);font-size:10px;color:var(--muted)">${esc(DATA.MENU_DISPATCH.time)}</small>
              </div>
              <button type="button" class="t-btn amber" id="btn-menu-radio" style="padding:7px 12px;font-size:11px">
                ${menuRadioPlaying ? "Стоп эфир" : "▶ Перехват патруля"}
              </button>
            </div>
            <div class="sc-transcript">
              <div>${enHTML(DATA.MENU_DISPATCH.en)}</div>
              ${prefs.showRuHints ? `<div class="sc-ru">${esc(DATA.MENU_DISPATCH.ru)}</div>` : ""}
            </div>
          </div>
        </div>
      </section>
    `;

    // 3D наклон и переворот удостоверения Огайо
    const sceneEl = document.getElementById("menu-id-scene");
    const cardEl = document.getElementById("menu-id-3d");
    const flipCard = () => {
      menuCardFlipped = !menuCardFlipped;
      SND.sfx("cardFlip");
      cardEl.classList.toggle("flipped", menuCardFlipped);
      cardEl.style.transform = menuCardFlipped ? "rotateY(180deg)" : "rotateY(0deg)";
    };
    sceneEl.addEventListener("click", flipCard);
    document.getElementById("btn-flip-id").addEventListener("click", flipCard);
    sceneEl.addEventListener("pointermove", (e) => {
      mouseJitter = Math.min(1, mouseJitter + 0.14);
      const r = sceneEl.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const baseY = menuCardFlipped ? 180 : 0;
      cardEl.style.transform = `rotateY(${(baseY + nx * 16).toFixed(1)}deg) rotateX(${(-ny * 12).toFixed(1)}deg)`;
    });
    sceneEl.addEventListener("pointerleave", () => {
      cardEl.style.transform = menuCardFlipped ? "rotateY(180deg)" : "rotateY(0deg)";
    });

    // Полицейский радиоперехват на столе меню
    document.getElementById("btn-menu-radio").addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      SND.sfx("radioClick");
      if (menuRadioPlaying) {
        menuRadioPlaying = false;
        SND.stopVoice();
        btn.textContent = "▶ Перехват патруля";
        return;
      }
      menuRadioPlaying = true;
      btn.textContent = "Стоп эфир";
      await SND.say("dispatch", DATA.MENU_DISPATCH.en);
      menuRadioPlaying = false;
      if (document.body.contains(btn)) btn.textContent = "▶ Перехват патруля";
    });

    // Тест микрофона на осциллографе меню
    document.getElementById("btn-menu-mic").addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const lbl = document.getElementById("menu-mic-label");
      if (stopMenuMic) {
        stopMenuMic();
        stopMenuMic = null;
        menuMicLevel = 0;
        btn.textContent = "Тест микрофона";
        if (lbl) lbl.textContent = "КАЛИБРОВКА ГОТОВА";
        return;
      }
      try {
        btn.textContent = "Стоп тест";
        if (lbl) lbl.textContent = "ГОВОРИ В МИКРОФОН...";
        stopMenuMic = await SND.runMicMeterTest((lvl) => {
          menuMicLevel = lvl;
        });
      } catch (err) {
        if (lbl) lbl.textContent = err.message || "НЕТ ДОСТУПА К МИКРОФОНУ";
        btn.textContent = "Тест микрофона";
      }
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. ПРАВАЯ КОНСОЛЬ ГАДЖЕТОВ («СТОЛИК ПОД РУКОЙ» — ВСЕГДА ЖИВАЯ!)
  // ═══════════════════════════════════════════════════════════════════════════
  function renderKitPaneHTML() {
    const medUnread = !state.peptideAnalyzed || !state.nightAudioPlayed || (state.act === 3 && (!state.packetSynced || !state.tracksCovered));
    const phoneUnread = !state.phoneUnlocked || !state.knownCover.includes("alibi") || !state.knownCover.includes("russian_cover") || !state.knownCover.includes("secret");
    const trayUnread = !state.badgeFlipped || !state.receiptDestroyed || !state.blisterDisposed;
    const isRinging = state.act === 4 && !vanceAnswered;

    return `
      <div class="kit-switcher">
        <button type="button" class="kit-tab ${state.kitTab === "medos" ? "active" : ""}" data-kit-tab="medos">
          Медкарта MedOS
          ${state.act === 3 ? `<span class="kit-dot red"></span>` : medUnread ? `<span class="kit-dot"></span>` : `<span class="kit-dot green"></span>`}
        </button>
        <button type="button" class="kit-tab ${state.kitTab === "phone" ? "active" : ""} ${isRinging ? "ringing" : ""}" data-kit-tab="phone">
          ${isRinging ? "Входящий звонок!" : "Смартфон"}
          ${isRinging ? `<span class="kit-dot green"></span>` : phoneUnread ? `<span class="kit-dot"></span>` : ""}
        </button>
        <button type="button" class="kit-tab ${state.kitTab === "tray" ? "active" : ""}" data-kit-tab="tray">
          Вещи и Легенда
          ${trayUnread ? `<span class="kit-dot"></span>` : `<span class="kit-dot green"></span>`}
        </button>
      </div>
      <div class="kit-body" id="kit-body">
        ${state.kitTab === "medos" ? renderMedOSHTML() : state.kitTab === "phone" ? renderPhoneHTML() : renderTrayHTML()}
      </div>
    `;
  }

  function refreshKitPane() {
    const pane = document.getElementById("kit-pane");
    if (pane) pane.innerHTML = renderKitPaneHTML();
  }

  // ───────── ГАДЖЕТ 1: ПРИКРОВАТНЫЙ ПЛАНШЕТ AURA MedOS ─────────
  function renderMedOSHTML() {
    const showStealthWarn = state.act === 3 && state.packetSynced && state.medSubTab !== "profile";
    const showCleanFinish = state.act === 3 && state.packetSynced && state.medSubTab === "profile";

    let bodyHTML = "";
    if (state.medSubTab === "profile") {
      const hasId = state.knownCover.includes("identity");
      const hasHome = state.knownCover.includes("hometown");
      bodyHTML = `
        <div class="med-id-header">
          <div class="med-id-photo"><img src="art/v4-alex-id.jpg" alt="Alex Frost" /></div>
          <div>
            <div style="font-size:16px;font-weight:900">${enHTML("Alex Frost")} <span style="font-size:12px;color:var(--muted)">· 32 y/o</span></div>
            <div style="font-size:12px;color:var(--cyan);font-family:var(--font-mono)">RUBICON CORP · CLEARANCE LEVEL 4</div>
            <div style="font-size:11.5px;color:var(--muted);margin-top:3px">Нажми на строки анкеты, чтобы закрепить факты легенды</div>
          </div>
        </div>

        <div class="med-row" data-med-pin="identity">
          <div>
            <small>Patient & Role</small>
            <b>${enHTML("Alex Frost · Lead AI Security at Rubicon")}</b>
          </div>
          <span class="pin-tag ${hasId ? "done" : ""}">${hasId ? "В ЛЕГЕНДЕ ✓" : "+ ЗАПОМНИТЬ"}</span>
        </div>

        <div class="med-row" data-med-pin="hometown">
          <div>
            <small>Place of Birth</small>
            <b>${enHTML("Columbus, Ohio, USA (DOB 04/19/1994)")}</b>
          </div>
          <span class="pin-tag ${hasHome ? "done" : ""}">${hasHome ? "В ЛЕГЕНДЕ ✓" : "+ ЗАПОМНИТЬ"}</span>
        </div>

        <div class="med-row" data-med-pin="contact">
          <div>
            <small>Emergency Family Contact</small>
            <b>${enHTML("None listed — Corporate Security Only (Arthur Vance)")}</b>
          </div>
          <span class="pin-tag">ФАКТ</span>
        </div>

        ${showCleanFinish ? `
          <div style="padding:11px;background:var(--jade-dim);border:1.5px solid var(--jade);display:flex;justify-content:space-between;align-items:center;gap:10px">
            <span style="font-size:12px;font-weight:800;color:#d8fff0">Следы в MedOS полностью скрыты! Открыта мирная вкладка Profile.</span>
            <button type="button" class="t-btn jade" data-heist-finish-early>Ждать врача →</button>
          </div>
        ` : ""}
      `;
    } else if (state.medSubTab === "labs") {
      bodyHTML = `
        <div class="med-row" style="cursor:default">
          <div>
            <small>Admission · 01:40 AM</small>
            <b>${enHTML("Single-car guardrail impact on Highway 9 (mild concussion)")}</b>
          </div>
        </div>

        <div class="med-row" style="cursor:default">
          <div>
            <small>Blood Ethanol & Narcotics</small>
            <b>${enHTML("Alcohol 0.00% · Standard panel negative")}</b>
          </div>
        </div>

        <div style="padding:12px;background:rgba(243,168,59,0.09);border:1.5px solid var(--amber);display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-family:var(--font-mono);font-size:10.5px;font-weight:800;color:var(--amber)">TOXICOLOGY ANOMALY · SERUM #204-B</span>
            ${state.peptideAnalyzed ? `<span class="pin-tag done">РАСШИФРОВАНО ✓</span>` : ""}
          </div>
          <div style="font-size:13px;font-weight:700">${enHTML("Unidentified synthetic peptide trace in blood")}</div>
          ${state.peptideAnalyzed ? `
            <div style="padding:9px;background:#060a10;border-left:3px solid var(--cyan);font-size:12px;line-height:1.45;color:var(--text-soft)">
              <b>СОЕДИНЕНИЕ AMN-7:</b> селективный блокатор автобиографической памяти на 72 часа. Языки и профессиональные навыки сохранены. Принят перорально за ~10 минут до удара на Шоссе 9.
            </div>
          ` : `
            <button type="button" class="t-btn amber" data-med-analyze>Запустить спектр-анализ крови</button>
          `}
        </div>
      `;
    } else {
      // Вкладка Night 03:14
      const heights = [14, 18, 12, 16, 22, 15, 13, 19, 14, 17, 21, 26, 74, 96, 88, 92, 68, 22, 16, 14, 19, 15, 13, 17, 15, 12];
      bodyHTML = `
        <div class="wave-box">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-family:var(--font-mono);font-size:10.5px;font-weight:800;color:${state.audioPurged ? "var(--jade)" : "var(--red)"}">
              ${state.audioPurged ? "03:14 RECORD PURGED — CLEAN BUFFER" : "FLAGGED CLIP: 0314_SLEEP_RU.WAV (QUEUED FOR A. VANCE)"}
            </span>
            <span style="font-family:var(--font-mono);font-size:10px;color:var(--muted)">00:00 — 06:00</span>
          </div>

          <div class="wave-bars">
            ${heights.map((h, idx) => {
              const isSpike = !state.audioPurged && idx >= 12 && idx <= 16;
              const barH = state.audioPurged && idx >= 12 && idx <= 16 ? 15 : h;
              return `<div class="w-bar ${isSpike ? "spike" : ""}" style="height:${barH}%"></div>`;
            }).join("")}
          </div>

          ${!state.audioPurged ? `
            <div class="wave-markers">
              <button type="button" class="t-btn red" data-med-play-night style="font-size:11.5px;padding:7px 12px">
                ▶ Прослушать всплеск 03:14 (Русская речь)
              </button>
            </div>
          ` : ""}
        </div>

        ${state.nightAudioPlayed && !state.audioPurged ? `
          <div style="padding:9px 11px;background:#070c13;border-left:3px solid var(--amber);font-size:12px;line-height:1.45;color:var(--text-soft)">
            <b>Запись 03:14 (твой шёпот):</b> «${esc(DATA.NIGHT_WHISPER)}»
          </div>
        ` : ""}

        ${state.audioPurged ? `
          <div style="padding:11px;background:var(--jade-dim);border:1.5px solid var(--jade);display:flex;flex-direction:column;gap:8px">
            <div style="font-size:12.5px;font-weight:800;color:#d9fff0">
              Голосовой файл 03:14 стёрт из буфера выписки!
            </div>
            ${!state.packetSynced ? `
              <button type="button" class="t-btn amber" data-med-sync-clean>
                Отправить чистую выписку Артуру Вэнсу →
              </button>
            ` : `
              <div style="font-size:12px;color:#ffdca8">
                Пакет ушёл Вэнсу! Теперь <b>переключись на вкладку «Profile» сверху</b>, чтобы врач не увидела журнал удаления!
              </div>
            `}
          </div>
        ` : state.selectingAuditReason && state.adminUnlocked ? `
          <div style="padding:11px;background:rgba(243,168,59,0.12);border:1.5px solid var(--amber);display:flex;flex-direction:column;gap:7px">
            <div style="font-family:var(--font-mono);font-size:10.5px;font-weight:800;color:var(--amber)">
              AUDIT LOG · SELECT ENGLISH REASON FOR DELETION:
            </div>
            ${DATA.AUDIT_REASONS.map((ar) => `
              <button type="button" class="bc-chip" data-audit-pick="${esc(ar.id)}">
                <b>${enHTML(ar.en)}</b>
                ${prefs.showRuHints ? `<small>${esc(ar.ru)}</small>` : ""}
              </button>
            `).join("")}
          </div>
        ` : `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:4px">
            <span style="font-size:11.5px;color:var(--muted)">
              Получатель копии: <b>Arthur Vance (Rubicon Security)</b>
            </span>
            <button type="button" class="t-btn ${state.adminUnlocked ? "amber" : ""}" data-med-delete>
              ${state.adminUnlocked ? "Удалить запись 03:14" : "Удалить (Заблокировано NFC)"}
            </button>
          </div>
        `}
      `;
    }

    return `
      <div class="medos-shell">
        <div class="medos-top">
          <b>AURA MedOS · ROOM 204</b>
          <span class="medos-session ${state.adminUnlocked ? "admin" : ""}">
            ${state.adminUnlocked ? "ADMIN: DR. C. BENNETT [NFC]" : "READ-ONLY PATIENT VIEW"}
          </span>
        </div>
        ${showStealthWarn ? `
          <div class="medos-stealth-warn">
            <span>СКРОЙ СЛЕДЫ: ОТКРЫТ ЭКРАН УДАЛЕНИЯ! ВЕРНИ ВКЛАДКУ «PROFILE»!</span>
            <button type="button" class="t-btn amber" data-med-sub="profile" style="padding:4px 9px;font-size:10.5px">В Profile</button>
          </div>
        ` : ""}
        <div class="medos-nav">
          <button type="button" class="medos-subtab ${state.medSubTab === "profile" ? "active" : ""}" data-med-sub="profile">1. Profile</button>
          <button type="button" class="medos-subtab ${state.medSubTab === "labs" ? "active" : ""}" data-med-sub="labs">
            2. Labs ${!state.peptideAnalyzed ? "•" : ""}
          </button>
          <button type="button" class="medos-subtab ${state.medSubTab === "night" ? "active" : ""}" data-med-sub="night">
            3. Night 03:14 ${!state.audioPurged ? "!" : "✓"}
          </button>
        </div>
        <div class="medos-content">${bodyHTML}</div>
      </div>
    `;
  }

  // ───────── ГАДЖЕТ 2: ЗАБЛОКИРОВАННЫЙ / ВСКРЫТЫЙ СМАРТФОН АЛЕКСА ─────────
  function renderPhoneHTML() {
    const crackSvg = `
      <svg class="phone-crack" viewBox="0 0 110 110" fill="none">
        <path d="M110 0L68 34L42 22M68 34L84 74M68 34L24 62L6 58M24 62L46 96" stroke="#e2e8f0" stroke-width="1.3"/>
      </svg>
    `;

    // Входящий зашифрованный звонок от Артура Вэнса в Акте 4
    if (state.act === 4 && !vanceAnswered) {
      return `
        <div class="phone-bezel">
          ${crackSvg}
          <div class="phone-statusbar"><span>RUBICON SEC-NET</span><span>08:20 AM · LTE</span></div>
          <div class="phone-lockscreen" style="justify-content:center;align-items:center;text-align:center;gap:18px">
            <div style="width:96px;height:96px;border-radius:50%;overflow:hidden;border:2.5px solid var(--jade);box-shadow:0 0 24px rgba(52,211,153,0.45)">
              <img src="art/gn-vance.jpg" alt="Arthur Vance" style="width:100%;height:100%;object-fit:cover" />
            </div>
            <div>
              <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--jade);letter-spacing:0.14em">ENCRYPTED CORPORATE CALL</div>
              <div style="font-size:22px;font-weight:900;margin-top:4px">Arthur Vance</div>
              <div style="font-size:12px;color:var(--muted)">Director of Security · Rubicon Corp</div>
            </div>
            <button type="button" class="t-btn jade" data-answer-vance style="padding:13px 24px;font-size:14px">
              Принять вызов
            </button>
          </div>
        </div>
      `;
    }

    if (!state.phoneUnlocked) {
      const dots = [0, 1, 2, 3].map((i) => {
        const cls = pinError ? "err" : i < pinBuffer.length ? "filled" : "";
        return `<span class="pin-dot ${cls}"></span>`;
      }).join("");

      return `
        <div class="phone-bezel">
          ${crackSvg}
          <div class="phone-statusbar"><span>RUBICON MDM · LOCKED</span><span>5G · 64%</span></div>
          <div class="phone-lockscreen">
            <div class="pl-clock">
              <b>08:11</b>
              <small>Tuesday · Columbus, Ohio</small>
            </div>

            <div class="pl-notifs">
              <div class="pl-notif"><b>Arthur Vance (3 Missed):</b> Internal breach at midnight. Polygraph 9 AM...</div>
              <div class="pl-notif" style="border-left-color:var(--cyan)"><b>Kevin Brooks:</b> Glad we clocked out together at 8 PM...</div>
            </div>

            <div style="text-align:center">
              <div style="font-family:var(--font-mono);font-size:10.5px;color:${pinError ? "var(--red)" : "var(--text-soft)"};margin-bottom:6px">
                ${pinError ? "НЕВЕРНЫЙ PIN — СВЕРЬСЯ С БЕЙДЖЕМ В «ВЕЩАХ»" : "ВВЕДИ 4-ЗНАЧНЫЙ PIN (ЛИЧНЫЙ НОМЕР НА БЕЙДЖЕ)"}
              </div>
              <div class="pin-dots">${dots}</div>
            </div>

            <div class="pin-pad">
              ${["1","2","3","4","5","6","7","8","9","CLR","0","←"].map((k) => `
                <button type="button" class="pin-key" data-pin-key="${k}">${k}</button>
              `).join("")}
            </div>

            <div style="text-align:center">
              <button type="button" data-pin-hint style="font-size:11.5px;color:var(--cyan);text-decoration:underline">
                ${state.pinFailures >= 2 || state.badgeFlipped ? "Подсказка: на обороте бейджа номер #0419" : "Где найти PIN-код? → Переверни бейдж во вкладке «Вещи»"}
              </button>
            </div>
          </div>
        </div>
      `;
    }

    // Разблокированный смартфон
    let appBody = "";
    if (state.phoneApp === "messages") {
      const chat = DATA.PHONE_DATA.messages.find((m) => m.id === state.activeChatId) || DATA.PHONE_DATA.messages[0];
      appBody = `
        <div style="display:flex;gap:6px;flex-wrap:wrap;padding-bottom:6px;border-bottom:1px solid var(--line-subtle)">
          ${DATA.PHONE_DATA.messages.map((m) => `
            <button type="button" class="t-btn ${m.id === chat.id ? "amber" : ""}" data-chat-id="${esc(m.id)}" style="padding:5px 9px;font-size:10.5px;text-transform:none">
              ${esc(m.from.split("·")[0].trim())}
            </button>
          `).join("")}
        </div>
        <div style="font-size:11px;color:var(--muted);display:flex;justify-content:space-between">
          <span><b>${esc(chat.from)}</b> · ${esc(chat.role)}</span>
          <span>${esc(chat.time)}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px">
          ${chat.bubbles.map((b) => `
            <div class="chat-bubble ${b.them ? "" : "me"}">
              <div>${enHTML(b.en)}</div>
              ${prefs.showRuHints ? `<div style="margin-top:4px;font-size:11px;color:var(--muted)">${esc(b.ru)}</div>` : ""}
            </div>
          `).join("")}
        </div>
      `;
    } else if (state.phoneApp === "photos") {
      appBody = DATA.PHONE_DATA.photos.map((ph) => `
        <div class="photo-card">
          <img src="${esc(ph.img)}" alt="${esc(ph.title)}" />
          <div class="photo-meta">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <b style="font-size:12px;color:var(--amber)">${esc(ph.title)}</b>
              <button type="button" class="pin-tag" data-photo-inspect="${esc(ph.id)}">ИЗУЧИТЬ СНИМОК</button>
            </div>
            <small style="font-family:var(--font-mono);font-size:10px;color:var(--cyan)">${esc(ph.sub)}</small>
            <div style="font-size:12px;line-height:1.4">${enHTML(ph.captionEn)}</div>
            ${prefs.showRuHints ? `<div style="font-size:11px;color:var(--muted)">${esc(ph.captionRu)}</div>` : ""}
          </div>
        </div>
      `).join("");
    } else {
      appBody = `
        <div class="chat-item" style="cursor:default">
          <b style="font-size:12.5px">Personal / Family Contacts</b>
          <div style="font-size:12px;color:var(--amber);margin-top:4px">0 записей. Ни родителей, ни друзей — телефон активирован 24 месяца назад.</div>
        </div>
        <div class="chat-item" style="cursor:default">
          <b style="font-size:12.5px">Rubicon Corporate Directory</b>
          <div style="font-size:11.5px;color:var(--text-soft);margin-top:4px">
            • Arthur Vance — Security Director (Floor 8)<br>
            • Kevin Brooks — Senior AI Engineer (Floor 5 · Project Aurora)<br>
            • Officer Cole — Polygraph Checkpoint
          </div>
        </div>
      `;
    }

    return `
      <div class="phone-bezel">
        ${crackSvg}
        <div class="phone-statusbar"><span>ALEX'S PHONE · UNLOCKED</span><span>5G · 64%</span></div>
        <div class="phone-apps-nav">
          <button type="button" class="ph-tab ${state.phoneApp === "messages" ? "active" : ""}" data-ph-app="messages">Messages (3)</button>
          <button type="button" class="ph-tab ${state.phoneApp === "photos" ? "active" : ""}" data-ph-app="photos">Photos (2)</button>
          <button type="button" class="ph-tab ${state.phoneApp === "contacts" ? "active" : ""}" data-ph-app="contacts">Contacts</button>
        </div>
        <div class="phone-screen-body">${appBody}</div>
      </div>
    `;
  }

  // ───────── ГАДЖЕТ 3: ВЕЩИ ИЗ КУРТКИ + ДОСКА ЛЕГЕНДЫ (6 СЛОТОВ) ─────────
  function renderTrayHTML() {
    return `
      <div class="tray-section">
        <div style="font-family:var(--font-mono);font-size:10.5px;font-weight:800;color:var(--amber);letter-spacing:0.08em">
          ЛОТОК ВЕЩЕЙ ИЗ ТВОЕЙ КОЖАНОЙ КУРТКИ (ПЕРЕД ДОСМОТРОМ ОХРАНЫ):
        </div>

        <div class="evidence-card">
          <div class="ev-top">
            <b>Корпоративный бейдж Rubicon Level 4</b>
            <button type="button" class="t-btn cyan" data-flip-badge style="padding:5px 10px;font-size:10.5px">
              ${state.badgeFlipped ? "Лицевая сторона" : "Перевернуть бейдж"}
            </button>
          </div>
          ${!state.badgeFlipped ? `
            <div class="ev-desc">
              Лицевая сторона: <b>ALEX FROST · LEAD AI SECURITY · PROJECT AURORA (FLOOR 5)</b>. Магнитная полоса активна.
            </div>
          ` : `
            <div class="ev-desc" style="color:var(--amber);font-weight:700">
              Оборотная сторона: гравировка <b>EMPLOYEE PIN / ID: #0419</b>. (Подходит к корпоративному смартфону!)
            </div>
          `}
        </div>

        <div class="evidence-card ${state.receiptDestroyed ? "disposed" : ""}">
          <div class="ev-top">
            <b>Мокрый чек с заправки Highway 9 (01:28 AM)</b>
            ${state.receiptDestroyed
              ? `<span class="pin-tag done">УНИЧТОЖЕНО ✓</span>`
              : `<button type="button" class="t-btn red" data-destroy-receipt style="padding:5px 10px;font-size:10.5px">Порвать и смыть</button>`}
          </div>
          <div class="ev-desc">
            ${state.receiptDestroyed
              ? "Чек порван в клочья и смыт. На посту досмотра перед полиграфом его не найдут."
              : "Опасная улика: пробит в полумиле от кампуса в 01:28 ночи — ломает спокойное вечернее алиби на 20:00."}
          </div>
        </div>

        <div class="evidence-card ${state.blisterDisposed ? "disposed" : ""}">
          <div class="ev-top">
            <b>Серебристый блистер без маркировки (1 ячейка пуста)</b>
            ${state.blisterDisposed
              ? `<span class="pin-tag done">УБРАНО В УТИЛЬ ✓</span>`
              : `<button type="button" class="t-btn red" data-dispose-blister style="padding:5px 10px;font-size:10.5px">В мед-утиль</button>`}
          </div>
          <div class="ev-desc">
            ${state.blisterDisposed
              ? "Пустая капсульная фольга сброшена в контейнер биоотходов клиники."
              : "Пустая упаковка из-под подъязычной капсулы блокатора памяти AMN-7. Охране Вэнса видеть это нельзя."}
          </div>
        </div>

        <div style="font-family:var(--font-mono);font-size:10.5px;font-weight:800;color:var(--cyan);letter-spacing:0.08em;margin-top:4px">
          СОБРАННАЯ ДОСКА ЛЕГЕНДЫ (${state.knownCover.length}/${DATA.COVER_SLOTS.length} · НАЖМИ ▶ ДЛЯ ПРОИЗНОШЕНИЯ):
        </div>

        <div class="cover-board-grid">
          ${DATA.COVER_SLOTS.map((sl) => {
            const known = state.knownCover.includes(sl.id);
            return `
              <div class="cb-slot ${known ? "known" : ""}">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <small>${esc(sl.label)}</small>
                  ${known ? `<button type="button" class="pin-tag" data-say-cover="${esc(sl.say)}">▶ EN</button>` : ""}
                </div>
                ${known ? `
                  <b>${enHTML(sl.en)}</b>
                  <span style="font-size:11px;color:var(--muted)">${esc(sl.ru)}</span>
                ` : `
                  <b style="color:var(--muted);font-weight:600">???</b>
                  <span style="font-size:10.5px;color:var(--muted)">${esc(sl.unknown)}</span>
                `}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. ЛЕВАЯ КОНСОЛЬ СЦЕНЫ И КОНСТРУКТОР БЛЕФА
  // ═══════════════════════════════════════════════════════════════════════════
  function mountSplitConsole() {
    renderTopBar();
    const root = document.getElementById("app-root");
    root.innerHTML = `
      <div class="console-grid">
        <section class="scene-pane" id="scene-pane"></section>
        <aside class="kit-pane" id="kit-pane"></aside>
      </div>
    `;
    refreshScenePane();
    refreshKitPane();
  }

  function refreshScenePane() {
    const pane = document.getElementById("scene-pane");
    if (!pane) return;

    if (state.act === 1) {
      pane.innerHTML = renderAct1PrepSceneHTML();
    } else if (state.act === 2) {
      pane.innerHTML = renderAct2DoctorSceneHTML();
      if (DATA.DOCTOR_BEATS[state.beatIdx]?.needsBreath && !breathCalmed) {
        startBreathLoop();
      }
    } else if (state.act === 3) {
      pane.innerHTML = renderAct3HeistSceneHTML();
    } else if (state.act === 4) {
      pane.innerHTML = renderAct4VanceSceneHTML();
    }
  }

  // ───────── АКТ 1: ПОДГОТОВКА ДО ВХОДА ВРАЧА ─────────
  function startNewRun() {
    cleanupTimers();
    const keepVault = state.vault || {};
    state = freshState();
    state.vault = keepVault;
    state.act = 1;
    currentCameraShot = "art/gn-room-pov.jpg";
    saveState();

    SND.playMusic("room");
    mountSplitConsole();

    (async () => {
      await SND.say("claire", DATA.DOORWAY_CUE.en, { fx: "muffled" });
      if (state.act === 1) {
        SND.say("mind", DATA.THOUGHTS.wake);
      }
    })();
  }

  function renderAct1PrepSceneHTML() {
    const readyCount = state.knownCover.length;
    return `
      <div class="camera-frame" style="background-image:url('${esc(currentCameraShot)}')">
        <div class="cam-badge">
          <span class="cam-dot"></span>
          <span>08:11 AM · ПАЛАТА 204 · ВРАЧ ЗА ДВЕРЬЮ</span>
        </div>
        <div class="cam-action-overlay">
          <button type="button" class="t-btn amber" data-start-doctor style="padding:12px 18px;font-size:13px">
            Впустить врача · Начать осмотр →
          </button>
        </div>
      </div>

      <div class="dialogue-console">
        <div class="speech-card">
          <div class="sp-head">
            <span>ГОЛОС ЗА СТЕКЛЯННОЙ ДВЕРЬЮ · DR. CLAIRE BENNETT</span>
            <button type="button" data-replay-line="claire" data-replay-txt="${esc(DATA.DOORWAY_CUE.en)}" style="color:var(--cyan);font-size:10.5px">ПОВТОР</button>
          </div>
          <div class="sp-en">${enHTML(DATA.DOORWAY_CUE.en)}</div>
          ${prefs.showRuHints ? `<div class="sp-ru">${esc(DATA.DOORWAY_CUE.ru)}</div>` : ""}
        </div>

        <div class="speech-card mind">
          <div class="sp-head"><span>В ГОЛОВЕ · САМОАНАЛИЗ</span></div>
          <div class="sp-en" id="live-thought-text" style="font-size:13.5px;font-weight:600;color:var(--paper)">
            ${esc(state.thoughtBanner)}
          </div>
        </div>

        <div style="padding:11px 13px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.35);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div style="font-size:12.5px;line-height:1.45;color:var(--text-soft)">
            <b>Совет:</b> справа у тебя под рукой лежат <b>Медкарта MedOS</b>, <b>Смартфон</b> (PIN на обороте бейджа) и <b>Вещи из куртки</b>. Изучи их сейчас <i>или</i> подглядывай прямо во время допроса врача!
            <div style="margin-top:4px;color:var(--amber);font-family:var(--font-mono);font-size:11px">
              Собрано фактов легенды: ${readyCount} из ${DATA.COVER_SLOTS.length} · Улик зачищено: ${(state.receiptDestroyed ? 1 : 0) + (state.blisterDisposed ? 1 : 0)} из 2
            </div>
          </div>
          <button type="button" class="t-btn amber" data-start-doctor>Я готов · Впустить врача</button>
        </div>
      </div>
    `;
  }

  // ───────── АКТ 2: ЖИВОЙ ОСМОТР-ДОПРОС С КОНСТРУКТОРОМ БЛЕФА И ЛОВУШКАМИ ─────────
  function enterAct2Doctor(beatIndex = 0) {
    cleanupTimers();
    state.act = 2;
    state.beatIdx = beatIndex;
    saveState();
    SND.playMusic("room");
    setupBeat(beatIndex, true);
  }

  function setupBeat(idx, speakPrompt = true) {
    const beat = DATA.DOCTOR_BEATS[idx];
    if (!beat) return;
    state.beatIdx = idx;
    currentCameraShot = beat.shot;
    pickedSlots = new Array(beat.slots.length).fill(null);
    trippedSlots = {};
    trapFeedback = "";
    freeInputOpen = false;
    breathCalmed = !beat.needsBreath;

    if (beat.spikeBpm) {
      setBpm(beat.spikeBpm);
    }
    if (beat.unlocksAdminPreview) {
      SND.sfx("nfcUnlock");
    }

    currentSpeaker = {
      who: "claire",
      label: "DR. CLAIRE BENNETT · RUBICON MEDBAY",
      en: beat.claireEn,
      ru: ruOf(beat.claireEn),
      kind: "normal"
    };

    // Подключаем голосовой ввод по Space для текущего конструктора блефа
    activePttToggle = () => toggleBluffVoice(beat.slots, (spoken) => submitFreeOrVoiceBluff(beat, spoken, true));

    saveState();
    refreshScenePane();
    refreshKitPane();

    if (speakPrompt) {
      SND.say("claire", beat.claireEn);
    }
  }

  function startBreathLoop() {
    if (breathRaf) cancelAnimationFrame(breathRaf);
    const step = () => {
      if (state.act !== 2 || breathCalmed) return;
      breathCursorPos += breathDir * 1.35;
      if (breathCursorPos >= 96) { breathCursorPos = 96; breathDir = -1; }
      if (breathCursorPos <= 4) { breathCursorPos = 4; breathDir = 1; }
      const cur = document.getElementById("breath-cursor");
      if (cur) cur.style.left = `${breathCursorPos}%`;
      breathRaf = requestAnimationFrame(step);
    };
    breathRaf = requestAnimationFrame(step);
  }

  function attemptCalmBreath() {
    if (breathCalmed) return;
    // Зелёная зона 34%..66% (с мягким допуском 30%..70%)
    if (breathCursorPos >= 30 && breathCursorPos <= 70) {
      breathCalmed = true;
      SND.sfx("breathCalm");
      setBpm(76, { silent: true });
      refreshScenePane();
    } else {
      SND.sfx("warn");
    }
  }

  function getAssembledSentence(slots) {
    if (!slots.every((_, idx) => pickedSlots[idx] !== null)) return "";
    return slots
      .map((sl, sIdx) => sl.chips[pickedSlots[sIdx]]?.en || "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function renderBluffComposerHTML(kicker, hintRu, slots) {
    const assembled = getAssembledSentence(slots);
    const allPicked = Boolean(assembled);

    return `
      <div class="bluff-composer">
        <div class="bc-kicker">
          <span>${esc(kicker)}</span>
          <button type="button" data-toggle-free style="color:var(--cyan);font-size:10.5px;text-decoration:underline">
            ${freeInputOpen ? "← К конструктору фраз" : "Написать своими словами"}
          </button>
        </div>
        ${prefs.showRuHints && hintRu ? `<div class="bc-hint">${esc(hintRu)}</div>` : ""}
        ${trapFeedback ? `<div class="bc-trap-alert">${esc(trapFeedback)}</div>` : ""}

        ${!freeInputOpen ? `
          ${slots.map((sl, sIdx) => `
            <div class="bc-slot">
              <span class="bc-slot-lbl">${esc(sl.label)}</span>
              <div class="bc-chips">
                ${sl.chips.map((ch, cIdx) => {
                  const isPicked = pickedSlots[sIdx] === cIdx;
                  const isTripped = trippedSlots[sIdx] === cIdx;
                  return `
                    <button type="button" class="bc-chip ${isPicked ? "picked" : ""} ${isTripped ? "tripped" : ""}" data-slot="${sIdx}" data-chip="${cIdx}">
                      <b>${enHTML(ch.en)}</b>
                      ${prefs.showRuHints ? `<small>${esc(ch.ru)}</small>` : ""}
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          `).join("")}

          <div class="bc-preview-bar">
            <div class="bc-assembled">
              ${allPicked ? enHTML(assembled) : `<span style="color:var(--muted);font-weight:500;font-size:12.5px">Выбери по одному блоку в каждой строке или зажми Space и скажи по-английски…</span>`}
            </div>
            <div class="bc-controls">
              <button type="button" class="t-btn amber" data-submit-bluff ${!allPicked || busyLock ? "disabled" : ""}>
                Ответить этой фразой →
              </button>
              <button type="button" class="t-btn" data-preview-listen ${!allPicked || busyLock ? "disabled" : ""}>
                ▶ Прослушать
              </button>
              <button type="button" class="t-btn cyan ptt-btn ${SND.isListening() ? "listening" : ""}" data-ptt-bluff ${busyLock ? "disabled" : ""}>
                ${SND.isListening() ? "Слушаю… (Отпусти / Нажми)" : "Сказать голосом (Space)"}
              </button>
            </div>
            <div id="voice-transcript-hint" style="font-size:11.5px;color:var(--cyan);min-height:14px"></div>
          </div>
        ` : `
          <form class="free-input-row" id="free-bluff-form">
            <input type="text" id="free-bluff-input" placeholder="Type your English answer here (e.g. Alex Frost, Project Aurora, Columbus Ohio)..." autocomplete="off" />
            <button type="submit" class="t-btn amber" ${busyLock ? "disabled" : ""}>Ответить</button>
          </form>
        `}
      </div>
    `;
  }

  function renderAct2DoctorSceneHTML() {
    const beat = DATA.DOCTOR_BEATS[state.beatIdx];
    const sp = currentSpeaker || { label: "DR. CLAIRE BENNETT", en: beat.claireEn, ru: ruOf(beat.claireEn), kind: "normal" };

    return `
      <div class="camera-frame" style="background-image:url('${esc(currentCameraShot)}')">
        <div class="cam-badge">
          <span class="cam-dot ${state.bpm >= 108 ? "red" : ""}"></span>
          <span>08:14 AM · ОСМОТР ПЕРЕД ВЫПИСКОЙ · РАУНД ${state.beatIdx + 1}/5</span>
        </div>
      </div>

      <div class="dialogue-console">
        <div class="speech-card ${sp.kind === "trap" ? "trap" : ""}">
          <div class="sp-head">
            <span>${esc(sp.label)}</span>
            <button type="button" data-replay-line="${esc(sp.who || "claire")}" data-replay-txt="${esc(sp.en)}" style="color:var(--cyan);font-size:10.5px">ПОВТОР</button>
          </div>
          <div class="sp-en">${enHTML(sp.en)}</div>
          ${prefs.showRuHints && sp.ru ? `<div class="sp-ru">${esc(sp.ru)}</div>` : ""}
        </div>

        ${beat.needsBreath && !breathCalmed ? `
          <div class="breath-widget">
            <div class="bw-top">
              <span>ПУЛЬС ${state.bpm} BPM — ДАТЧИК ПИЩИТ! ВЫРОВНЯЙ ДЫХАНИЕ В ЗЕЛЁНОЙ ЗОНЕ:</span>
              <button type="button" class="t-btn jade" data-calm-breath style="padding:5px 11px;font-size:11px">Выдохнуть</button>
            </div>
            <div class="bw-track" data-calm-breath style="cursor:pointer">
              <div class="bw-zone"></div>
              <div class="bw-cursor" id="breath-cursor" style="left:${breathCursorPos}%"></div>
            </div>
          </div>
        ` : ""}

        ${renderBluffComposerHTML(beat.kicker, beat.hintRu, beat.slots)}
      </div>
    `;
  }

  // Голосовой подбор блоков блефа в реальном времени!
  function toggleBluffVoice(slots, onCompleteSentence) {
    if (busyLock) return;
    if (SND.isListening()) {
      SND.stopListening();
      return;
    }
    refreshScenePane();
    const ok = SND.startListening({
      onUpdate: (full, spokenWords) => {
        const hintEl = document.getElementById("voice-transcript-hint");
        if (hintEl) hintEl.textContent = full ? `Распознано: "${full}"` : "Говори по-английски…";

        // Автоматически защёлкиваем подходящие чипы в каждом слоте по произнесённым словам!
        let changed = false;
        slots.forEach((sl, sIdx) => {
          let bestIdx = null, bestScore = 0;
          sl.chips.forEach((ch, cIdx) => {
            const cw = SND.normWords(ch.en).filter((w) => w.length > 2 || w === "pm" || w === "ai");
            if (!cw.length) return;
            const hits = cw.filter((w) => spokenWords.includes(w)).length;
            const score = hits / cw.length;
            if (hits >= 1 && score > bestScore) {
              bestScore = score;
              bestIdx = cIdx;
            }
          });
          if (bestIdx !== null && pickedSlots[sIdx] !== bestIdx) {
            pickedSlots[sIdx] = bestIdx;
            changed = true;
          }
        });
        if (changed) {
          SND.sfx("click");
          $$(".bc-chip").forEach((el) => {
            const s = Number(el.dataset.slot);
            const c = Number(el.dataset.chip);
            el.classList.toggle("picked", pickedSlots[s] === c);
          });
          const asmEl = $(".bc-assembled");
          const asm = getAssembledSentence(slots);
          if (asmEl && asm) asmEl.innerHTML = enHTML(asm);
          const subBtn = $("[data-submit-bluff]");
          if (subBtn && asm) subBtn.disabled = false;
        }
      },
      onFinish: (full) => {
        refreshScenePane();
        if (full && full.trim().length > 2) {
          onCompleteSentence(full.trim());
        }
      },
      onError: (msg) => {
        const hintEl = document.getElementById("voice-transcript-hint");
        if (hintEl) hintEl.textContent = msg;
      }
    });
    if (ok) refreshScenePane();
  }

  async function submitSlotBluff(fromVoice = false) {
    if (busyLock) return;
    if (state.act === 4) {
      await submitVanceBluff(fromVoice);
      return;
    }
    const beat = DATA.DOCTOR_BEATS[state.beatIdx];
    if (!beat) return;
    const sentence = getAssembledSentence(beat.slots);
    if (!sentence) return;

    // Проверяем, есть ли среди выбранных блоков ловушка!
    let badReason = "";
    trippedSlots = {};
    beat.slots.forEach((sl, sIdx) => {
      const ch = sl.chips[pickedSlots[sIdx]];
      if (ch && !ch.ok) {
        trippedSlots[sIdx] = pickedSlots[sIdx];
        if (!badReason) badReason = ch.reason || "Нестыковка с документами легенды!";
      }
    });

    if (badReason) {
      await handleTrapTripped(beat, badReason);
      return;
    }

    await handleCleanDoctorBluff(beat, sentence, fromVoice);
  }

  async function submitFreeOrVoiceBluff(beat, text, isVoice) {
    if (busyLock) return;
    // Если голосом уже собрались все слоты — проверяем их напрямую
    if (isVoice && getAssembledSentence(beat.slots)) {
      await submitSlotBluff(true);
      return;
    }
    const low = text.toLowerCase();
    const hitForbid = (beat.freeForbid || []).find((f) => low.includes(f));
    if (hitForbid) {
      await handleTrapTripped(beat, `Опасная оговорка ("${hitForbid}") — противоречит твоей легенде!`);
      return;
    }
    const req = beat.freeRequireCount || 1;
    const hits = (beat.freeKeywords || []).filter((k) => low.includes(k)).length;
    if (hits < req) {
      trapFeedback = "Врач ждёт точных деталей по делу — сверься со смартфоном или MedOS справа (либо собери ответ из блоков).";
      SND.sfx("warn");
      refreshScenePane();
      return;
    }
    await handleCleanDoctorBluff(beat, text, isVoice);
  }

  async function handleTrapTripped(beat, reason) {
    busyLock = true;
    state.trapsHit += 1;
    trapFeedback = `ПРОКОЛ ЛЕГЕНДЫ: ${reason}`;
    SND.sfx("warn");
    setBpm(state.bpm + 22);
    adjustCover(-25);

    if (state.coverIntegrity <= 0) {
      busyLock = false;
      showCoverBlownModal("Врач заметила критические расхождения с досье Rubicon и вызвала группу Артура Вэнса прямо в палату.", () => {
        state.coverIntegrity = 55;
        setBpm(84, { silent: true });
        setupBeat(state.beatIdx, false);
      });
      return;
    }

    currentCameraShot = beat.trapShot;
    currentSpeaker = {
      who: "claire",
      label: "DR. CLAIRE BENNETT · ПОДОЗРЕНИЕ!",
      en: beat.trapEn,
      ru: ruOf(beat.trapEn),
      kind: "trap"
    };
    refreshScenePane();
    await SND.say("claire", beat.trapEn);
    busyLock = false;
    refreshScenePane();
  }

  async function handleCleanDoctorBluff(beat, sentence, isVoice) {
    busyLock = true;
    trapFeedback = "";
    trippedSlots = {};
    state.phrasesSpoken += 1;
    if (isVoice) state.voiceBluffs += 1;

    // Если игрок не сбил пульс 124 BPM перед ответом на 4-м раунде — лёгкий штраф за дрожь в голосе
    if (beat.needsBreath && !breathCalmed) {
      adjustCover(-15);
    }
    setBpm(isVoice ? Math.max(68, state.bpm - 10) : Math.min(80, Math.max(70, state.bpm - 6)), { silent: true });

    // Герой произносит реплику по-английски
    currentSpeaker = {
      who: "alex_en",
      label: isVoice ? "ТЫ (ALEX FROST · ГОЛОС В МИКРОФОН)" : "ТЫ (ALEX FROST)",
      en: sentence,
      ru: "",
      kind: "normal"
    };
    refreshScenePane();
    await SND.say("alex_en", sentence);

    // Реакция доктора Клэр Беннетт
    currentCameraShot = beat.okShot;
    currentSpeaker = {
      who: "claire",
      label: "DR. CLAIRE BENNETT · RUBICON MEDBAY",
      en: beat.okEn,
      ru: ruOf(beat.okEn),
      kind: "normal"
    };
    refreshScenePane();
    await SND.say("claire", beat.okEn);
    await sleep(280);

    busyLock = false;
    if (state.beatIdx + 1 < DATA.DOCTOR_BEATS.length) {
      setupBeat(state.beatIdx + 1, true);
    } else {
      startAct3Heist();
    }
  }

  // ───────── АКТ 3: 45 СЕКУНД НА РУЧНУЮ ЗАЧИСТКУ ПЛАНШЕТА MedOS И СКРЫТИЕ СЛЕДОВ ─────────
  function startAct3Heist() {
    cleanupTimers();
    state.act = 3;
    state.adminUnlocked = true;
    state.selectingAuditReason = false;
    state.audioPurged = false;
    state.packetSynced = false;
    state.tracksCovered = false;
    state.kitTab = "medos";
    state.medSubTab = "night"; // Открываем экран, который оставила врач!
    heistSeconds = 45;
    currentCameraShot = "art/gn-heist-pad.jpg";
    saveState();

    SND.sfx("nfcUnlock");
    SND.playMusic("heist");
    renderTopBar();
    refreshScenePane();
    refreshKitPane();

    heistInterval = setInterval(() => {
      if (state.act !== 3) return;
      heistSeconds -= 1;
      const numEl = document.getElementById("heist-sec-num");
      const barEl = document.getElementById("heist-bar-fill");
      const distEl = document.getElementById("heist-doc-status");
      if (numEl) numEl.textContent = `${Math.max(0, heistSeconds)}с`;
      if (barEl) {
        barEl.style.width = `${Math.max(0, (heistSeconds / 45) * 100)}%`;
        barEl.classList.toggle("urgent", heistSeconds <= 12);
      }
      if (distEl) {
        distEl.textContent = heistSeconds > 26
          ? "ВРАЧ У ПОСТА МЕДСЕСТРЫ В КОРИДОРЕ"
          : heistSeconds > 10
          ? "НАЛИВАЕТ ВОДУ — ИДЁТ ОБРАТНО"
          : "ШАГИ У САМОЙ ДВЕРИ ПАЛАТЫ!";
      }
      if (heistSeconds <= 10 && heistSeconds > 0) SND.sfx("ekgBeep");
      if (heistSeconds <= 0) {
        finishAct3Heist();
      }
    }, 1000);
  }

  function renderAct3HeistSceneHTML() {
    const step1Done = state.audioPurged;
    const step2Done = state.packetSynced;
    const step3Done = state.packetSynced && state.medSubTab === "profile";

    return `
      <div class="camera-frame" style="background-image:url('art/gn-heist-pad.jpg')">
        <div class="cam-badge">
          <span class="cam-dot red"></span>
          <span id="heist-doc-status">ВРАЧ У ПОСТА МЕДСЕСТРЫ В КОРИДОРЕ</span>
        </div>

        <div class="heist-banner">
          <div class="hb-row">
            <span style="color:var(--amber)">ДО ВОЗВРАЩЕНИЯ ДОКТОРА БЕННЕТТ:</span>
            <span id="heist-sec-num" style="font-size:15px;color:#fff">${heistSeconds}с</span>
          </div>
          <div class="hb-track">
            <div class="hb-fill ${heistSeconds <= 12 ? "urgent" : ""}" id="heist-bar-fill" style="width:${(heistSeconds / 45) * 100}%"></div>
          </div>
        </div>
      </div>

      <div class="dialogue-console">
        <div class="speech-card mind">
          <div class="sp-head"><span>ДЕЙСТВУЙ РУКАМИ НА ПЛАНШЕТЕ MedOS СПРАВА!</span></div>
          <div class="sp-en" style="font-size:14px">
            Сессия врача открыта. Сделай всё чисто на самом терминале <b>AURA MedOS</b> в правой части экрана:
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;font-size:13px">
            <div style="color:${step1Done ? "var(--jade)" : "var(--paper)"}">
              ${step1Done ? "✓" : "1."} Удали запись <b>03:14</b> во вкладке <b>Night 03:14</b> и укажи безобидную причину для лога.
            </div>
            <div style="color:${step2Done ? "var(--jade)" : "var(--paper)"}">
              ${step2Done ? "✓" : "2."} Отправь чистый пакет выписки Артуру Вэнсу.
            </div>
            <div style="color:${step3Done ? "var(--jade)" : "var(--amber)"}">
              ${step3Done ? "✓" : "3."} <b>Скрой следы:</b> верни планшет на первую вкладку <b>1. Profile</b> до того, как врач войдёт!
            </div>
          </div>
        </div>

        ${(!state.receiptDestroyed || !state.blisterDisposed) ? `
          <div style="padding:9px 12px;background:rgba(239,68,68,0.12);border:1px solid var(--red);font-size:12px;color:#ffdada">
            Не забудь: во вкладке <b>«Вещи и Легенда»</b> ещё остались компрометирующие улики из кармана куртки!
          </div>
        ` : ""}
      </div>
    `;
  }

  async function finishAct3Heist() {
    if (heistInterval) { clearInterval(heistInterval); heistInterval = null; }
    busyLock = true;

    // Сценарий 1: игрок вообще не успел удалить файл 03:14 и отправить чистый пакет!
    if (!state.audioPurged || !state.packetSynced) {
      currentCameraShot = "art/gn-claire-alert.jpg";
      SND.sfx("warn");
      await SND.say("claire", DATA.HEIST_OUTCOMES.claireReturnTimeoutEn);
      busyLock = false;
      showCoverBlownModal("Полный отчёт вместе с записью твоей русской речи ушёл шефу безопасности Артуру Вэнсу.", () => {
        startAct3Heist();
      });
      return;
    }

    // Сценарий 2: файл стёрт, проверяем — вернул ли игрок планшет на вкладку Profile!
    state.tracksCovered = state.medSubTab === "profile";
    state.adminUnlocked = false;
    if (!state.tracksCovered) {
      adjustCover(-20);
      setBpm(98);
      currentCameraShot = "art/gn-claire-probe.jpg";
    } else {
      setBpm(72, { silent: true });
      currentCameraShot = "art/gn-claire-warm.jpg";
    }

    const retLine = state.tracksCovered
      ? DATA.HEIST_OUTCOMES.claireReturnCleanEn
      : DATA.HEIST_OUTCOMES.claireReturnSloppyEn;

    state.act = 4;
    vanceAnswered = false;
    currentSpeaker = {
      who: "claire",
      label: "DR. CLAIRE BENNETT · ВЫПИСКА ПОДПИСАНА",
      en: retLine,
      ru: ruOf(retLine),
      kind: state.tracksCovered ? "normal" : "trap"
    };
    saveState();
    SND.playMusic("room");
    renderTopBar();
    refreshScenePane();
    refreshKitPane();

    await SND.say("claire", retLine);
    busyLock = false;

    // Сразу после выписки начинает звонить смартфон Алекса — входящий от Артура Вэнса!
    state.kitTab = "phone";
    stopPhoneRing = SND.startPhoneRing();
    refreshScenePane();
    refreshKitPane();
  }

  // ───────── АКТ 4: ВХОДЯЩИЙ ЗВОНОК АРТУРА ВЭНСА НА СМАРТФОН ─────────
  function renderAct4VanceSceneHTML() {
    if (!vanceAnswered) {
      const sp = currentSpeaker || {
        who: "claire",
        label: "DR. CLAIRE BENNETT",
        en: DATA.HEIST_OUTCOMES.claireReturnCleanEn,
        ru: ruOf(DATA.HEIST_OUTCOMES.claireReturnCleanEn)
      };
      return `
        <div class="camera-frame" style="background-image:url('${esc(currentCameraShot)}')">
          <div class="cam-badge">
            <span class="cam-dot"></span>
            <span>08:20 AM · ВЫПИСКА · ВХОДЯЩИЙ НА ТВОЙ СМАРТФОН!</span>
          </div>
        </div>
        <div class="dialogue-console">
          <div class="speech-card">
            <div class="sp-head"><span>${esc(sp.label)}</span></div>
            <div class="sp-en">${enHTML(sp.en)}</div>
            ${prefs.showRuHints && sp.ru ? `<div class="sp-ru">${esc(sp.ru)}</div>` : ""}
          </div>
          <div style="padding:14px;background:var(--jade-dim);border:1.5px solid var(--jade);display:flex;justify-content:space-between;align-items:center;gap:12px">
            <span style="font-size:13.5px;font-weight:800;color:#d9fff0">
              Твой смартфон справа вибрирует: звонит директор безопасности <b>Arthur Vance</b>!
            </span>
            <button type="button" class="t-btn jade" data-answer-vance>Ответить Вэнсу →</button>
          </div>
        </div>
      `;
    }

    const sp = currentSpeaker || {
      who: "vance",
      label: "ARTHUR VANCE · DIRECTOR OF SECURITY",
      en: DATA.VANCE_CALL.openingEn,
      ru: ruOf(DATA.VANCE_CALL.openingEn)
    };

    return `
      <div class="camera-frame" style="background-image:url('art/gn-vance.jpg')">
        <div class="cam-badge">
          <span class="cam-dot"></span>
          <span>ЗАШИФРОВАННЫЙ ВЫЗОВ · ARTHUR VANCE (RUBICON SECURITY)</span>
        </div>
      </div>
      <div class="dialogue-console">
        <div class="speech-card">
          <div class="sp-head">
            <span>${esc(sp.label)}</span>
            <button type="button" data-replay-line="${esc(sp.who || "vance")}" data-replay-txt="${esc(sp.en)}" style="color:var(--cyan);font-size:10.5px">ПОВТОР</button>
          </div>
          <div class="sp-en">${enHTML(sp.en)}</div>
          ${prefs.showRuHints && sp.ru ? `<div class="sp-ru">${esc(sp.ru)}</div>` : ""}
        </div>

        ${renderBluffComposerHTML(
          "ФИНАЛЬНЫЙ ОТВЕТ ШЕФУ БЕЗОПАСНОСТИ ПЕРЕД ПОЛИГРАФОМ",
          "Ответь сухо и по-деловому, без нервной защиты и без попыток откосить от проверки.",
          DATA.VANCE_CALL.slots
        )}
      </div>
    `;
  }

  async function answerVanceCall() {
    if (vanceAnswered) return;
    if (stopPhoneRing) { stopPhoneRing(); stopPhoneRing = null; }
    SND.sfx("phoneUnlock");
    vanceAnswered = true;
    pickedSlots = [null, null];
    trippedSlots = {};
    trapFeedback = "";
    freeInputOpen = false;

    currentSpeaker = {
      who: "vance",
      label: "ARTHUR VANCE · DIRECTOR OF SECURITY",
      en: DATA.VANCE_CALL.openingEn,
      ru: ruOf(DATA.VANCE_CALL.openingEn),
      kind: "normal"
    };
    activePttToggle = () => toggleBluffVoice(DATA.VANCE_CALL.slots, () => submitVanceBluff(true));

    refreshScenePane();
    refreshKitPane();
    await SND.say("vance", DATA.VANCE_CALL.openingEn, { fx: "phone" });
  }

  async function submitVanceBluff(fromVoice = false) {
    if (busyLock) return;
    const sentence = getAssembledSentence(DATA.VANCE_CALL.slots);
    if (!sentence) return;

    busyLock = true;
    let hadTrap = false;
    DATA.VANCE_CALL.slots.forEach((sl, sIdx) => {
      const ch = sl.chips[pickedSlots[sIdx]];
      if (ch && !ch.ok) hadTrap = true;
    });

    state.phrasesSpoken += 1;
    if (fromVoice) state.voiceBluffs += 1;
    if (hadTrap) {
      adjustCover(-15);
      setBpm(96);
    } else {
      setBpm(72, { silent: true });
    }

    currentSpeaker = {
      who: "alex_en",
      label: "ТЫ (ALEX FROST)",
      en: sentence,
      ru: ""
    };
    refreshScenePane();
    await SND.say("alex_en", sentence);

    const vReply = hadTrap ? DATA.VANCE_CALL.replyTenseEn : DATA.VANCE_CALL.replyCleanEn;
    currentSpeaker = {
      who: "vance",
      label: "ARTHUR VANCE · КОНЕЦ СВЯЗИ",
      en: vReply,
      ru: ruOf(vReply)
    };
    refreshScenePane();
    await SND.say("vance", vReply, { fx: "phone" });
    await sleep(350);

    busyLock = false;
    showDebriefScreen();
  }

  // ───────── АКТ 5: ИТОГОВОЕ ДОСЬЕ СЦЕНЫ 1 ПЕРЕД ПОЛИГРАФОМ ─────────
  function showDebriefScreen() {
    cleanupTimers();
    state.act = 5;
    saveState();
    SND.playMusic("menu");
    renderTopBar();

    const pocketsClean = state.receiptDestroyed && state.blisterDisposed;
    const fullClean = state.audioPurged && state.tracksCovered && state.auditClean && pocketsClean && state.coverIntegrity >= 75;
    const words = Object.entries(state.vault || {});

    const rankTitle = fullClean
      ? "ЧИСТАЯ РАБОТА · ИДЕАЛЬНАЯ ЛЕГЕНДА"
      : state.coverIntegrity >= 55
      ? "ВЫШЕЛ ПОД ПРИКРЫТИЕМ · ОСТАЛИСЬ МЕЛКИЕ ЗАЦЕПКИ"
      : "НА ГРАНИ ПРОВАЛА · ВЭНС НАСТОРОЖЕ";

    const root = document.getElementById("app-root");
    root.innerHTML = `
      <section class="debrief-screen">
        <article class="debrief-card">
          <div class="issue-tag">ВЫПУСК 01 ЗАВЕРШЁН · ВПЕРЕДИ ЭТАЖ 8 (ПОЛИГРАФ ВЭНСА)</div>
          <h2 style="margin:0;font-size:28px;text-transform:uppercase">${esc(rankTitle)}</h2>

          <div class="db-grid">
            <div class="db-stat">
              <small>Прочность легенды</small>
              <b>${state.coverIntegrity}%</b>
            </div>
            <div class="db-stat">
              <small>Собрано фактов досье</small>
              <b>${state.knownCover.length} / ${DATA.COVER_SLOTS.length}</b>
            </div>
            <div class="db-stat">
              <small>Зачистка MedOS 03:14</small>
              <b style="color:${state.tracksCovered && state.auditClean ? "var(--jade)" : "var(--amber)"}">
                ${state.tracksCovered && state.auditClean ? "БЕЗ СЛЕДОВ ✓" : "ЗАМЕЧЕНО"}
              </b>
            </div>
            <div class="db-stat">
              <small>Улики в карманах к досмотру</small>
              <b style="color:${pocketsClean ? "var(--jade)" : "var(--red)"}">
                ${pocketsClean ? "КАРМАНЫ ЧИСТЫ ✓" : "ОСТАЛСЯ КОМПРОМАТ!"}
              </b>
            </div>
          </div>

          <div style="padding:13px 15px;background:var(--panel-mid);border-left:4px solid var(--cyan);font-size:13px;line-height:1.52;color:var(--text-soft)">
            <div>• <b>Блокатор памяти AMN-7 в крови:</b> ${state.peptideAnalyzed ? "обнаружен тобой в анализе сыворотки." : "остался нерасшифрованным во вкладке Labs."}</div>
            <div>• <b>Тайный снимок подвала Sector B:</b> ${state.knownCover.includes("secret") ? "найден в галерее смартфона (радио-модем + пароль NE_BUDI_...)." : "ты не заглянул в Photos смартфона."}</div>
            <div>• <b>Досмотр офицера Коула на 8-м этаже:</b> ${pocketsClean ? "мокрый чек 01:28 с Шоссе 9 и пустой блистер уничтожены вовремя." : "в куртке остались ночной чек или блистер — охрана Вэнса задаст вопросы!"}</div>
            <div>• <b>Английских реплик отыграно:</b> ${state.phrasesSpoken} (голосом через микрофон: ${state.voiceBluffs}). Пиковый пульс: ${state.peakBpm} BPM.</div>
          </div>

          ${words.length ? `
            <div>
              <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--muted);margin-bottom:7px">СЛОВА ИЗ ТВОЕГО СЛОВАРЯ (НАЖМИ ДЛЯ ПРОИЗНОШЕНИЯ):</div>
              <div style="display:flex;flex-wrap:wrap;gap:7px">
                ${words.slice(0, 14).map(([w, info]) => `
                  <button type="button" class="t-btn" data-say-word="${esc(w)}" style="text-transform:none;padding:6px 11px">
                    <b>${esc(w)}</b> <span style="color:var(--muted);font-weight:500">— ${esc(info.ru)}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          ` : ""}

          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button type="button" class="t-btn amber" data-menu="new" style="padding:12px 20px">Сыграть сцену ещё раз</button>
            <button type="button" class="t-btn" data-menu="back-cover" style="padding:12px 20px">На стол вещдоков (Меню)</button>
          </div>
        </article>
      </section>
    `;
  }

  // ───────── МОДАЛЬНЫЕ ОКНА (ПРОВАЛ ЛЕГЕНДЫ, СЛОВАРЬ, ГЛАВЫ, НАСТРОЙКИ) ─────────
  function openModal(html) {
    const bd = document.getElementById("modal-backdrop");
    bd.innerHTML = `<div class="modal-box">${html}</div>`;
    bd.hidden = false;
  }

  function closeModal() {
    const bd = document.getElementById("modal-backdrop");
    if (bd) bd.hidden = true;
  }

  function showCoverBlownModal(reasonRu, onRetry) {
    window._v4RetryFn = onRetry;
    openModal(`
      <div class="issue-tag" style="background:var(--red);color:#fff">ПРИКРЫТИЕ СОРВАНО · ТРЕВОГА MEDBAY</div>
      <h3 style="margin:0;font-size:22px">ОХРАНА RUBICON ВЫЗВАНА В ПАЛАТУ 204</h3>
      <p style="margin:0;font-size:13.5px;line-height:1.5;color:var(--text-soft)">${esc(reasonRu)}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">
        <button type="button" class="t-btn amber" data-retry-checkpoint>Откатить на контрольную точку →</button>
        <button type="button" class="t-btn" data-menu="new">Начать сцену с начала</button>
      </div>
    `);
  }

  function showChaptersModal() {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center">
        <b style="font-size:18px;text-transform:uppercase">Сезон «Слепая зона» · 6 Глав</b>
        <button type="button" class="t-btn" data-close-modal>Закрыть</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${DATA.CHAPTERS.map((ch) => `
          <div style="padding:10px 12px;background:var(--panel-mid);border:1px solid ${ch.active ? "var(--amber)" : "var(--line-subtle)"}">
            <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:800">
              <span>ГЛАВА ${esc(ch.n)} · ${esc(ch.title)}</span>
              <span style="color:${ch.active ? "var(--amber)" : "var(--muted)"};font-family:var(--font-mono);font-size:10.5px">
                ${ch.active ? "ДОСТУПНО" : "В РАЗРАБОТКЕ"}
              </span>
            </div>
            <div style="font-size:12px;color:var(--muted);margin-top:3px">${esc(ch.desc)}</div>
          </div>
        `).join("")}
      </div>
    `);
  }

  function showSettingsModal() {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center">
        <b style="font-size:18px;text-transform:uppercase">Настройки звука и подсказок</b>
        <button type="button" class="t-btn" data-close-modal>Закрыть</button>
      </div>
      <label style="display:flex;justify-content:space-between;align-items:center;font-size:13.5px">
        <span>Показывать русские переводы реплик и блоков</span>
        <input type="checkbox" id="chk-ru-hints" ${prefs.showRuHints ? "checked" : ""} />
      </label>
      <label style="display:flex;flex-direction:column;gap:4px;font-size:13px">
        <span>Громкость музыки: <b id="lbl-mvol">${Math.round(prefs.musicVol * 100)}%</b></span>
        <input type="range" id="rng-mvol" min="0" max="100" value="${Math.round(prefs.musicVol * 100)}" />
      </label>
      <label style="display:flex;flex-direction:column;gap:4px;font-size:13px">
        <span>Громкость голосов: <b id="lbl-vvol">${Math.round(prefs.voiceVol * 100)}%</b></span>
        <input type="range" id="rng-vvol" min="0" max="100" value="${Math.round(prefs.voiceVol * 100)}" />
      </label>
    `);

    const chk = document.getElementById("chk-ru-hints");
    if (chk) chk.onchange = () => {
      prefs.showRuHints = chk.checked;
      savePrefs();
      if (state.act === 0) showMenu();
      else { refreshScenePane(); refreshKitPane(); }
    };
    const rm = document.getElementById("rng-mvol");
    if (rm) rm.oninput = () => {
      prefs.musicVol = Number(rm.value) / 100;
      document.getElementById("lbl-mvol").textContent = `${rm.value}%`;
      savePrefs();
    };
    const rv = document.getElementById("rng-vvol");
    if (rv) rv.oninput = () => {
      prefs.voiceVol = Number(rv.value) / 100;
      document.getElementById("lbl-vvol").textContent = `${rv.value}%`;
      savePrefs();
    };
  }

  function showVaultModal() {
    const entries = Object.entries(state.vault || {});
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center">
        <b style="font-size:18px;text-transform:uppercase">Твой английский словарь (${entries.length})</b>
        <button type="button" class="t-btn" data-close-modal>Закрыть</button>
      </div>
      ${entries.length ? `
        <div style="display:flex;flex-wrap:wrap;gap:7px">
          ${entries.map(([w, info]) => `
            <button type="button" class="t-btn" data-say-word="${esc(w)}" style="text-transform:none;padding:6px 11px">
              <b>${esc(w)}</b> <span style="color:var(--muted)">— ${esc(info.ru)}</span>
            </button>
          `).join("")}
        </div>
      ` : `<div style="font-size:13px;color:var(--muted)">Нажимай на любые английские слова в репликах, чатах телефона или медкарте, чтобы услышать произношение и сохранить их сюда.</div>`}
    `);
  }

  // ───────── ОБРАБОТКА ВВОДА PIN-КОДА СМАРТФОНА ─────────
  function pressPinKey(k) {
    if (state.phoneUnlocked) return;
    SND.sfx("pinTap");
    pinError = false;
    if (k === "CLR") {
      pinBuffer = "";
    } else if (k === "←") {
      pinBuffer = pinBuffer.slice(0, -1);
    } else if (/^\d$/.test(k) && pinBuffer.length < 4) {
      pinBuffer += k;
      if (pinBuffer.length === 4) {
        if (pinBuffer === DATA.PHONE_DATA.pin) {
          pinBuffer = "";
          state.phoneUnlocked = true;
          SND.sfx("phoneUnlock");
          // Открытие первого чата Кевина сразу даёт доступ к фактам при чтении
          const firstChat = DATA.PHONE_DATA.messages[0];
          if (firstChat?.coverUnlock) unlockCoverSlots(firstChat.coverUnlock);
          saveState();
          refreshKitPane();
          refreshScenePane();
          triggerThought("phone_open");
          return;
        } else {
          state.pinFailures += 1;
          pinError = true;
          pinBuffer = "";
          SND.sfx("phoneErr");
          saveState();
        }
      }
    }
    refreshKitPane();
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. ЕДИНЫЙ ДЕЛЕГИРОВАННЫЙ ОБРАБОТЧИК КЛИКОВ И КЛАВИАТУРЫ
  // ═══════════════════════════════════════════════════════════════════════════
  document.addEventListener("click", async (e) => {
    // Произношение отдельного слова
    const sayW = e.target.closest("[data-say-word]");
    if (sayW) {
      e.stopPropagation();
      SND.sayWord(sayW.dataset.sayWord);
      return;
    }

    // Клик по любому английскому слову (.ew) — кроме клика внутри чипа конструктора или кнопки действия
    const ew = e.target.closest(".ew");
    if (ew && !ew.closest(".bc-chip") && !ew.closest(".med-row")) {
      e.stopPropagation();
      showWordPop(ew, ew.dataset.ew);
      return;
    }
    if (!e.target.closest("#word-pop")) hideWordPop();

    // Модалка
    if (e.target.closest("[data-close-modal]") || e.target.id === "modal-backdrop") {
      closeModal();
      return;
    }
    if (e.target.closest("[data-retry-checkpoint]")) {
      closeModal();
      if (typeof window._v4RetryFn === "function") window._v4RetryFn();
      return;
    }

    // Кнопки меню
    const menuBtn = e.target.closest("[data-menu]");
    if (menuBtn) {
      SND.sfx("click");
      closeModal();
      const act = menuBtn.dataset.menu;
      if (act === "new") startNewRun();
      else if (act === "resume") {
        const ra = Number(menuBtn.dataset.resumeAct || 1);
        state.act = ra;
        SND.playMusic(ra === 3 ? "heist" : "room");
        mountSplitConsole();
        if (ra === 2) setupBeat(state.beatIdx || 0, true);
        else if (ra === 3) startAct3Heist();
        else if (ra === 4) { vanceAnswered = false; refreshScenePane(); refreshKitPane(); }
      } else if (act === "chapters") showChaptersModal();
      else if (act === "settings") showSettingsModal();
      else if (act === "back-cover") showMenu();
      return;
    }

    // Верхняя панель
    const topBtn = e.target.closest("[data-top]");
    if (topBtn) {
      SND.sfx("click");
      const a = topBtn.dataset.top;
      if (a === "vault") showVaultModal();
      else if (a === "mute") { prefs.muted = !prefs.muted; savePrefs(); renderTopBar(); }
      else if (a === "menu") showMenu();
      return;
    }

    // Переключение 3 гаджетов правой панели
    const kitBtn = e.target.closest("[data-kit-tab]");
    if (kitBtn) {
      SND.sfx("click");
      state.kitTab = kitBtn.dataset.kitTab;
      saveState();
      refreshKitPane();
      return;
    }

    // ─── ДЕЙСТВИЯ В MedOS ───
    const medSub = e.target.closest("[data-med-sub]");
    if (medSub) {
      SND.sfx("click");
      state.medSubTab = medSub.dataset.medSub;
      if (state.act === 3 && state.packetSynced && state.medSubTab === "profile") {
        state.tracksCovered = true;
      }
      saveState();
      refreshKitPane();
      if (state.act === 3) refreshScenePane();
      return;
    }

    const medPin = e.target.closest("[data-med-pin]");
    if (medPin) {
      const k = medPin.dataset.medPin;
      if (k === "identity") unlockCoverSlots(["identity"]);
      else if (k === "hometown") unlockCoverSlots(["hometown"]);
      else SND.sfx("click");
      triggerThought("profile");
      refreshKitPane();
      if (state.act === 1) refreshScenePane();
      return;
    }

    if (e.target.closest("[data-med-analyze]")) {
      SND.sfx("nfcUnlock");
      state.peptideAnalyzed = true;
      saveState();
      refreshKitPane();
      triggerThought("peptide");
      return;
    }

    if (e.target.closest("[data-med-play-night]")) {
      SND.sfx("click");
      state.nightAudioPlayed = true;
      saveState();
      refreshKitPane();
      await SND.say("alex_whisper", DATA.NIGHT_WHISPER);
      return;
    }

    if (e.target.closest("[data-med-delete]")) {
      if (!state.adminUnlocked) {
        SND.sfx("warn");
        triggerThought("night_locked");
        return;
      }
      SND.sfx("click");
      state.selectingAuditReason = true;
      refreshKitPane();
      return;
    }

    const auditPick = e.target.closest("[data-audit-pick]");
    if (auditPick) {
      const ar = DATA.AUDIT_REASONS.find((x) => x.id === auditPick.dataset.auditPick);
      if (ar) {
        state.selectingAuditReason = false;
        state.audioPurged = true;
        state.auditClean = Boolean(ar.clean);
        if (!ar.clean) adjustCover(-15);
        SND.sfx("purge");
        saveState();
        refreshKitPane();
        refreshScenePane();
      }
      return;
    }

    if (e.target.closest("[data-med-sync-clean]")) {
      state.packetSynced = true;
      SND.sfx("nfcUnlock");
      saveState();
      refreshKitPane();
      refreshScenePane();
      SND.say("aura", DATA.HEIST_OUTCOMES.systemPurgedEn);
      return;
    }

    if (e.target.closest("[data-heist-finish-early]")) {
      SND.sfx("click");
      finishAct3Heist();
      return;
    }

    // ─── ДЕЙСТВИЯ В СМАРТФОНЕ ───
    const pinKey = e.target.closest("[data-pin-key]");
    if (pinKey) {
      pressPinKey(pinKey.dataset.pinKey);
      return;
    }
    if (e.target.closest("[data-pin-hint]")) {
      SND.sfx("click");
      state.kitTab = "tray";
      state.badgeFlipped = true;
      unlockCoverSlots(["project"]);
      saveState();
      refreshKitPane();
      triggerThought("badge_pin");
      return;
    }

    const phApp = e.target.closest("[data-ph-app]");
    if (phApp) {
      SND.sfx("click");
      state.phoneApp = phApp.dataset.phApp;
      saveState();
      refreshKitPane();
      return;
    }

    const chatBtn = e.target.closest("[data-chat-id]");
    if (chatBtn) {
      SND.sfx("click");
      state.activeChatId = chatBtn.dataset.chatId;
      const chat = DATA.PHONE_DATA.messages.find((m) => m.id === state.activeChatId);
      if (chat?.coverUnlock) unlockCoverSlots(chat.coverUnlock);
      if (chat?.thoughtKey) triggerThought(chat.thoughtKey);
      saveState();
      refreshKitPane();
      if (state.act === 1) refreshScenePane();
      return;
    }

    const phInspect = e.target.closest("[data-photo-inspect]");
    if (phInspect) {
      const ph = DATA.PHONE_DATA.photos.find((p) => p.id === phInspect.dataset.photoInspect);
      if (ph?.coverUnlock) unlockCoverSlots(ph.coverUnlock);
      if (ph?.thoughtKey) triggerThought(ph.thoughtKey);
      refreshKitPane();
      if (state.act === 1) refreshScenePane();
      return;
    }

    if (e.target.closest("[data-answer-vance]")) {
      answerVanceCall();
      return;
    }

    // ─── ДЕЙСТВИЯ ВО ВКЛАДКЕ «ВЕЩИ И ЛЕГЕНДА» ───
    if (e.target.closest("[data-flip-badge]")) {
      state.badgeFlipped = !state.badgeFlipped;
      SND.sfx("cardFlip");
      unlockCoverSlots(["project"]);
      if (state.badgeFlipped) triggerThought("badge_pin");
      saveState();
      refreshKitPane();
      if (state.act === 1) refreshScenePane();
      return;
    }

    if (e.target.closest("[data-destroy-receipt]")) {
      state.receiptDestroyed = true;
      SND.sfx("paperTear");
      triggerThought("shred_receipt");
      saveState();
      refreshKitPane();
      if (state.act === 1 || state.act === 3) refreshScenePane();
      return;
    }

    if (e.target.closest("[data-dispose-blister]")) {
      state.blisterDisposed = true;
      SND.sfx("trash");
      triggerThought("trash_blister");
      saveState();
      refreshKitPane();
      if (state.act === 1 || state.act === 3) refreshScenePane();
      return;
    }

    const sayCov = e.target.closest("[data-say-cover]");
    if (sayCov) {
      SND.say("alex_en", sayCov.dataset.sayCover);
      return;
    }

    // ─── ДЕЙСТВИЯ ЛЕВОЙ СЦЕНЫ И КОНСТРУКТОРА БЛЕФА ───
    if (e.target.closest("[data-start-doctor]")) {
      SND.sfx("click");
      enterAct2Doctor(0);
      return;
    }

    const rep = e.target.closest("[data-replay-line]");
    if (rep && !busyLock) {
      SND.say(rep.dataset.replayLine, rep.dataset.replayTxt);
      return;
    }

    if (e.target.closest("[data-calm-breath]")) {
      attemptCalmBreath();
      return;
    }

    if (e.target.closest("[data-toggle-free]")) {
      SND.sfx("click");
      freeInputOpen = !freeInputOpen;
      refreshScenePane();
      const inp = document.getElementById("free-bluff-input");
      if (inp) inp.focus();
      return;
    }

    const chipBtn = e.target.closest(".bc-chip[data-slot]");
    if (chipBtn && !busyLock) {
      const sIdx = Number(chipBtn.dataset.slot);
      const cIdx = Number(chipBtn.dataset.chip);
      pickedSlots[sIdx] = cIdx;
      delete trippedSlots[sIdx];
      SND.sfx("click");
      refreshScenePane();
      return;
    }

    if (e.target.closest("[data-preview-listen]") && !busyLock) {
      const slots = state.act === 4 ? DATA.VANCE_CALL.slots : DATA.DOCTOR_BEATS[state.beatIdx]?.slots;
      const asm = slots ? getAssembledSentence(slots) : "";
      if (asm) SND.say("alex_en", asm);
      return;
    }

    if (e.target.closest("[data-submit-bluff]") && !busyLock) {
      SND.sfx("click");
      submitSlotBluff(false);
      return;
    }

    if (e.target.closest("[data-ptt-bluff]") && activePttToggle) {
      activePttToggle();
      return;
    }
  });

  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "free-bluff-form") {
      e.preventDefault();
      const inp = document.getElementById("free-bluff-input");
      const val = inp ? inp.value.trim() : "";
      if (!val || busyLock) return;
      if (state.act === 2) {
        submitFreeOrVoiceBluff(DATA.DOCTOR_BEATS[state.beatIdx], val, false);
      } else if (state.act === 4) {
        pickedSlots = [0, 0];
        submitVanceBluff(false);
      }
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;

    if (e.key === "Escape") {
      const bd = document.getElementById("modal-backdrop");
      if (bd && !bd.hidden) { closeModal(); return; }
      if (state.act !== 0) showMenu();
      return;
    }

    // Ввод PIN-кода с клавиатуры, если открыт заблокированный смартфон
    if (state.act > 0 && state.kitTab === "phone" && !state.phoneUnlocked) {
      if (/^\d$/.test(e.key)) { pressPinKey(e.key); return; }
      if (e.key === "Backspace") { pressPinKey("←"); return; }
    }

    // Голосовой Push-to-Talk по пробелу
    if (e.code === "Space" && !e.repeat && activePttToggle && (state.act === 2 || (state.act === 4 && vanceAnswered))) {
      const bd = document.getElementById("modal-backdrop");
      if (bd && !bd.hidden) return;
      e.preventDefault();
      activePttToggle();
    }
  });

  window.addEventListener("DOMContentLoaded", () => {
    SND.loadSettings(prefs);
    startEkgLoop();
    showMenu();
  });
})();
