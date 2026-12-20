// Реестр сезонов на общем движке.
// Активный главный сезон — «Рубикон» (PACKS.rubicon).
// «Онбординг» (PACKS.office) скрыт из вкладок титула (не входит в Pack.list()), но полностью рабочий.
// «Город слушается» и «Дождь на Луне» — только плашки «🔒 скоро» на титульном экране без файлов сюжетов.

const PACKS = {};

const Pack = {
  cur: "rubicon",
  tables() { return { LEGEND, LEGEND_GROUPS, PHRASES, EXPLAIN, CLUES, SUSPECTS, DOSSIER_FIELDS, MISSIONS, CAST, ORDERS, PLANS, FINALE, FLOW: FLOW3 }; },
  put(pack) {
    const t = this.tables();
    for (const k in t) {
      const dst = t[k], src = pack[k];
      if (!src) continue;
      if (Array.isArray(dst)) { dst.length = 0; dst.push(...src); }
      else { Object.keys(dst).forEach((x) => delete dst[x]); Object.assign(dst, src); }
    }
  },
  _saved: [],
  overlay(pack) {
    for (const [tbl, k, had, v] of this._saved.reverse()) { if (had) tbl[k] = v; else delete tbl[k]; }
    this._saved = [];
    const lay = (tbl, src) => Object.entries(src || {}).forEach(([k, v]) => { this._saved.push([tbl, k, k in tbl, tbl[k]]); tbl[k] = v; });
    lay(PEOPLE, pack.people);
    lay(GLOSSARY, pack.glossary);
  },
  use(id) {
    if (!PACKS[id] || PACKS[id].meta.soon) id = "rubicon";
    this.cur = id;
    this.put(PACKS[id]);
    this.overlay(PACKS[id]);
    document.body.dataset.pack = id;
  },
  meta(id = this.cur) { return (PACKS[id] || PACKS.rubicon).meta; },
  bySeason(n) { return Object.values(PACKS).find((p) => p.meta.season === n) || null; },
  list: () => ["rubicon", "halo", "moon"]
};

PACKS.rubicon = {
  ...RUBICON,
  meta: {
    id: "rubicon", season: 7, key: "iney-v1pro-rubicon", tab: "Слепая зона", pill: "", tabSub: "главный сюжет",
    isNew: true, featured: true, theme: "toon",
    kicker: "Шпионский триллер · 6 глав", title: "Рубикон", unit: "Глава", cta: "Очнуться в палате",
    lead: "Ты приходишь в себя в клинике ИИ-корпорации Rubicon без памяти. По документам ты американец Алекс Фрост из Огайо — но думаешь по-русски, а через полчаса шеф безопасности ждёт тебя на полиграф.",
    bg: "art/rubicon/bg-title-hub.jpg?v=3", look: "cine",
    dossierNote: "Люди корпорации Rubicon: что они знают о прошлой ночи и твоей биографии.",
    whisperSay: "🧠 Всплыло в памяти: ",
    gadgets: {
      whisper: ["🧠", "Инстинкт", "Всплывёт готовая фраза по-английски"],
      freeze: ["🧊", "Выдержка", "Снизить засветку на 25"]
    },
    legendKicker: "Легенда · личное дело Rubicon",
    legendLead: "Alex Frost — ведущий специалист по уязвимостям Rubicon, уроженец Огайо.",
    legend3: "Прикрытие",
    legendMore: [["Корпорация", "I work in security at Rubicon."], ["По документам", "I was born in Columbus, Ohio."]]
  }
};

// Плашки будущих сезонов на титуле (только кнопки «🔒 скоро», без контента)
PACKS.halo = {
  meta: { id: "halo", season: 6, key: "iney-halo", tab: "Город слушается", soon: true }
};

PACKS.moon = {
  meta: { id: "moon", season: 4, key: "iney-moon", tab: "Дождь на Луне", soon: true }
};

// Скрытый сезон «Онбординг» (не показан во вкладках Pack.list(), открывается через Game.title("office"))
PACKS.office = {
  ...OFFICE,
  meta: {
    id: "office", season: 5, key: "iney-s3", tab: "Онбординг", isNew: true, theme: "toon",
    kicker: "Сезон · 6 миссий", title: "Онбординг", unit: "Миссия", cta: "Начать сезон",
    lead: "Тебя взяли офис-ассистентом в стартап в Кремниевой долине. Внутри — крот, сделка в пятницу. Переводчика нет: твой английский и есть твоя легенда.",
    bg: "art/office/bg-title.jpg", look: "cine",
    dossierNote: "Подозреваемые: у кого был пропуск №07 в прошлый четверг в 21:40.",
    legendKicker: "Легенда · рабочая виза США",
    legendLead: "Frost — это «иней». Сова считает, что это смешно. В Сан-Франциско — два месяца: two months.",
    legendNote: "Каждую строку тебе придётся сказать вслух. Её будут проверять — и не один раз.",
    legendPhrases: ["from", "worked"],
    legend3: "Хобби", legendMore: [["В Сан-Франциско", "I've been in San Francisco for two months."]],
    replayLast: "Переиграть пятницу",
    endNote: "Конец сезона «Онбординг». Тренировка и стикеры — в главном меню."
  }
};

Pack.use("rubicon");
