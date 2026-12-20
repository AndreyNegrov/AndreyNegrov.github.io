// ═══════════════════════════════════════════════════════════════════════════
// ПОЗЫВНОЙ: ИНЕЙ (v5) — 100% FULL-SCREEN GRAPHIC-NOVEL CINEMA ENGINE (Port 4721)
// 0% чёрных таблиц: живой полноэкранный кадр, кино-субтитры, парящие реплики
// вокруг сферы голоса/таймера и выдвижные предметы в руке (бумажник и телефон).
// ═══════════════════════════════════════════════════════════════════════════

(() => {
  const DATA = window.INEY_V5_DATA;
  const SND = window.SoundV5;

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const SAVE_KEY = "iney-cinema-v5-save";
  const PREF_KEY = "iney-cinema-v5-prefs";

  function loadPrefs() {
    try {
      return Object.assign(
        { showRuSub: true, musicVol: 0.48, voiceVol: 1.0, sfxVol: 0.72, muted: false },
        JSON.parse(localStorage.getItem(PREF_KEY) || "{}")
      );
    } catch {
      return { showRuSub: true, musicVol: 0.48, voiceVol: 1.0, sfxVol: 0.72, muted: false };
    }
  }

  function savePrefs() {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch {}
    SND.loadSettings(prefs);
  }

  function freshState() {
    return {
      act: 0, // 0=menu, 1=prologue room, 2=doctor dialogue, 3=40s tablet wipe, 4=vance call, 5=debrief
      beatIdx: 0,
      bpm: 72,
      peakBpm: 72,
      coverPips: 4, // 4 точки прочности легенды

      // Находки и улики в кармане
      idFlippedToBadge: false,
      receiptTorn: false,
      blisterTossed: false,
      monitorChecked: false,

      phoneUnlocked: false,
      phoneView: "chats", // "chats" | "photo"
      activeChat: "kevin",
      pinFails: 0,
      cluesSeen: [],

      // Акт 3 — зачистка планшета
      heistStep: "wave", // "wave" | "reason" | "lock" | "done"
      auditClean: true,
      screenLockedClean: false,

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

  let bgSlot = "a";
  let currentBg = "";
  let heldProp = null; // null | "wallet" | "phone"
  let pinBuf = "";
  let pinErr = false;

  let busy = false;
  let roundTimerIv = null;
  let roundTimeLeft = 24;
  let roundTimeMax = 24;
  let timerPaused = false;

  let heistIv = null;
  let heistLeft = 40;
  let stopRing = null;
  let vancePickedUp = false;
  let activeVoiceTrigger = null;

  // ───────── 1. ПОЛНОЭКРАННЫЙ КАДР И ЖИВОЙ ДОЖДЬ ЗА ОКНОМ ─────────
  function setShot(url, { waking = false } = {}) {
    if (!url) return;
    if (url === currentBg && !waking) return;
    currentBg = url;
    const nextId = bgSlot === "a" ? "bg-b" : "bg-a";
    const prevId = bgSlot === "a" ? "bg-a" : "bg-b";
    bgSlot = bgSlot === "a" ? "b" : "a";
    const nextEl = document.getElementById(nextId);
    const prevEl = document.getElementById(prevId);
    if (!nextEl || !prevEl) return;
    nextEl.style.backgroundImage = `url("${url}")`;
    nextEl.classList.toggle("waking", waking);
    nextEl.classList.toggle("dimmed", Boolean(heldProp));
    nextEl.classList.add("active");
    prevEl.classList.remove("active");
    if (waking) setTimeout(() => nextEl.classList.remove("waking"), 220);
  }

  function setBgDimmed(dim) {
    ["bg-a", "bg-b"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("dimmed", dim);
    });
  }

  function initRainCanvas() {
    const cv = document.getElementById("rain-canvas");
    if (!cv) return;
    const c = cv.getContext("2d");
    let w = 0, h = 0;
    const resize = () => {
      w = cv.width = window.innerWidth;
      h = cv.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const drops = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 14 + Math.random() * 24,
      spd: 0.008 + Math.random() * 0.012,
      alpha: 0.07 + Math.random() * 0.14
    }));

    const draw = () => {
      c.clearRect(0, 0, w, h);
      // На меню дождь по всему экрану; внутри палаты — мягко по левой зоне окна (x < 0.48)
      const maxX = state.act === 0 ? 1.0 : 0.48;
      c.lineWidth = 1.15;
      for (const d of drops) {
        d.y += d.spd;
        d.x -= d.spd * 0.14;
        if (d.y > 1.05) { d.y = -0.05; d.x = Math.random(); }
        if (d.x < -0.05) d.x += 1.05;
        if (d.x > maxX) continue;
        const px = d.x * w;
        const py = d.y * h;
        c.strokeStyle = `rgba(186, 214, 242, ${state.act === 0 ? d.alpha * 1.35 : d.alpha * 0.72})`;
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px - d.len * 0.16, py + d.len);
        c.stroke();
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  // ───────── 2. КЛИКАБЕЛЬНЫЙ АНГЛИЙСКИЙ СЛОВАРЬ (БЕЗ МУСОРНЫХ РАМОК) ─────────
  const MULTI_PHRASES = Object.keys(DATA.GLOSSARY)
    .filter((k) => k.includes(" "))
    .sort((a, b) => b.length - a.length);

  function lookupWord(raw) {
    const clean = String(raw || "").toLowerCase().replace(/[’']/g, "'").replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
    if (!clean) return null;
    if (DATA.GLOSSARY[clean]) return [clean, DATA.GLOSSARY[clean]];
    const base = clean.replace(/'s$/, "").replace(/ies$/, "y").replace(/(ing|ed|es|s)$/, "");
    if (DATA.GLOSSARY[base]) return [base, DATA.GLOSSARY[base]];
    if (DATA.GLOSSARY[base + "e"]) return [base + "e", DATA.GLOSSARY[base + "e"]];
    const common = {
      i: "я", "i'm": "я", "i'll": "я сейчас", you: "ты, вы", your: "твой, ваш",
      my: "мой, моя", me: "мне, меня", we: "мы", our: "наш",
      alex: "Алекс", frost: "Фрост", rubicon: "корпорация Rubicon",
      kevin: "Кевин (напарник)", arthur: "Артур Вэнс", vance: "Вэнс (шеф безопасности)",
      doc: "док", boss: "шеф", morning: "доброе утро", wait: "подождите",
      stop: "стоп", sure: "конечно", good: "хорошо", clean: "чисто",
      eight: "восемь (20:00)", nine: "девять (09:00)", two: "два", four: "четыре",
      five: "пять", floor: "этаж", born: "родился", left: "ушёл", car: "машина",
      outside: "у входа", downstairs: "внизу", sleep: "сон; спать", spoke: "говорил"
    };
    if (common[clean]) return [clean, common[clean]];
    return [clean, "нажми для произношения"];
  }

  function enHTML(text) {
    const str = String(text || "");
    const out = [];
    let i = 0;
    const low = str.toLowerCase();
    while (i < str.length) {
      let phHit = null;
      for (const ph of MULTI_PHRASES) {
        if (low.startsWith(ph, i)) {
          const bOk = i === 0 || !/[a-z]/i.test(str[i - 1]);
          const aIdx = i + ph.length;
          const aOk = aIdx >= str.length || !/[a-z]/i.test(str[aIdx]);
          if (bOk && aOk) { phHit = str.slice(i, aIdx); break; }
        }
      }
      if (phHit) {
        out.push(`<span class="ew" data-ew="${esc(phHit)}">${esc(phHit)}</span>`);
        i += phHit.length;
        continue;
      }
      const m = str.slice(i).match(/^[A-Za-z0-9][A-Za-z0-9'’-]*|[0-9]+/);
      if (m) {
        out.push(`<span class="ew" data-ew="${esc(m[0])}">${esc(m[0])}</span>`);
        i += m[0].length;
      } else {
        out.push(esc(str[i]));
        i += 1;
      }
    }
    return out.join("");
  }

  function ruOf(enText) {
    const k = String(enText || "").replace(/\s+/g, " ").trim().toLowerCase();
    return DATA.RU_LINES[k] || "";
  }

  function showWordPill(el, rawWord) {
    const pill = document.getElementById("word-pill");
    if (!pill || !el) return;
    const res = lookupWord(rawWord);
    if (!res) return;
    const [key, ru] = res;
    timerPaused = true;
    SND.sfx("hover");
    SND.sayWord(rawWord);

    if (DATA.GLOSSARY[key]) {
      const prev = state.vault[key] || { ru, count: 0 };
      prev.count += 1; prev.ru = ru;
      state.vault[key] = prev;
      saveState();
      renderWhisperHud();
    }

    pill.innerHTML = `
      <b style="color:var(--amber)">${esc(rawWord)}</b>
      <span style="color:var(--cream)">${esc(ru)}</span>
      <button type="button" data-say-w="${esc(rawWord)}" style="font-family:var(--font-mono);font-size:10px;color:var(--cyan)">▶</button>
    `;
    pill.hidden = false;
    const r = el.getBoundingClientRect();
    const pw = pill.offsetWidth || 180;
    pill.style.left = `${Math.max(12, Math.min(window.innerWidth - pw - 12, r.left + r.width / 2 - pw / 2))}px`;
    pill.style.top = `${Math.max(14, r.top - 44)}px`;
  }

  function hideWordPill() {
    const pill = document.getElementById("word-pill");
    if (pill && !pill.hidden) {
      pill.hidden = true;
      timerPaused = Boolean(heldProp);
    }
  }

  // ───────── 3. ПУЛЬС, ПРОЧНОСТЬ ПРИКРЫТИЯ И КАРМАННЫЕ ПРЕДМЕТЫ ─────────
  function setBpm(val, { silent = false } = {}) {
    const next = Math.max(66, Math.min(140, Math.round(val)));
    const wasSpike = state.bpm >= 110;
    state.bpm = next;
    state.peakBpm = Math.max(state.peakBpm || 72, next);
    saveState();
    const fl = document.getElementById("pulse-flash");
    if (fl) fl.classList.toggle("spike", next >= 110);
    if (next >= 110 && !wasSpike && !silent) SND.sfx("bpmSpike");
    renderWhisperHud();
  }

  function markClue(id) {
    if (!state.cluesSeen.includes(id)) {
      state.cluesSeen.push(id);
      saveState();
      renderPocketRim();
    }
  }

  function renderWhisperHud() {
    const hud = document.getElementById("whisper-hud");
    if (!hud) return;
    if (state.act === 0) { hud.hidden = true; return; }
    hud.hidden = false;
    const pCls = state.bpm >= 110 ? "spike" : state.bpm >= 88 ? "elevated" : "";
    const vCount = Object.keys(state.vault || {}).length;

    hud.innerHTML = `
      <div class="wh-left">
        <div class="wh-pulse ${pCls}">
          <span class="wh-heart-dot"></span>
          <span>${state.bpm}</span>
        </div>
        <div class="wh-cover-dots" title="Прочность твоей легенды">
          ${[0, 1, 2, 3].map((i) => `<span class="cov-pip ${i >= state.coverPips ? "lost" : ""}"></span>`).join("")}
        </div>
      </div>
      <div class="wh-right">
        <button type="button" class="wh-link" data-hud="ru">${prefs.showRuSub ? "RU СУБТИТРЫ" : "EN ONLY"}</button>
        <button type="button" class="wh-link" data-hud="vault">СЛОВА (${vCount})</button>
        <button type="button" class="wh-link" data-hud="mute">${prefs.muted ? "ЗВУК ВЫКЛ" : "ЗВУК"}</button>
        <button type="button" class="wh-link" data-hud="menu">МЕНЮ</button>
      </div>
    `;
  }

  function renderPocketRim() {
    const rim = document.getElementById("pocket-rim");
    if (!rim) return;
    if (state.act === 0 || state.act === 3 || state.act === 5) {
      rim.hidden = true;
      return;
    }
    rim.hidden = false;
    const walletUnread = !state.idFlippedToBadge || !state.receiptTorn || !state.blisterTossed;
    const phoneUnread = !state.phoneUnlocked || !state.cluesSeen.includes("kevin") || !state.cluesSeen.includes("bio");
    const isRinging = state.act === 4 && !vancePickedUp;

    rim.innerHTML = `
      <button type="button" class="pocket-peek wallet" data-open-prop="wallet" title="Достать бумажник (клавиша Q)">
        Бумажник ${walletUnread ? `<span class="peek-badge"></span>` : ""}
      </button>
      <button type="button" class="pocket-peek phone ${isRinging ? "ringing" : ""}" data-open-prop="phone" title="Достать смартфон (клавиша Tab)">
        ${isRinging ? "Входящий: A. Vance!" : "Телефон"} ${(phoneUnread || isRinging) ? `<span class="peek-badge"></span>` : ""}
      </button>
    `;
  }

  // ───────── ВЫДВИЖНОЙ КОЖАНЫЙ БУМАЖНИК И СМАРТФОН В РУКЕ ─────────
  function openProp(kind) {
    if (heldProp === kind) {
      closeProp();
      return;
    }
    heldProp = kind;
    timerPaused = true;
    SND.sfx("leather");
    setBgDimmed(true);
    if (kind === "wallet") markClue("ohio_id");
    renderHandProp();
  }

  function closeProp() {
    if (!heldProp) return;
    heldProp = null;
    timerPaused = false;
    setBgDimmed(false);
    const ov = document.getElementById("hand-prop-overlay");
    if (ov) ov.hidden = true;
  }

  function renderHandProp() {
    const ov = document.getElementById("hand-prop-overlay");
    if (!ov) return;
    if (!heldProp) { ov.hidden = true; return; }
    ov.hidden = false;

    if (heldProp === "wallet") {
      ov.innerHTML = `
        <div class="leather-wallet" data-prop-box>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-family:var(--font-mono);font-size:10.5px;color:#d6bea3;letter-spacing:0.1em">
              КОЖАНЫЙ БУМАЖНИК ИЗ КУРТКИ · НАЖМИ НА ПРАВА, ЧТОБЫ ПЕРЕВЕРНУТЬ
            </span>
            <button type="button" data-close-prop style="font-size:12px;color:#f3dfc8;opacity:0.75">Убрать ↓</button>
          </div>

          <div class="physical-license" data-flip-wallet-id>
            ${!state.idFlippedToBadge ? `
              <div class="pl-head">
                <span>STATE OF OHIO · DRIVER LICENSE</span>
                <span style="color:#8b2626">CLASS D</span>
              </div>
              <div class="pl-grid">
                <div class="pl-photo"><img src="art/v4-alex-id.jpg" alt="Alex Frost" /></div>
                <div style="display:flex;flex-direction:column;gap:4px;font-size:12.5px">
                  <div><small style="font-size:9.5px;color:#4a5c6e;display:block">FULL NAME</small><b>ALEX FROST (AGE 32)</b></div>
                  <div><small style="font-size:9.5px;color:#4a5c6e;display:block">HOMETOWN</small><b>COLUMBUS, OHIO</b></div>
                  <div style="font-family:var(--font-mono);font-size:10.5px;color:#1d4d73;margin-top:2px">Нажми — под правами пропуск Rubicon ↻</div>
                </div>
              </div>
            ` : `
              <div class="pl-head" style="border-bottom-color:#0f5132;color:#0f5132">
                <span>RUBICON CORP · SECURITY BADGE LVL-4</span>
                <span>FLOOR 5</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;font-size:13px;padding:4px 0">
                <div><b>LEAD AI SECURITY · PROJECT AURORA</b></div>
                <div style="font-family:var(--font-mono);font-size:14px;color:#9a3412;font-weight:900">
                  EMPLOYEE PIN / ID: #0419
                </div>
                <div style="font-size:11.5px;color:#334155">Этот 4-значный номер открывает рабочий смартфон.</div>
              </div>
            `}
          </div>

          ${!state.receiptTorn ? `
            <div class="paper-slip">
              <div>
                <b>HIGHWAY 9 SHELL · 01:28 AM</b>
                <div style="font-size:10.5px;color:#4b5563">Мокрый чек в миле от кампуса — ломает алиби!</div>
              </div>
              <button type="button" class="paper-slipBtn" data-tear-receipt>Порвать</button>
            </div>
          ` : `
            <div style="font-family:var(--font-mono);font-size:11px;color:var(--jade)">✓ Ночной чек 01:28 AM уничтожен</div>
          `}

          ${!state.blisterTossed ? `
            <div class="paper-slip" style="background:#dbe2ea;transform:rotate(-0.6deg)">
              <div>
                <b>ПУСТОЙ БЛИСТЕР (1 КАПСУЛА)</b>
                <div style="font-size:10.5px;color:#4b5563">След блокатора памяти AMN-7 на 72ч</div>
              </div>
              <button type="button" class="paper-slipBtn" data-toss-blister>Выбросить</button>
            </div>
          ` : `
            <div style="font-family:var(--font-mono);font-size:11px;color:var(--jade)">✓ Пустой блистер сброшен в утиль</div>
          `}
        </div>
      `;
      return;
    }

    // Смартфон в руке
    if (state.act === 4 && !vancePickedUp) {
      ov.innerHTML = `
        <div class="hand-phone" data-prop-box>
          <div class="hp-notch"><span>RUBICON SEC-LINE</span><span>08:20</span></div>
          <div class="hp-body" style="justify-content:center;align-items:center;text-align:center;gap:18px">
            <div style="width:94px;height:94px;border-radius:50%;overflow:hidden;border:2px solid var(--jade);box-shadow:0 0 24px rgba(74,222,157,0.45)">
              <img src="art/gn-vance.jpg" alt="Arthur Vance" style="width:100%;height:100%;object-fit:cover" />
            </div>
            <div>
              <div style="font-family:var(--font-mono);font-size:10px;color:var(--jade);letter-spacing:0.15em">ВХОДЯЩИЙ ВЫЗОВ</div>
              <div style="font-size:21px;font-weight:900;margin-top:4px">Arthur Vance</div>
              <div style="font-size:12px;color:var(--whisper)">Director of Security · Rubicon</div>
            </div>
            <button type="button" data-pickup-vance style="padding:12px 26px;border-radius:99px;background:var(--jade);color:#04130c;font-weight:900;font-size:14px">
              Ответить
            </button>
          </div>
        </div>
      `;
      return;
    }

    if (!state.phoneUnlocked) {
      ov.innerHTML = `
        <div class="hand-phone" data-prop-box>
          <div class="hp-notch"><span>LOCKED · RUBICON MDM</span><button type="button" data-close-prop style="color:var(--soft)">Убрать ↓</button></div>
          <div class="hp-body" style="justify-content:space-between;text-align:center">
            <div style="margin-top:8px">
              <div style="font-size:36px;font-weight:800">08:12</div>
              <div style="font-size:11.5px;color:var(--whisper)">Tuesday · Rain · Columbus, OH</div>
            </div>

            <div>
              <div style="font-family:var(--font-mono);font-size:10.5px;color:${pinErr ? "var(--crimson)" : "var(--soft)"};margin-bottom:10px">
                ${pinErr ? "НЕВЕРНЫЙ КОД (СМОТРИ ПРОПУСК В БУМАЖНИКЕ)" : "ВВЕДИ PIN С ПРОПУСКА RUBICON"}
              </div>
              <div style="display:flex;justify-content:center;gap:12px">
                ${[0, 1, 2, 3].map((i) => `<span style="width:11px;height:11px;border-radius:50%;border:1.5px solid var(--cyan);background:${i < pinBuf.length ? "var(--cyan)" : "transparent"}"></span>`).join("")}
              </div>
            </div>

            <div class="hp-keypad">
              ${["1","2","3","4","5","6","7","8","9","C","0","←"].map((k) => `
                <button type="button" class="hp-key" data-pkey="${k}">${k}</button>
              `).join("")}
            </div>

            <button type="button" data-peek-pin-hint style="font-size:11.5px;color:var(--cyan)">
              ${state.idFlippedToBadge || state.pinFails >= 2 ? "На пропуске выбит код: 0419" : "Подсказка: переверни права в Бумажнике"}
            </button>
          </div>
        </div>
      `;
      return;
    }

    const chat = DATA.PHONE.chats.find((c) => c.id === state.activeChat) || DATA.PHONE.chats[0];
    ov.innerHTML = `
      <div class="hand-phone" data-prop-box>
        <div class="hp-notch">
          <span>ALEX'S PHONE</span>
          <button type="button" data-close-prop style="color:var(--amber)">Убрать ↓</button>
        </div>
        <div style="display:flex;border-bottom:1px solid rgba(255,255,255,0.1);font-family:var(--font-mono);font-size:11px">
          <button type="button" data-pview="chats" style="flex:1;padding:9px;color:${state.phoneView === "chats" ? "var(--amber)" : "var(--whisper)"};font-weight:800">Чаты (3)</button>
          <button type="button" data-pview="photo" style="flex:1;padding:9px;color:${state.phoneView === "photo" ? "var(--amber)" : "var(--whisper)"};font-weight:800">Фото (1)</button>
        </div>
        <div class="hp-body">
          ${state.phoneView === "chats" ? `
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${DATA.PHONE.chats.map((c) => `
                <button type="button" data-pchat="${esc(c.id)}" style="padding:5px 10px;border-radius:99px;font-size:11px;font-weight:700;background:${c.id === chat.id ? "var(--amber)" : "rgba(255,255,255,0.08)"};color:${c.id === chat.id ? "#110b02" : "var(--cream)"}">
                  ${esc(c.name.split(" ")[0])}
                </button>
              `).join("")}
            </div>
            <div style="font-size:11px;color:var(--whisper)">${esc(chat.name)} · ${esc(chat.sub)}</div>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:2px">
              ${chat.msgs.map((m) => `
                <div class="imsg-bubble ${m.them ? "" : "me"}">
                  <div>${enHTML(m.en)}</div>
                  ${prefs.showRuSub ? `<div style="font-size:11px;color:rgba(255,255,255,0.6);margin-top:3px">${esc(m.ru)}</div>` : ""}
                </div>
              `).join("")}
            </div>
          ` : `
            <img src="${esc(DATA.PHONE.basementPhoto.img)}" alt="Basement Sector B" style="width:100%;height:190px;object-fit:cover;border-radius:10px" />
            <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--amber)">${esc(DATA.PHONE.basementPhoto.title)}</div>
            <div style="font-size:12.5px;line-height:1.45">${enHTML(DATA.PHONE.basementPhoto.en)}</div>
            ${prefs.showRuSub ? `<div style="font-size:11.5px;color:var(--whisper)">${esc(DATA.PHONE.basementPhoto.ru)}</div>` : ""}
          `}
        </div>
      </div>
    `;
  }

  // ───────── 4. ГЛАВНОЕ МЕНЮ — ПОЛНОЭКРАННОЕ ДОЖДЛИВОЕ КИНО ─────────
  function clearAllTimers() {
    if (roundTimerIv) { clearInterval(roundTimerIv); roundTimerIv = null; }
    if (heistIv) { clearInterval(heistIv); heistIv = null; }
    if (stopRing) { stopRing(); stopRing = null; }
    activeVoiceTrigger = null;
    SND.stopListening();
    SND.stopVoice();
  }

  function showMenu() {
    clearAllTimers();
    closeProp();
    const resumeAct = state.act;
    state.act = 0;
    setShot("art/v4-menu-bg.jpg");
    SND.playMusic("menu");
    renderWhisperHud();
    renderPocketRim();

    const canResume = resumeAct >= 1 && resumeAct < 5;
    const stage = document.getElementById("stage-layer");
    stage.innerHTML = `
      <section class="cine-menu">
        <div class="cm-kicker">СЕЗОН «СЛЕПАЯ ЗОНА» · ВЫПУСК №01</div>
        <h1 class="cm-title">ПОЗЫВНОЙ:<br>ИНЕЙ</h1>
        <p class="cm-tagline">
          Дождливый рассвет в штате Огайо. Память стёрта на 72 часа перед проверкой на полиграфе ИИ-корпорации Rubicon — в кармане только чужой бумажник, телефон и твой английский.
        </p>
        <nav class="cm-nav">
          ${canResume ? `
            <button type="button" class="cm-play" data-mnav="resume" data-ract="${resumeAct}">Продолжить →</button>
            <button type="button" class="cm-sec" data-mnav="new">Сначала</button>
          ` : `
            <button type="button" class="cm-play" data-mnav="new">Открыть глаза →</button>
          `}
          <button type="button" class="cm-sec" data-mnav="chapters">Главы</button>
          <button type="button" class="cm-sec" data-mnav="settings">Звук</button>
        </nav>
      </section>
    `;
  }

  // ───────── 5. ПРОЛОГ В ДОЖДЛИВОЙ ПАЛАТЕ 204 (100% FULL SCREEN) ─────────
  function startNewGame() {
    clearAllTimers();
    closeProp();
    const keepVault = state.vault || {};
    state = freshState();
    state.vault = keepVault;
    state.act = 1;
    saveState();

    setShot("art/v5-room-rain.jpg", { waking: true });
    SND.playMusic("room");
    renderWhisperHud();
    renderPocketRim();
    renderPrologueStage("claire", DATA.DOORWAY_CUE.en, DATA.DOORWAY_CUE.ru, false);

    (async () => {
      await SND.say("claire", DATA.DOORWAY_CUE.en, { fx: "muffled" });
      if (state.act === 1) {
        renderPrologueStage("mind", DATA.THOUGHTS.wake, "", true);
        SND.say("mind", DATA.THOUGHTS.wake);
      }
    })();
  }

  function renderPrologueStage(speakerKind, mainText, subRu, isThought) {
    const stage = document.getElementById("stage-layer");
    stage.innerHTML = `
      <!-- Два тонких световых блика прямо на объектах картины -->
      <button type="button" class="world-glint ${state.monitorChecked ? "seen" : ""}" style="left:87%;top:50%" data-glint="monitor">
        <span class="wg-ring"></span>
        <span class="wg-label">Монитор · Запись 03:14</span>
      </button>

      <button type="button" class="world-glint" style="left:69%;top:48%" data-glint="door">
        <span class="wg-ring"></span>
        <span class="wg-label">Впустить врача →</span>
      </button>

      <div class="cinema-bottom">
        <div class="movie-sub">
          <div class="ms-line-en ${isThought ? "thought" : ""}">
            <span class="ms-speaker ${isThought ? "mind" : ""}">${isThought ? "МЫСЛЬ" : "ЗА ДВЕРЬЮ"}</span>
            ${isThought ? esc(mainText) : enHTML(mainText)}
          </div>
          ${!isThought && prefs.showRuSub && subRu ? `<div class="ms-line-ru">${esc(subRu)}</div>` : ""}
        </div>

        <div class="rays-cluster show-all-ru">
          <div class="rays-row">
            <button type="button" class="speech-ray" data-open-prop="wallet">
              <span class="ray-en"><span class="ray-key">[Q]</span> Проверить бумажник в кармане</span>
            </button>
            <button type="button" class="speech-ray" data-open-prop="phone">
              <span class="ray-en"><span class="ray-key">[Tab]</span> Достать смартфон</span>
            </button>
            <button type="button" class="speech-ray" data-glint="door">
              <span class="ray-en"><span class="ray-key">[1]</span> Впустить доктора Беннетт →</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ───────── 6. КИНО-ДИАЛОГ С ДОКТОРОМ БЕННЕТТ (ПАРЯЩИЕ ЛУЧИ + ГОЛОС + ТАЙМЕР) ─────────
  function startDoctorAct(idx = 0) {
    clearAllTimers();
    closeProp();
    state.act = 2;
    state.beatIdx = idx;
    saveState();
    SND.playMusic("room");
    renderWhisperHud();
    renderPocketRim();
    mountDoctorBeat(idx, true);
  }

  function mountDoctorBeat(idx, speakIt = true) {
    const beat = DATA.DOCTOR_BEATS[idx];
    if (!beat) return;
    if (roundTimerIv) { clearInterval(roundTimerIv); roundTimerIv = null; }
    state.beatIdx = idx;
    saveState();

    setShot(beat.shot);
    if (beat.spikeBpm) setBpm(beat.spikeBpm);

    roundTimeMax = beat.timerSec || 24;
    roundTimeLeft = roundTimeMax;
    timerPaused = true; // Таймер стартует после того, как врач договорит фразу

    renderDialogueCinema({
      speaker: "CLAIRE",
      speakerCls: "",
      en: beat.claireEn,
      ru: ruOf(beat.claireEn),
      rays: beat.rays,
      showOrb: true
    });

    activeVoiceTrigger = () => toggleVoiceOrb(beat);

    (async () => {
      if (speakIt) {
        busy = true;
        await SND.say("claire", beat.claireEn);
        busy = false;
      }
      timerPaused = Boolean(heldProp);
      startRoundFuse(beat);
    })();
  }

  function startRoundFuse(beat) {
    if (roundTimerIv) clearInterval(roundTimerIv);
    const circum = 2 * Math.PI * 27;
    roundTimerIv = setInterval(() => {
      if (state.act !== 2 || busy || timerPaused || SND.isListening()) return;
      roundTimeLeft = Math.max(0, roundTimeLeft - 0.25);
      const fg = document.getElementById("orb-fuse-ring");
      if (fg) {
        const frac = roundTimeLeft / roundTimeMax;
        fg.style.strokeDasharray = `${circum.toFixed(1)}`;
        fg.style.strokeDashoffset = `${(circum * (1 - frac)).toFixed(1)}`;
        fg.style.stroke = frac < 0.28 ? "#f05252" : "#f2a93b";
      }
      if (roundTimeLeft <= 0) {
        clearInterval(roundTimerIv);
        roundTimerIv = null;
        // Долгое молчание под взглядом врача вызывает подозрение!
        triggerCoverSlip(beat);
      }
    }, 250);
  }

  function renderDialogueCinema({ speaker, speakerCls = "", en, ru, rays = [], showOrb = true }) {
    const circum = (2 * Math.PI * 27).toFixed(1);
    const stage = document.getElementById("stage-layer");

    const leftRays = rays.slice(0, 1);
    const rightRays = rays.slice(1, 2);
    const bottomRays = rays.slice(2);

    const rayBtn = (r, idx) => `
      <button type="button" class="speech-ray" data-ray-idx="${idx}">
        <span class="ray-en"><span class="ray-key">${idx + 1} ·</span> <span>${enHTML(r.en)}</span></span>
        ${prefs.showRuSub && r.ru ? `<span class="ray-ru">${esc(r.ru)}</span>` : ""}
      </button>
    `;

    stage.innerHTML = `
      <div class="cinema-bottom">
        <div class="movie-sub">
          <div class="ms-line-en">
            <span class="ms-speaker ${esc(speakerCls)}">${esc(speaker)}</span>
            ${enHTML(en)}
          </div>
          ${prefs.showRuSub && ru ? `<div class="ms-line-ru">${esc(ru)}</div>` : ""}
        </div>

        ${rays.length ? `
          <div class="rays-cluster">
            <div class="rays-row">
              ${leftRays.map((r) => rayBtn(r, 0)).join("")}

              ${showOrb ? `
                <div class="voice-orb-wrap" title="Зажми Пробел (или нажми сюда) и ответь голосом по-английски">
                  <svg class="orb-svg" viewBox="0 0 62 62">
                    <circle class="orb-ring-bg" cx="31" cy="31" r="27"></circle>
                    <circle class="orb-ring-fg" id="orb-fuse-ring" cx="31" cy="31" r="27" stroke-dasharray="${circum}" stroke-dashoffset="0"></circle>
                  </svg>
                  <button type="button" class="voice-orb-btn ${SND.isListening() ? "listening" : ""}" data-voice-orb>
                    <span>${SND.isListening() ? "REC" : "MIC"}</span>
                    <span style="font-size:8px;opacity:0.7">SPACE</span>
                  </button>
                </div>
              ` : ""}

              ${rightRays.map((r) => rayBtn(r, 1)).join("")}
            </div>

            ${bottomRays.length ? `
              <div class="rays-row">
                ${bottomRays.map((r, i) => rayBtn(r, i + 2)).join("")}
              </div>
            ` : ""}
            <div id="live-mic-line" style="font-size:12px;color:var(--cyan);min-height:15px;text-shadow:0 2px 8px #000"></div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function toggleVoiceOrb(beatOrVance) {
    if (busy) return;
    if (SND.isListening()) {
      SND.stopListening();
      return;
    }
    const orb = $("[data-voice-orb]");
    if (orb) orb.classList.add("listening");
    SND.startListening({
      onUpdate: (full) => {
        const el = document.getElementById("live-mic-line");
        if (el) el.textContent = full ? `"${full}"` : "Говори по-английски…";
      },
      onFinish: (full, words) => {
        const orbBtn = $("[data-voice-orb]");
        if (orbBtn) orbBtn.classList.remove("listening");
        if (!full || !words.length) return;
        evaluateSpokenLine(beatOrVance, full, words);
      },
      onError: (msg) => {
        const el = document.getElementById("live-mic-line");
        if (el) el.textContent = msg;
      }
    });
  }

  function evaluateSpokenLine(beat, rawText, spokenWords) {
    // Сначала проверяем, совпадает ли речь с одним из парящих вариантов
    let bestIdx = -1, bestScore = 0;
    beat.rays.forEach((r, idx) => {
      const rw = SND.normWords(r.en).filter((w) => w.length > 2);
      if (!rw.length) return;
      const hits = rw.filter((w) => spokenWords.includes(w)).length;
      const score = hits / rw.length;
      if (hits >= 2 && score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    });
    if (bestIdx >= 0 && bestScore >= 0.34) {
      chooseRay(bestIdx, true);
      return;
    }

    // Свободная импровизация игрока голосом
    const low = rawText.toLowerCase();
    if ((beat.voiceBad || []).some((b) => low.includes(b))) {
      triggerCoverSlip(beat);
      return;
    }
    const minHits = beat.voiceMinHits || 1;
    const goodHits = (beat.voiceGood || []).filter((g) => low.includes(g)).length;
    if (goodHits >= minHits) {
      const okIdx = beat.rays.findIndex((r) => r.ok);
      chooseRay(okIdx >= 0 ? okIdx : 0, true);
    } else {
      const el = document.getElementById("live-mic-line");
      if (el) el.textContent = `Не расслышала ключевую деталь ("${rawText}") — попробуй ещё раз или нажми 1–3`;
    }
  }

  async function chooseRay(idx, fromVoice = false) {
    if (busy) return;
    if (state.act === 4) {
      await chooseVanceRay(idx, fromVoice);
      return;
    }
    const beat = DATA.DOCTOR_BEATS[state.beatIdx];
    const ray = beat?.rays[idx];
    if (!ray) return;

    if (roundTimerIv) { clearInterval(roundTimerIv); roundTimerIv = null; }
    closeProp();

    if (!ray.ok) {
      await triggerCoverSlip(beat);
      return;
    }

    busy = true;
    state.phrasesSpoken += 1;
    if (fromVoice) state.voiceCount += 1;
    setBpm(fromVoice ? 70 : 74, { silent: true });

    renderDialogueCinema({
      speaker: "ALEX",
      en: ray.en,
      ru: "",
      rays: [],
      showOrb: false
    });
    await SND.say("alex_en", ray.en);

    setShot(beat.okShot);
    renderDialogueCinema({
      speaker: "CLAIRE",
      en: beat.okEn,
      ru: ruOf(beat.okEn),
      rays: [],
      showOrb: false
    });
    await SND.say("claire", beat.okEn);
    await sleep(260);
    busy = false;

    if (state.beatIdx + 1 < DATA.DOCTOR_BEATS.length) {
      mountDoctorBeat(state.beatIdx + 1, true);
    } else {
      startHeistAct();
    }
  }

  async function triggerCoverSlip(beat) {
    busy = true;
    SND.sfx("warn");
    state.coverPips = Math.max(0, state.coverPips - 1);
    setBpm(Math.min(134, state.bpm + 24));
    saveState();

    setShot(beat.trapShot);
    renderDialogueCinema({
      speaker: "CLAIRE",
      speakerCls: "trap",
      en: beat.trapEn,
      ru: ruOf(beat.trapEn),
      rays: [],
      showOrb: false
    });
    await SND.say("claire", beat.trapEn);
    busy = false;

    if (state.coverPips <= 0) {
      openSheet(`
        <div class="cm-kicker" style="color:var(--crimson)">ЛЕГЕНДА РУХНУЛА</div>
        <h3 style="margin:0;font-size:24px">Доктор Беннетт вызвала службу безопасности в палату</h3>
        <p style="margin:0;color:var(--soft);font-size:14px;line-height:1.5">
          Подсказка: заглядывай в <b>Бумажник [Q]</b> и <b>Телефон [Tab]</b> снизу справа — там вся твоя настоящая легенда.
        </p>
        <div style="display:flex;gap:16px;margin-top:8px">
          <button type="button" class="cm-play" data-retry-beat>Переиграть момент →</button>
          <button type="button" class="cm-sec" data-mnav="new">С начала сцены</button>
        </div>
      `);
      return;
    }

    roundTimeLeft = roundTimeMax;
    renderDialogueCinema({
      speaker: "CLAIRE",
      speakerCls: "trap",
      en: beat.trapEn,
      ru: ruOf(beat.trapEn),
      rays: beat.rays,
      showOrb: true
    });
    startRoundFuse(beat);
  }

  // ───────── 7. 40 СЕКУНД НА СТЕКЛЕ РАЗБЛОКИРОВАННОГО ПЛАНШЕТА (100% FULL SCREEN) ─────────
  function startHeistAct() {
    clearAllTimers();
    closeProp();
    state.act = 3;
    state.heistStep = "wave";
    state.screenLockedClean = false;
    heistLeft = 40;
    saveState();

    setShot("art/v5-heist-rain.jpg");
    SND.playMusic("heist");
    renderWhisperHud();
    renderPocketRim();
    renderHeistGlass();

    heistIv = setInterval(() => {
      if (state.act !== 3) return;
      heistLeft -= 1;
      const tEl = document.getElementById("heist-clock");
      if (tEl) tEl.textContent = `${Math.max(0, heistLeft)}s`;
      if (heistLeft <= 0) {
        finishHeist(false);
      }
    }, 1000);
  }

  function renderHeistGlass() {
    const stage = document.getElementById("stage-layer");
    let inner = "";
    if (state.heistStep === "wave") {
      inner = `
        <div style="font-size:14px;color:var(--soft);line-height:1.45">
          Врач ушла за водой. В очереди отправки Артуру Вэнсу висит звуковой файл <b style="color:var(--crimson)">0314_SLEEP_RU.WAV</b>.
        </div>
        <div style="display:flex;gap:14px;flex-wrap:wrap">
          <button type="button" class="cm-play" data-heist-act="erase">Стереть запись 03:14 →</button>
          <button type="button" class="cm-sec" data-heist-act="listen">▶ Слушать шёпот</button>
        </div>
      `;
    } else if (state.heistStep === "reason") {
      inner = `
        <div style="font-family:var(--font-mono);font-size:11px;color:var(--amber)">УКАЖИ ПРИЧИНУ УДАЛЕНИЯ ДЛЯ ЖУРНАЛА MEDBAY:</div>
        <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start">
          ${DATA.AUDIT_REASONS.map((ar) => `
            <button type="button" class="speech-ray" data-heist-reason="${esc(ar.id)}" style="text-align:left;padding:4px 0">
              <span class="ray-en">· ${enHTML(ar.en)}</span>
              ${prefs.showRuSub ? `<span class="ray-ru" style="opacity:0.78">${esc(ar.ru)}</span>` : ""}
            </button>
          `).join("")}
        </div>
      `;
    } else if (state.heistStep === "lock") {
      inner = `
        <div style="font-size:14.5px;color:var(--jade);font-weight:700">
          ✓ Запись стёрта, чистая выписка ушла Вэнсу!
        </div>
        <div style="font-size:13.5px;color:var(--soft)">
          Шаги врача уже у двери — верни планшет на главный экран, чтобы скрыть журнал удаления!
        </div>
        <button type="button" class="cm-play" data-heist-act="lockclean">Вернуть экран пациента и лечь →</button>
      `;
    }

    stage.innerHTML = `
      <div class="glass-tablet-hud">
        <div style="display:flex;justify-content:space-between;align-items:center;font-family:var(--font-mono);font-size:11.5px">
          <span style="color:var(--cyan)">AURA MedOS · DR. BENNETT NFC</span>
          <b id="heist-clock" style="color:var(--amber);font-size:16px">${heistLeft}s</b>
        </div>
        ${inner}
      </div>
    `;
  }

  async function finishHeist(completedInTime) {
    if (heistIv) { clearInterval(heistIv); heistIv = null; }
    document.getElementById("stage-layer").innerHTML = "";
    busy = true;

    if (!completedInTime && state.heistStep !== "lock") {
      setShot("art/v5-claire-alert.jpg");
      renderDialogueCinema({
        speaker: "CLAIRE",
        speakerCls: "trap",
        en: DATA.HEIST.claireTimeoutEn,
        ru: ruOf(DATA.HEIST.claireTimeoutEn),
        rays: [],
        showOrb: false
      });
      await SND.say("claire", DATA.HEIST.claireTimeoutEn);
      busy = false;
      openSheet(`
        <div class="cm-kicker" style="color:var(--crimson)">ПЕРЕХВАТ СОРВАЛСЯ</div>
        <h3 style="margin:0;font-size:22px">Ночная русская запись ушла Артуру Вэнсу</h3>
        <button type="button" class="cm-play" data-retry-heist>Повторить 40 секунд у планшета →</button>
      `);
      return;
    }

    if (!state.screenLockedClean) {
      state.coverPips = Math.max(1, state.coverPips - 1);
      setShot("art/v5-claire-probe.jpg");
    } else {
      setBpm(72, { silent: true });
      setShot("art/v5-claire-warm.jpg");
    }

    const line = state.screenLockedClean ? DATA.HEIST.claireCleanEn : DATA.HEIST.claireSloppyEn;
    state.act = 4;
    vancePickedUp = false;
    saveState();
    SND.playMusic("room");
    renderWhisperHud();

    renderDialogueCinema({
      speaker: "CLAIRE",
      en: line,
      ru: ruOf(line),
      rays: [],
      showOrb: false
    });
    await SND.say("claire", line);
    busy = false;

    // Вибрирует телефон в кармане снизу справа!
    stopRing = SND.startPhoneRing();
    renderPocketRim();
    renderDialogueCinema({
      speaker: "ТЕЛЕФОН В КАРМАНЕ",
      en: "Incoming encrypted call: Arthur Vance (Rubicon Security)",
      ru: "Достань смартфон снизу справа или нажми ниже, чтобы ответить шефу безопасности.",
      rays: [{ en: "Answer Arthur Vance's call", ru: "Ответить на звонок Вэнса", ok: true }],
      showOrb: false
    });
  }

  // ───────── 8. ЗВОНОК АРТУРА ВЭНСА И ФИНАЛЬНЫЙ ТИТР СЦЕНЫ 1 ─────────
  async function pickupVance() {
    if (vancePickedUp) return;
    vancePickedUp = true;
    if (stopRing) { stopRing(); stopRing = null; }
    closeProp();
    SND.sfx("unlock");
    renderPocketRim();

    setShot("art/gn-vance.jpg");
    busy = true;
    renderDialogueCinema({
      speaker: "ARTHUR VANCE",
      en: DATA.VANCE.openingEn,
      ru: ruOf(DATA.VANCE.openingEn),
      rays: [],
      showOrb: false
    });
    await SND.say("vance", DATA.VANCE.openingEn, { fx: "phone" });
    busy = false;

    activeVoiceTrigger = () => toggleVoiceOrb({
      rays: DATA.VANCE.rays,
      voiceGood: ["understood", "walking", "car", "way"],
      voiceBad: ["home", "suspect"]
    });

    renderDialogueCinema({
      speaker: "ARTHUR VANCE",
      en: DATA.VANCE.openingEn,
      ru: ruOf(DATA.VANCE.openingEn),
      rays: DATA.VANCE.rays,
      showOrb: true
    });
  }

  async function chooseVanceRay(idx, fromVoice = false) {
    if (!vancePickedUp) {
      await pickupVance();
      return;
    }
    const ray = DATA.VANCE.rays[idx] || DATA.VANCE.rays[0];
    busy = true;
    state.phrasesSpoken += 1;
    if (fromVoice) state.voiceCount += 1;
    if (!ray.ok) state.coverPips = Math.max(1, state.coverPips - 1);

    renderDialogueCinema({ speaker: "ALEX", en: ray.en, ru: "", rays: [], showOrb: false });
    await SND.say("alex_en", ray.en);

    const vLine = ray.ok ? DATA.VANCE.replyCleanEn : DATA.VANCE.replyTenseEn;
    renderDialogueCinema({ speaker: "ARTHUR VANCE", en: vLine, ru: ruOf(vLine), rays: [], showOrb: false });
    await SND.say("vance", vLine, { fx: "phone" });
    await sleep(400);
    busy = false;
    showCinemaEnding();
  }

  function showCinemaEnding() {
    clearAllTimers();
    closeProp();
    state.act = 5;
    saveState();
    setShot("art/v5-room-rain.jpg");
    SND.playMusic("menu");
    renderWhisperHud();
    renderPocketRim();

    const pocketsClean = state.receiptTorn && state.blisterTossed;
    const words = Object.entries(state.vault || {});

    document.getElementById("stage-layer").innerHTML = `
      <section class="cine-menu" style="max-width:640px">
        <div class="cm-kicker">ВЫПУСК №01 ЗАВЕРШЁН · ВПЕРЕДИ ПОЛИГРАФ НА 8-М ЭТАЖЕ</div>
        <h2 style="margin:0;font-size:clamp(32px,4vw,48px);font-weight:900;line-height:1.05">
          ${pocketsClean && state.screenLockedClean ? "ЧИСТЫЙ ВЫХОД ПОД ДОЖДЬ" : "ВЫШЕЛ ИЗ КЛИНИКИ · ЕСТЬ ЗАЦЕПКИ"}
        </h2>
        <p class="cm-tagline">
          Прикрытие: <b>${state.coverPips}/4</b> · Запись 03:14: <b>${state.screenLockedClean ? "стёрта без следов" : "остался след на экране"}</b> ·
          Карманы перед досмотром: <b>${pocketsClean ? "чисты (чек и блистер убраны)" : "остались ночные улики!"}</b> ·
          Пиковый пульс: <b>${state.peakBpm}</b>.
        </p>
        ${words.length ? `
          <div style="display:flex;flex-wrap:wrap;gap:12px">
            ${words.slice(0, 10).map(([w, inf]) => `
              <button type="button" data-say-w="${esc(w)}" style="font-size:13px;color:var(--amber);text-shadow:0 2px 8px #000">
                ${esc(w)} <span style="color:var(--soft)">— ${esc(inf.ru)}</span>
              </button>
            `).join("")}
          </div>
        ` : ""}
        <nav class="cm-nav">
          <button type="button" class="cm-play" data-mnav="new">Сыграть ещё раз →</button>
          <button type="button" class="cm-sec" data-mnav="cover">В главное меню</button>
        </nav>
      </section>
    `;
  }

  // ───────── МОДАЛЬНЫЕ ЛИСТЫ (ГЛАВЫ, НАСТРОЙКИ, СЛОВАРЬ) ─────────
  function openSheet(html) {
    const m = document.getElementById("cine-modal");
    m.innerHTML = `<div class="cm-sheet">${html}</div>`;
    m.hidden = false;
  }

  function closeSheet() {
    const m = document.getElementById("cine-modal");
    if (m) m.hidden = true;
  }

  function pressPhonePin(k) {
    SND.sfx("pinTap");
    pinErr = false;
    if (k === "C") pinBuf = "";
    else if (k === "←") pinBuf = pinBuf.slice(0, -1);
    else if (/^\d$/.test(k) && pinBuf.length < 4) {
      pinBuf += k;
      if (pinBuf.length === 4) {
        if (pinBuf === DATA.PHONE.pin) {
          pinBuf = "";
          state.phoneUnlocked = true;
          markClue("kevin");
          SND.sfx("unlock");
          saveState();
          renderHandProp();
          renderPocketRim();
          if (!busy) SND.say("mind", DATA.THOUGHTS.phone_open);
          return;
        } else {
          pinBuf = "";
          pinErr = true;
          state.pinFails += 1;
          SND.sfx("warn");
          saveState();
        }
      }
    }
    renderHandProp();
  }

  // ───────── ГЛОБАЛЬНЫЕ ОБРАБОТЧИКИ ─────────
  document.addEventListener("click", async (e) => {
    const sw = e.target.closest("[data-say-w]");
    if (sw) { e.stopPropagation(); SND.sayWord(sw.dataset.sayW); return; }

    const ew = e.target.closest(".ew");
    if (ew && !ew.closest(".speech-ray")) {
      e.stopPropagation();
      showWordPill(ew, ew.dataset.ew);
      return;
    }
    if (!e.target.closest("#word-pill")) hideWordPill();

    if (e.target.id === "cine-modal" || e.target.closest("[data-close-sheet]")) {
      closeSheet();
      return;
    }
    if (e.target.closest("[data-retry-beat]")) {
      closeSheet();
      state.coverPips = 2;
      setBpm(80, { silent: true });
      mountDoctorBeat(state.beatIdx, false);
      return;
    }
    if (e.target.closest("[data-retry-heist]")) {
      closeSheet();
      startHeistAct();
      return;
    }

    // Закрытие поднятого бумажника/телефона кликом мимо него
    if (e.target.id === "hand-prop-overlay" || e.target.closest("[data-close-prop]")) {
      closeProp();
      return;
    }

    const openP = e.target.closest("[data-open-prop]");
    if (openP) {
      openProp(openP.dataset.openProp);
      return;
    }

    // Внутри бумажника
    if (e.target.closest("[data-flip-wallet-id]")) {
      state.idFlippedToBadge = !state.idFlippedToBadge;
      SND.sfx("leather");
      markClue("badge");
      saveState();
      renderHandProp();
      renderPocketRim();
      if (state.idFlippedToBadge && !busy) SND.say("mind", DATA.THOUGHTS.badge_pin);
      return;
    }
    if (e.target.closest("[data-tear-receipt]")) {
      state.receiptTorn = true;
      SND.sfx("paperTear");
      saveState();
      renderHandProp();
      renderPocketRim();
      if (!busy) SND.say("mind", DATA.THOUGHTS.shred_receipt);
      return;
    }
    if (e.target.closest("[data-toss-blister]")) {
      state.blisterTossed = true;
      SND.sfx("click");
      saveState();
      renderHandProp();
      renderPocketRim();
      if (!busy) SND.say("mind", DATA.THOUGHTS.peptide);
      return;
    }

    // Внутри смартфона
    const pk = e.target.closest("[data-pkey]");
    if (pk) { pressPhonePin(pk.dataset.pkey); return; }
    if (e.target.closest("[data-peek-pin-hint]")) {
      state.idFlippedToBadge = true;
      openProp("wallet");
      if (!busy) SND.say("mind", DATA.THOUGHTS.badge_pin);
      return;
    }
    const pv = e.target.closest("[data-pview]");
    if (pv) {
      SND.sfx("click");
      state.phoneView = pv.dataset.pview;
      if (state.phoneView === "photo") {
        markClue("basement");
        if (!busy) SND.say("mind", DATA.THOUGHTS.photo_basement);
      }
      saveState();
      renderHandProp();
      return;
    }
    const pc = e.target.closest("[data-pchat]");
    if (pc) {
      SND.sfx("click");
      state.activeChat = pc.dataset.pchat;
      markClue(state.activeChat);
      const ch = DATA.PHONE.chats.find((c) => c.id === state.activeChat);
      if (ch?.thoughtKey && !busy) SND.say("mind", DATA.THOUGHTS[ch.thoughtKey]);
      saveState();
      renderHandProp();
      return;
    }
    if (e.target.closest("[data-pickup-vance]")) {
      pickupVance();
      return;
    }

    // Навигация меню
    const mn = e.target.closest("[data-mnav]");
    if (mn) {
      SND.sfx("click");
      closeSheet();
      const a = mn.dataset.mnav;
      if (a === "new") startNewGame();
      else if (a === "cover") showMenu();
      else if (a === "resume") {
        const ra = Number(mn.dataset.ract || 1);
        if (ra === 1) startNewGame();
        else if (ra === 2) startDoctorAct(state.beatIdx || 0);
        else if (ra === 3) startHeistAct();
        else if (ra === 4) { state.act = 4; vancePickedUp = false; pickupVance(); }
      } else if (a === "chapters") {
        openSheet(`
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b style="font-size:18px;letter-spacing:0.06em;text-transform:uppercase">Сезон «Слепая зона»</b>
            <button type="button" class="wh-link" data-close-sheet>Закрыть</button>
          </div>
          ${DATA.CHAPTERS.map((ch) => `
            <div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.08)">
              <div style="font-weight:800;color:${ch.active ? "var(--amber)" : "var(--cream)"}">${esc(ch.n)} · ${esc(ch.title)}</div>
              <div style="font-size:12.5px;color:var(--whisper);margin-top:2px">${esc(ch.desc)}</div>
            </div>
          `).join("")}
        `);
      } else if (a === "settings") {
        openSheet(`
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b style="font-size:18px;text-transform:uppercase">Звук и субтитры</b>
            <button type="button" class="wh-link" data-close-sheet>Закрыть</button>
          </div>
          <label style="display:flex;justify-content:space-between;font-size:14px">
            <span>Русская строка под английской репликой</span>
            <input type="checkbox" id="v5-chk-ru" ${prefs.showRuSub ? "checked" : ""} />
          </label>
          <label style="display:flex;flex-direction:column;gap:6px;font-size:13.5px">
            <span>Музыка</span>
            <input type="range" id="v5-rng-m" min="0" max="100" value="${Math.round(prefs.musicVol * 100)}" />
          </label>
          <label style="display:flex;flex-direction:column;gap:6px;font-size:13.5px">
            <span>Голоса</span>
            <input type="range" id="v5-rng-v" min="0" max="100" value="${Math.round(prefs.voiceVol * 100)}" />
          </label>
        `);
        document.getElementById("v5-chk-ru").onchange = (ev) => { prefs.showRuSub = ev.target.checked; savePrefs(); renderWhisperHud(); };
        document.getElementById("v5-rng-m").oninput = (ev) => { prefs.musicVol = Number(ev.target.value) / 100; savePrefs(); };
        document.getElementById("v5-rng-v").oninput = (ev) => { prefs.voiceVol = Number(ev.target.value) / 100; savePrefs(); };
      }
      return;
    }

    // Верхний водяной знак
    const hb = e.target.closest("[data-hud]");
    if (hb) {
      SND.sfx("click");
      const h = hb.dataset.hud;
      if (h === "ru") {
        prefs.showRuSub = !prefs.showRuSub;
        savePrefs();
        renderWhisperHud();
        if (state.act === 2) mountDoctorBeat(state.beatIdx, false);
      } else if (h === "mute") {
        prefs.muted = !prefs.muted;
        savePrefs();
        renderWhisperHud();
      } else if (h === "menu") {
        showMenu();
      } else if (h === "vault") {
        const list = Object.entries(state.vault || {});
        openSheet(`
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b style="font-size:18px;text-transform:uppercase">Словарь (${list.length})</b>
            <button type="button" class="wh-link" data-close-sheet>Закрыть</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px">
            ${list.length
              ? list.map(([w, inf]) => `<button type="button" data-say-w="${esc(w)}" style="font-size:14px;color:var(--amber)">${esc(w)} <span style="color:var(--soft)">— ${esc(inf.ru)}</span></button>`).join("")
              : `<span style="color:var(--whisper);font-size:13.5px">Нажимай на любые английские слова в субтитрах, чтобы услышать произношение.</span>`}
          </div>
        `);
      }
      return;
    }

    // Пролог: монитор и дверь
    const gl = e.target.closest("[data-glint]");
    if (gl) {
      const g = gl.dataset.glint;
      if (g === "door") {
        SND.sfx("click");
        startDoctorAct(0);
      } else if (g === "monitor") {
        state.monitorChecked = true;
        saveState();
        renderPrologueStage("mind", `Запись 03:14: «${DATA.NIGHT_WHISPER}»`, "", true);
        await SND.say("alex_whisper", DATA.NIGHT_WHISPER);
        if (state.act === 1) {
          renderPrologueStage("mind", DATA.THOUGHTS.night_locked, "", true);
          SND.say("mind", DATA.THOUGHTS.night_locked);
        }
      }
      return;
    }

    // Выбор парящей реплики
    const rayEl = e.target.closest("[data-ray-idx]");
    if (rayEl && !busy) {
      SND.sfx("click");
      chooseRay(Number(rayEl.dataset.rayIdx), false);
      return;
    }

    if (e.target.closest("[data-voice-orb]") && activeVoiceTrigger) {
      activeVoiceTrigger();
      return;
    }

    // Действия на стекле планшета (Акт 3)
    const ha = e.target.closest("[data-heist-act]");
    if (ha) {
      const act = ha.dataset.heistAct;
      if (act === "listen") {
        SND.say("alex_whisper", DATA.NIGHT_WHISPER);
      } else if (act === "erase") {
        SND.sfx("click");
        state.heistStep = "reason";
        renderHeistGlass();
      } else if (act === "lockclean") {
        SND.sfx("unlock");
        state.screenLockedClean = true;
        finishHeist(true);
      }
      return;
    }

    const hr = e.target.closest("[data-heist-reason]");
    if (hr) {
      const ar = DATA.AUDIT_REASONS.find((x) => x.id === hr.dataset.heistReason);
      state.auditClean = Boolean(ar?.clean);
      if (!state.auditClean) state.coverPips = Math.max(1, state.coverPips - 1);
      state.heistStep = "lock";
      SND.sfx("purge");
      renderHeistGlass();
      SND.say("aura", DATA.HEIST.systemPurgedEn);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;

    if (e.key === "Escape") {
      const cm = document.getElementById("cine-modal");
      if (cm && !cm.hidden) { closeSheet(); return; }
      if (heldProp) { closeProp(); return; }
      if (state.act !== 0) showMenu();
      return;
    }

    if (state.act >= 1 && state.act <= 4 && state.act !== 3) {
      if (e.code === "KeyQ") { e.preventDefault(); openProp("wallet"); return; }
      if (e.key === "Tab") { e.preventDefault(); openProp("phone"); return; }
    }

    if (heldProp === "phone" && !state.phoneUnlocked) {
      if (/^\d$/.test(e.key)) { pressPhonePin(e.key); return; }
      if (e.key === "Backspace") { pressPhonePin("←"); return; }
    }

    if (!heldProp && !busy && /^[1-3]$/.test(e.key)) {
      if (state.act === 1 && e.key === "1") { startDoctorAct(0); return; }
      const btn = $(`[data-ray-idx="${Number(e.key) - 1}"]`);
      if (btn) { btn.click(); return; }
    }

    if (e.code === "Space" && !e.repeat && !heldProp && activeVoiceTrigger && (state.act === 2 || (state.act === 4 && vancePickedUp))) {
      e.preventDefault();
      activeVoiceTrigger();
    }
  });

  window.addEventListener("DOMContentLoaded", () => {
    SND.loadSettings(prefs);
    initRainCanvas();
    showMenu();
  });
})();
