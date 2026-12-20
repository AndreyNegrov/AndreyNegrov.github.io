// ═══════════════════════════════════════════════════════════════════════════
// ПОЗЫВНОЙ: ИНЕЙ (v3) — Игровой движок графического романа (Port 4719)
// ═══════════════════════════════════════════════════════════════════════════

(() => {
  const DATA = window.INEY_DATA;
  const SND = window.SoundV3;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const SAVE_KEY = "iney-gn-v3-save";
  const PREF_KEY = "iney-gn-v3-prefs";

  function loadPrefs() {
    try {
      return Object.assign(
        { showRuHints: true, musicVol: 0.46, voiceVol: 1.0, sfxVol: 0.70, muted: false },
        JSON.parse(localStorage.getItem(PREF_KEY) || "{}")
      );
    } catch {
      return { showRuHints: true, musicVol: 0.46, voiceVol: 1.0, sfxVol: 0.70, muted: false };
    }
  }

  function savePrefs() {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch {}
    SND.loadSettings(prefs);
  }

  function freshState() {
    return {
      act: 0,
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
  let activeVoiceHandler = null;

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

  function initParallax() {
    window.addEventListener("pointermove", (e) => {
      const mx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const my = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      const active = $(".bg-stage.active");
      if (active) {
        active.style.transform = `translate3d(${(-mx * 7).toFixed(1)}px, ${(-my * 5).toFixed(1)}px, 0)`;
      }
    });
  }

  // ───────── КЛИКАБЕЛЬНЫЙ АНГЛИЙСКИЙ И СЛОВАРЬ ─────────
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
      i: "я", "i'm": "я (I am)", "i'll": "я сейчас", "i've": "я уже",
      you: "ты, вы", your: "твой, ваш", my: "мой, моя", me: "мне, меня",
      we: "мы", our: "наш", is: "есть", are: "есть", was: "был", were: "были",
      the: "артикль", a: "артикль", an: "артикль", and: "и", or: "или",
      to: "к, в, чтобы", in: "в", on: "на", at: "в, у", from: "из, от",
      for: "для, от", with: "с", of: "из", that: "этот, тот, что", this: "этот",
      it: "это", how: "как", what: "что", who: "кто", did: "вспом. глагол прош. вр.",
      do: "делать", can: "могу", could: "можно ли", not: "не", no: "нет",
      yes: "да", now: "сейчас", just: "только, просто", all: "все, всё",
      good: "хорошо", go: "идти", see: "увидеть(ся)", right: "прямо; верно",
      here: "здесь", "here's": "держи, вот", looks: "похоже", like: "как",
      already: "уже", tell: "скажи", give: "дай, назови", one: "один",
      half: "половина", some: "немного", any: "какой-нибудь", sure: "конечно",
      yet: "пока", back: "назад, вернусь", down: "по, вниз", out: "конец связи",
      mr: "мистер", "that's": "это", "doesn't": "не", "don't": "не", today: "сегодня"
    };
    if (common[clean]) return [clean, common[clean]];
    return [clean, "нажми ЗВУК для произношения"];
  }

  function enHTML(text, { wordIndexAttr = false } = {}) {
    const str = String(text || "");
    const tokens = [];
    let i = 0, wOrd = 0;
    const lower = str.toLowerCase();
    while (i < str.length) {
      let matchedPhrase = null;
      if (!wordIndexAttr) {
        for (const ph of MULTI_PHRASES) {
          if (lower.startsWith(ph, i)) {
            const bOk = i === 0 || !/[a-z]/i.test(str[i - 1]);
            const aIdx = i + ph.length;
            const aOk = aIdx >= str.length || !/[a-z]/i.test(str[aIdx]);
            if (bOk && aOk) { matchedPhrase = str.slice(i, aIdx); break; }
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
      <b><span>${esc(rawWord)}</span><button type="button" data-say-word="${esc(rawWord)}" style="font-size:11px;font-weight:900;color:#0d131a;text-decoration:underline">ЗВУК</button></b>
      <span>${esc(ru)}</span>
    `;
    pop.hidden = false;
    const r = targetEl.getBoundingClientRect();
    const pw = Math.min(250, pop.offsetWidth || 175);
    const left = Math.max(14, Math.min(window.innerWidth - pw - 14, r.left + r.width / 2 - pw / 2));
    const top = r.top > 88 ? r.top - (pop.offsetHeight || 56) - 8 : r.bottom + 8;
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  function hideWordPop() {
    const pop = document.getElementById("word-pop");
    if (pop) pop.hidden = true;
  }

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

    const namePart = state.coverKnown ? `<b>Alex Frost</b>` : `<b class="blank">неизвестно</b>`;
    const rolePart = state.coverKnown ? `<b>Rubicon (AI Security)</b>` : `<b class="blank">неизвестно</b>`;
    const fromPart = state.coverKnown ? `<b>Columbus, Ohio</b>` : `<b class="blank">неизвестно</b>`;

    let alertPart = "";
    if (state.threatPurged) {
      alertPart = `<span class="cover-alert clean">Запись 03:14 стёрта</span>`;
    } else if (state.threatKnown) {
      alertPart = `<span class="cover-alert">Запись 03:14 в отчёте!</span>`;
    }

    hud.innerHTML = `
      <div class="cover-strip">
        <span class="cover-tag">Легенда</span>
        <span class="cover-fact">Имя: ${namePart}</span>
        <span class="cover-dot">·</span>
        <span class="cover-fact">Работа: ${rolePart}</span>
        <span class="cover-dot">·</span>
        <span class="cover-fact">Штат: ${fromPart}</span>
        ${alertPart}
      </div>

      <div class="hud-right">
        <div class="bpm-box ${pCls}" title="Пульс на датчике">
          <svg class="bpm-svg" viewBox="0 0 64 20" aria-hidden="true">
            <path d="M0 11 H15 L20 4 L25 17 L31 2 L37 18 L42 11 H64" />
          </svg>
          <span>${state.bpm} BPM</span>
        </div>

        <button type="button" class="hud-btn" data-hud="vault">Блокнот [${vCount}]</button>
        <button type="button" class="hud-btn" data-hud="mute">${prefs.muted ? "Звук: выкл" : "Звук: вкл"}</button>
        <button type="button" class="hud-btn" data-hud="menu">Меню</button>
      </div>
    `;
  }

  // ───────── МОДАЛЬНЫЕ ОКНА ─────────
  function openModal(html) {
    const bd = document.getElementById("modal-backdrop");
    if (!bd) return;
    bd.innerHTML = `<div class="gn-modal">${html}</div>`;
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
          <div class="macro-kicker">БЛОКНОТ СЛОВ</div>
          <h3 style="margin:3px 0 0;font-size:21px">Сохранённые слова (${entries.length})</h3>
        </div>
        <button type="button" class="hud-btn" data-modal-close>Закрыть</button>
      </div>
      <p style="margin:0;font-size:13.5px;color:var(--paper-soft)">
        Любое английское слово в репликах можно нажать — оно переводится, произносится вслух и остаётся здесь.
      </p>
      ${entries.length ? `
        <div class="word-grid">
          ${entries.map(([w, info]) => `
            <button type="button" class="word-tile" data-say-word="${esc(w)}">
              <b>${esc(w)}</b>
              <span>${esc(info.ru)}</span>
            </button>
          `).join("")}
        </div>
      ` : `
        <div style="padding:20px;border:1.5px dashed rgba(255,255,255,0.18);color:var(--muted);font-size:13.5px">
          Пока пусто — кликни по любому незнакомому английскому слову в игре.
        </div>
      `}
    `);
  }

  function showChaptersModal() {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <div>
          <div class="macro-kicker">СЕЗОН 1 · СЛЕПАЯ ЗОНА</div>
          <h3 style="margin:3px 0 0;font-size:21px">Выпуски истории</h3>
        </div>
        <button type="button" class="hud-btn" data-modal-close>Закрыть</button>
      </div>
      <div style="display:grid;gap:8px">
        ${DATA.CHAPTERS.map((ch) => `
          <div style="padding:12px 15px;background:rgba(255,255,255,0.03);border:2px solid #05080c;border-left:5px solid ${ch.active ? "var(--amber)" : "rgba(255,255,255,0.12)"};display:flex;justify-content:space-between;align-items:center;gap:12px;opacity:${ch.active ? "1" : "0.52"}">
            <div>
              <div style="font-size:10.5px;font-weight:900;letter-spacing:0.1em;color:${ch.active ? "var(--amber)" : "var(--muted)"}">ВЫПУСК ${ch.n}</div>
              <b style="font-size:15.5px">${esc(ch.title)}</b>
              <div style="font-size:12.5px;color:var(--muted)">${esc(ch.sub)}</div>
            </div>
            ${ch.active ? `<button type="button" class="gn-btn amber" data-start-fresh>Играть</button>` : `<span style="font-size:11px;font-weight:800;color:var(--muted)">Скоро</span>`}
          </div>
        `).join("")}
      </div>
    `);
  }

  function showAudioModal() {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <div>
          <div class="macro-kicker">ОПЦИИ И МИКРОФОН</div>
          <h3 style="margin:3px 0 0;font-size:21px">Звук и голосовой ввод</h3>
        </div>
        <button type="button" class="hud-btn" data-modal-close>Закрыть</button>
      </div>

      <div style="padding:13px 15px;border:2px solid #05080c;background:rgba(255,255,255,0.03);display:flex;align-items:center;justify-content:space-between;gap:12px">
        <div>
          <b style="font-size:13.5px;color:var(--amber-bright)" id="mt-head">Проверка микрофона</b>
          <div style="font-size:12px;color:var(--muted)" id="mt-sub">В диалогах нажимай ПРОБЕЛ, чтобы отвечать голосом</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <div id="mt-bar" style="width:72px;height:7px;background:rgba(255,255,255,0.1);overflow:hidden" hidden>
            <div id="mt-fill" style="height:100%;width:5%;background:var(--jade);transition:width 0.06s"></div>
          </div>
          <button type="button" class="gn-btn" id="btn-mt">Проверить</button>
        </div>
      </div>

      <label style="display:flex;align-items:center;justify-content:space-between;padding:12px 15px;border:2px solid #05080c;background:rgba(255,255,255,0.03);cursor:pointer">
        <div>
          <b style="display:block;font-size:14px">Показывать перевод вариантов ответа</b>
          <span style="font-size:12px;color:var(--muted)">Можно отключить для тренировки без подсказок</span>
        </div>
        <input type="checkbox" id="opt-ru" ${prefs.showRuHints ? "checked" : ""} style="width:17px;height:17px">
      </label>

      <label style="display:grid;gap:6px;padding:12px 15px;border:2px solid #05080c;background:rgba(255,255,255,0.03);font-size:13px">
        <span>Музыка (Фанк-саундтрек): <b id="v-mvol">${Math.round(prefs.musicVol * 100)}%</b></span>
        <input type="range" id="opt-mvol" min="0" max="1" step="0.05" value="${prefs.musicVol}">
      </label>

      <label style="display:grid;gap:6px;padding:12px 15px;border:2px solid #05080c;background:rgba(255,255,255,0.03);font-size:13px">
        <span>Голоса персонажей: <b id="v-vvol">${Math.round(prefs.voiceVol * 100)}%</b></span>
        <input type="range" id="opt-vvol" min="0" max="1" step="0.05" value="${prefs.voiceVol}">
      </label>

      <div style="display:flex;justify-content:space-between">
        <button type="button" class="gn-btn" data-wipe-save style="color:#ff9b90">Сбросить прогресс</button>
        <button type="button" class="gn-btn amber" data-modal-close>Готово</button>
      </div>
    `);

    const box = $(".gn-modal");
    if (!box) return;
    box.addEventListener("input", () => {
      const r = $("#opt-ru", box);
      const m = $("#opt-mvol", box);
      const v = $("#opt-vvol", box);
      if (r) prefs.showRuHints = r.checked;
      if (m) { prefs.musicVol = Number(m.value); $("#v-mvol", box).textContent = Math.round(prefs.musicVol * 100) + "%"; }
      if (v) { prefs.voiceVol = Number(v.value); $("#v-vvol", box).textContent = Math.round(prefs.voiceVol * 100) + "%"; }
      savePrefs();
    });

    const mt = $("#btn-mt", box);
    if (mt) {
      mt.onclick = async () => {
        if (stopMicTest) {
          stopMicTest();
          stopMicTest = null;
          mt.textContent = "Проверить";
          $("#mt-bar", box).hidden = true;
          $("#mt-head", box).textContent = "Микрофон в порядке";
          return;
        }
        try {
          $("#mt-bar", box).hidden = false;
          mt.textContent = "Стоп";
          $("#mt-head", box).textContent = "Скажи пару слов…";
          const fill = $("#mt-fill", box);
          stopMicTest = await SND.runMicMeterTest((lvl) => {
            if (fill) fill.style.width = Math.max(5, Math.round(lvl * 100)) + "%";
          });
        } catch {
          $("#mt-head", box).textContent = "Микрофон не найден";
          $("#mt-sub", box).textContent = "Ничего страшного — работают выбор строк, сборка и клавиатура";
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

  // ───────── ГЛАВНОЕ МЕНЮ (ПОСТЕР ГРАФИЧЕСКОГО РОМАНА) ─────────
  function showMenu() {
    newToken();
    const resumeAct = state.act >= 1 && state.act <= 4 ? state.act : (state.scannedNodes.length > 0 && !state.threatPurged ? 1 : 0);
    state.act = 0;
    renderHud();
    setShot("art/gn-menu.jpg");
    SND.playMusic("menu");

    const vCount = Object.keys(state.vault || {}).length;
    const stage = document.getElementById("stage");
    stage.innerHTML = `
      <section class="gn-menu">
        <div class="gn-issue-stamp">Выпуск №1 · Чужой голос</div>

        <div class="gn-menu-core">
          <div>
            <div class="gn-kicker">Позывной</div>
            <h1 class="gn-logo">ИНЕЙ</h1>
            <p class="gn-tagline">Ироничный шпионский комикс-триллер для практики живого разговорного английского.</p>
          </div>

          <nav class="gn-nav">
            ${resumeAct ? `
              <button type="button" class="gn-nav-btn hero" data-mnav="resume" data-act="${resumeAct}">
                <div class="gn-nav-left"><span class="gn-nav-num">01</span><span class="gn-nav-title">Продолжить</span></div>
                <span class="gn-nav-sub">Палата 204</span>
              </button>
              <button type="button" class="gn-nav-btn" data-mnav="new">
                <div class="gn-nav-left"><span class="gn-nav-num">02</span><span class="gn-nav-title">Начать заново</span></div>
                <span class="gn-nav-sub">Выпуск №1</span>
              </button>
            ` : `
              <button type="button" class="gn-nav-btn hero" data-mnav="new">
                <div class="gn-nav-left"><span class="gn-nav-num">01</span><span class="gn-nav-title">Начать историю</span></div>
                <span class="gn-nav-sub">Палата 204</span>
              </button>
            `}
            <button type="button" class="gn-nav-btn" data-mnav="chapters">
              <div class="gn-nav-left"><span class="gn-nav-num">${resumeAct ? "03" : "02"}</span><span class="gn-nav-title">Выпуски сезона</span></div>
              <span class="gn-nav-sub">1 из 6</span>
            </button>
            <button type="button" class="gn-nav-btn" data-mnav="vault">
              <div class="gn-nav-left"><span class="gn-nav-num">${resumeAct ? "04" : "03"}</span><span class="gn-nav-title">Блокнот слов</span></div>
              <span class="gn-nav-sub">${vCount}</span>
            </button>
            <button type="button" class="gn-nav-btn" data-mnav="audio">
              <div class="gn-nav-left"><span class="gn-nav-num">${resumeAct ? "05" : "04"}</span><span class="gn-nav-title">Звук и микрофон</span></div>
              <span class="gn-nav-sub">Опции</span>
            </button>
          </nav>
        </div>

        <div class="gn-menu-foot">Пробел — отвечать голосом · Клик по любому английскому слову — перевод</div>
      </section>
    `;

    $$(".gn-nav-btn", stage).forEach((b) => {
      b.addEventListener("pointerenter", () => { SND.ensure(); SND.sfx("hover"); });
    });

    stage.onclick = (e) => {
      SND.ensure();
      SND.playMusic("menu");
      const btn = e.target.closest("[data-mnav]");
      if (!btn) return;
      SND.sfx("click");
      const act = btn.dataset.mnav;
      if (act === "new") {
        const keep = state.vault || {};
        state = freshState();
        state.vault = keep;
        saveState();
        startAct1Room(true);
      } else if (act === "resume") {
        const t = Number(btn.dataset.act) || 1;
        if (t === 1) startAct1Room(false);
        else if (t === 2) startAct2Doctor();
        else if (t === 3) startAct3Heist();
        else startAct4Vance();
      } else if (act === "chapters") showChaptersModal();
      else if (act === "vault") showVaultModal();
      else if (act === "audio") showAudioModal();
    };
  }

  // ───────── АКТ I: ОСМОТР ПАЛАТЫ (КОМИКС-МАРКЕРЫ И КРУПНЫЕ ПЛАНЫ) ─────────
  function startAct1Room(coldOpen = true) {
    const tok = newToken();
    state.act = 1;
    setBpm(72, { silent: true });
    saveState();
    renderHud();

    setShot("art/gn-room-pov.jpg", { waking: coldOpen });
    SND.playMusic("suite");

    let activeNode = null;
    let whisperPlayed = false;
    let lockWarn = false;
    let thought = DATA.OPENING_THOUGHT;

    function draw() {
      if (tok.dead) return;
      const stage = document.getElementById("stage");

      if (activeNode) {
        setShot(activeNode.closeupImg);
        stage.innerHTML = `
          <section class="macro-panel-wrap">
            <aside class="macro-dossier-card">
              <div>
                <div class="macro-kicker">${esc(activeNode.kicker)}</div>
                <h3>${esc(activeNode.title)}</h3>
              </div>

              <div class="clue-table">
                ${activeNode.rows.map(([k, v]) => `
                  <div class="clue-row">
                    <span>${esc(k)}</span>
                    <b>${enHTML(v)}</b>
                  </div>
                `).join("")}
              </div>

              ${activeNode.sampleEn ? `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                  <span style="font-size:13px;color:var(--paper-soft)">${enHTML(activeNode.sampleEn)}</span>
                  <button type="button" class="gn-btn" data-say-cover="${esc(activeNode.sampleEn)}">Слушать</button>
                </div>
              ` : ""}

              ${activeNode.hasAudioWhisper ? `
                <div style="display:flex;flex-direction:column;gap:10px">
                  <div style="display:flex;gap:8px">
                    <button type="button" class="gn-btn amber" style="flex:1" data-play-0314>
                      ${whisperPlayed ? "Повторить запись 03:14" : "Включить запись 03:14"}
                    </button>
                    <button type="button" class="gn-btn" data-try-purge>Стереть</button>
                  </div>
                  ${whisperPlayed ? `<p style="margin:0;font-size:13px;line-height:1.45;color:var(--paper-soft);border-left:3px solid var(--amber);padding-left:10px">«${esc(activeNode.whisperText)}»</p>` : ""}
                  ${lockWarn ? `<div style="font-size:12px;font-weight:800;color:#ff9b90">Экран заблокирован: требуется активная сессия врача.</div>` : ""}
                </div>
              ` : ""}
            </aside>

            <div class="gn-caption-bar">
              <div class="gn-caption-box">
                <span class="gn-caption-label">В голове</span>
                <p>${esc(thought)}</p>
              </div>
              <button type="button" class="gn-btn amber" data-back-room>← Назад к палате</button>
            </div>
          </section>
        `;
        return;
      }

      setShot("art/gn-room-pov.jpg");
      const nCount = state.scannedNodes.length;
      const ready = state.coverKnown || nCount >= 2;

      stage.innerHTML = `
        <section class="room-stage">
          ${DATA.ROOM_NODES.map((nd) => {
            const done = state.scannedNodes.includes(nd.id);
            return `
              <button type="button" class="comic-marker ${done ? "done" : ""}" data-node="${nd.id}" style="left:${nd.x}%;top:${nd.y}%">
                <span class="marker-diamond"></span>
                <span class="marker-tag">${nd.idx} · ${esc(nd.label)}</span>
              </button>
            `;
          }).join("")}

          <button type="button" class="door-callout ${ready ? "ready" : ""}" data-enter-doc>
            <small>${ready ? "За дверью шаги · Легенда известна" : "Коридор медблока"}</small>
            <b>Встретить врача →</b>
          </button>

          <div class="gn-caption-bar">
            <div class="gn-caption-box">
              <span class="gn-caption-label">В голове · Осмотрено ${nCount} из 4</span>
              <p>${esc(thought)}</p>
            </div>
            <button type="button" class="gn-btn" data-replay-thought>Озвучить мысль</button>
          </div>
        </section>
      `;
    }

    draw();

    if (coldOpen) {
      (async () => {
        await SND.say("mind", thought);
        if (tok.dead || state.act !== 1 || activeNode) return;
        await sleep(280);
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
        if (!state.scannedNodes.includes(nd.id)) state.scannedNodes.push(nd.id);
        if (nd.unlocksCover) state.coverKnown = true;
        if (nd.unlocksThreat) state.threatKnown = true;
        SND.sfx("panel");
        saveState();
        renderHud();
        draw();
        SND.say("mind", nd.thought);
        return;
      }

      if (e.target.closest("[data-back-room]")) {
        SND.sfx("panel");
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

  // ───────── АКТ II: ДИАЛОГ С ДОКТОРОМ КЛЭР БЕННЕТТ ─────────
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
    let inputMode = "choices";
    let showNpcRu = false;
    let curLine = "";
    let subThought = "";
    let busy = false;
    let pool = [];
    let picked = [];
    let accFacts = new Set();

    const beat = () => DATA.DOCTOR_BEATS[beatIdx];

    async function setupBeat() {
      if (tok.dead) return;
      const b = beat();
      showNpcRu = false;
      subThought = "";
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
      await sleep(300);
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
      await sleep(300);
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

    function toggleVoiceCapture() {
      if (busy || tok.dead) return;
      if (SND.isListening()) { SND.stopListening(); return; }
      const b = beat();
      const optionTargets = b.options.map((opt) =>
        opt.en.split(/\s+/).map((w) => w.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]/g, "")).filter(Boolean)
      );

      updatePttUI(true);
      SND.startListening({
        onUpdate(full, spokenWords) {
          if (tok.dead || busy) return;
          const lbl = $("#ptt-lbl");
          if (lbl) lbl.textContent = full ? `Слышу: "${full}"` : "Говори по-английски…";

          let bestIdx = -1, bestRatio = 0;
          optionTargets.forEach((tWords, oIdx) => {
            const row = $(`.gn-choice-row[data-row="${oIdx}"]`);
            let hits = 0;
            tWords.forEach((tw, wIdx) => {
              const hit = spokenWords.some((sw) => sw === tw || (tw.length >= 5 && sw.startsWith(tw.slice(0, 4))));
              if (hit) hits += 1;
              if (row) {
                const sp = $(`[data-ki="${wIdx}"]`, row);
                if (sp) sp.classList.toggle("live-hit", hit);
              }
            });
            const ratio = tWords.length ? hits / tWords.length : 0;
            if (row) row.classList.toggle("voice-matching", hits >= 2);
            if (ratio > bestRatio) { bestRatio = ratio; bestIdx = oIdx; }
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
          submitCustomText(full, { spokenByPlayer: true });
        },
        onError(msg) {
          updatePttUI(false);
          const lbl = $("#ptt-lbl");
          if (lbl) lbl.textContent = msg;
        }
      });
    }

    function updatePttUI(on) {
      const btn = $("#btn-ptt");
      if (btn) btn.classList.toggle("listening", on);
      const lbl = $("#ptt-lbl");
      if (lbl && !on) lbl.textContent = "Пробел — сказать голосом";
    }

    activeVoiceHandler = toggleVoiceCapture;

    function draw() {
      if (tok.dead) return;
      const b = beat();
      const ru = ruOf(curLine);
      const stage = document.getElementById("stage");

      stage.innerHTML = `
        <section class="gn-dialogue-wrap">
          <div class="gn-dialogue-core">
            ${subThought ? `
              <div style="padding:10px 15px;background:var(--slate-panel);border:2px solid #05080c;border-left:5px solid var(--amber);font-size:14px;color:var(--paper)">
                <b style="color:var(--amber);text-transform:uppercase;font-size:11px;letter-spacing:0.08em;margin-right:8px">В голове:</b>${esc(subThought)}
              </div>
            ` : ""}

            <article class="gn-speech-panel">
              <div class="gn-speech-head">
                <div class="gn-speaker-name">
                  Dr. Claire Bennett <em>· ${esc(b.step)}</em>
                </div>
                <div class="gn-mini-links">
                  <button type="button" class="gn-mini-link" data-sub="replay">Повтор</button>
                  <button type="button" class="gn-mini-link" data-sub="slow">Медленнее</button>
                  ${ru ? `<button type="button" class="gn-mini-link ${showNpcRu ? "on" : ""}" data-sub="ru">${showNpcRu ? "Скрыть перевод" : "Перевод"}</button>` : ""}
                </div>
              </div>

              <div class="gn-speech-en">“${enHTML(curLine)}”</div>
              ${showNpcRu && ru ? `<p class="gn-speech-ru">${esc(ru)}</p>` : ""}

              ${b.checklist ? `
                <div style="display:flex;gap:12px;margin-top:3px;font-size:11.5px;font-weight:800">
                  ${b.checklist.map((f) => `
                    <span style="color:${accFacts.has(f.id) ? "var(--jade)" : "var(--muted)"}">
                      ${accFacts.has(f.id) ? "✓" : "○"} ${esc(f.label)}
                    </span>
                  `).join("")}
                </div>
              ` : ""}
            </article>

            ${renderInputHTML(b)}

            <div class="gn-bottom-controls">
              <button type="button" class="gn-ptt ${SND.isListening() ? "listening" : ""}" id="btn-ptt">
                <span class="ptt-dot"></span>
                <span id="ptt-lbl">Пробел — сказать голосом</span>
              </button>

              <div class="gn-modes">
                <button type="button" class="gn-mode-btn ${inputMode === "choices" ? "on" : ""}" data-imode="choices">Варианты</button>
                <button type="button" class="gn-mode-btn ${inputMode === "assemble" ? "on" : ""}" data-imode="assemble">Собрать из слов</button>
                <button type="button" class="gn-mode-btn ${inputMode === "custom" ? "on" : ""}" data-imode="custom">Свой ответ</button>
                <button type="button" class="gn-mode-btn ${prefs.showRuHints ? "on" : ""}" data-toggle-ru>Перевод: ${prefs.showRuHints ? "вкл" : "выкл"}</button>
              </div>
            </div>
          </div>
        </section>
      `;
    }

    function renderInputHTML(b) {
      if (inputMode === "assemble") {
        const hasTrap = picked.some((i) => pool[i].trap);
        return `
          <div class="gn-builder">
            <div class="gn-slot">
              ${picked.length
                ? picked.map((pIdx, pos) => `<button type="button" class="gn-picked-chip" data-unpick="${pos}">${esc(pool[pIdx].en)} ×</button>`).join("")
                : `<span style="font-size:13px;color:var(--muted)">Нажимай на слова ниже по порядку (одно слово — лишняя ловушка)…</span>`}
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
              <div class="gn-pool">
                ${pool.map((item, idx) => `
                  <button type="button" class="gn-pool-chip" data-pick="${idx}" ${picked.includes(idx) ? "disabled" : ""}>
                    <b>${esc(item.en)}</b>
                    ${prefs.showRuHints ? `<small>${esc(item.ru)}</small>` : ""}
                  </button>
                `).join("")}
              </div>
              ${picked.length ? `
                <div style="display:flex;gap:8px;align-items:center">
                  ${hasTrap ? `<span style="font-size:12px;font-weight:800;color:#ff9b90">Убери слово-ловушку!</span>` : ""}
                  <button type="button" class="gn-btn" data-clear-picked>Сброс</button>
                  <button type="button" class="gn-btn amber" data-send-assembled ${hasTrap || busy ? "disabled style='opacity:0.4'" : ""}>Ответить →</button>
                </div>
              ` : ""}
            </div>
          </div>
        `;
      }

      if (inputMode === "custom") {
        return `
          <form class="gn-free-bar" id="custom-form">
            <input type="text" id="custom-txt" placeholder="Напиши ответ по-английски своими словами и нажми Enter…" autocomplete="off" />
            <button type="submit" class="gn-btn amber" ${busy ? "disabled" : ""}>Ответить →</button>
          </form>
        `;
      }

      return `
        <div class="gn-choices">
          ${b.options.map((opt, idx) => {
            const optRu = ruOf(opt.en);
            return `
              <div class="gn-choice-row" data-row="${idx}">
                <button type="button" class="gn-choice-btn" data-choose="${idx}" ${busy ? "disabled" : ""}>
                  <div class="gn-choice-top">
                    <span class="gn-cnum">[${idx + 1}]</span>
                    <span class="gn-ctag">${esc(opt.tag)}</span>
                    <span class="gn-cen">${enHTML(opt.en, { wordIndexAttr: true })}</span>
                  </div>
                  ${prefs.showRuHints && optRu ? `<span class="gn-cru">${esc(optRu)}</span>` : ""}
                </button>
                <button type="button" class="gn-listen-pill" data-preview="${idx}">Слушать</button>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    const stage = document.getElementById("stage");
    stage.onclick = (e) => {
      if (e.target.closest(".ew") && !e.target.closest("[data-choose]")) return;

      const subBtn = e.target.closest("[data-sub]");
      if (subBtn) {
        const a = subBtn.dataset.sub;
        if (a === "replay") SND.say("claire", curLine, { rate: 1.0 });
        else if (a === "slow") SND.say("claire", curLine, { rate: 0.80 });
        else if (a === "ru") { showNpcRu = !showNpcRu; draw(); }
        return;
      }

      if (e.target.closest("#btn-ptt")) { toggleVoiceCapture(); return; }

      const mBtn = e.target.closest("[data-imode]");
      if (mBtn) {
        SND.sfx("click");
        SND.stopListening();
        inputMode = mBtn.dataset.imode;
        draw();
        if (inputMode === "custom") { const inp = $("#custom-txt"); if (inp) inp.focus(); }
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
        if (!picked.includes(idx)) { picked.push(idx); SND.sfx("click"); draw(); }
        return;
      }

      const unpk = e.target.closest("[data-unpick]");
      if (unpk) { picked.splice(Number(unpk.dataset.unpick), 1); draw(); return; }

      if (e.target.closest("[data-clear-picked]")) { picked = []; draw(); return; }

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

  // ───────── АКТ III: 42 СЕКУНДЫ НА ПЛАНШЕТЕ ВРАЧА ─────────
  function startAct3Heist() {
    const tok = newToken();
    state.act = 3;
    state.threatKnown = true;
    setBpm(92, { silent: true });
    saveState();
    renderHud();

    setShot("art/gn-heist-pad.jpg");
    SND.playMusic("heist");

    let secs = DATA.HEIST.seconds;
    let overrideOpen = false;
    let purged = false;
    let mode = "commands";
    let statusLine = "Отчёт выписки отправляется Артуру Вэнсу (84%). Тормози отправку и стирай звуковой файл.";
    let statusErr = false;
    let pool = shuffleTokens(DATA.HEIST.chips);
    let picked = [];

    const iv = setInterval(() => {
      if (tok.dead || purged || state.act !== 3) { clearInterval(iv); return; }
      secs = Math.max(0, secs - 1);
      const tEl = $("#heist-clock");
      if (tEl) {
        tEl.textContent = `Врач вернётся через 00:${String(secs).padStart(2, "0")}`;
        tEl.style.color = secs <= 14 ? "var(--vermilion)" : "var(--amber)";
      }
      if (secs === 0) {
        secs = 24;
        setBpm(Math.min(120, state.bpm + 10));
        statusLine = "Медсестра задержала Клэр у кулера ещё на 24 секунды — скорее стирай запись!";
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
        statusLine = "Система просит команду отмены/удаления и номер твоей палаты: Room 204.";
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
      await sleep(450);
      if (tok.dead) return;

      SND.sfx("doorSlide");
      setShot("art/gn-claire-calm.jpg");
      await SND.say("claire", DATA.HEIST.claireBack);
      if (tok.dead) return;
      startAct4Vance();
    }

    activeVoiceHandler = () => {
      if (purged || tok.dead) return;
      if (!overrideOpen) overrideOpen = true;
      if (SND.isListening()) { SND.stopListening(); return; }
      statusErr = false;
      statusLine = 'Слушаю микрофон: скажи "Cancel audio upload, Room 204"…';
      draw();
      SND.startListening({
        onUpdate(full) {
          statusLine = `Слышу: "${full}"`;
          const sl = $("#heist-status");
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
        <section class="center-panel-wrap">
          <article class="gn-window-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
              <span class="macro-kicker" style="color:var(--teal)">AURA MedOS · Разблокированный планшет врача</span>
              <b id="heist-clock" style="font-family:var(--font-mono);font-size:13px;color:var(--amber)">Врач вернётся через 00:${String(secs).padStart(2, "0")}</b>
            </div>

            <div class="gn-file-banner ${purged ? "clean" : ""}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
                <div>
                  <div style="font-size:11px;font-weight:900;text-transform:uppercase;color:${purged ? "var(--jade)" : "#ff9b90"}">
                    ${purged ? "✓ Отчёт очищен" : "Очередь отправки -> Arthur Vance (Security)"}
                  </div>
                  <div style="font-size:17px;font-weight:700;margin-top:3px">
                    ${purged ? "night_monitor_0314.wav — ФАЙЛ СТЁРТ" : enHTML("Attachment: night_monitor_0314.wav · Russian speech")}
                  </div>
                </div>
                ${!purged && !overrideOpen ? `
                  <button type="button" class="gn-btn amber" data-open-override>Остановить и стереть</button>
                ` : ""}
              </div>
            </div>

            <div id="heist-status" style="font-size:13.5px;color:${statusErr ? "#ff9b90" : "var(--paper-soft)"}">${esc(statusLine)}</div>

            ${overrideOpen && !purged ? `
              <div style="display:flex;flex-direction:column;gap:12px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.12)">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                  <b style="font-size:12.5px;color:var(--amber)">Голосовое подтверждение сброса (Room 204):</b>
                  <div class="gn-modes">
                    <button type="button" class="gn-mode-btn ${mode === "commands" ? "on" : ""}" data-hmode="commands">Готовые команды</button>
                    <button type="button" class="gn-mode-btn ${mode === "assemble" ? "on" : ""}" data-hmode="assemble">Собрать из слов</button>
                  </div>
                </div>

                ${mode === "commands" ? `
                  <div class="gn-choices">
                    ${DATA.HEIST.presets.map((p, idx) => `
                      <div class="gn-choice-row">
                        <button type="button" class="gn-choice-btn" data-hrun="${idx}">
                          <div class="gn-choice-top">
                            <span class="gn-cnum">[${idx + 1}]</span>
                            <span class="gn-ctag">${esc(p.tag)}</span>
                            <span class="gn-cen">${enHTML(p.en)}</span>
                          </div>
                          ${prefs.showRuHints ? `<span class="gn-cru">${esc(ruOf(p.en))}</span>` : ""}
                        </button>
                        <button type="button" class="gn-listen-pill" data-hprev="${idx}">Слушать</button>
                      </div>
                    `).join("")}
                  </div>
                  <div>
                    <button type="button" class="gn-ptt" data-hvoice>
                      <span class="ptt-dot"></span>
                      <span>Пробел — произнести команду голосом</span>
                    </button>
                  </div>
                ` : `
                  <div class="gn-builder">
                    <div class="gn-slot">
                      ${picked.length
                        ? picked.map((pi, pos) => `<button type="button" class="gn-picked-chip" data-hunpick="${pos}">${esc(pool[pi].en)} ×</button>`).join("")
                        : `<span style="font-size:13px;color:var(--muted)">Собери команду отмены для Room 204…</span>`}
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
                      <div class="gn-pool">
                        ${pool.map((c, idx) => `
                          <button type="button" class="gn-pool-chip" data-hpick="${idx}" ${picked.includes(idx) ? "disabled" : ""}>
                            <b>${esc(c.en)}</b>
                            ${prefs.showRuHints ? `<small>${esc(c.ru)}</small>` : ""}
                          </button>
                        `).join("")}
                      </div>
                      ${picked.length ? `<button type="button" class="gn-btn amber" data-hsend="${esc(built)}">Выполнить →</button>` : ""}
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
        SND.sfx("panel");
        statusLine = "Выбери или произнеси по-английски команду удаления для палаты 204:";
        draw();
        SND.say("aura", DATA.HEIST.auraPrompt);
        return;
      }

      const hm = e.target.closest("[data-hmode]");
      if (hm) { mode = hm.dataset.hmode; SND.sfx("click"); draw(); return; }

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

      if (e.target.closest("[data-hvoice]")) { activeVoiceHandler(); return; }

      const hp = e.target.closest("[data-hpick]");
      if (hp) {
        const idx = Number(hp.dataset.hpick);
        if (!picked.includes(idx)) { picked.push(idx); SND.sfx("click"); draw(); }
        return;
      }

      const hu = e.target.closest("[data-hunpick]");
      if (hu) { picked.splice(Number(hu.dataset.hunpick), 1); draw(); return; }

      const hs = e.target.closest("[data-hsend]");
      if (hs) runPurgeCommand(hs.dataset.hsend, { spokenByPlayer: false });
    };
  }

  // ───────── АКТ IV: ЗВОНОК ВЭНСА И ФИНАЛ ВЫПУСКА №1 ─────────
  function startAct4Vance() {
    const tok = newToken();
    state.act = 4;
    setBpm(76, { silent: true });
    saveState();
    renderHud();

    setShot("art/gn-room-pov.jpg");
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
          <section class="center-panel-wrap">
            <article class="gn-window-card" style="max-width:470px">
              <div class="macro-kicker">ВХОДЯЩИЙ ЗВОНОК · СЛУЖБА БЕЗОПАСНОСТИ</div>
              <div style="display:flex;align-items:center;gap:18px">
                <img src="art/gn-vance.jpg" alt="Arthur Vance" style="width:88px;height:88px;object-fit:cover;border:2px solid #05080c;box-shadow:4px 4px 0 #05080c">
                <div>
                  <h2 style="margin:0;font-size:23px">Arthur Vance</h2>
                  <div style="font-size:13px;color:var(--muted);margin-top:3px">Шеф безопасности Rubicon · Машина у входа</div>
                </div>
              </div>
              <button type="button" class="gn-btn amber" style="padding:13px;width:100%" data-vact="connect">
                Ответить на звонок →
              </button>
            </article>
          </section>
        `;
        return;
      }

      const ru = ruOf(DATA.VANCE.say);
      stage.innerHTML = `
        <section class="center-panel-wrap">
          <article class="gn-window-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:16px">
                <img src="art/gn-vance.jpg" alt="Arthur Vance" style="width:76px;height:76px;object-fit:cover;border:2px solid #05080c">
                <div>
                  <div class="macro-kicker">ЭТАЖ 8 · ПОЛИГРАФ В 09:00</div>
                  <h2 style="margin:3px 0 0;font-size:22px">Arthur Vance</h2>
                </div>
              </div>
              <div class="gn-mini-links">
                <button type="button" class="gn-mini-link" data-vact="replay">Повтор</button>
                <button type="button" class="gn-mini-link ${showRu ? "on" : ""}" data-vact="ru">Перевод</button>
              </div>
            </div>

            <div class="gn-speech-en" style="font-size:18.5px">
              “${enHTML(DATA.VANCE.say)}”
              ${showRu && ru ? `<p class="gn-speech-ru" style="margin-top:7px">${esc(ru)}</p>` : ""}
            </div>

            ${!doneCall ? `
              <div class="gn-choices">
                ${DATA.VANCE.options.map((opt, idx) => `
                  <div class="gn-choice-row">
                    <button type="button" class="gn-choice-btn" data-vchoose="${idx}">
                      <div class="gn-choice-top">
                        <span class="gn-cnum">[${idx + 1}]</span>
                        <span class="gn-ctag">${esc(opt.tag)}</span>
                        <span class="gn-cen">${enHTML(opt.en)}</span>
                      </div>
                      ${prefs.showRuHints ? `<span class="gn-cru">${esc(ruOf(opt.en))}</span>` : ""}
                    </button>
                    <button type="button" class="gn-listen-pill" data-vprev="${idx}">Слушать</button>
                  </div>
                `).join("")}
              </div>
            ` : `
              <div class="gn-caption-box" style="max-width:none">
                <span class="gn-caption-label">В голове</span>
                <p>${esc(DATA.VANCE.thought)}</p>
              </div>
              <button type="button" class="gn-btn amber" style="padding:13px" data-vact="summary">
                Завершить сцену в клинике →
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
          SND.sfx("panel");
          draw();
          SND.say("vance", DATA.VANCE.say, { fx: "phone" });
        } else if (a === "replay") SND.say("vance", DATA.VANCE.say, { fx: "phone" });
        else if (a === "ru") { showRu = !showRu; draw(); }
        else if (a === "summary") showSummary();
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
    setShot("art/gn-menu.jpg");
    SND.playMusic("menu");

    const { irony = 0, calm = 0, tactical = 0 } = state.styles || {};
    let styleName = "Спокойный профи";
    let styleDesc = "Чистая легенда, ровный тон и ни одной лишней зацепки для врача.";
    if (irony > calm && irony >= tactical) {
      styleName = "Мастер сухой иронии";
      styleDesc = "Ты отшутился в лучших традициях шпионских авантюр и легко погасил скачок пульса.";
    } else if (tactical > calm && tactical > irony) {
      styleName = "Перехват инициативы";
      styleDesc = "Встречные вопросы и точный расчёт — врач сама оставила тебе разблокированный планшет.";
    }

    const words = Object.entries(state.vault || {});
    const stage = document.getElementById("stage");
    stage.innerHTML = `
      <section class="center-panel-wrap">
        <article class="gn-window-card">
          <div>
            <div class="gn-issue-stamp" style="margin-bottom:10px">Выпуск №1 · Сцена пройдена</div>
            <h2 style="margin:4px 0;font-size:28px">${esc(styleName)}</h2>
            <p style="margin:0;font-size:14.5px;color:var(--paper-soft)">${esc(styleDesc)}</p>
          </div>

          <div class="gn-metrics">
            <div class="gn-metric">
              <span>Улик найдено</span>
              <b>${state.scannedNodes.length} из 4</b>
            </div>
            <div class="gn-metric">
              <span>Пульс на осмотре</span>
              <b>${state.minBpm}–${state.peakBpm}</b>
            </div>
            <div class="gn-metric">
              <span>Слов в блокноте</span>
              <b>${words.length}</b>
            </div>
          </div>

          ${words.length ? `
            <div>
              <div class="macro-kicker" style="margin-bottom:8px">Слова из сцены (нажми для произношения):</div>
              <div style="display:flex;flex-wrap:wrap;gap:7px">
                ${words.slice(0, 12).map(([w, info]) => `
                  <button type="button" class="gn-btn" data-say-word="${esc(w)}" style="text-transform:none;padding:7px 12px">
                    <b>${esc(w)}</b> — <span style="color:var(--paper-soft);font-weight:500">${esc(info.ru)}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          ` : ""}

          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button type="button" class="gn-btn amber" data-sum="replay" style="padding:12px 20px">Сыграть ещё раз</button>
            <button type="button" class="gn-btn" data-sum="menu" style="padding:12px 20px">На обложку</button>
          </div>
        </article>
      </section>
    `;

    stage.onclick = (e) => {
      const sb = e.target.closest("[data-sum]");
      if (!sb) return;
      SND.sfx("click");
      if (sb.dataset.sum === "replay") {
        const keep = state.vault || {};
        state = freshState();
        state.vault = keep;
        saveState();
        startAct1Room(true);
      } else {
        showMenu();
      }
    };
  }

  // ───────── ГЛОБАЛЬНЫЕ ОБРАБОТЧИКИ ─────────
  document.addEventListener("click", (e) => {
    const sw = e.target.closest("[data-say-word]");
    if (sw) { e.stopPropagation(); SND.sayWord(sw.dataset.sayWord); return; }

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
      const keep = state.vault || {};
      state = freshState();
      state.vault = keep;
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
    initParallax();
    showMenu();
  });
})();
