// ═══════════════════════════════════════════════════════════════════════════
// ИНЕЙ (v2 Cinematic Thriller Edition) — Главный движок (Frameless AAA UI)
// ═══════════════════════════════════════════════════════════════════════════

(() => {
  const DATA = window.INEY_DATA;
  const SND = window.SoundV2;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const SAVE_KEY = "iney-v3-save";
  const PREF_KEY = "iney-v3-prefs";

  function loadPrefs() {
    try {
      return Object.assign(
        { showRuHints: true, musicVol: 0.44, voiceVol: 1.0, sfxVol: 0.68, muted: false },
        JSON.parse(localStorage.getItem(PREF_KEY) || "{}")
      );
    } catch {
      return { showRuHints: true, musicVol: 0.44, voiceVol: 1.0, sfxVol: 0.68, muted: false };
    }
  }

  function savePrefs() {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch {}
    SND.loadSettings(prefs);
  }

  function freshState() {
    return {
      act: 0, // 0=menu, 1=room, 2=doctor, 3=heist, 4=vance, 5=debrief
      beatIdx: 0,
      bpm: 72,
      peakBpm: 72,
      minBpm: 72,
      scannedNodes: [],
      coverKnown: false,
      threatKnown: false,
      threatPurged: false,
      styles: { irony: 0, calm: 0, tactical: 0 },
      voiceCount: 0,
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
  let sceneToken = { id: 0, dead: false };
  let bgSlot = "a";
  let currentBgUrl = "";
  let stopMicTest = null;
  let activeVoiceHandler = null; // Для клавиши Пробел (Push-to-Talk)

  // ───────── ПЛАВНАЯ СМЕНА КАДРА 35MM И ЧАСТИЦЫ СВЕТА ─────────
  function setShot(url, { waking = false } = {}) {
    if (!url) return;
    if (url === currentBgUrl && !waking) return;
    currentBgUrl = url;
    const nextId = bgSlot === "a" ? "bg-b" : "bg-a";
    const prevId = bgSlot === "a" ? "bg-a" : "bg-b";
    bgSlot = bgSlot === "a" ? "b" : "a";
    const nextEl = document.getElementById(nextId);
    const prevEl = document.getElementById(prevId);
    if (!nextEl || !prevEl) return;
    nextEl.style.backgroundImage = `url("${url}")`;
    nextEl.classList.toggle("waking", waking);
    nextEl.classList.add("active");
    prevEl.classList.remove("active");
    if (waking) setTimeout(() => nextEl.classList.remove("waking"), 180);
  }

  function initDustCanvas() {
    const ambCv = document.getElementById("ambient-canvas");
    if (!ambCv) return;
    const cx = ambCv.getContext("2d");
    const resize = () => {
      ambCv.width = window.innerWidth;
      ambCv.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: 22 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.8 + Math.random() * 1.4,
      vx: 0.08 + Math.random() * 0.16,
      vy: -0.05 - Math.random() * 0.12,
      a: 0.12 + Math.random() * 0.25,
      ph: Math.random() * 6.28
    }));

    const tick = (t) => {
      cx.clearRect(0, 0, ambCv.width, ambCv.height);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x > ambCv.width + 8) m.x = -8;
        if (m.y < -8) m.y = ambCv.height + 8;
        const alpha = m.a * (0.6 + 0.4 * Math.sin(t * 0.0014 + m.ph));
        cx.fillStyle = `rgba(210, 228, 248, ${alpha.toFixed(3)})`;
        cx.beginPath();
        cx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        cx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ───────── КЛИКАБЕЛЬНЫЙ ТЕКСТ И СЛОВАРЬ АГЕНТА ─────────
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
    const basic = {
      i: "я", "i'm": "я (I am)", "i'll": "я сейчас / буду", "i've": "я уже",
      you: "ты, вы", your: "твой, ваш", my: "мой, моя", me: "мне, меня",
      we: "мы", our: "наш", is: "есть", are: "есть", was: "был", were: "были",
      the: "опред. артикль", a: "артикль", an: "артикль", and: "и", or: "или",
      to: "к, в, чтобы", in: "в", on: "на", at: "в, у", from: "из, от",
      for: "для, за", with: "с", of: "из", that: "этот, тот, что", this: "этот",
      it: "это", how: "как", what: "что, какой", who: "кто", did: "вспом. глагол прош. вр.",
      do: "делать", can: "мочь", could: "можно ли, мог бы", not: "не", no: "нет",
      yes: "да", now: "сейчас", just: "только, просто", all: "все, всё",
      good: "хорошо", go: "идти", see: "увидеть(ся)", right: "прямо; верно",
      here: "здесь", "here's": "вот", looks: "похоже", like: "как",
      already: "уже", tell: "скажи", give: "дай, назови", one: "один",
      half: "половина", some: "немного", any: "какой-нибудь", sure: "конечно",
      yet: "пока ещё", back: "назад, вернусь", down: "вниз, дальше по",
      out: "конец связи", mr: "мистер", "that's": "это", "doesn't": "не",
      "don't": "не", today: "сегодня", take: "воспринимать, брать"
    };
    if (basic[clean]) return [clean, basic[clean]];
    return [clean, "нажми для озвучки"];
  }

  function enHTML(text, { wordIndexAttr = false } = {}) {
    const str = String(text || "");
    const tokens = [];
    let i = 0;
    let wOrd = 0;
    const lower = str.toLowerCase();
    while (i < str.length) {
      let matchedPhrase = null;
      if (!wordIndexAttr) {
        for (const ph of MULTI_PHRASES) {
          if (lower.startsWith(ph, i)) {
            const beforeOk = i === 0 || !/[a-z]/i.test(str[i - 1]);
            const afterIdx = i + ph.length;
            const afterOk = afterIdx >= str.length || !/[a-z]/i.test(str[afterIdx]);
            if (beforeOk && afterOk) {
              matchedPhrase = str.slice(i, afterIdx);
              break;
            }
          }
        }
      }
      if (matchedPhrase) {
        tokens.push(`<span class="ew" data-ew="${esc(matchedPhrase)}">${esc(matchedPhrase)}</span>`);
        i += matchedPhrase.length;
        continue;
      }
      const m = str.slice(i).match(/^[A-Za-z0-9][A-Za-z0-9'’-]*|[0-9]+/);
      if (m) {
        const w = m[0];
        const normW = w.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]/g, "");
        const extra = wordIndexAttr ? ` data-kw="${esc(normW)}" data-ki="${wOrd++}"` : "";
        tokens.push(`<span class="ew"${extra} data-ew="${esc(w)}">${esc(w)}</span>`);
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
      renderHud();
    }

    pop.innerHTML = `
      <b><span>${esc(rawWord)}</span><button type="button" class="sub-ctrl-link" data-say-word="${esc(rawWord)}" style="color:var(--cyan)">AUDIO</button></b>
      <span>${esc(ru)}</span>
    `;
    pop.hidden = false;
    const r = targetEl.getBoundingClientRect();
    const pw = Math.min(260, pop.offsetWidth || 180);
    const left = Math.max(12, Math.min(window.innerWidth - pw - 12, r.left + r.width / 2 - pw / 2));
    const top = r.top > 88 ? r.top - (pop.offsetHeight || 56) - 8 : r.bottom + 8;
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  function hideWordPop() {
    const pop = document.getElementById("word-pop");
    if (pop) pop.hidden = true;
  }

  // ───────── ВЕРХНЯЯ СТРОКА ТЕЛЕМЕТРИИ ЛЕГЕНДЫ И ПУЛЬСА ─────────
  function setBpm(val, { silent = false } = {}) {
    const next = Math.max(62, Math.min(145, Math.round(val)));
    const wasSpike = state.bpm >= 106;
    state.bpm = next;
    state.peakBpm = Math.max(state.peakBpm || 72, next);
    state.minBpm = Math.min(state.minBpm || 72, next);
    saveState();

    const isSpike = next >= 106;
    const vig = document.getElementById("pulse-vignette");
    if (vig) vig.classList.toggle("spike", isSpike);
    if (isSpike && !wasSpike && !silent) SND.sfx("bpmSpike");
    renderHud();
  }

  function renderHud() {
    const hud = document.getElementById("top-hud");
    if (!hud) return;
    if (state.act === 0) {
      hud.hidden = true;
      return;
    }
    hud.hidden = false;
    const vCount = Object.keys(state.vault || {}).length;
    const pCls = state.bpm >= 106 ? "spike" : state.bpm >= 85 ? "elevated" : "";

    const idVal = state.coverKnown ? `<b>ALEX FROST</b>` : `<b class="unknown">[ НЕИЗВЕСТНО ]</b>`;
    const roleVal = state.coverKnown ? `<b>RUBICON · AI SECURITY</b>` : `<b class="unknown">[ НЕИЗВЕСТНО ]</b>`;
    const origVal = state.coverKnown ? `<b>COLUMBUS, OHIO</b>` : `<b class="unknown">[ НЕИЗВЕСТНО ]</b>`;

    let threatHtml = "";
    if (state.threatPurged) {
      threatHtml = `<span class="tele-sep">//</span><span class="tele-item clean">LOG 03:14: <b>СТЁРТ</b></span>`;
    } else if (state.threatKnown) {
      threatHtml = `<span class="tele-sep">//</span><span class="tele-item threat">LOG 03:14: <b>УГРОЗА ОТПРАВКИ</b></span>`;
    }

    hud.innerHTML = `
      <div class="telemetry-left">
        <span class="tele-dot"></span>
        <span class="tele-item">ID: ${idVal}</span>
        <span class="tele-sep">//</span>
        <span class="tele-item">ROLE: ${roleVal}</span>
        <span class="tele-sep">//</span>
        <span class="tele-item">ORIGIN: ${origVal}</span>
        ${threatHtml}
      </div>

      <div class="telemetry-right">
        <div class="pulse-readout ${pCls}" title="Пульс оперативника">
          <svg class="pulse-svg" viewBox="0 0 68 20" aria-hidden="true">
            <path d="M0 11 H16 L21 4 L26 17 L32 2 L38 18 L43 11 H68" />
          </svg>
          <span class="pulse-num">${state.bpm}</span>
          <span>BPM</span>
        </div>

        <button type="button" class="hud-link" data-hud="vault">СЛОВАРЬ [${vCount}]</button>
        <button type="button" class="hud-link" data-hud="mute">${prefs.muted ? "ЗВУК: ВЫКЛ" : "ЗВУК: ВКЛ"}</button>
        <button type="button" class="hud-link" data-hud="menu">МЕНЮ</button>
      </div>
    `;
  }

  // ───────── МОДАЛЬНЫЕ ЛИСТЫ (СЛОВАРЬ, ГЛАВЫ, ЗВУК И МИКРОФОН) ─────────
  function openModal(html) {
    const bd = document.getElementById("modal-backdrop");
    if (!bd) return;
    bd.innerHTML = `<div class="modal-sheet">${html}</div>`;
    bd.hidden = false;
  }

  function closeModal() {
    if (stopMicTest) { stopMicTest(); stopMicTest = null; }
    const bd = document.getElementById("modal-backdrop");
    if (bd) { bd.hidden = true; bd.innerHTML = ""; }
  }

  function showVaultModal() {
    const entries = Object.entries(state.vault || {});
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <div>
          <div class="macro-code">OPERATIVE LEXICON // ЛИЧНЫЙ АРХИВ</div>
          <h3 class="macro-title">Сохранённые слова (${entries.length})</h3>
        </div>
        <button type="button" class="hud-link" data-modal-close>ЗАКРЫТЬ [ESC]</button>
      </div>
      <p style="margin:0;font-size:13.5px;color:var(--ink-dim)">
        Нажимай на любое английское слово в субтитрах или документах — оно переводится и добавляется в архив с озвучкой.
      </p>
      ${entries.length ? `
        <div class="lexicon-grid">
          ${entries.map(([w, info]) => `
            <button type="button" class="lexicon-card" data-say-word="${esc(w)}">
              <b>${esc(w)}</b>
              <span>${esc(info.ru)}</span>
            </button>
          `).join("")}
        </div>
      ` : `
        <div style="padding:24px;border:1px solid var(--line);color:var(--ink-dim);font-size:13.5px">
          Архив пока пуст. Нажмите на любое английское слово во время сцены.
        </div>
      `}
    `);
  }

  function showChaptersModal() {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <div>
          <div class="macro-code">PROTOCOL AURORA // СТРУКТУРА СЕЗОНА</div>
          <h3 class="macro-title">Шесть глав операции</h3>
        </div>
        <button type="button" class="hud-link" data-modal-close>ЗАКРЫТЬ [ESC]</button>
      </div>
      <div style="display:grid;gap:8px">
        ${DATA.CHAPTERS.map((ch) => `
          <div style="padding:13px 16px;border-left:2px solid ${ch.active ? "var(--brass)" : "var(--line)"};background:rgba(255,255,255,0.025);display:flex;justify-content:space-between;align-items:center;gap:14px;opacity:${ch.active ? "1" : "0.5"}">
            <div>
              <div style="font-family:var(--font-mono);font-size:10.5px;letter-spacing:0.14em;color:${ch.active ? "var(--brass)" : "var(--ink-dim)"}">ГЛАВА ${ch.n}</div>
              <b style="font-size:15.5px;font-weight:600">${esc(ch.title)}</b>
              <div style="font-size:12.5px;color:var(--ink-dim)">${esc(ch.sub)}</div>
            </div>
            ${ch.active ? `<button type="button" class="tactical-btn brass" data-start-fresh>НАЧАТЬ</button>` : `<span style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-dim)">ЗАКРЫТО</span>`}
          </div>
        `).join("")}
      </div>
    `);
  }

  function showAudioModal() {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <div>
          <div class="macro-code">AUDIO & SPEECH // НАСТРОЙКИ</div>
          <h3 class="macro-title">Звук, микрофон и подсказки</h3>
        </div>
        <button type="button" class="hud-link" data-modal-close>ЗАКРЫТЬ [ESC]</button>
      </div>

      <div style="padding:14px 16px;border:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:14px">
        <div>
          <div style="font-family:var(--font-mono);font-size:11px;color:var(--cyan-bright)" id="mtest-head">ПРОВЕРКА МИКРОФОНА (PUSH-TO-TALK)</div>
          <div style="font-size:12.5px;color:var(--ink-dim);margin-top:2px" id="mtest-sub">Во время диалогов удерживайте ПРОБЕЛ, чтобы говорить по-английски</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <div id="mtest-meter" style="width:72px;height:6px;background:rgba(255,255,255,0.1);overflow:hidden" hidden>
            <div id="mtest-fill" style="height:100%;width:4%;background:var(--mint);transition:width 0.06s"></div>
          </div>
          <button type="button" class="tactical-btn" id="btn-run-mtest">ТЕСТ</button>
        </div>
      </div>

      <label style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border:1px solid var(--line);cursor:pointer">
        <div>
          <b style="display:block;font-size:14px;font-weight:500">Показывать подстрочный перевод вариантов</b>
          <span style="font-size:12px;color:var(--ink-dim)">Отключите для режима полного погружения</span>
        </div>
        <input type="checkbox" id="opt-ru" ${prefs.showRuHints ? "checked" : ""} style="width:17px;height:17px">
      </label>

      <label style="display:grid;gap:6px;padding:12px 16px;border:1px solid var(--line);font-size:13px">
        <span>Громкость саундтрека: <b id="val-mvol">${Math.round(prefs.musicVol * 100)}%</b></span>
        <input type="range" id="opt-mvol" min="0" max="1" step="0.05" value="${prefs.musicVol}">
      </label>

      <label style="display:grid;gap:6px;padding:12px 16px;border:1px solid var(--line);font-size:13px">
        <span>Громкость голосов: <b id="val-vvol">${Math.round(prefs.voiceVol * 100)}%</b></span>
        <input type="range" id="opt-vvol" min="0" max="1" step="0.05" value="${prefs.voiceVol}">
      </label>

      <div style="display:flex;justify-content:space-between">
        <button type="button" class="tactical-btn" data-wipe-save style="color:var(--crimson);border-color:rgba(239,68,68,0.35)">СБРОСИТЬ ПРОГРЕСС</button>
        <button type="button" class="tactical-btn brass" data-modal-close>ГОТОВО</button>
      </div>
    `);

    const sheet = $(".modal-sheet");
    if (!sheet) return;
    sheet.addEventListener("input", () => {
      const r = $("#opt-ru", sheet);
      const m = $("#opt-mvol", sheet);
      const v = $("#opt-vvol", sheet);
      if (r) prefs.showRuHints = r.checked;
      if (m) { prefs.musicVol = Number(m.value); $("#val-mvol", sheet).textContent = Math.round(prefs.musicVol * 100) + "%"; }
      if (v) { prefs.voiceVol = Number(v.value); $("#val-vvol", sheet).textContent = Math.round(prefs.voiceVol * 100) + "%"; }
      savePrefs();
    });

    const tBtn = $("#btn-run-mtest", sheet);
    if (tBtn) {
      tBtn.onclick = async () => {
        if (stopMicTest) {
          stopMicTest();
          stopMicTest = null;
          tBtn.textContent = "ТЕСТ";
          $("#mtest-meter", sheet).hidden = true;
          $("#mtest-head", sheet).textContent = "МИКРОФОН ГОТОВ";
          return;
        }
        try {
          $("#mtest-meter", sheet).hidden = false;
          tBtn.textContent = "СТОП";
          $("#mtest-head", sheet).textContent = "ГОВОРИТЕ В МИКРОФОН…";
          const fill = $("#mtest-fill", sheet);
          stopMicTest = await SND.runMicMeterTest((lvl) => {
            if (fill) fill.style.width = Math.max(5, Math.round(lvl * 100)) + "%";
          });
        } catch {
          $("#mtest-head", sheet).textContent = "МИКРОФОН НЕ ОБНАРУЖЕН";
          $("#mtest-sub", sheet).textContent = "Доступны выбор реплик, сборка из слов и ввод с клавиатуры";
        }
      };
    }
  }

  function newToken() {
    sceneToken.dead = true;
    sceneToken = { id: sceneToken.id + 1, dead: false };
    activeVoiceHandler = null;
    SND.stopVoice();
    SND.stopListening();
    hideWordPop();
    return sceneToken;
  }

  // ───────── ЭКРАН 0: FRAMELESS AAA MAIN MENU ─────────
  function showMenu() {
    newToken();
    const resumeAct = state.act >= 1 && state.act <= 4 ? state.act : (state.scannedNodes.length > 0 && !state.threatPurged ? 1 : 0);
    state.act = 0;
    renderHud();
    setShot("art/cine-menu.jpg");
    SND.playMusic("menu");

    const vCount = Object.keys(state.vault || {}).length;
    const stage = document.getElementById("stage");
    stage.innerHTML = `
      <section class="aaa-menu">
        <div class="aaa-menu-top">
          <span class="tele-dot"></span>
          <span>RUBICON CORP  //  OHIO FACILITY  //  SECTOR B</span>
        </div>

        <div class="aaa-menu-center">
          <div>
            <div class="aaa-brand-eyebrow">ПОЗЫВНОЙ · CODENAME FROST</div>
            <h1 class="aaa-brand-title">ИНЕЙ</h1>
            <p class="aaa-brand-sub">Шпионский триллер · Разговорный английский</p>
          </div>

          <nav class="aaa-nav">
            ${resumeAct ? `
              <button type="button" class="aaa-nav-item primary" data-mnav="resume" data-act="${resumeAct}">
                <div class="aaa-nav-left"><span class="aaa-nav-idx">01</span><span class="aaa-nav-label">ПРОДОЛЖИТЬ</span></div>
                <span class="aaa-nav-meta">ПАЛАТА 204</span>
              </button>
              <button type="button" class="aaa-nav-item" data-mnav="new">
                <div class="aaa-nav-left"><span class="aaa-nav-idx">02</span><span class="aaa-nav-label">НОВАЯ ОПЕРАЦИЯ</span></div>
                <span class="aaa-nav-meta">ГЛАВА I</span>
              </button>
            ` : `
              <button type="button" class="aaa-nav-item primary" data-mnav="new">
                <div class="aaa-nav-left"><span class="aaa-nav-idx">01</span><span class="aaa-nav-label">НАЧАТЬ ОПЕРАЦИЮ</span></div>
                <span class="aaa-nav-meta">ГЛАВА I · ПАЛАТА 204</span>
              </button>
            `}
            <button type="button" class="aaa-nav-item" data-mnav="chapters">
              <div class="aaa-nav-left"><span class="aaa-nav-idx">${resumeAct ? "03" : "02"}</span><span class="aaa-nav-label">ГЛАВЫ СЕЗОНА</span></div>
              <span class="aaa-nav-meta">01 / 06</span>
            </button>
            <button type="button" class="aaa-nav-item" data-mnav="vault">
              <div class="aaa-nav-left"><span class="aaa-nav-idx">${resumeAct ? "04" : "03"}</span><span class="aaa-nav-label">ЛИЧНЫЙ СЛОВАРЬ</span></div>
              <span class="aaa-nav-meta">${vCount} СЛОВ</span>
            </button>
            <button type="button" class="aaa-nav-item" data-mnav="audio">
              <div class="aaa-nav-left"><span class="aaa-nav-idx">${resumeAct ? "05" : "04"}</span><span class="aaa-nav-label">ЗВУК И МИКРОФОН</span></div>
              <span class="aaa-nav-meta">ОПЦИИ</span>
            </button>
          </nav>
        </div>

        <div class="aaa-menu-foot">
          <span>ПРОБЕЛ — ГОВОРИТЬ В МИКРОФОН   //   КЛИК ПО СЛОВУ — ПЕРЕВОД</span>
          <span>PROTOCOL AURORA · V2</span>
        </div>
      </section>
    `;

    $$(".aaa-nav-item", stage).forEach((btn) => {
      btn.addEventListener("pointerenter", () => {
        SND.ensure();
        SND.sfx("hover");
      });
    });

    stage.onclick = (e) => {
      SND.ensure();
      SND.playMusic("menu");
      const btn = e.target.closest("[data-mnav]");
      if (!btn) return;
      SND.sfx("click");
      const act = btn.dataset.mnav;
      if (act === "new") {
        const keepVault = state.vault || {};
        state = freshState();
        state.vault = keepVault;
        saveState();
        startAct1Room(true);
      } else if (act === "resume") {
        const t = Number(btn.dataset.act) || 1;
        if (t === 1) startAct1Room(false);
        else if (t === 2) startAct2Doctor();
        else if (t === 3) startAct3Heist();
        else startAct4Vance();
      } else if (act === "chapters") {
        showChaptersModal();
      } else if (act === "vault") {
        showVaultModal();
      } else if (act === "audio") {
        showAudioModal();
      }
    };
  }

  // ───────── АКТ I: ОСМОТР ПАЛАТЫ С ОПТИЧЕСКИМИ ТОЧКАМИ И МАКРО-КАДРАМИ ─────────
  function startAct1Room(coldOpen = true) {
    const tok = newToken();
    state.act = 1;
    setBpm(72, { silent: true });
    saveState();
    renderHud();

    setShot("art/cine-room-pov.jpg", { waking: coldOpen });
    SND.playMusic("suite");

    let activeNode = null;
    let whisperPlayed = false;
    let lockWarn = false;
    let thought = "Тихо. Пульс ровный, руки целы. Частная палата при корпорации. В голове ни имени, ни вчерашнего вечера… но думаю я почему-то по-русски.";

    const draw = () => {
      if (tok.dead) return;
      const stage = document.getElementById("stage");

      if (activeNode) {
        setShot(activeNode.closeupImg);
        stage.innerHTML = `
          <section class="macro-view">
            <div class="cinema-thought-bar">
              <div class="thought-text-wrap">
                <div class="thought-tag">ВНУТРЕННИЙ ГОЛОС // АНАЛИЗ</div>
                <p class="thought-line">${esc(thought)}</p>
              </div>
              <button type="button" class="tactical-btn" data-back-room>← НАЗАД К ОБЗОРУ [ESC]</button>
            </div>

            <aside class="macro-readout">
              <div>
                <div class="macro-code">${esc(activeNode.code)}</div>
                <h2 class="macro-title">${esc(activeNode.title)}</h2>
              </div>

              <div class="macro-rows">
                ${activeNode.rows.map(([k, v]) => `
                  <div class="macro-row">
                    <span>${esc(k)}</span>
                    <b>${enHTML(v)}</b>
                  </div>
                `).join("")}
              </div>

              ${activeNode.sampleEn ? `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
                  <span style="font-size:13px;color:var(--ink-soft)">${enHTML(activeNode.sampleEn)}</span>
                  <button type="button" class="tactical-btn" data-say-cover="${esc(activeNode.sampleEn)}">ОЗВУЧИТЬ</button>
                </div>
              ` : ""}

              ${activeNode.hasAudioWhisper ? `
                <div style="display:flex;flex-direction:column;gap:10px;padding-top:4px">
                  <div style="display:flex;gap:10px">
                    <button type="button" class="tactical-btn brass" style="flex:1" data-play-0314>
                      ${whisperPlayed ? "ПОВТОРИТЬ ЗАПИСЬ 03:14" : "ВОСПРОИЗВЕСТИ ЗАПИСЬ 03:14"}
                    </button>
                    <button type="button" class="tactical-btn" data-try-purge>УДАЛИТЬ</button>
                  </div>
                  ${whisperPlayed ? `<p style="margin:0;font-size:13px;line-height:1.48;color:var(--ink-soft);border-left:2px solid var(--brass);padding-left:10px">«${esc(activeNode.whisperText)}»</p>` : ""}
                  ${lockWarn ? `<div style="font-family:var(--font-mono);font-size:11px;color:var(--crimson)">ОТКАЗ ДОСТУПА: СЕССИЯ ЗАБЛОКИРОВАНА ЛЕЧАЩИМ ВРАЧОМ</div>` : ""}
                </div>
              ` : ""}
            </aside>
          </section>
        `;
        return;
      }

      setShot("art/cine-room-pov.jpg");
      const nCount = state.scannedNodes.length;
      const ready = state.coverKnown || nCount >= 2;

      stage.innerHTML = `
        <section class="room-canvas">
          ${DATA.ROOM_NODES.map((nd) => {
            const scanned = state.scannedNodes.includes(nd.id);
            return `
              <button type="button" class="focus-node ${scanned ? "scanned" : ""}" data-node="${nd.id}" style="left:${nd.x}%;top:${nd.y}%">
                <span class="reticle-ring"><span class="reticle-dot"></span></span>
                <span class="reticle-label">${nd.idx} // ${esc(nd.tag.split("//")[1].trim())}</span>
              </button>
            `;
          }).join("")}

          <button type="button" class="door-node ${ready ? "ready" : ""}" data-enter-doc>
            <span>${ready ? "ШАГИ У ДВЕРИ // ЛЕГЕНДА ГОТОВА" : "КОРИДОР МЕДБЛОКА"}</span>
            <b>Встретить лечащего врача →</b>
          </button>

          <div class="cinema-thought-bar">
            <div class="thought-text-wrap">
              <div class="thought-tag">ПАЛАТА 204 // ОСМОТРЕНО ${nCount} ИЗ 4</div>
              <p class="thought-line">${esc(thought)}</p>
            </div>
            <button type="button" class="tactical-btn" data-replay-thought>ПОВТОР МЫСЛИ</button>
          </div>
        </section>
      `;
    };

    draw();

    if (coldOpen) {
      (async () => {
        await SND.say("mind", thought);
        if (tok.dead || state.act !== 1 || activeNode) return;
        await sleep(300);
        if (tok.dead || state.act !== 1 || activeNode) return;
        SND.say("claire", "Room two-oh-four is awake. I'm heading in now.", { fx: "muffled" });
      })();
    }

    const stage = document.getElementById("stage");
    stage.onclick = (e) => {
      if (e.target.closest(".ew")) return;

      const ndBtn = e.target.closest("[data-node]");
      if (ndBtn) {
        const nd = DATA.ROOM_NODES.find((x) => x.id === ndBtn.dataset.node);
        if (!nd) return;
        activeNode = nd;
        thought = nd.thought;
        if (!state.scannedNodes.includes(nd.id)) {
          state.scannedNodes.push(nd.id);
        }
        if (nd.unlocksCover && !state.coverKnown) {
          state.coverKnown = true;
          SND.sfx("decode");
        } else {
          SND.sfx("click");
        }
        if (nd.unlocksThreat) state.threatKnown = true;
        saveState();
        renderHud();
        draw();
        SND.say("mind", nd.thought);
        return;
      }

      if (e.target.closest("[data-back-room]")) {
        SND.sfx("click");
        activeNode = null;
        draw();
        return;
      }

      if (e.target.closest("[data-replay-thought]")) {
        SND.say("mind", thought);
        return;
      }

      const covBtn = e.target.closest("[data-say-cover]");
      if (covBtn) {
        SND.say("alex_en", covBtn.dataset.sayCover);
        return;
      }

      if (e.target.closest("[data-play-0314]") && activeNode) {
        whisperPlayed = true;
        draw();
        SND.say("alex_whisper", activeNode.whisperText);
        return;
      }

      if (e.target.closest("[data-try-purge]")) {
        lockWarn = true;
        SND.sfx("warn");
        draw();
        SND.say("aura", "Session locked. Attending physician credentials required.");
        return;
      }

      if (e.target.closest("[data-enter-doc]")) {
        state.coverKnown = true;
        state.beatIdx = 0;
        saveState();
        SND.sfx("doorSlide");
        startAct2Doctor();
      }
    };

    window.onRoomEsc = () => {
      if (state.act === 1 && activeNode) {
        activeNode = null;
        draw();
        return true;
      }
      return false;
    };
  }

  // ───────── АКТ II: СУБЪЕКТИВНАЯ КАМЕРА — РАЗГОВОР С ДОКТОРОМ КЛЭР БЕННЕТТ ─────────
  function shuffleTokens(list) {
    const arr = list.map((x, i) => ({ ...x, i }));
    for (let k = arr.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [arr[k], arr[j]] = [arr[j], arr[k]];
    }
    return arr;
  }

  function startAct2Doctor() {
    const tok = newToken();
    state.act = 2;
    state.coverKnown = true;
    saveState();
    renderHud();
    SND.playMusic("suite");

    let beatIdx = Math.min(state.beatIdx || 0, DATA.DOCTOR_BEATS.length - 1);
    let inputMode = "choices"; // "choices" | "assemble" | "custom"
    let showNpcRu = false;
    let curLine = "";
    let subThought = "";
    let busy = false;
    let pool = [];
    let picked = [];
    let accFacts = new Set();
    let voiceTranscript = "";

    const beat = () => DATA.DOCTOR_BEATS[beatIdx];

    async function setupBeat() {
      if (tok.dead) return;
      const b = beat();
      showNpcRu = false;
      subThought = "";
      voiceTranscript = "";
      accFacts = new Set();
      pool = shuffleTokens(b.chips || []);
      picked = [];
      if (b.bpmTarget) setBpm(b.bpmTarget, { silent: true });

      setShot(DATA.CAST.claire.shots[b.shot] || DATA.CAST.claire.shots.calm);

      if (b.intro) {
        busy = true;
        curLine = b.intro;
        draw();
        await SND.say("claire", b.intro);
        if (tok.dead) return;

        if (b.spikeBpm) setBpm(b.spikeBpm);
        if (b.shotAfterIntro) setShot(DATA.CAST.claire.shots[b.shotAfterIntro]);
        if (b.thought) {
          subThought = b.thought;
          draw();
          await SND.say("mind", b.thought);
          if (tok.dead) return;
        }
      } else if (b.thought) {
        subThought = b.thought;
      }

      busy = true;
      curLine = b.say;
      draw();
      await SND.say("claire", b.say);
      if (tok.dead) return;

      if (!b.intro && b.thought) {
        await SND.say("mind", b.thought);
        if (tok.dead) return;
      }

      busy = false;
      draw();
    }

    async function chooseOption(opt, { spokenByPlayer = false } = {}) {
      if (busy || tok.dead) return;
      busy = true;
      SND.stopListening();

      state.styles[opt.style || "calm"] = (state.styles[opt.style || "calm"] || 0) + 1;
      state.phrasesSpoken += 1;
      if (spokenByPlayer) state.voiceCount += 1;
      if (beat().checklist) beat().checklist.forEach((f) => accFacts.add(f.id));
      saveState();

      SND.sfx("click");
      if (!spokenByPlayer) {
        await SND.say("alex_en", opt.en);
        if (tok.dead) return;
      }

      if (opt.bpmSet) setBpm(opt.bpmSet);
      else if (opt.bpmDelta) setBpm(state.bpm + opt.bpmDelta);

      if (opt.nextShot) setShot(DATA.CAST.claire.shots[opt.nextShot]);
      curLine = opt.reply;
      subThought = "";
      showNpcRu = false;
      draw();

      await SND.say("claire", opt.reply);
      if (tok.dead) return;
      await sleep(320);
      if (tok.dead) return;

      nextBeat();
    }

    async function submitCustomText(raw, { spokenByPlayer = false } = {}) {
      const txt = String(raw || "").trim();
      if (!txt || busy || tok.dead) return;
      busy = true;
      SND.stopListening();

      if ((txt.match(/[а-яё]/gi) || []).length > 2) {
        SND.sfx("warn");
        setBpm(state.bpm + 7);
        setShot(DATA.CAST.claire.shots.probe);
        curLine = "Sorry? Speak English with me, Alex.";
        draw();
        await SND.say("claire", curLine);
        busy = false;
        draw();
        return;
      }

      const normTxt = txt.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9\s-]/g, " ");
      const res = beat().freeCheck(normTxt, accFacts);

      if (res.trap) {
        SND.sfx("warn");
        setBpm(Math.max(118, state.bpm + 20));
        setShot(DATA.CAST.claire.shots.alert);
        curLine = "That doesn't sound like a joke, Alex. Your clearance file says Ohio. Should I call Arthur Vance in here?";
        draw();
        await SND.say("claire", curLine);
        busy = false;
        draw();
        return;
      }

      if (!res.ok) {
        SND.sfx("click");
        setShot(DATA.CAST.claire.shots.probe);
        curLine = res.ask;
        draw();
        await SND.say("claire", res.ask);
        busy = false;
        draw();
        return;
      }

      state.styles[res.style || "calm"] = (state.styles[res.style || "calm"] || 0) + 1;
      state.phrasesSpoken += 1;
      if (spokenByPlayer) state.voiceCount += 1;
      saveState();

      if (res.bpmSet) setBpm(res.bpmSet);
      else if (res.bpmDelta) setBpm(state.bpm + res.bpmDelta);
      if (res.nextShot) setShot(DATA.CAST.claire.shots[res.nextShot]);

      curLine = res.reply;
      subThought = "";
      showNpcRu = false;
      draw();
      await SND.say("claire", res.reply);
      if (tok.dead) return;
      await sleep(320);
      if (tok.dead) return;
      nextBeat();
    }

    function nextBeat() {
      if (beatIdx + 1 < DATA.DOCTOR_BEATS.length) {
        beatIdx += 1;
        state.beatIdx = beatIdx;
        saveState();
        setupBeat();
      } else {
        state.beatIdx = 0;
        saveState();
        startAct3Heist();
      }
    }

    // Живое сопоставление голоса из микрофона сразу со всеми 3 репликами на экране + свободной речью!
    function toggleVoiceCapture() {
      if (busy || tok.dead) return;
      if (SND.isListening()) {
        SND.stopListening();
        return;
      }
      const b = beat();
      const optionTargets = b.options.map((opt) =>
        opt.en
          .split(/\s+/)
          .map((w) => w.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]/g, ""))
          .filter(Boolean)
      );

      voiceTranscript = "Слушаю английскую речь…";
      updatePttUI(true);

      SND.startListening({
        onUpdate(full, spokenWords) {
          if (tok.dead || busy) return;
          voiceTranscript = full;
          const pttLbl = $("#ptt-label");
          if (pttLbl) pttLbl.textContent = full ? `СЛЫШУ: "${full}"` : "ГОВОРИТЕ ПО-АНГЛИЙСКИ…";

          // Подсвечиваем совпавшие слова прямо в строках выбора!
          let bestIdx = -1;
          let bestRatio = 0;
          optionTargets.forEach((tWords, oIdx) => {
            const row = $(`.choice-row[data-row="${oIdx}"]`);
            let hits = 0;
            tWords.forEach((tw, wIdx) => {
              const hit = spokenWords.some((sw) => sw === tw || (tw.length >= 5 && sw.startsWith(tw.slice(0, 4))));
              if (hit) hits += 1;
              if (row) {
                const span = $(`[data-ki="${wIdx}"]`, row);
                if (span) span.classList.toggle("live-hit", hit);
              }
            });
            const ratio = tWords.length ? hits / tWords.length : 0;
            if (row) row.classList.toggle("voice-matching", hits >= 2);
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestIdx = oIdx;
            }
          });

          if (bestIdx >= 0 && bestRatio >= 0.72) {
            SND.sfx("wordHit");
            SND.stopListening();
            chooseOption(b.options[bestIdx], { spokenByPlayer: true });
          }
        },
        onFinish(full) {
          updatePttUI(false);
          if (busy || tok.dead || !full) return;
          // Если не совпало ни с одной готовой строкой на 72%, проверяем как свободную фразу игрока
          submitCustomText(full, { spokenByPlayer: true });
        },
        onError(msg) {
          updatePttUI(false);
          const pttLbl = $("#ptt-label");
          if (pttLbl) pttLbl.textContent = msg;
        }
      });
    }

    function updatePttUI(on) {
      const btn = $("#btn-ptt");
      if (btn) btn.classList.toggle("listening", on);
      const lbl = $("#ptt-label");
      if (lbl && !on) lbl.textContent = "ПРОБЕЛ — ГОВОРИТЬ В МИКРОФОН";
    }

    activeVoiceHandler = toggleVoiceCapture;

    function draw() {
      if (tok.dead) return;
      const b = beat();
      const ru = ruOf(curLine);
      const stage = document.getElementById("stage");

      stage.innerHTML = `
        <section class="cinema-dialogue-screen">
          <div class="cinema-lower-third">
            ${subThought ? `
              <div style="font-size:13.5px;color:var(--brass);border-left:2px solid var(--brass);padding-left:12px">
                МЫСЛИ // ${esc(subThought)}
              </div>
            ` : ""}

            <div class="npc-subtitle-block">
              <div class="npc-meta-row">
                <div class="npc-speaker">
                  <span>DR. CLAIRE BENNETT</span>
                  <em>// ${esc(b.code)}</em>
                </div>
                <div class="sub-controls">
                  <button type="button" class="sub-ctrl-link" data-sub="replay">ПОВТОР</button>
                  <button type="button" class="sub-ctrl-link" data-sub="slow">0.8× МЕДЛЕННО</button>
                  ${ru ? `<button type="button" class="sub-ctrl-link ${showNpcRu ? "on" : ""}" data-sub="ru">${showNpcRu ? "СКРЫТЬ ПЕРЕВОД" : "ПЕРЕВОД"}</button>` : ""}
                </div>
              </div>

              <div class="npc-en-line">${enHTML(curLine)}</div>
              ${showNpcRu && ru ? `<p class="npc-ru-line">${esc(ru)}</p>` : ""}

              ${b.checklist ? `
                <div style="display:flex;gap:14px;margin-top:4px;font-family:var(--font-mono);font-size:10.5px;letter-spacing:0.1em">
                  ${b.checklist.map((f) => `
                    <span style="color:${accFacts.has(f.id) ? "var(--mint)" : "var(--ink-dim)"}">
                      [${accFacts.has(f.id) ? "✓" : "·"} ${esc(f.label)}]
                    </span>
                  `).join("")}
                </div>
              ` : ""}
            </div>

            ${renderInputZoneHTML(b)}

            <div class="dialogue-bar-bottom">
              <button type="button" class="ptt-btn ${SND.isListening() ? "listening" : ""}" id="btn-ptt">
                <span class="ptt-indicator"></span>
                <span id="ptt-label">ПРОБЕЛ — ГОВОРИТЬ В МИКРОФОН</span>
              </button>

              <div class="mode-switches">
                <button type="button" class="mode-link ${inputMode === "choices" ? "on" : ""}" data-imode="choices">ВАРИАНТЫ</button>
                <button type="button" class="mode-link ${inputMode === "assemble" ? "on" : ""}" data-imode="assemble">СБОРКА ФРАЗЫ</button>
                <button type="button" class="mode-link ${inputMode === "custom" ? "on" : ""}" data-imode="custom">СВОЙ ТЕКСТ</button>
                <button type="button" class="mode-link ${prefs.showRuHints ? "on" : ""}" data-toggle-ru>RU: ${prefs.showRuHints ? "ВКЛ" : "ВЫКЛ"}</button>
              </div>
            </div>
          </div>
        </section>
      `;
    }

    function renderInputZoneHTML(b) {
      if (inputMode === "assemble") {
        const built = picked.map((i) => pool[i].en).join(" ");
        const hasTrap = picked.some((i) => pool[i].trap);
        return `
          <div class="word-assembly">
            <div class="assembly-line">
              ${picked.length
                ? picked.map((pIdx, pos) => `<button type="button" class="assembled-token" data-unpick="${pos}">${esc(pool[pIdx].en)} ×</button>`).join("")
                : `<span style="font-size:13px;color:var(--ink-dim)">Соберите английскую реплику по порядку (избегайте слова-ловушки)…</span>`}
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
              <div class="assembly-pool">
                ${pool.map((tokItem, idx) => `
                  <button type="button" class="pool-token" data-pick="${idx}" ${picked.includes(idx) ? "disabled" : ""}>
                    <b>${esc(tokItem.en)}</b>
                    ${prefs.showRuHints ? `<small>${esc(tokItem.ru)}</small>` : ""}
                  </button>
                `).join("")}
              </div>
              ${picked.length ? `
                <div style="display:flex;gap:10px;align-items:center">
                  ${hasTrap ? `<span style="font-family:var(--font-mono);font-size:11px;color:var(--crimson)">ОПАСНАЯ ОГОВОРКА — УБЕРИТЕ ЛОВУШКУ</span>` : ""}
                  <button type="button" class="tactical-btn" data-clear-picked>СБРОС</button>
                  <button type="button" class="tactical-btn brass" data-send-assembled ${hasTrap || busy ? "disabled style='opacity:0.35'" : ""}>ОТВЕТИТЬ →</button>
                </div>
              ` : ""}
            </div>
          </div>
        `;
      }

      if (inputMode === "custom") {
        return `
          <form class="custom-input-bar" id="custom-form">
            <input type="text" id="custom-txt" placeholder="Введите ваш ответ на английском и нажмите Enter…" autocomplete="off" />
            <button type="submit" class="tactical-btn brass" ${busy ? "disabled" : ""}>ОТПРАВИТЬ →</button>
          </form>
        `;
      }

      return `
        <div class="player-choices">
          ${b.options.map((opt, idx) => {
            const optRu = ruOf(opt.en);
            return `
              <div class="choice-row" data-row="${idx}">
                <button type="button" class="choice-main" data-choose="${idx}" ${busy ? "disabled" : ""}>
                  <div class="choice-line-top">
                    <span class="choice-num">[${idx + 1}]</span>
                    <span class="choice-tag">${esc(opt.tag)}</span>
                    <span class="choice-en">${enHTML(opt.en, { wordIndexAttr: true })}</span>
                  </div>
                  ${prefs.showRuHints && optRu ? `<span class="choice-ru">${esc(optRu)}</span>` : ""}
                </button>
                <button type="button" class="choice-listen" data-preview="${idx}" title="Прослушать фразу">СЛУШАТЬ</button>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    const stage = document.getElementById("stage");
    stage.onclick = (e) => {
      if (e.target.closest(".ew") && !e.target.closest("[data-choose]")) return;
      // Внутри строки ответа клик по слову с зажатым Alt или по суффиксу? Пусть клик по строке отвечает, а в субтитре врача — переводит!
      const subBtn = e.target.closest("[data-sub]");
      if (subBtn) {
        const a = subBtn.dataset.sub;
        if (a === "replay") SND.say("claire", curLine, { rate: 1.0 });
        else if (a === "slow") SND.say("claire", curLine, { rate: 0.80 });
        else if (a === "ru") { showNpcRu = !showNpcRu; draw(); }
        return;
      }

      if (e.target.closest("#btn-ptt")) {
        toggleVoiceCapture();
        return;
      }

      const mBtn = e.target.closest("[data-imode]");
      if (mBtn) {
        SND.sfx("click");
        SND.stopListening();
        inputMode = mBtn.dataset.imode;
        draw();
        if (inputMode === "custom") {
          const inp = $("#custom-txt");
          if (inp) inp.focus();
        }
        return;
      }

      if (e.target.closest("[data-toggle-ru]")) {
        prefs.showRuHints = !prefs.showRuHints;
        savePrefs();
        draw();
        return;
      }

      const prev = e.target.closest("[data-preview]");
      if (prev) {
        const opt = beat().options[Number(prev.dataset.preview)];
        if (opt) SND.say("alex_en", opt.en);
        return;
      }

      const ch = e.target.closest("[data-choose]");
      if (ch && !busy) {
        const opt = beat().options[Number(ch.dataset.choose)];
        if (opt) chooseOption(opt, { spokenByPlayer: false });
        return;
      }

      const pk = e.target.closest("[data-pick]");
      if (pk) {
        const idx = Number(pk.dataset.pick);
        if (!picked.includes(idx)) {
          picked.push(idx);
          SND.sfx("click");
          draw();
        }
        return;
      }

      const unpk = e.target.closest("[data-unpick]");
      if (unpk) {
        picked.splice(Number(unpk.dataset.unpick), 1);
        SND.sfx("click");
        draw();
        return;
      }

      if (e.target.closest("[data-clear-picked]")) {
        picked = [];
        draw();
        return;
      }

      if (e.target.closest("[data-send-assembled]") && !busy) {
        chooseOption(beat().options[0], { spokenByPlayer: false });
      }
    };

    stage.onsubmit = (e) => {
      if (e.target.id === "custom-form") {
        e.preventDefault();
        const inp = $("#custom-txt");
        if (inp && inp.value.trim()) submitCustomText(inp.value.trim(), { spokenByPlayer: false });
      }
    };

    setupBeat();
  }

  // ───────── АКТ III: ПЕРЕХВАТ РАЗБЛОКИРОВАННОГО ТЕРМИНАЛА (42 СЕКУНДЫ) ─────────
  function startAct3Heist() {
    const tok = newToken();
    state.act = 3;
    state.threatKnown = true;
    setBpm(92, { silent: true });
    saveState();
    renderHud();

    setShot("art/cine-heist-pad.jpg");
    SND.playMusic("heist");

    let secs = DATA.HEIST.seconds;
    let overrideOpen = false;
    let purged = false;
    let mode = "commands"; // "commands" | "assemble"
    let statusLine = "Пакет выписки загружается в службу безопасности (84%). Приостановите передачу и сбросьте аудиофайл.";
    let statusErr = false;
    let pool = shuffleTokens(DATA.HEIST.chips);
    let picked = [];

    const iv = setInterval(() => {
      if (tok.dead || purged || state.act !== 3) {
        clearInterval(iv);
        return;
      }
      secs = Math.max(0, secs - 1);
      const tEl = $(".aura-timer");
      if (tEl) {
        tEl.textContent = `ВРАЧ У ПОСТА // 00:${String(secs).padStart(2, "0")}`;
        tEl.classList.toggle("urgent", secs <= 14);
      }
      if (secs === 0) {
        secs = 24;
        setBpm(Math.min(122, state.bpm + 10));
        statusLine = "Дежурная медсестра задержала доктора Беннетт в коридоре ещё на 24 секунды. Стирайте запись.";
        draw();
      }
    }, 1000);

    async function runPurgeCommand(cmdText, { spokenByPlayer = false } = {}) {
      if (purged || tok.dead) return;
      const norm = String(cmdText || "").toLowerCase().replace(/two[- ]oh[- ]four|two zero four/g, "204");
      const okAct = /\b(cancel|delete|erase|remove|purge|wipe)\b/.test(norm);
      const okRoom = /\b204\b/.test(norm);
      if (!okAct || !okRoom || /\b108\b/.test(norm)) {
        statusErr = true;
        statusLine = "ОТКАЗ СИСТЕМЫ: Подтвердите команду отмены/удаления и номер палаты Room 204.";
        SND.sfx("warn");
        draw();
        SND.say("aura", DATA.HEIST.auraDeny);
        return;
      }

      purged = true;
      clearInterval(iv);
      state.threatPurged = true;
      state.phrasesSpoken += 1;
      if (spokenByPlayer) state.voiceCount += 1;
      setBpm(70, { silent: true });
      saveState();
      renderHud();

      SND.sfx("purge");
      draw();

      if (!spokenByPlayer) {
        await SND.say("alex_en", cmdText);
        if (tok.dead) return;
      }
      await SND.say("aura", DATA.HEIST.auraOk);
      if (tok.dead) return;
      await sleep(500);
      if (tok.dead) return;

      SND.sfx("doorSlide");
      setShot("art/cine-claire-calm.jpg");
      await SND.say("claire", DATA.HEIST.claireBack);
      if (tok.dead) return;
      startAct4Vance();
    }

    activeVoiceHandler = () => {
      if (purged || tok.dead) return;
      if (!overrideOpen) overrideOpen = true;
      if (SND.isListening()) { SND.stopListening(); return; }
      statusErr = false;
      statusLine = 'СЛУШАЮ МИКРОФОН: Скажите "Cancel audio upload, Room 204"…';
      draw();
      SND.startListening({
        onUpdate(full) {
          statusLine = `РАСПОЗНАНО: "${full}"`;
          const sl = $("#aura-status");
          if (sl) sl.textContent = statusLine;
          if (/\b(cancel|delete|erase|remove)\b/i.test(full) && /\b(204|two)\b/i.test(full)) {
            SND.stopListening();
            runPurgeCommand("Cancel audio upload, Room 204.", { spokenByPlayer: true });
          }
        },
        onFinish(full) {
          if (!purged && full) runPurgeCommand(full, { spokenByPlayer: true });
        }
      });
    };

    function draw() {
      if (tok.dead) return;
      const built = picked.map((i) => pool[i].en).join(" ");
      const stage = document.getElementById("stage");
      stage.innerHTML = `
        <section class="terminal-screen">
          <article class="aura-os-window">
            <header class="aura-head">
              <span>AURA CLINICAL OS v4.2 // ACTIVE SESSION: BENNETT, CLAIRE M.D.</span>
              <span class="aura-timer ${secs <= 14 ? "urgent" : ""}">ВРАЧ У ПОСТА // 00:${String(secs).padStart(2, "0")}</span>
            </header>

            <div class="aura-file-box ${purged ? "clean" : ""}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap">
                <div>
                  <div style="font-family:var(--font-mono);font-size:10.5px;letter-spacing:0.14em;color:${purged ? "var(--mint)" : "var(--crimson)"}">
                    ${purged ? "QUEUE CLEAN // АУДИОФАЙЛ УНИЧТОЖЕН" : "OUTGOING TRANSFER -> ARTHUR VANCE (SECURITY DIRECTOR)"}
                  </div>
                  <div style="font-size:17px;font-weight:500;margin-top:4px">
                    ${purged ? "night_monitor_0314.wav — 0 BYTES (СТЁРТО)" : enHTML("Attachment: night_monitor_0314.wav · Flag: Russian speech")}
                  </div>
                </div>
                ${!purged && !overrideOpen ? `
                  <button type="button" class="tactical-btn brass" data-open-override>ОСТАНОВИТЬ И СТЕРЕТЬ</button>
                ` : ""}
              </div>
              <div class="aura-progress">
                <div class="aura-progress-fill" style="width:${purged ? "0%" : "84%"};background:${purged ? "var(--mint)" : ""}"></div>
              </div>
            </div>

            <div id="aura-status" style="font-size:13.5px;color:${statusErr ? "var(--crimson)" : "var(--ink-soft)"}">${esc(statusLine)}</div>

            ${overrideOpen && !purged ? `
              <div style="display:flex;flex-direction:column;gap:14px;padding-top:4px;border-top:1px solid var(--line)">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                  <span style="font-family:var(--font-mono);font-size:11px;color:var(--cyan-bright)">VOICE PRIVACY OVERRIDE // ROOM 204</span>
                  <div class="mode-switches">
                    <button type="button" class="mode-link ${mode === "commands" ? "on" : ""}" data-hmode="commands">КОМАНДЫ</button>
                    <button type="button" class="mode-link ${mode === "assemble" ? "on" : ""}" data-hmode="assemble">СБОРКА ИЗ СЛОВ</button>
                  </div>
                </div>

                ${mode === "commands" ? `
                  <div class="player-choices">
                    ${DATA.HEIST.presets.map((p, idx) => `
                      <div class="choice-row">
                        <button type="button" class="choice-main" data-hrun="${idx}">
                          <div class="choice-line-top">
                            <span class="choice-num">[${idx + 1}]</span>
                            <span class="choice-tag">${esc(p.tag)}</span>
                            <span class="choice-en">${enHTML(p.en)}</span>
                          </div>
                          ${prefs.showRuHints ? `<span class="choice-ru">${esc(ruOf(p.en))}</span>` : ""}
                        </button>
                        <button type="button" class="choice-listen" data-hprev="${idx}">СЛУШАТЬ</button>
                      </div>
                    `).join("")}
                  </div>
                  <div>
                    <button type="button" class="ptt-btn" data-hvoice>
                      <span class="ptt-indicator"></span>
                      <span>ПРОБЕЛ — ПРОИЗНЕСТИ КОМАНДУ В МИКРОФОН</span>
                    </button>
                  </div>
                ` : `
                  <div class="word-assembly">
                    <div class="assembly-line">
                      ${picked.length
                        ? picked.map((pi, pos) => `<button type="button" class="assembled-token" data-hunpick="${pos}">${esc(pool[pi].en)} ×</button>`).join("")
                        : `<span style="font-size:13px;color:var(--ink-dim)">Соберите голосовую команду отмены для Room 204…</span>`}
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
                      <div class="assembly-pool">
                        ${pool.map((c, idx) => `
                          <button type="button" class="pool-token" data-hpick="${idx}" ${picked.includes(idx) ? "disabled" : ""}>
                            <b>${esc(c.en)}</b>
                            ${prefs.showRuHints ? `<small>${esc(c.ru)}</small>` : ""}
                          </button>
                        `).join("")}
                      </div>
                      ${picked.length ? `
                        <button type="button" class="tactical-btn brass" data-hsend="${esc(built)}">ВЫПОЛНИТЬ →</button>
                      ` : ""}
                    </div>
                  </div>
                `}
              </div>
            ` : ""}
          </article>
        </section>
      `;
    }

    draw();
    SND.say("mind", DATA.HEIST.thought);

    const stage = document.getElementById("stage");
    stage.onclick = (e) => {
      if (e.target.closest(".ew") && !e.target.closest("[data-hrun]")) return;

      if (e.target.closest("[data-open-override]")) {
        overrideOpen = true;
        SND.sfx("click");
        statusLine = "Сессия приостановлена. Произнесите или выберите команду удаления записи палаты 204:";
        draw();
        SND.say("aura", DATA.HEIST.auraPrompt);
        return;
      }

      const hm = e.target.closest("[data-hmode]");
      if (hm) {
        mode = hm.dataset.hmode;
        SND.sfx("click");
        draw();
        return;
      }

      const hprev = e.target.closest("[data-hprev]");
      if (hprev) {
        const p = DATA.HEIST.presets[Number(hprev.dataset.hprev)];
        if (p) SND.say("alex_en", p.en);
        return;
      }

      const hrun = e.target.closest("[data-hrun]");
      if (hrun) {
        const p = DATA.HEIST.presets[Number(hrun.dataset.hrun)];
        if (p) runPurgeCommand(p.en, { spokenByPlayer: false });
        return;
      }

      if (e.target.closest("[data-hvoice]")) {
        activeVoiceHandler();
        return;
      }

      const hp = e.target.closest("[data-hpick]");
      if (hp) {
        const idx = Number(hp.dataset.hpick);
        if (!picked.includes(idx)) { picked.push(idx); SND.sfx("click"); draw(); }
        return;
      }

      const hu = e.target.closest("[data-hunpick]");
      if (hu) {
        picked.splice(Number(hu.dataset.hunpick), 1);
        draw();
        return;
      }

      const hs = e.target.closest("[data-hsend]");
      if (hs) {
        runPurgeCommand(hs.dataset.hsend, { spokenByPlayer: false });
      }
    };
  }

  // ───────── АКТ IV: ПРЯМАЯ ЛИНИЯ АРТУРА ВЭНСА И ИТОГОВОЕ ДОСЬЕ ─────────
  function startAct4Vance() {
    const tok = newToken();
    state.act = 4;
    setBpm(76, { silent: true });
    saveState();
    renderHud();

    setShot("art/cine-room-pov.jpg");
    SND.playMusic("suite");

    let connected = false;
    let showRu = false;
    let doneCall = false;
    let stopRing = SND.startEncryptedRing();

    function draw() {
      if (tok.dead) return;
      const stage = document.getElementById("stage");
      if (!connected) {
        stage.innerHTML = `
          <section class="center-stage-wrap">
            <article class="dossier-frame" style="max-width:480px">
              <div class="macro-code">ENCRYPTED COMMLINK // ВХОДЯЩИЙ ВЫЗОВ</div>
              <div class="vance-row">
                <img class="vance-portrait" src="art/cine-vance.jpg" alt="Arthur Vance">
                <div>
                  <h2 style="margin:0;font-size:23px;font-weight:500">Arthur Vance</h2>
                  <div style="font-size:13px;color:var(--ink-dim);margin-top:4px">Director of Security · Rubicon Corp</div>
                </div>
              </div>
              <button type="button" class="tactical-btn brass" style="padding:13px;width:100%" data-vact="connect">
                ПРИНЯТЬ ВЫЗОВ →
              </button>
            </article>
          </section>
        `;
        return;
      }

      const ru = ruOf(DATA.VANCE.say);
      stage.innerHTML = `
        <section class="center-stage-wrap">
          <article class="dossier-frame">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap">
              <div class="vance-row">
                <img class="vance-portrait" src="art/cine-vance.jpg" alt="Arthur Vance">
                <div>
                  <div class="macro-code">ЗАКРЫТЫЙ КАНАЛ // ЭТАЖ 8 · ПОЛИГРАФ В 09:00</div>
                  <h2 style="margin:4px 0 0;font-size:23px;font-weight:500">Arthur Vance</h2>
                </div>
              </div>
              <div class="sub-controls">
                <button type="button" class="sub-ctrl-link" data-vact="replay">ПОВТОР</button>
                <button type="button" class="sub-ctrl-link ${showRu ? "on" : ""}" data-vact="ru">ПЕРЕВОД</button>
              </div>
            </div>

            <div class="npc-en-line" style="font-size:19px">
              “${enHTML(DATA.VANCE.say)}”
              ${showRu && ru ? `<p class="npc-ru-line" style="margin-top:8px">${esc(ru)}</p>` : ""}
            </div>

            ${!doneCall ? `
              <div class="player-choices">
                ${DATA.VANCE.options.map((opt, idx) => `
                  <div class="choice-row">
                    <button type="button" class="choice-main" data-vchoose="${idx}">
                      <div class="choice-line-top">
                        <span class="choice-num">[${idx + 1}]</span>
                        <span class="choice-tag">${esc(opt.tag)}</span>
                        <span class="choice-en">${enHTML(opt.en)}</span>
                      </div>
                      ${prefs.showRuHints ? `<span class="choice-ru">${esc(ruOf(opt.en))}</span>` : ""}
                    </button>
                    <button type="button" class="choice-listen" data-vprev="${idx}">СЛУШАТЬ</button>
                  </div>
                `).join("")}
              </div>
            ` : `
              <p style="margin:0;font-size:15px;line-height:1.5;color:var(--ink-soft);border-left:2px solid var(--brass);padding-left:14px">
                ${esc(DATA.VANCE.thought)}
              </p>
              <button type="button" class="tactical-btn brass" style="padding:13px" data-vact="summary">
                ЗАВЕРШИТЬ ГЛАВУ I · ОТЧЁТ ОПЕРАЦИИ →
              </button>
            `}
          </article>
        </section>
      `;
    }

    draw();

    const stage = document.getElementById("stage");
    stage.onclick = async (e) => {
      if (e.target.closest(".ew") && !e.target.closest("[data-vchoose]")) return;

      const va = e.target.closest("[data-vact]");
      if (va) {
        const a = va.dataset.vact;
        if (a === "connect") {
          stopRing();
          connected = true;
          SND.sfx("click");
          draw();
          SND.say("vance", DATA.VANCE.say, { fx: "phone" });
        } else if (a === "replay") {
          SND.say("vance", DATA.VANCE.say, { fx: "phone" });
        } else if (a === "ru") {
          showRu = !showRu;
          draw();
        } else if (a === "summary") {
          showSummary();
        }
        return;
      }

      const vp = e.target.closest("[data-vprev]");
      if (vp) {
        const opt = DATA.VANCE.options[Number(vp.dataset.vprev)];
        if (opt) SND.say("alex_en", opt.en);
        return;
      }

      const vc = e.target.closest("[data-vchoose]");
      if (vc && !doneCall) {
        const opt = DATA.VANCE.options[Number(vc.dataset.vchoose)];
        if (!opt) return;
        doneCall = true;
        state.phrasesSpoken += 1;
        saveState();
        SND.sfx("click");
        await SND.say("alex_en", opt.en);
        if (tok.dead) return;
        await SND.say("vance", DATA.VANCE.out, { fx: "phone" });
        if (tok.dead) return;
        draw();
        SND.say("mind", DATA.VANCE.thought);
      }
    };
  }

  function showSummary() {
    newToken();
    state.act = 5;
    saveState();
    renderHud();
    setShot("art/cine-menu.jpg");
    SND.playMusic("menu");

    const { irony = 0, calm = 0, tactical = 0 } = state.styles || {};
    let profileTitle = "ХЛАДНОКРОВНЫЙ ПРОФЕССИОНАЛ";
    let profileNote = "Ровный пульс, короткие точные формулировки, ноль лишних деталей перед врачом.";
    if (irony > calm && irony >= tactical) {
      profileTitle = "СУХАЯ ВЫДЕРЖКА И ИРОНИЯ";
      profileNote = "Естественная американская самоирония сняла напряжение врача после скачка пульса.";
    } else if (tactical > calm && tactical > irony) {
      profileTitle = "ТАКТИЧЕСКИЙ ПЕРЕХВАТ";
      profileNote = "Вы контролировали темп беседы встречными вопросами и точно разыграли выход врача.";
    }

    const words = Object.entries(state.vault || {});
    const stage = document.getElementById("stage");
    stage.innerHTML = `
      <section class="center-stage-wrap">
        <article class="dossier-frame">
          <div>
            <div class="macro-code">CHAPTER I COMPLETE // ПАЛАТА 204 ЗАЧИЩЕНА</div>
            <h2 style="margin:6px 0 6px;font-size:26px;font-weight:400;letter-spacing:0.04em">${esc(profileTitle)}</h2>
            <p style="margin:0;font-size:14px;color:var(--ink-dim)">${esc(profileNote)}</p>
          </div>

          <div class="dossier-metrics">
            <div class="metric-cell">
              <span>ОСМОТРЕНО ОБЪЕКТОВ</span>
              <b>${state.scannedNodes.length} / 4</b>
            </div>
            <div class="metric-cell">
              <span>ДИАПАЗОН ПУЛЬСА</span>
              <b>${state.minBpm} — ${state.peakBpm} BPM</b>
            </div>
            <div class="metric-cell">
              <span>СЛОВ В АРХИВЕ</span>
              <b>${words.length}</b>
            </div>
          </div>

          ${words.length ? `
            <div>
              <div class="macro-code" style="margin-bottom:8px">СЛОВАРЬ СЦЕНЫ (НАЖМИТЕ ДЛЯ ОЗВУЧКИ)</div>
              <div style="display:flex;flex-wrap:wrap;gap:8px">
                ${words.slice(0, 12).map(([w, info]) => `
                  <button type="button" class="tactical-btn" data-say-word="${esc(w)}" style="text-transform:none">
                    ${esc(w)} — <span style="color:var(--ink-dim)">${esc(info.ru)}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          ` : ""}

          <div style="display:flex;gap:12px;flex-wrap:wrap">
            <button type="button" class="tactical-btn brass" data-sum="replay" style="padding:12px 20px">ПЕРЕИГРАТЬ ГЛАВУ I</button>
            <button type="button" class="tactical-btn" data-sum="menu" style="padding:12px 20px">В ГЛАВНОЕ МЕНЮ</button>
          </div>
        </article>
      </section>
    `;

    stage.onclick = (e) => {
      const sb = e.target.closest("[data-sum]");
      if (!sb) return;
      SND.sfx("click");
      if (sb.dataset.sum === "replay") {
        const keepVault = state.vault || {};
        state = freshState();
        state.vault = keepVault;
        saveState();
        startAct1Room(true);
      } else {
        showMenu();
      }
    };
  }

  // ───────── ГЛОБАЛЬНЫЕ СОБЫТИЯ И КЛАВИАТУРА ─────────
  document.addEventListener("click", (e) => {
    const sw = e.target.closest("[data-say-word]");
    if (sw) {
      e.stopPropagation();
      SND.sayWord(sw.dataset.sayWord);
      return;
    }

    const ew = e.target.closest(".ew");
    if (ew && !ew.closest("[data-choose]") && !ew.closest("[data-hrun]") && !ew.closest("[data-vchoose]")) {
      e.stopPropagation();
      showWordPop(ew, ew.dataset.ew);
      return;
    }

    if (!e.target.closest("#word-pop")) hideWordPop();

    const hb = e.target.closest("[data-hud]");
    if (hb) {
      SND.sfx("click");
      const a = hb.dataset.hud;
      if (a === "vault") showVaultModal();
      else if (a === "mute") { prefs.muted = !prefs.muted; savePrefs(); renderHud(); }
      else if (a === "menu") showMenu();
      return;
    }

    if (e.target.closest("[data-modal-close]") || e.target.id === "modal-backdrop") {
      closeModal();
      return;
    }

    if (e.target.closest("[data-start-fresh]")) {
      closeModal();
      const keepVault = state.vault || {};
      state = freshState();
      state.vault = keepVault;
      saveState();
      startAct1Room(true);
      return;
    }

    if (e.target.closest("[data-wipe-save]")) {
      state = freshState();
      saveState();
      closeModal();
      showMenu();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;

    if (e.key === "Escape") {
      const bd = document.getElementById("modal-backdrop");
      if (bd && !bd.hidden) { closeModal(); return; }
      if (typeof window.onRoomEsc === "function" && window.onRoomEsc()) return;
      if (state.act !== 0) showMenu();
      return;
    }

    if (e.code === "Space" && !e.repeat && activeVoiceHandler) {
      const bd = document.getElementById("modal-backdrop");
      if (bd && !bd.hidden) return;
      e.preventDefault();
      activeVoiceHandler();
      return;
    }

    if (/^[1-3]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      const btn = $(`[data-choose="${idx}"], [data-hrun="${idx}"], [data-vchoose="${idx}"]`);
      if (btn && !btn.disabled) btn.click();
    }
  });

  window.addEventListener("DOMContentLoaded", () => {
    SND.loadSettings(prefs);
    initDustCanvas();
    showMenu();
  });
})();
