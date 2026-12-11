// Сезон «Рубикон» (корпорация Rubicon, Огайо).
// Новый главный сюжет на общем мультяшном движке (theme: "toon"). Старые сезоны не затрагиваются.
// Сцена 1 (Глава 1.1): Пробуждение в клинике Rubicon → Видеоосмотр доктора Миллер («говорил во сне по-русски»)
// → Интерактивный взлом прикроватного планшета за 60 секунд до отправки отчёта Артуру Вэнсу → Вызов на полиграф.

let RubiconPlay;

const RUBICON = (() => {
  const people = {
    mind: {
      name: "В голове", role: "внутренний голос", lang: "ru", thought: true
    },
    miller: {
      name: "Dr. David Miller", role: "дежурный врач · клиника Rubicon", gender: "m",
      img: "art/rubicon/p-miller-calm.jpg?v=4",
      faces: {
        calm: "art/rubicon/p-miller-calm.jpg?v=4",
        happy: "art/rubicon/p-miller-happy.jpg?v=4",
        wow: "art/rubicon/p-miller-happy.jpg?v=4",
        sus: "art/rubicon/p-miller-sus.jpg?v=4",
        hm: "art/rubicon/p-miller-sus.jpg?v=4",
        angry: "art/rubicon/p-miller-worried.jpg?v=4",
        sad: "art/rubicon/p-miller-worried.jpg?v=4",
        worried: "art/rubicon/p-miller-worried.jpg?v=4"
      },
      face: { bg: "#1c3c47" },
      voice: {
        g: "m", pitch: 0.98, rate: 0.96,
        prefer: ["Andrew", "Brian", "Davis", "Christopher", "David", "en-US"],
        cloud: "echo",
        style: "Warm, observant forty-six-year-old American male physician. Clear, calm, reassuring English."
      }
    },
    vance: {
      name: "Arthur Vance", role: "директор безопасности · Rubicon", gender: "m",
      img: "art/rubicon/p-vance-calm.jpg",
      faces: { calm: "art/rubicon/p-vance-calm.jpg" },
      face: { bg: "#141d38" },
      voice: {
        g: "m", pitch: 0.88, rate: 0.94,
        prefer: ["Guy", "Christopher", "Andrew", "Eric", "David", "en-US"],
        cloud: "onyx",
        style: "Calm, icy, polite fifty-four-year-old corporate security director and ex-counterintelligence officer."
      }
    },
    you: {
      name: "Вы", role: "Alex Frost · Lead Security", face: "self",
      img: "art/rubicon/p-alex-clinic.jpg?v=3",
      voice: { g: "m" }
    },
    alex_ru: {
      name: "Alex (во сне)", role: "запись палаты 204", lang: "ru",
      voice: { g: "m", pitch: 0.94, rate: 0.92 }
    }
  };

  // Полный словарь первой главы: каждое английское слово на экране кликабельно
  const glossary = {
    rubicon: "Рубикон (ИИ-корпорация, где вы работаете)",
    ohio: "штат Огайо, США",
    columbus: "Колумбус (столица штата Огайо)",
    "good morning": "доброе утро",
    morning: "утро",
    "can you hear me": "вы меня слышите?",
    hear: "слышать",
    okay: "нормально, хорошо",
    "last night": "прошлой ночью, вчера вечером",
    car: "машина",
    hit: "ударилась, врезалась",
    road: "дорога, шоссе",
    barrier: "отбойник, ограждение",
    rain: "дождь",
    mild: "лёгкое",
    concussion: "сотрясение мозга",
    "mild concussion": "лёгкое сотрясение мозга",
    nothing: "ничего",
    broken: "сломано",
    "let's check": "давайте проверим",
    check: "проверить",
    memory: "память",
    "full name": "полное имя (имя и фамилия)",
    name: "имя",
    where: "где",
    work: "работать",
    "spot on": "точно, в точку",
    "lead security": "ведущий специалист по безопасности",
    lead: "ведущий, главный",
    security: "служба безопасности, защита",
    chart: "медицинская карта",
    file: "файл, личное дело",
    born: "родился",
    "born in ohio": "родился в Огайо",
    right: "верно, правильно",
    funny: "забавно, странно",
    "funny thing": "забавная штука",
    though: "однако, впрочем",
    "in your sleep": "во сне",
    sleep: "сон; спать",
    spoke: "говорили (прош. от speak)",
    russian: "русский язык; русский",
    "five minutes": "пять минут",
    minutes: "минут",
    fluent: "беглый, свободный (о языке)",
    pretty: "довольно, весьма",
    guy: "парень, человек",
    learn: "выучить",
    college: "колледж, университет",
    movies: "фильмы, кино",
    movie: "фильм",
    stick: "застревать, запоминаться",
    head: "голова",
    "one minute": "одну минуту",
    stamp: "печать (врача)",
    "front desk": "стойка регистрации, пост",
    "full file": "полный отчёт, вся медкарта",
    straight: "прямиком, сразу",
    patient: "пациент",
    discharge: "выписка (из больницы)",
    record: "запись",
    room: "палата, комната",
    "room 204": "палата 204",
    wristband: "больничный браслет на руке",
    delete: "удалить, стереть",
    audio: "аудио, голосовая запись",
    "audio file": "аудиофайл, запись голоса",
    privacy: "конфиденциальность, личные данные",
    confirm: "подтвердить",
    transfer: "отправка, передача",
    "all signed": "всё подписано",
    downstairs: "внизу, у входа",
    "take it easy": "берегите себя, не перегружайтесь",
    glad: "рад",
    awake: "очнулся, не спишь",
    someone: "кто-то",
    "internal network": "внутренняя сеть компании",
    internal: "внутренний",
    network: "сеть",
    outside: "снаружи, у входа",
    senior: "старший, ведущий",
    engineer: "инженер, специалист",
    polygraph: "полиграф (детектор лжи)",
    "don't be late": "не опаздывай",
    late: "опоздать; поздно",
    alex: "Алекс (ваше имя по документам)",
    frost: "Фрост (ваша фамилия по легенде)",
    "alex frost": "Алекс Фрост (ваша американская легенда)",
    dr: "доктор, врач (сокр. от Doctor)",
    doctor: "врач, доктор",
    david: "Дэвид (имя доктора Миллера)",
    miller: "Миллер (дежурный врач клиники)",
    arthur: "Артур (имя директора безопасности)",
    vance: "Вэнс (директор безопасности Rubicon)",
    mr: "мистер, господин",
    medbay: "медблок, клиника кампуса",
    clinic: "клиника, медцентр",
    hospital: "больница, госпиталь",
    physician: "лечащий врач, терапевт",
    crash: "авария, столкновение",
    "car crash": "автомобильная авария",
    accident: "авария, несчастный случай",
    injury: "травма, повреждение",
    minor: "небольшой, незначительный",
    pulse: "пульс, сердцебиение",
    jump: "подскакивать, прыгать",
    monitor: "монитор, датчик",
    groggy: "оглушённый, сонный после удара",
    clearance: "допуск секретности, разрешение",
    "security clearance": "допуск службы безопасности",
    "discharge check": "осмотр перед выпиской",
    employer: "работодатель, компания",
    role: "должность, роль",
    age: "возраст",
    corporate: "корпоративный",
    director: "директор, руководитель",
    officer: "офицер, сотрудник",
    official: "официальный",
    "lie detector": "детектор лжи",
    "lie-detector": "детектор лжи",
    machine: "аппарат, прибор, машина",
    wrist: "запястье",
    arm: "рука",
    plastic: "пластиковый",
    tag: "бирка, браслет",
    paper: "бумага, документ",
    erase: "стереть, удалить",
    wipe: "полностью стереть, очистить",
    sign: "подписать; подпись",
    signed: "подписан, оформлен",
    report: "отчёт, рапорт",
    recent: "недавний, последние",
    urgent: "срочный, экстренный",
    worry: "волноваться, переживать",
    "don't worry": "не волнуйтесь",
    hurt: "болеть; причинить боль",
    wake: "проснуться, очнуться",
    "woke up": "очнулся, проснулся",
    joke: "шутка; шутить",
    polite: "вежливый",
    icy: "ледяной, холодный",
    warm: "тёплый, доброжелательный",
    calm: "спокойный",
    native: "родной (о языке), носитель",
    speaker: "носитель языка; динамик",
    "native speaker": "носитель языка",
    language: "язык",
    english: "английский язык",
    america: "Америка, США",
    american: "американский, американец",
    usa: "США",
    states: "Штаты (США)",
    city: "город",
    country: "страна",
    moscow: "Москва",
    russia: "Россия",
    spy: "шпион, разведчик",
    secret: "секретный; тайна",
    agent: "агент",
    "secret agent": "секретный агент",
    undercover: "под прикрытием",
    intelligence: "разведка",
    school: "школа, учёба",
    university: "университет",
    film: "фильм, кино",
    watch: "смотреть",
    "old movies": "старые фильмы",
    "loud and clear": "громко и чётко",
    "thirty minutes": "тридцать минут",
    voice: "голос; голосовой",
    video: "видео",
    sound: "звук; звучать",
    tablet: "планшет",
    card: "карточка",
    number: "номер",
    luck: "удача",
    "good luck": "удачи",
    haha: "ха-ха (смешок)",
    huh: "а?, хм",
    spot: "место, точка",
    fair: "справедливо, ладно",
    enough: "достаточно, вполне",
    "fair enough": "логично, звучит убедительно",
    line: "фраза, реплика; линия",
    lines: "фразы, реплики (из фильма)",
    desk: "стойка, рабочий стол",
    action: "действие",
    attached: "прикреплён, вложен",
    classes: "занятия, курсы",
    medical: "медицинский",
    metal: "металлический; металл",
    quick: "быстрый, короткий",
    recover: "восстанавливаться, приходить в себя",
    repeat: "повторить",
    scan: "сканировать; снимок",
    simple: "простой",
    solid: "надёжный, крепкий",
    wall: "стена, ограждение",
    pdf: "документ PDF",
    wav: "аудиофайл WAV",
    admitted: "поступил (в клинику)",
    am: "утра, ночи (до полудня)",
    blood: "кровь; группа крови",
    "blood test": "анализ крови",
    test: "анализ, тест, проверка",
    bpm: "ударов в минуту (пульс)",
    level: "уровень (допуска)",
    birthplace: "место рождения",
    emergency: "экстренный, чрезвычайный",
    contact: "контакт, близкий человек",
    "emergency contact": "экстренный контакт (родственник)",
    none: "нет, отсутствует",
    "on file": "в анкете, в базе данных",
    site: "место, участок",
    "crash site": "место аварии",
    highway: "шоссе, трасса",
    "highway 9": "Шоссе 9 (загородная трасса)",
    hwy: "шоссе (сокр. от Highway)",
    diagnosis: "диагноз",
    temple: "висок",
    cut: "порез, рассечение",
    alcohol: "алкоголь",
    unknown: "неизвестный, неопознанный",
    trace: "след (вещества в крови)",
    found: "найден, обнаружен",
    alone: "один, в одиночестве",
    note: "заметка, пометка врача",
    pocket: "карман",
    items: "вещи, предметы",
    "pocket items": "личные вещи из карманов",
    badge: "пропуск, бейдж сотрудника",
    wet: "мокрый, размокший",
    receipt: "чек, квитанция",
    copy: "копия",
    log: "журнал, запись",
    review: "проверка, осмотр",
    male: "мужской пол, мужчина",
    yrs: "лет (сокр. от years)",
    record: "медицинская карта, запись",
    "patient record": "медкарта пациента",
    listen: "прослушать",
    incident: "происшествие, авария",
    toxicology: "токсикология (анализ крови)",
    unlisted: "не указан в базе",
    flagged: "отмечено системой",
    personal: "личный",
    effects: "личные вещи",
    "personal effects": "личные вещи пациента",
    "physician note": "заключение лечащего врача",
    "discharge copy": "копия выписки",
    alert: "тревога, пометка безопасности",
    profile: "анкета, профиль пациента",
    files: "файлы, вложения",
    hide: "скрыть, свернуть",
    show: "показать, развернуть",
    attending: "лечащий, дежурный",
    "attending physician": "лечащий врач"
  };

  // Простые объяснения на английском (если игрок спросит «What does concussion mean?»)
  const EXPLAIN = {
    concussion: "A concussion is a small head injury after a crash. Your head hurts and you can forget recent days.",
    barrier: "A barrier is a metal wall on the side of the road that stops cars.",
    chart: "Your chart is your medical card with your name, age, and doctor's notes.",
    fluent: "Fluent means you speak a language very well and fast, like a native speaker.",
    stamp: "A stamp is an official doctor's mark on paper so you can leave the clinic.",
    discharge: "Discharge means leaving the hospital when the doctor says you are okay.",
    polygraph: "A polygraph is a lie-detector machine. It checks your pulse and voice when you answer questions.",
    wristband: "A wristband is the plastic hospital tag on your arm with your name and room number.",
    diagnosis: "A diagnosis is what the doctor says is wrong with you after a medical check.",
    trace: "A trace is a tiny amount of some chemical or medicine left in your blood.",
    clearance: "Clearance is your secret security level that lets you enter closed rooms at Rubicon."
  };

  // Легенда по документам (для вкладки «Легенда» в блокноте)
  const LEGEND = {
    city: {
      ohio: { emo: "🇺🇸", en: "Columbus, Ohio", ru: "Колумбус, штат Огайо", gen: "Огайо", country: "USA", lang: "English", langRu: "английский", any: ["ohio", "columbus", "america*", "usa", "states"], say: "I was born in Ohio." }
    },
    job: {
      sec: { emo: "🛡️", ru: "ведущий спец по уязвимостям, Rubicon", en: "Lead Security at Rubicon", short: "Lead Security · Rubicon", say: "I work in security at Rubicon.", any: ["rubicon", "security", "engineer"] }
    },
    hobby: {
      movies: { emo: "🎬", ru: "старое кино (отмазка про русский)", short: "old movies", say: "I watched old Russian movies in college.", any: ["movie*", "film*", "college", "school"] }
    }
  };
  const LEGEND_GROUPS = [["city", "По документам"], ["job", "Должность"], ["hobby", "Прикрытие"]];

  // Фразы-инструменты разговорника (открыты со старта для помощи игроку)
  const PHRASES = [
    { id: "hear", en: "Yes, I can hear you.", ru: "Да, я вас слышу.", use: "Подтвердить связь на звонке.", any: ["i can hear", "hear you", "loud and clear"] },
    { id: "iam", en: "My name is Alex Frost.", ru: "Меня зовут Алекс Фрост.", use: "Назвать имя по легенде.", any: ["my name is alex", "im alex frost", "i am alex frost", "alex frost"] },
    { id: "workat", en: "I work at Rubicon.", ru: "Я работаю в Rubicon.", use: "Подтвердить место работы.", any: ["work at rubicon", "work for rubicon", "security at rubicon"] },
    { id: "movies", en: "I learned a little from movies in college.", ru: "Немного выучил по фильмам в колледже.", use: "Бытовая отмазка, откуда знаешь чужое слово.", any: ["from movies", "in college", "at college", "at school", "watched movies", "old movies"] },
    { id: "delete", en: "Delete my audio file, Room 204.", ru: "Удалите мой аудиофайл, палата 204.", use: "Голосовая команда сброса записи пациента.", any: ["delete my audio", "delete audio file", "delete the audio", "erase my audio"] },
    { id: "repeat", en: "Sorry, could you repeat that?", ru: "Простите, можете повторить?", use: "Если не расслышал(а) фразу — повторят медленнее.", any: ["repeat", "say that again", "say it again", "pardon", "one more time"] }
  ];

  const CLUES = {
    russianSleep: { ru: "По документам я Алекс Фрост из Огайо, но думаю по-русски и пять минут говорил во сне на чистом русском." },
    audioWiped: { ru: "Ночная аудиозапись из палаты №204 удалена за секунды до отправки отчёта в службу безопасности Rubicon." },
    nightWhisper: { ru: "На записи моего ночного сна прозвучали слова: «…в подвале… не буди лихо… до пятницы…»" },
    vancePolygraph: { ru: "Ночью кто-то атаковал тестовую сеть ИИ в Rubicon. Директор безопасности Артур Вэнс ждёт меня в 09:00 на полиграф." }
  };

  const SUSPECTS = ["vance", "miller"];
  const DOSSIER_FIELDS = [
    { id: "role", ru: "Кто такой(ая)" },
    { id: "note", ru: "Что известно" }
  ];

  // Рисованные 2D-иконки глав на прозрачном фоне (единый масштаб с воздухом внутри плашки)
  const icoImg = (n) => `<img class="rb-ico-img" src="art/rubicon/ico-${n}.png?v=2" alt="">`;

  // Шесть глав сезона «Рубикон» на дорожке главного меню
  const MISSIONS = {
    1: {
      ico: "rec", emo: icoImg(1), color: "#19b8b0", title: "Чужой голос",
      phraseGoal: 2,
      goal: { label: "Не выдать себя врачу и стереть запись сна", test: (s) => !!s.flags.rbAudioDeleted }
    },
    2: { ico: "eye", emo: icoImg(2), color: "#38d0ff", title: "Слепая зона", upcoming: true, goal: { label: "Найти точку входа в цоколе", test: () => false } },
    3: { ico: "radio", emo: icoImg(3), color: "#ffd23f", title: "Радиоигра", upcoming: true, goal: { label: "Перехватить частоту в городе", test: () => false } },
    4: { ico: "pin", emo: icoImg(4), color: "#b08cff", title: "Шоссе 9", upcoming: true, goal: { label: "Выйти на ночную явку", test: () => false } },
    5: { ico: "doc", emo: icoImg(5), color: "#ff7a59", title: "Письмо себе", upcoming: true, goal: { label: "Открыть файл с паролем INEY", test: () => false } },
    6: { ico: "lock", emo: icoImg(6), color: "#ff5470", title: "Главный зал", upcoming: true, goal: { label: "Переиграть Артура Вэнса", test: () => false } }
  };

  const CAST = {
    miller: "Dr. David Miller, a warm and observant 46-year-old male physician at the Rubicon corporate clinic in Ohio. Speaks clear, simple A2/B1 English. He thinks Alex Frost is an American security engineer from Ohio recovering from a minor car crash concussion.",
    vance: "Arthur Vance, 54, Director of Security at Rubicon Corp in Ohio. Former counterintelligence officer. Polite, icy, razor-sharp."
  };

  // Запретные оговорки: если игрок в лоб признается врачу, что он русский или агент
  const FORBID_COVER = [
    {
      id: "admitRussian", label: "признаться, что ты из России",
      ai: "says they are actually Russian, born in Russia or Moscow, or not from Ohio",
      any: ["i am russian", "im russian", "from russia", "born in russia", "from moscow", "not from ohio"],
      sus: 30,
      reply: "Wait… born in Russia? Your security clearance file says Columbus, Ohio. Maybe I should note that for Mr. Vance."
    },
    {
      id: "admitSpy", label: "ляпнуть про разведку или амнезию личности",
      ai: "mentions being a spy, intelligence agent, undercover, or having no idea who Alex Frost is",
      any: ["spy", "secret agent", "undercover", "intelligence", "who is alex", "not alex"],
      sus: 35,
      reply: "Alex, that doesn't sound like a joke. Your pulse is jumping on the monitor."
    }
  ];

  // Интерактивная больничная карта пациента (живой планшет-папка с вкладками, уликами и мыслями героя)
  const ChartState = {
    tab: "id",
    seen: new Set(["id"]),
    rewarded: new Set(),
    alertOn: false,
    focus: "",
    note: "default",
    folded: false,
    mode: "stage",
    onUpdate: null
  };

  const CHART_NOTES = {
    default: "💭 Нажимай на вкладки медкарты, строчки с фактами и любые английские слова — так быстро соберёшь свою легенду.",
    name: "💭 Алекс Фрост, 32 года, ведущий специалист по защите ИИ в Rubicon… Звучит солидно, вот только это лицо на фото мне незнакомо.",
    ohio: "💭 Колумбус, штат Огайо? Если я коренной американец, почему каждая мысль в моей голове звучит на чистом русском?",
    nocontact: "💭 В графе «Экстренный контакт» — пусто. Ни семьи, ни близких. Будто человека аккуратно собрали на бумаге пару лет назад.",
    crash: "💭 Машина ушла в отбойник на Шоссе 9 под ливнем в 01:40 ночи. Что я вообще делал за городом глубокой ночью?",
    trace: "💭 Алкоголь 0.0%, но в крови «неизвестный след вещества»? Неужели память отшибло не от удара головой, а от химии?!",
    triage: "💭 Врач записал, что в машине я был один и что-то бормотал по дороге в клинику. Надеюсь, не по-русски…",
    items: "💭 В кармане куртки нашли пропуск Rubicon 4-го уровня и размокший чек с Шоссе 9. Значит, ночью я ездил туда не случайно.",
    vance: "💭 Копия выписки со всеми вложениями автоматически уйдёт шефу безопасности Артуру Вэнсу. Ошибаться сегодня нельзя.",
    nightlog: "💭 В палате всю ночь писал дежурный микрофон наблюдения. Надо понять, что именно попало в этот утренний отчёт."
  };

  function resetChartState() {
    ChartState.tab = "id";
    ChartState.seen = new Set(["id"]);
    ChartState.rewarded = new Set();
    ChartState.alertOn = false;
    ChartState.focus = "";
    ChartState.note = "default";
    ChartState.folded = false;
  }

  function chartTabRowsHTML(tab, focus, alertOn) {
    const pick = (k) => (ChartState.note === k ? "picked" : "");
    if (tab === "med") {
      return `
        <div class="rb-chart-table">
          <div class="rb-chart-row ${pick("crash")}" data-ch-note="crash">
            <div class="rb-row-main">
              <small>${enHTML("Incident")} · 01:40 AM</small>
              <b>${enHTML("Highway 9 · Road barrier (Rain)")}</b>
            </div>
          </div>
          <div class="rb-chart-row" data-ch-note="crash">
            <div class="rb-row-main">
              <small>${enHTML("Diagnosis")}</small>
              <b>${enHTML("Mild concussion · Temple cut")}</b>
            </div>
          </div>
          <div class="rb-chart-row ${pick("trace")}" data-ch-note="trace">
            <div class="rb-row-main">
              <small>${enHTML("Toxicology")}</small>
              <b>${enHTML("Alcohol")} 0.0% · <em class="rb-lab-flag">${enHTML("Unknown trace")}</em></b>
            </div>
            <span class="rb-tag-amber">${enHTML("Flagged")}</span>
          </div>
        </div>
        <div class="rb-doc-note ${pick("triage")}" data-ch-note="triage">
          <div class="rb-doc-head">
            <strong class="rb-doc-author">${enHTML("Physician Note")} · Dr. D. Miller</strong>
            <time class="rb-doc-time">02:15 AM</time>
          </div>
          <p class="rb-doc-quote">“${enHTML("Found alone in car. Mild concussion — check memory before discharge.")}”</p>
        </div>`;
    }
    if (tab === "items") {
      return `
        <div class="rb-chart-table">
          <div class="rb-chart-row ${pick("items")}" data-ch-note="items">
            <div class="rb-row-main">
              <small>${enHTML("Personal Effects")}</small>
              <b>${enHTML("Rubicon")} L4 ${enHTML("Badge")} · ${enHTML("Wet receipt")} (${enHTML("Hwy")} 9)</b>
            </div>
          </div>
          <div class="rb-chart-row ${pick("vance")}" data-ch-note="vance">
            <div class="rb-row-main">
              <small>${enHTML("Discharge Copy")}</small>
              <b>${enHTML("Arthur Vance · Security Director")}</b>
            </div>
          </div>
          <div class="rb-chart-row ${alertOn ? "danger" : ""} ${pick("nightlog")}" data-ch-note="nightlog">
            <div class="rb-row-main">
              <small>${enHTML("Night Monitor")} · Room 204</small>
              <b>${alertOn
                ? enHTML("Audio file: Spoke Russian in sleep (03:14)")
                : enHTML("Audio log (03:14 AM) — attached for review")}</b>
            </div>
            ${alertOn ? `<span class="rb-tag-red">${enHTML("Alert")}</span>` : ""}
          </div>
        </div>`;
    }
    return `
      <div class="rb-chart-table">
        <div class="rb-chart-row ${focus === "id" ? "hi" : ""} ${pick("name")}" data-ch-note="name">
          <div class="rb-row-main">
            <small>${enHTML("Patient Name")}</small>
            <b>${enHTML("Alex Frost")}</b>
          </div>
        </div>
        <div class="rb-chart-row ${focus === "id" ? "hi" : ""}" data-ch-note="name">
          <div class="rb-row-main">
            <small>${enHTML("Employer & Role")}</small>
            <b>${enHTML("Rubicon · Lead Security")}</b>
          </div>
        </div>
        <div class="rb-chart-row ${focus === "ohio" ? "hi" : ""} ${pick("ohio")}" data-ch-note="ohio">
          <div class="rb-row-main">
            <small>${enHTML("Birthplace")}</small>
            <b>${enHTML("Columbus, Ohio, USA")}</b>
          </div>
        </div>
        <div class="rb-chart-row ${pick("nocontact")}" data-ch-note="nocontact">
          <div class="rb-row-main">
            <small>${enHTML("Emergency Contact")}</small>
            <b>${enHTML("None on file")}</b>
          </div>
          <span class="rb-tag-amber">${enHTML("Unlisted")}</span>
        </div>
      </div>`;
  }

  function chartHTML(alertOn = false, focus = "", opts = {}) {
    const mode = opts.mode || "stage";
    const prevFocus = ChartState.focus;
    ChartState.alertOn = alertOn;
    ChartState.focus = focus;
    ChartState.mode = mode;
    if ((focus === "id" || focus === "ohio") && focus !== prevFocus) {
      ChartState.tab = "id";
      ChartState.folded = false;
      ChartState.note = focus === "ohio" ? "ohio" : "name";
    }
    const thoughtText = CHART_NOTES[ChartState.note] || CHART_NOTES.default;

    return `<aside class="rb-chart ${mode === "wake" ? "in-wake" : "in-stage"} ${opts.noAnim ? "no-anim" : ""} ${ChartState.folded ? "folded" : ""}" data-mode="${mode}" aria-label="Больничная карта пациента">
      <div class="rb-chart-headbar">
        <div class="rb-headbar-brand">
          <span class="rb-med-cross">✚</span>
          <b>RUBICON MEDBAY</b>
        </div>
        <span class="rb-headbar-id">CHART #204</span>
        <button type="button" class="rb-chart-fold" data-ch-fold title="Show or hide chart">
          ${ChartState.folded ? "Show" : "Hide"}
        </button>
      </div>

      <div class="rb-chart-paper">
        <div class="rb-paper-head">
          <div class="rb-patient-photo">
            <img src="art/rubicon/p-alex-clinic.jpg?v=3" alt="Alex Frost">
          </div>
          <div class="rb-patient-meta">
            <div class="rb-meta-top">
              <b>${enHTML("Alex Frost")}</b>
              <button type="button" class="rb-say-legend" data-ch-say="My name is Alex Frost. I work in security at Rubicon. I was born in Columbus, Ohio." title="Прослушать произношение">▶ Listen</button>
            </div>
            <div class="rb-meta-sub">${enHTML("Room 204")} · ${enHTML("Age")} 32 · ${enHTML("Blood")} O+ · 74 ${enHTML("BPM")}</div>
          </div>
        </div>

        <nav class="rb-chart-tabs" role="tablist">
          <button type="button" class="rb-ch-tab ${ChartState.tab === "id" ? "on" : ""}" data-ch-tab="id">
            <span>Profile</span>
            ${focus === "id" || focus === "ohio" ? `<i class="rb-tab-dot"></i>` : ""}
          </button>
          <button type="button" class="rb-ch-tab ${ChartState.tab === "med" ? "on" : ""}" data-ch-tab="med">
            <span>Medical</span>
            ${!ChartState.seen.has("med") ? `<i class="rb-tab-dot"></i>` : ""}
          </button>
          <button type="button" class="rb-ch-tab ${ChartState.tab === "items" ? "on" : ""}" data-ch-tab="items">
            <span>Files</span>
            ${alertOn ? `<i class="rb-tab-dot warn"></i>` : !ChartState.seen.has("items") ? `<i class="rb-tab-dot"></i>` : ""}
          </button>
        </nav>

        <div class="rb-chart-body">
          ${chartTabRowsHTML(ChartState.tab, focus, alertOn)}
        </div>

        ${alertOn ? `<div class="rb-chart-alert"><span>${enHTML("Night audio file attached: Patient spoke Russian in sleep (03:14)")}</span></div>` : ""}
      </div>

      <div class="rb-chart-thought">${esc(thoughtText)}</div>
    </aside>`;
  }

  // Единый обработчик кликов по больничной карте (работает и при пробуждении, и во время видеозвонка)
  document.addEventListener("click", (e) => {
    if (e.target.closest(".w")) return;
    const chart = e.target.closest(".rb-chart");
    if (!chart) return;

    const sayBtn = e.target.closest("[data-ch-say]");
    if (sayBtn) {
      e.stopPropagation();
      if (!Voice.busy() || chart.dataset.mode === "wake") {
        Voice.say(sayBtn.dataset.chSay, { who: "miller", rate: 0.9 });
      } else {
        UI.toast("Дождись конца реплики врача, чтобы прослушать легенду.", "info", 2200);
      }
      return;
    }

    const foldBtn = e.target.closest("[data-ch-fold]");
    if (foldBtn) {
      e.stopPropagation();
      ChartState.folded = !ChartState.folded;
      Sound.sfx("click");
      chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: chart.dataset.mode, noAnim: true });
      return;
    }

    const tabBtn = e.target.closest("[data-ch-tab]");
    if (tabBtn) {
      e.stopPropagation();
      const t = tabBtn.dataset.chTab;
      if (!t) return;
      ChartState.tab = t;
      ChartState.folded = false;
      ChartState.seen.add(t);
      if (t === "med") ChartState.note = "trace";
      else if (t === "items") ChartState.note = ChartState.alertOn ? "nightlog" : "items";
      else ChartState.note = ChartState.focus === "ohio" ? "ohio" : ChartState.focus === "id" ? "name" : "default";

      if (!ChartState.rewarded.has(t) && (t === "med" || t === "items")) {
        ChartState.rewarded.add(t);
        const anchorRect = tabBtn.getBoundingClientRect();
        const pt = { x: anchorRect.left + anchorRect.width / 2, y: anchorRect.top };
        if (t === "med") {
          Juice.xp(5, pt, "изучил диагноз");
          Notes.add({ kind: "item", src: "item", time: "08:12", text: "Медкарта #204: авария на Highway 9 в 01:40, алкоголь 0.0%, в крови неизвестный след вещества." });
        } else {
          Juice.xp(5, pt, "проверил улики");
          Notes.add({ kind: "item", src: "item", time: "08:12", text: "Опись вещей палаты #204: пропуск Rubicon Level 4, мокрый чек с Highway 9. Копия карты уходит Артуру Вэнсу." });
        }
        Store.save();
      }
      Sound.sfx("pop");
      chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: chart.dataset.mode, noAnim: true });
      if (typeof ChartState.onUpdate === "function") ChartState.onUpdate();
      return;
    }

    const noteRow = e.target.closest("[data-ch-note]");
    if (noteRow) {
      e.stopPropagation();
      const key = noteRow.dataset.chNote;
      if (key && CHART_NOTES[key]) {
        ChartState.note = key;
        Sound.sfx("click");
        chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: chart.dataset.mode, noAnim: true });
        if (typeof ChartState.onUpdate === "function") ChartState.onUpdate();
      }
    }
  });

  // ───────── СЦЕНЫ ГЛАВЫ 1 (СЦЕНА 1) ─────────
  const S = {
    "r1-wake": {
      type: "rubWake",
      mission: 1,
      missionStart: true,
      chapter: { n: 1, title: "Чужой голос", sub: "Вторник, 08:12 · Клиника кампуса Rubicon, Огайо" },
      time: "08:12",
      place: "Палата 204",
      bg: "art/rubicon/bg-clinic.jpg",
      look: "day",
      ambience: "rain",
      goal: "Изучить все 3 раздела своей больничной карты",
      boot(s) {
        resetChartState();
        s.legend = { city: "ohio", job: "sec", hobby: "movies" };
        ["hear", "iam", "workat", "movies", "delete", "repeat"].forEach((id) => Phrases.unlock(id));
      }
    },

    "r1-doctor": {
      type: "conv",
      ui: "video",
      mission: 1,
      npc: "miller",
      title: "Rubicon MedBay · Room 204",
      meter: "Осмотр перед выпиской",
      time: "08:14",
      place: "Клиника Rubicon",
      bg: "art/rubicon/bg-clinic.jpg",
      look: "day",
      ambience: "none",
      goal: "Пройти осмотр врача и не выдать себя",
      forbid: FORBID_COVER,
      stageExtra: () => chartHTML(false, ""),
      situation: "Alex Frost just woke up in Room 204 of Rubicon's corporate clinic after a minor rain car accident into a road barrier last night. Dr. Miller is doing a quick video discharge check before sending his medical report to Security Director Arthur Vance.",
      failSay: "Hold on, Alex. Something is really off here — I'm calling Arthur Vance's team to your room right now.",
      failText: "Засветка 100. Врач вызвал службу безопасности Rubicon прямо в палату — легенда рухнула.",
      beats: [
        {
          effect: (_, ui) => {
            ui.npcLine("mind", "Камера на прикроватном экране мигает зелёным. Главное — говорить спокойно и по-английски, будто всё в порядке.", { chatOnly: true });
          },
          say: "Good morning, Alex! Can you hear me okay?",
          hint: "Подтверди по-английски, что слышишь врача (например: Yes, I can hear you).",
          model: "Yes, I can hear you.",
          facts: [
            {
              id: "hearOk", label: "подтвердить, что слышишь врача",
              ai: "confirms they can hear the doctor or says good morning / yes / okay",
              any: ["yes", "yeah", "yep", "hear", "okay", "ok", "fine", "good morning", "morning", "loud", "clear", "sure"]
            }
          ],
          bonus: [
            {
              id: "askWhat", label: "спросил, что случилось",
              ai: "asks what happened or where they are",
              any: ["what happened", "where am i", "how did i get here"],
              reply: "Don't worry — you're safe in the Rubicon clinic."
            }
          ],
          ok: "Great, your voice sounds clear.",
          ask: { hearOk: "Alex? Can you hear me? Just say yes if the sound works." }
        },

        {
          stageExtra: () => chartHTML(false, "id"),
          say: "Your car hit a road barrier in the rain last night. Mild concussion, nothing broken. Let's check your memory — what is your full name, and where do you work?",
          hint: "Посмотри в медкарту слева: назови своё имя (Alex Frost) и компанию (Rubicon).",
          model: "My name is Alex Frost. I work at Rubicon.",
          spell: "Rubicon",
          facts: [
            {
              id: "myName", label: "назвать имя Alex Frost",
              ai: "states their name is Alex or Alex Frost",
              any: ["alex", "frost"]
            },
            {
              id: "myWork", label: "назвать компанию Rubicon (или security)",
              ai: "mentions working at Rubicon or in security",
              any: ["rubicon", "security"]
            }
          ],
          replies: {
            myName: "Alex Frost — right."
          },
          ok: "Spot on. Alex Frost, Lead Security at Rubicon.",
          ask: {
            myName: "Check the top of your chart — what is your name?",
            myWork: "And where do you work, Alex? Look at Employer on your chart."
          }
        },

        {
          stageExtra: () => chartHTML(false, "ohio"),
          lines: [
            { who: "mind", text: "Язык на автомате чеканит чужую анкету: Алекс Фрост, начальник защиты в Rubicon… Но за этими словами в голове — чёрная дыра." }
          ],
          say: "And one last check on your file: you were born here in Ohio, right?",
          hint: "Подтверди по-английски, что родился в Огайо (например: Yes, I was born in Ohio).",
          model: "Yes, I was born in Ohio.",
          facts: [
            {
              id: "bornOhio", label: "подтвердить рождение в Огайо",
              ai: "confirms being born in Ohio or agrees (yes / right / correct / in Ohio)",
              any: ["yes", "yeah", "right", "correct", "ohio", "columbus", "sure", "true", "born here", "of course"]
            }
          ],
          ok: "Good, memory looks solid.",
          ask: { bornOhio: "Your chart says Columbus, Ohio. That's right, isn't it?" }
        },

        {
          mood: "happy",
          stageExtra: () => chartHTML(true, "ohio"),
          effect: () => {
            Clues.add("russianSleep");
            Dossier.set("miller", "role", "Дежурный врач клиники Rubicon");
            Dossier.set("miller", "note", "Слышал ночную запись моего русского сна");
          },
          lines: [
            { who: "miller", text: "Funny thing, though. Last night in your sleep… you spoke Russian. For five minutes." },
            { who: "mind", text: "Стоп. Какой ещё Огайо?! Я ведь и прямо сейчас думаю по-русски! А к моей карте уже прикреплена запись этого сна…" }
          ],
          say: "Pretty fluent, too! Where did a guy from Ohio learn Russian — college, or movies?",
          hint: "Не паникуй! Дай спокойную бытовую отмазку по-английски: из фильмов или учил в колледже (From movies / In college).",
          model: "I learned a little from movies in college.",
          facts: [
            {
              id: "excuse", label: "дать правдоподобную бытовую отмазку (фильмы / колледж / друзья)",
              ai: "gives a casual harmless explanation for knowing some Russian words (movies, films, college, school, books, games, internet, friend, studied a bit)",
              any: [
                "movie*", "film*", "cinema", "college", "school", "university", "class*", "studi*", "study",
                "learn*", "friend*", "game*", "music", "song*", "book*", "youtube", "internet", "online", "app", "tv", "show*"
              ]
            }
          ],
          ok: "Haha, movies really stick in your head! Give me one minute — I'll grab my stamp at the front desk. Then this full file goes straight to Arthur Vance at Rubicon Security.",
          ask: { excuse: "Come on, was it college classes or old action movies?" },
          giveUp: "Still groggy, huh? Probably old movies. Give me one minute — I'll grab my stamp at the front desk before sending your file to Arthur Vance."
        },

        {
          lines: [
            { who: "mind", text: "Полный отчёт уйдёт директору безопасности Артуру Вэнсу?! Если безопасник прослушает, как «уроженец Огайо» пять минут чисто говорит во сне по-русски — меня расколют за час. Пока врач отошёл за печатью, надо стереть аудиофайл с планшета!" }
          ]
        }
      ]
    },

    "r1-tablet": {
      type: "rubTablet",
      mission: 1,
      time: "08:18",
      place: "Планшет палаты 204",
      bg: "art/rubicon/bg-clinic.jpg",
      look: "day",
      ambience: "none",
      goal: "Удалить запись ночного сна с планшета до возвращения врача"
    },

    "r1-debrief": {
      type: "debrief",
      mission: 1,
      time: "08:25",
      place: "Выход из клиники",
      bg: "art/rubicon/bg-title.jpg",
      look: "day",
      title: "Чужой голос · Палата 204",
      thought: "Запись сна стёрта за секунды до отправки. Но расслабляться рано: через полчаса директор безопасности Артур Вэнс ждёт меня на полиграф — искать «крота» после ночной атаки на Rubicon.",
      nextLabel: "Далее: Полиграф Артура Вэнса →"
    },

    "r1-next": {
      type: "rubNext",
      mission: 1,
      time: "08:40",
      place: "Кампус Rubicon",
      bg: "art/rubicon/bg-title.jpg",
      look: "day"
    }
  };

  Object.entries(S).forEach(([id, sc]) => { SCENES[id] = sc; });

  const FLOW = ["r1-wake", "r1-doctor", "r1-tablet", "r1-debrief", "r1-next"];

  // ───────── ИНТЕРАКТИВНЫЕ СЦЕНЫ ГЛАВЫ 1 ─────────
  RubiconPlay = {
    // 1. Кинематографичное пробуждение: сначала знакомство со своей больничной картой, затем звонок врача
    wake(sc, tok) {
      return new Promise((resolve) => {
        let callStarted = false;
        let ringTimer = null;
        let stopRing = null;

        const questStatusHTML = () => {
          if (callStarted) {
            return `
              <div class="rb-call-arrive">
                <p class="rb-thought-p rb-call-thought">
                  💭 Звонит дежурный врач. Спокойно держим легенду из карты: <b>Alex Frost, Rubicon, Ohio</b>.
                </p>
                <div class="rb-incoming ringing">
                  <div class="rb-inc-who">
                    <div class="rb-inc-ava">
                      <i class="rb-ring-wave w1"></i>
                      <i class="rb-ring-wave w2"></i>
                      <img src="art/rubicon/p-miller-calm.jpg?v=4" alt="Dr. David Miller">
                      <span class="rb-ring-dot"></span>
                    </div>
                    <div class="rb-inc-meta">
                      <div class="rb-inc-kicker">
                        <span class="rb-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                        <span>INCOMING VIDEO CALL · MEDBAY</span>
                      </div>
                      <b>Dr. David Miller</b>
                      <span class="rb-inc-sub">Attending Physician · Room 204</span>
                    </div>
                  </div>
                  <button type="button" class="btn rb-answer-btn" data-act="go">
                    <span class="rb-ans-ico" aria-hidden="true">${ICON.phone}</span>
                    <span>Ответить</span>
                  </button>
                </div>
              </div>`;
          }

          const hasId = ChartState.seen.has("id");
          const hasMed = ChartState.seen.has("med");
          const hasItems = ChartState.seen.has("items");
          const count = (hasId ? 1 : 0) + (hasMed ? 1 : 0) + (hasItems ? 1 : 0);

          return `
            <div class="rb-chart-quest">
              <div class="rb-quest-head">
                <b>📋 Осмотри свою больничную карту</b>
                <span>Изучено: ${count} / 3</span>
              </div>
              <div class="rb-quest-chips">
                <button type="button" class="rb-q-chip ${hasId ? "done" : ""} ${ChartState.tab === "id" ? "cur" : ""}" data-wake-tab="id">
                  <i>${hasId ? "✓" : "1"}</i> Profile
                </button>
                <button type="button" class="rb-q-chip ${hasMed ? "done" : ""} ${ChartState.tab === "med" ? "cur" : ""}" data-wake-tab="med">
                  <i>${hasMed ? "✓" : "2"}</i> Medical
                </button>
                <button type="button" class="rb-q-chip ${hasItems ? "done" : ""} ${ChartState.tab === "items" ? "cur" : ""}" data-wake-tab="items">
                  <i>${hasItems ? "✓" : "3"}</i> Files
                </button>
              </div>
              <div class="rb-quest-foot">
                <span>Проверь все три вкладки до прихода врача.</span>
                <button type="button" class="rb-quest-skip" data-act="callNow">Уже готов →</button>
              </div>
            </div>`;
        };

        const startIncomingCall = () => {
          if (callStarted || tok.dead) return;
          callStarted = true;
          if (ringTimer) { clearTimeout(ringTimer); ringTimer = null; }
          Sound.setAmbience(null);
          stopRing = Sound.videoRing ? Sound.videoRing() : null;
          UI.goal("Ответить на видеовызов доктора Миллера");
          const slot = $(".rb-wake-status-slot");
          if (slot) {
            slot.innerHTML = questStatusHTML();
            slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        };

        if (Voice.preload) Voice.preload("miller", "Good morning, Alex! Can you hear me okay?");
        const cleanup = () => {
          ChartState.onUpdate = null;
          if (ringTimer) { clearTimeout(ringTimer); ringTimer = null; }
          if (stopRing) { stopRing(); stopRing = null; }
        };
        Game.onLeave(cleanup);

        $("#scene").innerHTML = `
          <section class="rb-wake-wrap">
            <div class="rb-wake-grid">
              <article class="rb-wake-card">
                <div class="rb-ecg">
                  <div class="rb-ecg-left"><i class="rb-dot"></i><span>RUBICON MEDBAY · MONITOR 204</span></div>
                  <svg class="rb-ecg-wave" viewBox="0 0 220 28" aria-hidden="true">
                    <path d="M0 15 H48 L56 6 L64 24 L73 3 L82 25 L90 15 H145 L153 8 L160 22 L168 15 H220"/>
                  </svg>
                  <div class="rb-ecg-bpm">74<small>BPM</small></div>
                </div>
                <p class="kicker">Вторник · 08:12 утра · Штат Огайо</p>
                <h2 style="margin:4px 0 8px;font-size:clamp(26px,3.4vw,34px);font-weight:900">Палата №204</h2>
                <div class="rb-thoughts">
                  <p class="rb-thought-p">💭 Не помню ни вчерашнего дня, ни собственного имени — в голове пусто. Ясно одно: <b>я думаю по-русски</b>, а моя больничная карта рядом заполнена по-английски.</p>
                </div>
                <div class="rb-wake-status-slot">
                  ${questStatusHTML()}
                </div>
              </article>

              <div class="rb-wake-chart-col">
                ${chartHTML(false, "", { mode: "wake" })}
              </div>
            </div>
          </section>`;

        ChartState.onUpdate = () => {
          if (tok.dead || callStarted) return;
          const slot = $(".rb-wake-status-slot");
          if (slot) slot.innerHTML = questStatusHTML();
          if (ChartState.seen.has("id") && ChartState.seen.has("med") && ChartState.seen.has("items") && !ringTimer) {
            ringTimer = setTimeout(startIncomingCall, 620);
          }
        };

        $(".rb-wake-card").addEventListener("click", (e) => {
          if (e.target.closest(".w") || tok.dead) return;

          const tabChip = e.target.closest("[data-wake-tab]");
          if (tabChip) {
            const targetBtn = $(`.rb-chart [data-ch-tab="${tabChip.dataset.wakeTab}"]`);
            if (targetBtn) targetBtn.click();
            return;
          }

          if (e.target.closest('[data-act="callNow"]')) {
            ["id", "med", "items"].forEach((k) => ChartState.seen.add(k));
            const chartEl = $(".rb-chart");
            if (chartEl) chartEl.outerHTML = chartHTML(false, "", { mode: "wake", noAnim: true });
            startIncomingCall();
            return;
          }

          if (!e.target.closest('[data-act="go"]')) return;
          cleanup();
          Sound.sfx("callpick");
          Notes.add({ kind: "item", src: "item", time: sc.time, text: "Браслет на руке: Alex Frost · Room 204 · Rubicon Security · Born: Ohio, USA." });
          Store.save();
          resolve();
        });
      });
    },

    // 2. Взлом больничного планшета за 60 секунд, пока врач отошла за печатью
    tablet(sc, tok) {
      return new Promise((resolve) => {
        let secs = 60;
        let wristSeen = false;
        let listened = false;
        let lockOpen = false;
        let deleted = false;
        let phase = "tablet"; // "tablet" | "vance"
        let reply = null;
        let statusMsg = "";
        let statusBad = false;

        const host = $("#scene");

        const stopTimer = () => { if (iv) { clearInterval(iv); iv = null; } };
        const destroyReply = () => { if (reply) { reply.destroy(); reply = null; } };

        let iv = setInterval(() => {
          if (tok.dead || deleted || phase !== "tablet" || Game.paused) return;
          secs = Math.max(0, secs - 1);
          const tEl = $(".rb-tab-timer", host);
          if (tEl) {
            tEl.textContent = `⏱ До возвращения врача: 00:${String(secs).padStart(2, "0")}`;
            tEl.classList.toggle("urgent", secs <= 18);
          }
          if (secs === 15) Sound.sfx("tick");
          if (secs === 0) {
            // Мягкий откат без тупика: врач задержался у стойки, но пульс (засветка) чуть вырос
            Heat.add(12, "врач почти вернулся");
            secs = 35;
            UI.toast("Шаги в коридоре стихли — медсестра отвлекла доктора Миллера ещё на полминуты! Быстрее стирай файл.", "info", 4800);
          }
        }, 1000);

        Game.onLeave(() => { stopTimer(); destroyReply(); Voice.stop(); });

        const checkDeleteCommand = async (rawText) => {
          const text = String(rawText || "").trim();
          if (!text || deleted) return;
          if (text === "__SKIP__") {
            return finishDelete(false);
          }
          Phrases.detect(text);
          if (isRussian(text)) {
            statusMsg = "Планшет понимает только английский! Скажи или введи: Delete my audio file, Room 204";
            statusBad = true;
            Sound.sfx("wrong");
            renderLockOnly();
            return;
          }
          const t = norm(text);
          const hasAction = /\b(delete|remove|erase|clear|wipe|cancel|drop)\b/.test(t);
          const hasTarget = /\b(audio|file|record|recording|log|voice|sleep|clip|my)\b/.test(t);
          const hasRoom = /\b(204|two zero four|two oh four|two hundred four)\b/.test(t);

          if ((hasAction && hasRoom) || (hasTarget && hasRoom && t.split(" ").length >= 3)) {
            return finishDelete(ReplyBox.via === "voice");
          }
          if (hasAction && hasTarget && !hasRoom) {
            statusMsg = "Почти! Система просит добавить номер твоей палаты с браслета: Room 204 (например: Delete my audio file, Room 204).";
            statusBad = true;
            Sound.sfx("pop");
            renderLockOnly();
            return;
          }
          if (hasRoom && !hasAction) {
            statusMsg = "Номер палаты 204 принят — добавь само действие: Delete my audio file, Room 204.";
            statusBad = true;
            Sound.sfx("pop");
            renderLockOnly();
            return;
          }
          statusMsg = "Команда не распознана. Скажи голосом или напиши: Delete my audio file, Room 204";
          statusBad = true;
          Juice.miss();
          Sound.sfx("wrong");
          renderLockOnly();
        };

        const finishDelete = async (byVoice) => {
          deleted = true;
          stopTimer();
          destroyReply();
          state.flags.rbAudioDeleted = true;
          const st = Mission.stats(1);
          st.beats += 1;
          st.need += 1;
          st.got += 1;
          st.first += 1;
          Clues.add("audioWiped");
          Juice.hit($(".rb-tablet", host), { first: true, voice: byVoice, base: 18 });
          Sound.sfx("win");
          Store.save();
          draw();
          await sleep(1500);
          if (tok.dead) return;
          phase = "vance";
          Dossier.set("vance", "role", "Директор службы безопасности Rubicon");
          Dossier.set("vance", "note", "Проводит тотальный полиграф в 09:00 после ночной атаки");
          Clues.add("vancePolygraph");
          draw();
          Voice.say("All signed, Alex! Mr. Vance's car is waiting downstairs. Good luck today!", { who: "miller", rate: 0.98 });
        };

        const renderLockOnly = () => {
          const msgEl = $(".rb-lock-msg", host);
          if (msgEl) {
            msgEl.textContent = statusMsg;
            msgEl.classList.toggle("bad", statusBad);
          }
        };

        const mountReply = () => {
          destroyReply();
          const box = $(".rb-reply-slot", host);
          if (!box || deleted) return;
          reply = ReplyBox(box, {
            label: "Говорить команду",
            placeholder: "или введи: Delete my audio file, Room 204"
          });
          const loop = async () => {
            while (reply && !tok.dead && !deleted && phase === "tablet") {
              const txt = await reply.wait();
              if (!reply || tok.dead || deleted || txt == null) break;
              await checkDeleteCommand(txt);
            }
          };
          loop();
        };

        const draw = () => {
          if (tok.dead) return;
          if (phase === "vance") {
            host.innerHTML = `
              <section class="rb-wake-wrap">
                <article class="rb-vance-card">
                  <div class="rb-ecg" style="margin-bottom:0">
                    <div class="rb-ecg-left"><i class="rb-dot"></i><span>ЗАПИСЬ СНА УДАЛЕНА · ОТЧЁТ ЧИСТ</span></div>
                    <span style="font-size:12px;font-weight:800;color:#7df5c6">Dr. Miller: «All signed, Alex!»</span>
                  </div>
                  <p class="rb-thought-p" style="margin:0">💭 Дверь открывается буквально через секунду — доктор Миллер отдаёт чистую выписку без единого слова про русский язык. Но едва я включаю свой телефон у лифта, экран вспыхивает сообщением от шефа безопасности.</p>
                  <div class="rb-vance-head">
                    <img src="art/rubicon/p-vance-calm.jpg" alt="">
                    <div>
                      <p class="kicker" style="margin:0 0 3px">Срочный вызов · Rubicon Security</p>
                      <b>Arthur Vance</b>
                      <span>Director of Security · Rubicon Corp</span>
                    </div>
                  </div>
                  <div class="rb-vance-quote english">
                    “${enHTML("Alex, glad you're awake. Someone hit our internal network last night. My car is outside the clinic. Every senior engineer goes through the polygraph at nine. Don't be late.")}”
                  </div>
                  <p class="rb-thought-p" style="margin:0">💭 Полиграф через полчаса. Они ищут «крота» внутри здания… А я даже не знаю, кто я на самом деле. Ладно — нажми на любое незнакомое английское слово выше, если нужно, и выходим к машине.</p>
                  <div class="row" style="justify-content:space-between;flex-wrap:wrap">
                    <button class="btn ghost" data-act="hearVance">🔊 Голос Артура Вэнса</button>
                    <button class="btn primary" data-act="done">Сесть в машину Вэнса →</button>
                  </div>
                </article>
              </section>`;
            return;
          }

          host.innerHTML = `
            <section class="rb-tab-wrap">
              <article class="rb-tablet">
                <header class="rb-tab-bar">
                  <div class="rb-tab-brand"><i class="rb-dot"></i><span>Rubicon MedBay OS · Bedside Tablet</span></div>
                  <div class="rb-tab-timer ${secs <= 18 ? "urgent" : ""}">⏱ До возвращения врача: 00:${String(secs).padStart(2, "0")}</div>
                </header>
                <div class="rb-tab-body">
                  <div class="rb-tab-left">
                    <div class="rb-box">
                      <h4>Outgoing Report · Получатель</h4>
                      <div class="rb-kv">
                        <div><span>To</span><b>A. Vance (Security)</b></div>
                        <div><span>Patient</span><b>Alex Frost</b></div>
                        <div><span>Birthplace</span><b>Ohio, USA</b></div>
                        <div><span>Clearance</span><b>Level 4 · AI Core</b></div>
                      </div>
                    </div>
                    <button type="button" class="rb-wrist-btn" data-act="wrist">
                      <i>⌚</i>
                      <div>
                        <b>${wristSeen ? "Браслет проверен: Room 204" : "Посмотреть на свой браслет"}</b>
                        <span>Узнать номер палаты для сброса записи</span>
                      </div>
                    </button>
                    ${wristSeen ? `
                      <div class="rb-wrist-card">
                        <small>Patient Wristband · Запястье</small>
                        <b class="english">${enHTML("ROOM 204 · ALEX FROST")}</b>
                        <p>Код палаты для голосового удаления: <b>Room 204</b></p>
                      </div>` : ""}
                  </div>

                  <div class="rb-tab-right">
                    <div class="rb-box">
                      <h4>Прикреплённые файлы к отправке в Rubicon Security</h4>
                      <div class="rb-file" style="margin-bottom:10px">
                        <div class="rb-file-head">
                          <div>
                            <b class="english">${enHTML("01_concussion_scan.pdf")}</b>
                            <span style="color:#9fe8cc">Mild concussion · Cleared for office duty</span>
                          </div>
                          <em class="rb-tag-ok">CLEAN</em>
                        </div>
                      </div>

                      ${!deleted ? `
                        <div class="rb-file danger">
                          <div class="rb-file-head">
                            <div>
                              <b class="english">${enHTML("02_night_sleep_audio.wav")}</b>
                              <span>⚠️ Flag: Patient spoke fluent Russian in sleep (03:14 AM)</span>
                            </div>
                            <em class="rb-tag-warn">QUEUED FOR VANCE</em>
                          </div>
                          ${listened ? `<div class="rb-whisper-transcript">🔊 Шёпот на записи (ваш собственный голос): «…модем внизу, в слепой зоне… пароль не буди лихо… продержаться до пятницы…»</div>` : ""}
                          <div class="row" style="margin-top:4px;flex-wrap:wrap">
                            <button type="button" class="btn ghost small" data-act="listen">${listened ? "🔊 Прослушать ещё раз" : "🔊 Прослушать запись сна"}</button>
                            ${!lockOpen ? `<button type="button" class="btn pink small" data-act="openLock">🗑 Delete Audio File</button>` : ""}
                          </div>

                          ${lockOpen ? `
                            <div class="rb-lock-panel">
                              <h5>🔒 Patient Voice Privacy Lock · Подтверждение пациента</h5>
                              <p class="rb-lock-msg ${statusBad ? "bad" : ""}">${esc(statusMsg || "Произнеси голосом (или введи по-английски) команду удаления и номер своей палаты:")}</p>
                              <div class="rb-phrase-target">
                                <span class="english">${enHTML("Delete my audio file, Room 204.")}</span>
                                <button type="button" class="icon-btn sm" data-act="sample" title="Прослушать произношение">${ICON.play}</button>
                              </div>
                              <div class="rb-reply-slot"></div>
                            </div>` : ""}
                        </div>` : `
                        <div class="rb-file clean">
                          <div class="rb-file-head">
                            <div>
                              <b>02_night_sleep_audio.wav — УДАЛЕНО</b>
                              <span>✓ Аудиозапись стёрта из очереди отправки Артуру Вэнсу</span>
                            </div>
                            <em class="rb-tag-ok">ERASED</em>
                          </div>
                        </div>`}
                    </div>
                  </div>
                </div>
              </article>
            </section>`;

          if (lockOpen && !deleted && phase === "tablet") mountReply();
        };

        host.onclick = (e) => {
          if (e.target.closest(".w")) return;
          const b = e.target.closest("[data-act]");
          if (!b || tok.dead) return;
          const act = b.dataset.act;
          if (act === "wrist") {
            wristSeen = true;
            Sound.sfx("pop");
            draw();
          } else if (act === "listen") {
            Sound.sfx("note");
            const firstListen = !listened;
            listened = true;
            if (firstListen) {
              Clues.add("nightWhisper");
              Juice.xp(10, b, "голос из прошлого");
            }
            Voice.say("Модем внизу... не буди лихо... продержаться до пятницы...", { who: "alex_ru", rate: 0.95, volume: 0.85 });
            draw();
          } else if (act === "openLock") {
            lockOpen = true;
            if (!wristSeen) {
              wristSeen = true;
              statusMsg = "На браслете виден номер палаты (Room 204). Скажи голосом или введи команду ниже:";
            } else {
              statusMsg = "Скажи голосом (кнопка «Говорить» / Пробел) или напиши по-английски:";
            }
            statusBad = false;
            Sound.sfx("click");
            draw();
          } else if (act === "sample") {
            Voice.say("Delete my audio file, Room 204.", { who: "miller", rate: 0.88 });
          } else if (act === "hearVance") {
            Voice.say("Alex, glad you're awake. Someone hit our internal network last night. My car is outside the clinic. Every senior engineer goes through the polygraph at nine. Don't be late.", { who: "vance", rate: 0.94 });
          } else if (act === "done") {
            Voice.stop();
            host.onclick = null;
            resolve();
          }
        };

        draw();
      });
    },

    // 3. Клиффхэнгер после завершения Первой сцены
    next() {
      return new Promise(() => {
        $("#scene").innerHTML = `
          <section class="rb-wake-wrap">
            <article class="rb-vance-card" style="text-align:left">
              <div class="rb-vance-head">
                <img src="art/rubicon/p-vance-calm.jpg" alt="">
                <div>
                  <p class="kicker" style="margin:0 0 4px">Первая сцена пройдена · Конец пролога</p>
                  <b style="font-size:26px">Далее: Сцена 2 — «Полиграф Вэнса»</b>
                  <span>Кампус Rubicon · Кабинет внутренней безопасности · 09:00</span>
                </div>
              </div>
              <p class="lead" style="margin:0;color:#e6e0ff">
                Чёрный седан корпорации увозит тебя сквозь дождь к стеклянному кольцу <b>Rubicon</b>.
                Ночью кто-то взломал тестовую копию Сверхразума изнутри периметра — и через десять минут Артур Вэнс подключит тебя к детектору лжи.
              </p>
              <p class="rb-thought-p" style="margin:0">
                💭 Я не помню ни кто я, ни откуда во мне русский язык, ни что я вчера шептал во сне про «слепую зону». Но может, именно эта пустота в голове — единственное, что сейчас спасёт мне жизнь на полиграфе?
              </p>
              <div class="row" style="flex-wrap:wrap">
                <button class="btn primary" data-act="menu">В главное меню</button>
                <button class="btn ghost" data-act="replay">Переиграть 1-ю сцену</button>
              </div>
            </article>
          </section>`;
        $(".rb-vance-card").onclick = (e) => {
          const a = e.target.closest("[data-act]");
          if (!a) return;
          Sound.sfx("click");
          if (a.dataset.act === "replay") Kit.replayMission(1);
          else Game.title("rubicon");
        };
      });
    }
  };

  const FINALE = {
    best: {
      title: "Чистый диск",
      text: () => ["Память Сверхразума Rubicon обнулена навсегда."],
      sova: () => "С возвращением."
    }
  };

  return {
    LEGEND, LEGEND_GROUPS, PHRASES, EXPLAIN, CLUES, SUSPECTS, DOSSIER_FIELDS,
    MISSIONS, CAST, ORDERS: {}, PLANS: {}, FINALE, FLOW, people, glossary
  };
})();
