// Мультяшный вид сезона «Онбординг» на общем движке.
// Включается, когда открыт сезон с meta.theme = "toon" (Theme.set в Game.run). Титул, тренировки и остальные сезоны — ночные.
// Что здесь: ранги и стикеры с эмодзи, всплывающие очки и конфетти (вместо сдержанного отклика в шапке),
// рисованные лица с настроением в разговоре, лифт с Максом и обыск стола Грейс.
// Стили вида — office.css, game.css, arcade.css (в index.html с data-theme="toon").

// ───────── ранги, стикеры, гаджеты: как их зовут в мультяшном сезоне ─────────
// Опыт общий с остальными сезонами (iney-profile); меняются только названия и значки.
const TOON_RANKS = [
  ["Стажёр", "🧊"], ["Новичок в поле", "🎧"], ["Наблюдатель", "👀"], ["Связной", "📡", "Суфлёр: +1 заряд на миссию"],
  ["Оперативник", "🕶️", "Иней: +1 заряд на миссию"], ["Старший агент", "🦊"], ["Резидент", "🦉", "Печенье: +1 заряд на миссию"], ["Легенда бюро", "❄️"]
];
const TOON_BADGES = {
  first: ["🎤", "Первые слова"], voice: ["🗣️", "Голосом"], combo5: ["🔥", "Комбо ×5"], combo10: ["☄️", "Комбо ×10"],
  repair: ["🔁", "Мастер переспроса"], cold: ["🧊", "Ледяное спокойствие"], snap: ["📸"], ghost: ["👻", "Призрак"],
  ears: ["👂"], speller: ["🔤"], nosy: ["🗄️"], explorer: ["🧭"], decoder: ["🧩"], cracker: ["📼"], smooth: ["🛗"],
  sleuth: ["🧵", "Красная нить"], chatty: ["🫖"], clean: ["🏆"], stars: ["⭐"], phrases: ["💬"], streak3: ["📅"], echo: ["🦜"]
};
const TOON_GADGETS = {
  whisper: ["🎧", "Суфлёр", "Сова шепнёт, что сказать"],
  freeze: ["🧊", "Иней", "Остудить засветку на 25"],
  cookie: ["🍪", "Печенье", "Отвлечь: внимание и терпение сбрасываются"]
};

const Toon = {
  rank(xp) {
    const r = Profile.rank(xp), t = TOON_RANKS[r.i] || [], n = TOON_RANKS[r.i + 1];
    return { ...r, name: t[0] || r.name, ico: t[1] || r.mark, perk: t[2], next: r.next && { ...r.next, name: n ? n[0] : r.next.name } };
  },
  badge(id) {
    const B = BADGES[id] || {}, t = TOON_BADGES[id] || [];
    return { ...B, emo: t[0] || "🏅", name: t[1] || B.name || id };
  },
  owl(mood = "") {
    const src = PEOPLE.sova && PEOPLE.sova.img;
    return src ? `<img class="o-photo o-owl-img" src="${src}" alt="">` : Face.svg("owl", "", { mood });
  },

  // ───── фирменный векторный логотип «ПОЗЫВНОЙ: ИНЕЙ» (острый геометрический срез + ледяная грань) ─────
  logoSVG() {
    return `
      <svg class="rbp-logo-svg" viewBox="0 0 426 148" role="img" aria-label="Позывной: Иней">
        <defs>
          <linearGradient id="iney-grad-top" x1="0" y1="38" x2="0" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="68%" stop-color="#edf6fd" />
            <stop offset="100%" stop-color="#cbe3f7" />
          </linearGradient>
          <linearGradient id="iney-grad-bot" x1="0" y1="74" x2="0" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#d4ebfc" />
            <stop offset="48%" stop-color="#96c2e4" />
            <stop offset="100%" stop-color="#5b8db5" />
          </linearGradient>
          <linearGradient id="iney-shard-grad" x1="336" y1="14" x2="387" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#bceeff" />
            <stop offset="55%" stop-color="#69caf9" />
            <stop offset="100%" stop-color="#3c9bd0" />
          </linearGradient>
          <linearGradient id="iney-rule-grad" x1="148" y1="15" x2="302" y2="15" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#7ad4ff" stop-opacity="0.62" />
            <stop offset="100%" stop-color="#7ad4ff" stop-opacity="0.06" />
          </linearGradient>
          <linearGradient id="iney-slice-glint" x1="-6" y1="97" x2="418" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#7ad4ff" stop-opacity="0" />
            <stop offset="12%" stop-color="#8fdbff" stop-opacity="0.82" />
            <stop offset="52%" stop-color="#ffffff" stop-opacity="0.96" />
            <stop offset="88%" stop-color="#7ad4ff" stop-opacity="0.78" />
            <stop offset="100%" stop-color="#f2a93b" stop-opacity="0" />
          </linearGradient>
          <clipPath id="iney-clip-top">
            <polygon points="-12,0 426,0 426,75.1 -12,96.9" />
          </clipPath>
          <clipPath id="iney-clip-bot">
            <polygon points="-12,98.7 426,76.9 426,148 -12,148" />
          </clipPath>
          <filter id="iney-shadow" x="-8%" y="-10%" width="118%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="11" flood-color="#02050a" flood-opacity="0.78" />
          </filter>
          <g id="iney-glyphs">
            <!-- И (с тактическим срезом верхнего левого угла) -->
            <path d="M0 49 L7 42 L19 42 L19 106 L65 42 L85 42 L85 138 L66 138 L66 74 L20 138 L0 138 Z" />
            <!-- Н -->
            <path d="M109 42 L128 42 L128 81 L173 81 L173 42 L192 42 L192 138 L173 138 L173 98 L128 98 L128 138 L109 138 Z" />
            <!-- Е (с косыми лезвийными окончаниями штрихов) -->
            <path d="M216 42 L295 42 L288 59 L235 59 L235 81 L282 81 L275 98 L235 98 L235 121 L288 121 L295 138 L216 138 Z" />
            <!-- Й (равномерный оптический кернинг 24px и ответный срез правого нижнего угла) -->
            <path d="M319 42 L338 42 L338 106 L384 42 L404 42 L404 131 L397 138 L385 138 L385 74 L339 138 L319 138 Z" />
          </g>
        </defs>

        <!-- Верхний тактический прицел-снежинка и надзаголовок ПОЗЫВНОЙ (завершается чисто до шеврона Й) -->
        <g class="rbp-logo-over">
          <polygon points="11,4.5 18,8.5 18,21.5 11,25.5 4,21.5 4,8.5" fill="none" stroke="rgba(122,212,255,0.48)" stroke-width="1.1" />
          <path d="M11 8.2 V21.8 M5.1 11.6 L16.9 18.4 M16.9 11.6 L5.1 18.4" stroke="#7ad4ff" stroke-width="1.3" stroke-linecap="round" />
          <circle cx="11" cy="15" r="1.9" fill="#d6f2ff" />
          <text x="28" y="20" font-family="'Oswald', sans-serif" font-size="13.5" font-weight="600" letter-spacing="6.8" fill="#9adcf9">ПОЗЫВНОЙ</text>
          <rect x="148" y="13.6" width="4.5" height="2.8" fill="#7ad4ff" />
          <line x1="155" y1="15" x2="302" y2="15" stroke="url(#iney-rule-grad)" stroke-width="1" />
        </g>

        <!-- Слово ИНЕЙ с ледяным диагональным сдвигом и кинетической анимацией раскола -->
        <g filter="url(#iney-shadow)">
          <g clip-path="url(#iney-clip-top)">
            <g class="rbp-logo-top-half">
              <use href="#iney-glyphs" transform="translate(3.6, 0)" fill="url(#iney-grad-top)" />
            </g>
          </g>
          <g clip-path="url(#iney-clip-bot)">
            <g class="rbp-logo-bot-half">
              <use href="#iney-glyphs" fill="url(#iney-grad-bot)" />
            </g>
          </g>
          <!-- Кристаллический шеврон над Й -->
          <path d="M336 15.5 L361.5 24 L387 15.5 L381.5 28 L361.5 35 L341.5 28 Z" fill="url(#iney-shard-grad)" />
          <path d="M336 15.5 L361.5 24 L387 15.5 L361.5 20.5 Z" fill="#ecfbff" opacity="0.78" />
        </g>

        <!-- Линия ледяного раскола и тёплая рассветная засечка -->
        <line class="rbp-logo-glint" x1="-2" y1="97.4" x2="416" y2="76.0" stroke="url(#iney-slice-glint)" stroke-width="1.6" />
        <rect x="-2" y="96.2" width="6" height="2.4" fill="#f2a93b" transform="rotate(-2.9 -2 97)" />
      </svg>`;
  },

  // ───── Фразы для живого «перехвата эфира» на главном экране (все со студийной озвучкой и полным словарём) ─────
  WIRE_LINES: [
    { who: "miller", en: "Good morning, Alex! Can you hear me okay?" },
    { who: "miller", en: "Sorry? In English, please." },
    { who: "miller", en: "Delete my audio file, room 204." },
    { who: "guest", en: "I work in security at Rubicon." },
    { who: "miller", en: "Good, memory looks solid." }
  ],
  modeLabel(diff) {
    if (diff === "mission") return "Задание · 3 подсказки";
    if (diff === "deaf") return "Глухо · только слух";
    return "Спокойно · субтитры";
  },

  // ───── Игровой хаб: крупный логотип по центру, крупные карточки 6 глав со звёздами ★★★ и кнопка зала тренировок ─────
  // d: { pk, M, sv, hasCur, where, stars, trained, tabs, archive } — всё посчитано в Game.title.
  title(d) {
    const { pk, M, sv, hasCur, where, stars, trained } = d;
    const P = Profile.get(), rank = this.rank();
    const nBadges = Object.keys(P.badges).length, allBadges = Object.keys(BADGES).length;
    const curMissionNum = (where && where.mission) ? Number(where.mission) : 1;
    const missionsEntries = Object.entries(pk.MISSIONS);
    const totalMissions = missionsEntries.length;
    const maxStars = Math.max(1, totalMissions) * 3;
    const curMissionObj = pk.MISSIONS[curMissionNum] || pk.MISSIONS[1] || { title: "Чужой голос" };
    const pad2 = (n) => String(n).padStart(2, "0");
    const sCur = Settings.get();
    const musicMuted = Boolean(sCur.menuMusicMuted) || (sCur.musicVol ?? 0.5) <= 0.01;
    const launchAct = hasCur ? "continue" : "new";
    const modeText = this.modeLabel(sCur.difficulty);
    const wire = this.WIRE_LINES[0];

    const nextXp = rank.next ? rank.next.at : Math.max(P.xp, 5000);
    const xpBarPct = Math.max(8, Math.min(100, Math.round(rank.pct || 0)));

    const missionNodes = missionsEntries.map(([n, m]) => {
      const num = Number(n);
      const st = sv && sv.missions && sv.missions[n];
      const cur = curMissionNum === num;
      const unlocked = Boolean(st || cur);
      const earnedStars = st ? Number(st.stars || 0) : 0;
      const badgeHTML = cur
        ? `<em class="gh-mbadge live">ИГРАТЬ</em>`
        : (st ? `<em class="gh-mbadge done">✓</em>` : `<em class="gh-mbadge lock" aria-label="Закрыто">🔒</em>`);
      const actAttrs = unlocked
        ? `data-act="${launchAct}" data-season="${M.season}"`
        : `data-act="locked-mission" data-mtitle="${esc(m.title)}"`;
      const starsHTML = [1, 2, 3].map((k) => `<i class="${k <= earnedStars ? "on" : ""}">★</i>`).join("");

      return `
        <li class="gh-road-step">
          <button type="button" class="gh-mnode rbp-vitem ${st ? "is-done" : ""} ${cur ? "is-cur is-primary" : ""} ${!unlocked ? "is-locked" : ""}" ${actAttrs}>
            <div class="gh-mico">
              <img src="art/rubicon/ico-${n}.png?v=3" alt="${esc(m.title)}">
            </div>
            <div class="gh-mbody">
              <div class="gh-mtop">
                <span class="gh-mnum">Глава ${pad2(n)}</span>
                ${badgeHTML}
              </div>
              <b class="gh-mtitle">${esc(m.title)}</b>
              <div class="gh-mstars" aria-label="Звёзд: ${earnedStars} из 3">${starsHTML}</div>
            </div>
          </button>
        </li>`;
    }).join("");

    const primaryLabel = hasCur ? "Продолжить игру" : "Начать игру";
    const primaryMeta = `Глава ${pad2(curMissionNum)} · ${esc(curMissionObj.title)}`;
    const soundTip = musicMuted ? "Включить музыку меню" : "Выключить музыку меню";

    return `
      <section class="title hub o-title rbp-noir-title rbp-game-hub">
        <div class="gh-shell">
          <!-- ШАПКА: ПРОФИЛЬ СЛЕВА, КРУПНЫЙ ЦЕНТРАЛЬНЫЙ ЛОГОТИП, ЗВУК И НАСТРОЙКИ СПРАВА -->
          <header class="gh-topbar">
            <button type="button" class="gh-player-pill rbp-vitem" data-act="coll" title="Открыть профиль и награды">
              <div class="gh-ava-wrap">
                <img src="art/rubicon/p-alex-clinic.jpg?v=11" alt="Профиль игрока">
                <span class="gh-lvl-tag">УР.${rank.i + 1}</span>
              </div>
              <div class="gh-xp-info">
                <div class="gh-xp-row">
                  <b>${esc(rank.name)}</b>
                  <span>${P.xp} / ${nextXp} XP</span>
                </div>
                <div class="gh-xp-bar"><i style="width:${xpBarPct}%"></i></div>
              </div>
            </button>

            <div class="gh-logo-box">
              ${this.logoSVG()}
              <div class="gh-logo-sub" aria-label="Игра для изучения английского языка">
                <span class="gh-logo-en">EN</span>
                <i aria-hidden="true"></i>
                <span>Шпионский английский · A2–B1</span>
              </div>
            </div>

            <div class="gh-hud-right">
              <div class="gh-stat-chip is-streak" title="Серия дней с тренировкой">
                <i>🔥</i><b>${P.streak || 0}</b>
              </div>
              <div class="gh-stat-chip is-stars" title="Собрано звёзд за главы">
                <i>★</i><b>${stars}/${maxStars}</b>
              </div>
              <button type="button" class="gh-icon-btn gh-sound-btn rbp-vitem ${musicMuted ? "is-off" : ""}" data-act="music-toggle" aria-label="${soundTip}" title="${soundTip}">
                <svg class="ico-vol-on" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M11 5L6 9H3v6h3l5 4V5z" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.8 5.8a9 9 0 0 1 0 12.4" />
                </svg>
                <svg class="ico-vol-off" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M11 5L6 9H3v6h3l5 4V5z" />
                  <path d="M16 9l6 6M22 9l-6 6" />
                </svg>
              </button>
              <button type="button" class="gh-icon-btn is-gear rbp-vitem" data-act="settings" aria-label="Настройки игры" title="Настройки игры">
                <span class="gh-gear-ico">${ICON.gear}</span>
              </button>
            </div>
          </header>

          <!-- ЦЕНТРАЛЬНАЯ КАРТОЧКА СЮЖЕТА (ОБА КОРПУСА RUBICON ПО КРАЯМ ОСТАЮТСЯ ОТКРЫТЫМИ) -->
          <div class="gh-center-wrap">
            <article class="gh-campaign-card">
              <div class="gh-seasons" role="tablist" aria-label="Сезоны игры">
                <button type="button" class="gh-season-tab is-on">
                  <span class="gh-st-dot"></span>
                  <b>Сезон 1 · Слепая зона</b>
                </button>
                <button type="button" class="gh-season-tab is-locked" data-act="locked-season" data-stitle="Город слушается">
                  <span>🔒 Сезон 2 · Город слушается</span>
                </button>
                <button type="button" class="gh-season-tab is-locked" data-act="locked-season" data-stitle="Дождь на Луне">
                  <span>🔒 Сезон 3 · Дождь на Луне</span>
                </button>
              </div>

              <div class="gh-camp-hero">
                <div class="gh-camp-copy">
                  <h2>Рубикон: Слепая зона</h2>
                  <p>Очнись в клинике без памяти, удержи легенду <strong class="gh-en-hl">живым английским</strong> и переиграй службу безопасности.</p>
                  <div class="gh-en-pills" aria-label="Формат изучения английского">
                    <span>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="1.5"/><rect x="17" y="13" width="4" height="7" rx="1.5"/></svg>
                      Живая озвучка
                    </span>
                    <span>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
                      Голос или карточки
                    </span>
                    <span>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M9 4v2M6 6c0 4 2.5 7 6 9M12 6c-1 3.5-3.5 6.5-7 8.5M14 19l3-8 3 8M15 16.5h4"/></svg>
                      Перевод по клику
                    </span>
                  </div>
                </div>
                <button type="button" class="gh-en-mode rbp-vitem" data-act="settings" title="Настроить сложность английского и субтитры">
                  <span class="gh-en-mode-top"><b>EN</b><i>·</i><span>A2–B1</span></span>
                  <small id="gh-mode-lbl">${esc(modeText)}</small>
                </button>
              </div>

              <!-- КРУПНЫЕ КАРТОЧКИ 6 ГЛАВ СО ЗНАЧКАМИ СЦЕН И ЗВЁЗДАМИ ★★★ -->
              <div class="gh-road-box">
                <div class="gh-road-head">
                  <b>Главы сезона</b>
                  <span>★ ${stars} из ${maxStars} звёзд</span>
                </div>
                <ol class="gh-road">
                  ${missionNodes}
                </ol>
              </div>

              <!-- ЗАПУСК СЮЖЕТА + КНОПКА ТРЕНИРОВКИ И КОЛЛЕКЦИИ -->
              <div class="gh-camp-foot">
                <button type="button" class="gh-play-cta rbp-vitem is-primary" data-act="${launchAct}" data-season="${M.season}">
                  <span class="gh-play-tri" aria-hidden="true">▶</span>
                  <span class="gh-play-txt">
                    <b>${esc(primaryLabel)}</b>
                    <small>${primaryMeta}</small>
                  </span>
                </button>

                ${hasCur ? `
                  <button type="button" class="gh-sec-btn gh-reset-btn rbp-vitem" data-act="new" data-season="${M.season}" title="Начать сезон с первой главы">
                    <span>↺ Заново</span>
                  </button>
                ` : ""}

                <button type="button" class="gh-sec-btn gh-train-btn rbp-vitem" data-act="train" title="Открыть тренажёр английского">
                  <span class="gh-sec-ico">${ICON.target}</span>
                  <b>Тренажёр EN</b>
                  ${trained ? "" : `<em class="gh-x2-pill">×2 XP</em>`}
                </button>

                <button type="button" class="gh-sec-btn gh-coll-btn rbp-vitem" data-act="coll" title="Коллекция стикеров и наград">
                  <span class="gh-sec-emo" aria-hidden="true">🏆</span>
                  <b>Коллекция</b>
                  <small>${nBadges}/${allBadges}</small>
                </button>
              </div>
            </article>

            <!-- ЖИВОЙ ПЕРЕХВАТ НА АНГЛИЙСКОМ: ОЗВУЧКА + ПЕРЕВОД ЛЮБОГО СЛОВА ПО КЛИКУ -->
            <div class="gh-en-wire" data-idx="0">
              <button type="button" class="gh-wire-play rbp-vitem" data-act="wire-play" title="Послушать фразу из игры" aria-label="Послушать фразу на английском">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M11 5L6 9H3v6h3l5 4V5z" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.8 5.8a9 9 0 0 1 0 12.4" />
                </svg>
              </button>
              <span class="gh-wire-tag"><i aria-hidden="true"></i>ЭФИР EN</span>
              <div class="gh-wire-line english" id="gh-wire-line">${enHTML(wire.en)}</div>
              <span class="gh-wire-hint">нажми на слово</span>
              <button type="button" class="gh-wire-next rbp-vitem" data-act="wire-next" title="Другая фраза из игры" aria-label="Следующая фраза">↻</button>
            </div>
          </div>
        </div>
      </section>`;
  },

  // ───── разговор: рисованные лица вместо фото ─────
  convStage(sc, lv) {
    const kind = sc.ui || "face";
    const cast = sc.cast || [sc.npc];
    const P = (w) => PEOPLE[w];
    // Лицо в «слоте»: его можно перерисовать с другим настроением, не трогая остальное.
    const slot = (w, bare) => {
      const p = P(w) || {};
      const src = (p.faces && p.faces.calm) || p.img;
      const inner = src ? `<img class="o-photo" src="${src}" alt="">` : Face.svg(p.face || (w === "sova" ? "owl" : {}), "", { bare });
      return `<div class="o-face-slot" data-face="${w}" data-bare="${bare ? 1 : 0}">${inner}</div>`;
    };
    if (kind === "video") {
      return `<div class="o-vc">
        <div class="o-vc-top"><span class="o-rec"></span><b>${esc(sc.title || "Call")}</b><span class="o-vc-time">00:00</span></div>
        <div class="o-vc-grid n${cast.length + 1}">
          ${cast.map((w) => `<div class="o-tile" data-who="${w}" style="background:${(P(w).face && P(w).face.bg) || "#1a2130"}">${slot(w)}<span class="o-tag">${esc(P(w).name)}</span><i class="o-tile-mic">${ICON.mic}</i></div>`).join("")}
          <div class="o-tile self" data-who="you" style="background:#2a2470">${(PEOPLE.you && PEOPLE.you.img) ? `<img class="o-photo" src="${PEOPLE.you.img}" alt="">` : Face.svg("self")}<span class="o-tag">Вы · Alex</span><i class="o-tile-mic">${ICON.mic}</i></div>
        </div>
        <div class="o-cc" hidden></div>
        <div class="o-vc-chat" hidden></div>
        <div class="o-vc-bar"><span>${ICON.mic}</span><span class="cc ${lv.subs === "live" ? "on" : ""}">CC</span><span class="end">${ICON.phone}</span></div>
      </div>`;
    }
    if (kind === "phone") {
      return `<div class="o-callcard">
        <div class="o-call-ava" data-who="${sc.npc}">${slot(sc.npc)}</div>
        <b>${esc(P(sc.npc).name)}</b><span>${esc(sc.sub || P(sc.npc).role)}</span>
        <span class="o-vc-time">00:00</span>
        <div class="o-wave">${"<i></i>".repeat(14)}</div>
      </div>`;
    }
    return `<div class="o-facecard" data-who="${sc.npc}">
      <div class="o-bubble" hidden></div>
      <div class="o-bust">${slot(sc.npc, true)}</div>
      <div class="o-plate"><b>${esc(P(sc.npc).name)}</b><span>${esc(P(sc.npc).role)}</span>${sc.place ? `<em>${esc(sc.place)}</em>` : ""}</div>
    </div>`;
  },

  // Настроение лица: happy, wow, sus, hm, angry, sad. Спокойное лицо зависит от засветки.
  convFaces(root, moodT, dead) {
    const drawFace = (who, mood) => {
      const el = $(`[data-face="${who}"]`, root);
      if (!el) return null;
      const p = PEOPLE[who] || {};
      const src = (p.faces && (p.faces[mood] || p.faces.calm)) || p.img;
      el.innerHTML = src
        ? `<img class="o-photo" src="${src}" alt="">`
        : Face.svg(p.face || (who === "sova" ? "owl" : {}), "", { bare: el.dataset.bare === "1", mood });
      return el;
    };
    const restMood = () => ((state.heat || 0) >= 60 ? "sus" : "");
    return {
      anchor() {
        const el = $(".o-bust", root) || $(".o-vc-grid", root) || $(".o-call-ava", root) || $(".o-stage", root);
        const r = el.getBoundingClientRect();
        return r.width ? { x: r.left + r.width / 2, y: r.top + r.height * 0.3 } : el;
      },
      mood(who, mood, ms = 1800) {
        if (dead()) return;
        const el = drawFace(who, mood);
        if (!el) return;
        clearTimeout(moodT[who]);
        moodT[who] = ms ? setTimeout(() => { moodT[who] = 0; if (!dead()) drawFace(who, restMood()); }, ms) : -1;
        const bust = el.closest(".o-bust") || el.closest(".o-tile") || el.closest(".o-call-ava");
        if (bust) {
          const cls = mood === "happy" || mood === "wow" ? "pop" : mood === "sus" || mood === "angry" ? "jolt" : "";
          bust.classList.remove("pop", "jolt");
          if (cls) { void bust.offsetWidth; bust.classList.add(cls); setTimeout(() => bust.classList.remove(cls), 520); }
        }
      },
      rest(who) { if (!dead() && !moodT[who] && restMood()) drawFace(who, restMood()); },
      react() { /* без мультяшных эмодзи поверх лиц */ }
    };
  }
};

// ───────── отклик: очки летят от места действия, конфетти, баннеры комбо ─────────
// Обычный (ночной) отклик остаётся в js/juice.js; здесь — мультяшные версии тех же методов.
const JUICE_TOON = {
  COLORS: ["#f0a83c", "#5cc8f2", "#d8e6f5"],

  float(text, el, kind = "") {
    this.init();
    const p = el && el.x != null ? el : this.at(el, true);
    const f = document.createElement("div");
    f.className = "floater " + kind;
    f.textContent = text;
    // Несколько надписей подряд не слипаются: каждая следующая выше и чуть позже.
    const now = performance.now();
    if (now - (this._ft || 0) > 700) this._fn = 0;
    this._ft = now;
    const k = this._fn++;
    const half = Math.min(innerWidth / 2 - 8, text.length * 7.5 + 12);
    f.style.left = clamp(p.x, half + 8, innerWidth - half - 8) + "px";
    f.style.top = clamp(p.y - k * 34, 70, innerHeight - 40) + "px";
    f.style.animationDelay = k * 110 + "ms";
    this.fl.appendChild(f);
    setTimeout(() => f.remove(), 1600 + k * 110);
  },

  confetti(el, count = 70) {
    const p = el && el.x != null ? el : this.at(el);
    const C = JUICE_TOON.COLORS, list = [];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 5 + Math.random() * 10;
      list.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.32, life: 90 + Math.random() * 50, w: 6 + Math.random() * 7, h: 4 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: C[i % C.length] });
    }
    this.spawn(list);
  },
  rain(count = 140) {
    const C = JUICE_TOON.COLORS, list = [];
    for (let i = 0; i < count; i++) {
      list.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.6, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 4, g: 0.05, life: 220 + Math.random() * 80, w: 7 + Math.random() * 7, h: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: C[i % C.length] });
    }
    this.spawn(list);
  },
  sparks(el, color = "#ffd23f", count = 14) {
    const p = el && el.x != null ? el : this.at(el);
    const list = [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5;
      list.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.08, life: 26 + Math.random() * 18, w: 4, h: 4, rot: 0, vr: 0, c: color, round: true });
    }
    this.spawn(list);
  },
  tick(t) {
    const cx = this.cv.getContext("2d");
    const k = clamp((t - this.t0) / 16.7, 0.5, 3);
    this.t0 = t;
    cx.clearRect(0, 0, this.cv.width, this.cv.height);
    this.parts = this.parts.filter((p) => p.life > 0 && p.y < this.cv.height + 40);
    for (const p of this.parts) {
      const w = p.w || (p.r || 2) * 2, h = p.h || w;
      p.vy += p.g * k; p.x += p.vx * k; p.y += p.vy * k; p.rot = (p.rot || 0) + (p.vr || 0) * k; p.life -= k; p.vx *= 0.99;
      cx.globalAlpha = clamp(p.life / 24, 0, 1);
      cx.fillStyle = p.c;
      if (p.round || p.r) { cx.beginPath(); cx.arc(p.x, p.y, w / 2, 0, 7); cx.fill(); }
      else { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillRect(-w / 2, -h / 2, w, h); cx.restore(); }
    }
    cx.globalAlpha = 1;
    this.raf = this.parts.length ? requestAnimationFrame((x) => this.tick(x)) : 0;
  },

  xp(n, el, label) {
    n = Math.round(n);
    if (!n) return;
    const P = Profile.get();
    const before = Profile.rank();
    P.xp += n;
    Profile.save();
    if (Game.inPlay() && state.season === 3) { const st = Mission.stats(); st.xp = (st.xp || 0) + n; }
    this.float(`+${n} XP${label ? " · " + label : ""}`, el, "xp");
    this.hud(true);
    const after = Profile.rank();
    if (after.i > before.i) setTimeout(() => this.rankUp(after), 600);
  },
  rankUp() {
    this.init();
    Sound.sfx("levelup");
    const r = Toon.rank();
    const o = document.createElement("div");
    o.className = "rankup";
    o.innerHTML = `<div class="rankup-in"><p>Новый ранг</p><i>${r.ico}</i><h2>${esc(r.name)}</h2>${r.perk ? `<span>${esc(r.perk)}</span>` : ""}</div>`;
    document.body.appendChild(o);
    this.confetti({ x: innerWidth / 2, y: innerHeight * 0.45 }, 110);
    // Не перехватывает клики: игра под ним продолжается.
    setTimeout(() => { o.classList.add("out"); setTimeout(() => o.remove(), 350); }, 2600);
  },
  hud(bump) {
    const box = $("#hud-xp");
    if (!box) return;
    const r = Toon.rank(), xp = Profile.get().xp;
    box.innerHTML = `<div class="xpchip ${bump ? "bump" : ""}" title="${esc(r.name)} · ${xp} XP${r.next ? " · до ранга «" + esc(r.next.name) + "» " + (r.next.at - xp) : ""}">
      <i>${r.ico}</i><div><b>${esc(r.name)}</b><div class="xp-bar"><u style="width:${r.pct}%"></u></div></div><em>${xp}</em></div>
      ${this.combo >= 2 ? `<div class="combochip ${bump ? "bump" : ""}">🔥<b>×${this.combo}</b></div>` : ""}`;
  },
  hit(el, { first = true, voice = false, base = 8 } = {}) {
    if (first) this.combo += 1; else this.combo = 0;
    const gain = base + (first ? 3 : 0) + Math.min(this.combo, 5) + (voice ? 5 : 0);
    this.xp(gain, el, voice ? "голосом" : "");
    Sound.sfx(this.combo >= 3 ? "combo" : "xp");
    if (first) this.sparks(el, "#ffd23f");
    if (voice && Profile.stat("voice") === 10) this.badge("voice");
    if (this.combo === 3 || this.combo === 5 || this.combo === 8 || this.combo === 10) {
      this.banner(`Комбо ×${this.combo}`, "combo", this.combo >= 5 ? "Чистый английский" : "Так держать");
    }
    if (this.combo === 5) this.badge("combo5");
    if (this.combo === 10) this.badge("combo10");
    this.hud(true);
    return gain;
  },
  miss() {
    if (this.combo >= 3) this.float("комбо сброшено", null, "bad");
    this.combo = 0;
    this.hud();
  },
  badge(id) {
    if (!BADGES[id]) return false;
    const P = Profile.get();
    if (P.badges[id]) return false;
    P.badges[id] = Date.now();
    Profile.save();
    if (Game.inPlay() && state.season === 3) { const st = Mission.stats(); (st.badges = st.badges || []).push(id); }
    this.init();
    const B = Toon.badge(id);
    const el = document.createElement("div");
    el.className = "badge-pop";
    el.innerHTML = `<i>${B.emo}</i><div><span>Новый стикер</span><b>${esc(B.name)}</b></div>`;
    document.body.appendChild(el);
    Sound.sfx("star");
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 400); }, 3600);
    this.xp(20, { x: 150, y: innerHeight - 120 });
    return true;
  }
};
Object.entries(JUICE_TOON).forEach(([k, fn]) => {
  if (typeof fn !== "function") return;
  const night = Juice[k];
  Juice[k] = function (...a) { return (TOON() ? fn : night).apply(this, a); };
});

// Гаджеты с эмодзи и прежними именами: «Суфлёр», «Иней», «Печенье».
(() => {
  const night = Gadgets.html;
  Gadgets.html = function (ids) {
    if (!TOON()) return night.call(this, ids);
    return ids.map((id) => {
      const custom = typeof Pack !== "undefined" && Pack.meta().gadgets && Pack.meta().gadgets[id];
      const [ico, name, how] = custom || TOON_GADGETS[id] || ["", GADGETS[id].name, GADGETS[id].how], n = this.left(id);
      return `<button class="gadget" data-gadget="${id}" ${n ? "" : "disabled"} title="${esc(how)}"><i>${ico}</i><b>${esc(name)}</b><em>${n}</em></button>`;
    }).join("");
  };
})();

// ───────── вещи на столе Грейс: как они называются ─────────
const DESK_WORDS = {
  lamp: ["a lamp", "лампа"], photo: ["a photo", "фото: кот по кличке Biscuit"], monitor: ["a monitor", "монитор"],
  calendar: ["a calendar", "календарь; пятница обведена дважды"], plant: ["a plant", "растение"], phone: ["a phone", "телефон"],
  folder: ["a blue folder", "синяя папка"], keyboard: ["a keyboard", "клавиатура"], mouse: ["a mouse", "мышь"],
  mug: ["a mug", "кружка"], stapler: ["a stapler", "степлер"], biscuits: ["a tin of biscuits", "жестянка с печеньем"],
  bin: ["a bin", "мусорная корзина"], top: ["the top drawer", "верхний ящик: зарядки и скрепки"], bottom: ["the bottom drawer", "нижний ящик"]
};

// ───────── обыск стола Грейс по её голосовым (сцена "deskSearch") ─────────
// Предлоги места и названия вещей; запретный нижний ящик; Грейс возвращается, когда кончилось время.
const DeskSearch = {
  svg() {
    const obj = (id, x, y, w, h, extra = "") =>
      `<g class="s-obj" data-id="${id}"><rect class="s-hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>${extra}</g>`;
    return `<svg class="s-desk art" viewBox="0 0 1000 620" aria-hidden="true">
      <image href="art/office/desk-grace.jpg" x="0" y="0" width="1000" height="620" preserveAspectRatio="xMidYMid slice"/>
      <g class="s-note s-n-plant"><rect x="786" y="292" width="66" height="58" rx="4" fill="#ffe27a" transform="rotate(-6 819 321)"/><text x="819" y="317" text-anchor="middle" font-size="13" font-weight="800" fill="#3a2f0c" font-family="Segoe Print, Comic Sans MS, cursive">YOGA</text><text x="819" y="335" text-anchor="middle" font-size="11" font-weight="700" fill="#3a2f0c" font-family="Segoe Print, Comic Sans MS, cursive">Sat 10:00</text></g>
      <g class="s-note s-n-folder"><rect x="218" y="366" width="76" height="58" rx="4" fill="#ffe27a" transform="rotate(6 256 395)"/><text x="256" y="391" text-anchor="middle" font-size="11" font-weight="800" fill="#3a2f0c" font-family="Segoe Print, Comic Sans MS, cursive" transform="rotate(6 256 395)">SwiftBox</text><text x="256" y="409" text-anchor="middle" font-size="13" font-weight="900" fill="#3a2f0c" font-family="Segoe Print, Comic Sans MS, cursive" transform="rotate(6 256 395)">SB-4471</text></g>
      <g class="s-crumbs" fill="#f2c47d"><circle cx="440" cy="422" r="4"/><circle cx="476" cy="432" r="3"/><circle cx="520" cy="418" r="5"/><circle cx="556" cy="434" r="3"/><circle cx="590" cy="422" r="4"/><circle cx="498" cy="436" r="3"/></g>
      ${obj("photo", 206, 26, 114, 126)}
      ${obj("calendar", 680, 22, 200, 162)}
      ${obj("lamp", 126, 152, 174, 176)}
      ${obj("monitor", 350, 148, 308, 248)}
      ${obj("plant", 764, 194, 124, 206)}
      ${obj("phone", 94, 322, 166, 86)}
      ${obj("folder", 162, 390, 190, 66)}
      ${obj("keyboard", 380, 396, 246, 50)}
      ${obj("mouse", 640, 404, 64, 42)}
      ${obj("biscuits", 674, 334, 84, 66)}
      ${obj("mug", 720, 360, 84, 72)}
      ${obj("stapler", 830, 394, 70, 46)}
      ${obj("top", 72, 496, 210, 84)}
      ${obj("bottom", 72, 578, 210, 42, `<text x="252" y="606" font-size="18">🔒</text>`)}
      ${obj("bin", 704, 536, 156, 84)}
    </svg>`;
  },

  async run(sc, tok) {
    const lv = level();
    const who = sc.who || "grace";
    $("#scene").innerHTML = `
      <section class="a-game a-search">
        <div class="s-stage"><div class="s-frame">${this.svg()}<div class="s-label" hidden></div></div></div>
        <aside class="a-card s-side">
          <header class="a-top"><span class="a-kicker">${esc(sc.place || "Стол")}</span><span class="s-clock">0:00</span></header>
          <div class="a-timer"><i></i></div>
          <div class="s-log"></div>
          <div class="s-word muted small">Нажимай на вещи — узнаешь, как они называются.</div>
          <footer><span class="s-count muted small"></span><button class="btn mint small" data-act="leave" disabled>Уйти от стола</button></footer>
        </aside>
      </section>`;
    const root = $(".a-search"), log = $(".s-log", root), frame = $(".s-frame", root);
    Music.play("tense");
    await Arcade.intro(sc, { ico: "eye", emo: "🗂️", keys: ["Читай и слушай, где искать", "under · behind · next to · in", "Любая вещь называет себя по-английски"] });
    if (tok.dead) return null;
    const S = { step: 0, found: 0, words: new Set(), drawer: false, open: false, caught: false, ended: false, sticky: false };
    const bubble = (html, cls) => { const el = document.createElement("div"); el.className = "o-bub " + cls; el.innerHTML = html; log.appendChild(el); log.scrollTop = log.scrollHeight; return el; };
    const say = async (text, o = {}) => {
      bubble(`${lv.subs === "live" || o.show ? enHTML(text) : `<span class="s-veil">🎤 голосовое · <button class="s-show">показать текст</button></span><span class="s-hid" hidden>${enHTML(text)}</span>`}<button class="o-bub-play" data-say="${esc(text)}" data-who="${who}">${ICON.play}</button>`, "them en");
      Sound.sfx("note");
      timer.pause(true);
      await raceDead(tok, Voice.sayAsync(text, { who }));
      timer.pause(false);
    };
    const count = () => { $(".s-count", root).textContent = `Слова: ${S.words.size} из ${Object.keys(DESK_WORDS).length}`; };
    count();
    let resolveEnd;
    const ended = new Promise((r) => { resolveEnd = r; });
    const end = (why) => { if (S.ended) return; S.ended = true; timer.stop(); resolveEnd(why); };
    const total = (sc.seconds || 75) * (lv.subs === "live" ? 1.25 : 1);
    const timer = Arcade.timer($(".a-timer i", root), total, () => end("time"));
    const clock = setInterval(() => { const s = Math.max(0, Math.ceil(timer.left())); const c = $(".s-clock", root); if (c) c.textContent = `Грейс вернётся через ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }, 250);
    Game.onLeave(() => { clearInterval(clock); timer.stop(); S.ended = true; });

    const label = (g, id) => {
      const [en, ru] = DESK_WORDS[id];
      const l = $(".s-label", root), fr = frame.getBoundingClientRect(), r = g.getBoundingClientRect();
      l.hidden = false;
      l.innerHTML = `<b>${esc(en)}</b><span>${esc(ru)}</span>`;
      l.style.left = clamp(r.left + r.width / 2 - fr.left, 70, fr.width - 70) + "px";
      l.style.top = Math.max(8, r.top - fr.top - 8) + "px";
      l.style.animation = "none"; void l.offsetWidth; l.style.animation = "";
      $(".s-word", root).innerHTML = `<b class="english">${esc(en)}</b> — ${esc(ru)}`;
      if (!S.words.has(id)) { S.words.add(id); count(); Juice.xp(2, g); }
      if (!Voice.busy()) Voice.say(en, { who: "guest", rate: 0.85 });
    };
    // Карточка находки. Таймер стоит, пока игрок читает (кроме запретного ящика).
    const reveal = (html, { live = false, btn = "Дальше" } = {}) => new Promise((res) => {
      const el = document.createElement("div");
      el.className = "o-find";
      el.innerHTML = `<div class="o-find-card">${html}<button class="btn primary" data-act="ok">${esc(btn)}</button></div>`;
      root.appendChild(el);
      if (!live) timer.pause(true);
      const done = () => { el.remove(); if (!live) timer.pause(false); res(); };
      $("[data-act]", el).addEventListener("click", done, { once: true });
      ended.then(() => { if (el.isConnected) { el.remove(); res(); } });
    });
    const tasks = sc.tasks;
    const next = async () => {
      const t = tasks[S.step];
      if (!t) return;
      if (t.me) { bubble(esc(t.me), "me"); await sleep(600); }
      if (tok.dead || S.ended) return;
      await say(t.say);
    };
    let busy = false;
    const onClick = async (e) => {
      const sh = e.target.closest(".s-show");
      if (sh) { const b = sh.closest(".o-bub"); $(".s-veil", b).hidden = true; $(".s-hid", b).hidden = false; return; }
      const sayBtn = e.target.closest("[data-say]");
      if (sayBtn) return Voice.say(sayBtn.dataset.say, { who: sayBtn.dataset.who, rate: 0.85 });
      if (e.target.closest('[data-act="leave"]')) return end("left");
      const g = e.target.closest(".s-obj");
      if (!g || busy || S.ended || tok.dead) return;
      const id = g.dataset.id;
      const t = tasks[S.step];
      label(g, id);
      if (id === "bottom" && !S.drawer) {
        busy = true;
        g.classList.add("opening");
        Sound.sfx("drawer");
        await sleep(1400);
        g.classList.remove("opening");
        if (S.ended) { busy = false; return; }
        g.classList.add("open");
        S.drawer = true; S.open = true;
        Juice.badge("nosy");
        (sc.drawer.clues || []).forEach((c) => Clues.add(c));
        await reveal(sc.drawer.html, { live: true, btn: "Закрыть ящик" });
        S.open = false;
        g.classList.remove("open");
        Sound.sfx("drawer");
        busy = false;
        return;
      }
      if (!t || id !== t.target) { Sound.sfx("pop"); return; }
      busy = true;
      S.step += 1;
      S.found += 1;
      g.classList.add("moved");
      root.classList.add("did-" + id);
      Sound.sfx(t.win ? "combo" : "ok");
      Juice.hit(g, { first: true, base: 10 });
      if (t.win) { S.sticky = true; Notes.add({ kind: "item", src: "item", scene: sc.id, time: sc.time || "", text: t.item || "" }); $('[data-act="leave"]', root).disabled = false; }
      await reveal(`<h3>${esc(t.title)}</h3>${t.html}<p class="o-find-q">${esc(t.ru)}</p>`);
      busy = false;
      if (S.ended || tok.dead) return;
      await next();
    };
    root.addEventListener("click", onClick);
    await next();
    const why = await raceDead(tok, ended);
    clearInterval(clock);
    root.removeEventListener("click", onClick);
    if (tok.dead) return null;
    Music.stop();
    Voice.stop();
    // Грейс возвращается.
    S.caught = why === "time" && S.open;
    Sound.sfx("steps");
    await sleep(900);
    const line = S.caught ? sc.back.caught : S.sticky ? sc.back.ok : sc.back.late;
    bubble(enHTML(line), "them en");
    await raceDead(tok, Voice.sayAsync(line, { who }));
    if (tok.dead) return null;
    if (S.caught) Heat.add(25, "Грейс застала тебя у своего ящика");
    if (sc.done) sc.done(state, S);
    Store.save();
    if (Heat.over()) return { fail: "Грейс застала тебя в своём ящике, и вопросов стало слишком много. Легенда сгорела." };
    const xp = S.found * 6 + (S.sticky ? 15 : 0);
    const notes = Object.entries(DESK_WORDS).filter(([id]) => S.words.has(id)).slice(0, 8).map(([, w]) => `<b class="english">${esc(w[0])}</b><span>${esc(w[1])}</span>`);
    const act = await Arcade.result(sc, { score: S.found, max: tasks.filter((t) => t.target).length, xp, notes, title: S.caught ? "Застукали" : S.sticky ? "Номер найден" : "Не успел(а)",
      line: `Найдено по указаниям: ${S.found} из ${tasks.filter((t) => t.target).length} · слов: ${S.words.size}` });
    return act === "again" ? { again: true } : null;
  }
};

// ───────── лифт: быстрый small talk с Максом (сцена "elevator") ─────────
// Кабина с этажами, рисованное лицо, шкала неловкости. Ночной «быстрый ответ» — Lift в js/arcade.js.
const LiftCab = {
  async run(sc, tok) {
    const who = sc.who || "max";
    const items = val(sc.items, state);
    const lv = level();
    $("#scene").innerHTML = `
      <section class="a-game a-lift">
        <div class="lift-cab">
          <div class="lift-top"><div class="lift-disp"><b>G</b><span>▲</span></div></div>
          <div class="lift-in">
            <div class="lift-panel">${items.map((_, i) => `<i data-f="${items.length - i}">${items.length - i}</i>`).join("")}</div>
            <div class="lift-rail"></div>
            <div class="o-bubble" hidden></div>
            <div class="lift-npc" data-who="${who}"></div>
          </div>
          <div class="lift-doors"><i></i><i></i></div>
        </div>
        <div class="a-card lift-side">
          <header class="a-top"><span class="a-kicker">Этаж <b class="lift-n">0</b> из ${items.length}</span><div class="lift-awk" title="Шкала неловкости"></div></header>
          <div class="a-timer"><i></i></div>
          <p class="lift-q muted">Двери закрываются…</p>
          <div class="lift-opts"></div>
          <p class="muted small lift-tip">${Mic.supported() ? "Клавиши 1–3. Или держи пробел и скажи ответ вслух — за голос больше опыта." : "Клавиши 1, 2, 3 тоже работают."}</p>
        </div>
      </section>`;
    const root = $(".a-lift"), npc = $(".lift-npc", root), bub = $(".o-bubble", root), opts = $(".lift-opts", root);
    const face = (mood) => {
      const p = PEOPLE[who] || {};
      const src = (p.faces && (p.faces[mood] || p.faces.calm)) || p.img;
      npc.innerHTML = src
        ? `<img class="o-photo" src="${src}" alt="">`
        : Face.svg(p.face, "", { bare: true, mood });
    };
    face("");
    let awkward = 0, right = 0, voiceHits = 0, floor = 0;
    const drawAwk = () => { $(".lift-awk", root).innerHTML = items.map((_, i) => `<i class="${i < awkward ? "on" : ""}">😬</i>`).join(""); };
    drawAwk();
    await Arcade.intro(sc, { ico: "chat", emo: "🛗", keys: ["Выбери естественный ответ", "Не успел — неловкая пауза", "Можно ответить голосом"] });
    if (tok.dead) return null;
    root.classList.add("closed");
    Sound.sfx("ding");
    await sleep(900);
    const notes = [];
    for (const it of items) {
      if (tok.dead) return null;
      floor += 1;
      const ok = await this.turn(sc, tok, root, it, who, lv, face, (v) => { if (v) voiceHits += 1; });
      if (tok.dead) return null;
      if (ok) right += 1; else { awkward += 1; drawAwk(); }
      notes.push(`<b class="english">${esc(it.say)}</b><span class="english">→ ${esc(it.right)}</span>`);
      // едем на следующий этаж
      root.classList.add("moving");
      opts.innerHTML = "";
      $(".lift-q", root).textContent = "…";
      await sleep(650);
      $(".lift-disp b", root).textContent = String(floor);
      $(".lift-n", root).textContent = String(floor);
      $$(".lift-panel i", root).forEach((b) => b.classList.toggle("on", Number(b.dataset.f) === floor));
      Sound.sfx("tick");
      root.classList.remove("moving");
      await sleep(250);
    }
    bub.hidden = true;
    root.classList.remove("closed");
    Sound.sfx("ding");
    face(awkward === 0 ? "happy" : awkward >= 3 ? "hm" : "");
    if (sc.done) sc.done(state, { right, total: items.length });
    await sleep(900);
    const xp = right * 12 + voiceHits * 5;
    const act = await Arcade.result(sc, { score: right, max: items.length, xp, notes: notes.slice(0, 6), line: awkward ? `Неловких пауз: ${awkward} из ${items.length}` : "Ни одной неловкой паузы", badge: "smooth" });
    return act === "again" ? { again: true } : null;
  },

  turn(sc, tok, root, it, who, lv, face, onVoice) {
    return new Promise((resolve) => {
      const bub = $(".o-bubble", root), box = $(".lift-opts", root), q = $(".lift-q", root);
      const list = shuffle([{ t: it.right, ok: true }, ...it.wrong.map((t) => ({ t, ok: false }))]);
      let done = false, timer = null, handler = null;
      const showLine = (reveal) => {
        bub.hidden = false;
        bub.className = "o-bubble" + (reveal ? "" : " veil");
        bub.innerHTML = reveal ? enHTML(it.say) : "• • •";
      };
      showLine(lv.subs === "live");
      q.textContent = "Что ответишь?";
      box.innerHTML = list.map((o, i) => `<button class="lift-opt" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(o.t)}</span></button>`).join("");
      face("");
      $(".lift-npc", root).classList.add("speaking");
      const cleanup = () => {
        window.removeEventListener("keydown", onKey);
        if (handler) { PTT.unbind(handler); Mic.abort(); }
        if (timer) timer.stop();
      };
      const pick = async (i, viaVoice) => {
        if (done) return;
        done = true;
        cleanup();
        Voice.stop();
        $(".lift-npc", root).classList.remove("speaking");
        showLine(true);
        const o = i == null ? null : list[i];
        const ok = !!(o && o.ok);
        $$(".lift-opt", box).forEach((b, k) => { b.disabled = true; b.classList.add(list[k].ok ? "right" : k === i ? "wrong" : "dim"); });
        if (ok) {
          face("happy");
          Juice.hit($(".lift-npc", root), { first: true, voice: viaVoice, base: 6 });
          if (viaVoice) onVoice(true);
          q.textContent = "Естественно. Едем дальше.";
          if (it.back) await raceDead(tok, Promise.race([Voice.sayAsync(it.back, { who }), sleep(3000)]));
          else await sleep(700);
        } else {
          face("hm");
          Juice.miss();
          Sound.sfx("awkward");
          Juice.float(i == null ? "…тишина" : "неловко", $(".lift-npc", root), "bad");
          q.textContent = it.why || "Так не отвечают. Верный вариант подсвечен.";
          await sleep(2300);
        }
        resolve(ok);
      };
      const onKey = (e) => {
        if (Game.paused || !$("#modal").hidden) return;
        if (/^[1-3]$/.test(e.key)) pick(Number(e.key) - 1, false);
      };
      window.addEventListener("keydown", onKey);
      box.onclick = (e) => { const b = e.target.closest(".lift-opt"); if (b) pick(Number(b.dataset.i), false); };
      // Ответ голосом: распознанное сравнивается с вариантами по словам.
      if (Mic.supported()) {
        handler = {
          start() { Voice.stop(); Sound.sfx("ptt-on"); Mic.start(); root.classList.add("mic"); },
          async end() {
            root.classList.remove("mic");
            Sound.sfx("ptt-off");
            const said = norm(await Mic.stop());
            if (!said || done) return;
            const sw = new Set(said.split(" "));
            let best = -1, bestScore = 0;
            list.forEach((o, i) => {
              const ws = norm(o.t).split(" ");
              const s = ws.filter((w) => sw.has(w)).length / ws.length;
              if (s > bestScore) { bestScore = s; best = i; }
            });
            if (bestScore >= 0.6) pick(best, true);
            else UI.toast("Не разобрал. Скажи вариант целиком или нажми на него.", "info");
          }
        };
        PTT.bind(handler);
      }
      Game.onLeave(() => { done = true; cleanup(); });
      // Время пошло, когда реплика прозвучала.
      Voice.sayAsync(it.say, { who }).then(() => {
        $(".lift-npc", root).classList.remove("speaking");
        if (done || tok.dead) return;
        timer = Arcade.timer($(".a-timer i", root), (sc.secs || 7) * (lv.subs === "live" ? 1.25 : lv.subs === "none" ? 0.85 : 1), () => pick(null, false));
      });
    });
  }
};
