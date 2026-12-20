// Сезон «Рубикон» (корпорация Rubicon, Огайо).
// Новый главный сюжет на общем мультяшном движке (theme: "toon"). Старые сезоны не затрагиваются.
// Сцена 1 (Глава 1.1): Пробуждение в клинике Rubicon → Видеоосмотр доктора Миллер («говорил во сне по-русски»)
// → Интерактивный взлом прикроватного планшета за 60 секунд до отправки отчёта Артуру Вэнсу → Вызов на полиграф.

let RubiconPlay;

const RUBICON = (() => {
  const people = {
    mind: {
      name: "В голове", role: "внутренний голос", lang: "ru", thought: true,
      voice: { g: "m" }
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
      faces: {
        calm: "art/rubicon/p-vance-calm.jpg",
        sus: "art/rubicon/p-vance-sus.jpg",
        hm: "art/rubicon/p-vance-sus.jpg",
        angry: "art/rubicon/p-vance-sus.jpg"
      },
      face: { bg: "#141d38" },
      voice: {
        g: "m", pitch: 0.88, rate: 0.94,
        prefer: ["Guy", "Christopher", "Andrew", "Eric", "David", "en-US"],
        cloud: "onyx",
        style: "Calm, icy, polite fifty-four-year-old corporate security director and ex-counterintelligence officer."
      }
    },
    kevin: {
      name: "Kevin Brooks", role: "ведущий инженер · отдел AI Security", gender: "m",
      img: "art/rubicon/p-kevin-calm.jpg",
      faces: {
        calm: "art/rubicon/p-kevin-calm.jpg",
        happy: "art/rubicon/p-kevin-happy.jpg",
        hm: "art/rubicon/p-kevin-hm.jpg",
        sus: "art/rubicon/p-kevin-hm.jpg"
      },
      face: { bg: "#1d2c48" },
      voice: {
        g: "m", pitch: 1.03, rate: 1.0,
        prefer: ["Brian", "Andrew", "Davis", "Christopher", "en-US"],
        cloud: "fable",
        style: "Friendly, energetic twenty-nine-year-old American AI engineer."
      }
    },
    guard: {
      name: "Officer Cole", role: "пост досмотра · Rubicon Security", gender: "m",
      face: { bg: "#16213a" },
      voice: {
        g: "m", pitch: 0.93, rate: 0.96,
        prefer: ["Christopher", "Guy", "Eric", "David", "en-US"],
        cloud: "echo",
        style: "Calm, professional corporate security checkpoint officer."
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
    "level 2": "2-й уровень допуска (недостаточный)",
    "level 4": "4-й уровень допуска (высший)",
    l4: "допуск 4-го уровня (Level 4)",
    "lead ai security": "тимлид безопасности ИИ (ваш отдел на 7-м этаже)",
    override: "служебный обход, перехват прав",
    "security override": "служебный обход (права безопасности)",
    "access locked": "доступ заблокирован",
    "override granted": "служебный доступ открыт",
    granted: "предоставлен, одобрен (доступ)",
    denied: "отказано (в доступе)",
    required: "требуется, необходимо",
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
    "attending physician": "лечащий врач",
    night: "ночь, ночной",
    "night monitor": "ночной мониторинг палаты",
    queued: "в очереди на отправку",
    play: "прослушать запись",
    replay: "прослушать ещё раз",
    years: "лет, года",
    old: "возраст (лет)",
    "years old": "лет (возраст)",
    ai: "ИИ (искусственный интеллект)",
    "ai security": "отдел безопасности ИИ (ваш отдел на 7-м этаже)",
    "ai core": "Главное ИИ-ядро (основной проект в закрытом зале)",
    "main core": "Главное ядро (основной ИИ-сервер без интернета)",
    "test server": "тестовый сервер (копия ИИ во внутренней сети офиса)",
    "defense contract": "оборонный контракт",
    "outside group": "внешняя группа, чужая организация",
    "heads up": "предупреждаю, имей в виду",
    kevin: "Кевин Брукс (инженер вашего отдела AI Security)",
    project: "проект",
    projects: "проекты",
    department: "отдел, подразделение",
    floor: "этаж",
    grabbed: "взял, забежал за",
    tough: "жёсткий, тяжёлый",
    jumped: "подскочил, дёрнулся",
    pulled: "снял, отозвал (допуск)",
    others: "другие, остальные",
    hunting: "охотится, ищет",
    leads: "ведущие специалисты",
    offline: "без сети, отключён от интернета (офлайн)",
    online: "через интернет, в сети",
    main: "главный, основной",
    safe: "в безопасности, защищён",
    same: "одинаковый, тот же самый",
    code: "код (программный)",
    both: "оба, обе",
    servers: "серверы",
    hole: "дыра, уязвимость в защите",
    share: "имеют общий, разделяют",
    worried: "взволнован, переживает",
    protect: "защищать",
    every: "каждый, все",
    washington: "Вашингтон (комиссия заказчиков)",
    signs: "подписывает",
    defense: "оборонный, защита",
    contract: "контракт, договор",
    friday: "пятница",
    month: "месяц",
    next: "следующий",
    logged: "отметились (в журнале)",
    badges: "пропуска",
    together: "вместе",
    actually: "вообще-то, на самом деле",
    worked: "работал",
    until: "до (времени)",
    alibi: "алиби",
    heads: "внимание (heads up — предупреждение)",
    bar: "бар",
    read: "прочитал, перечитал",
    timeline: "хронология, маршрут по времени",
    closed: "закрытый, застёгнутый",
    keep: "держать, оставлять",
    surprise: "неожиданный, с подвохом",
    skip: "пропустить",
    fast: "быстро",
    rush: "торопиться, спешить",
    mistake: "ошибка",
    cafe: "кафе",
    "café": "кафе",
    coffees: "кофе (порции)",
    paid: "оплачено",
    breached: "взломал, проник (в систему)",
    breach: "взлом, пробой защиты",
    group: "группа, организация",
    suspended: "отстранил, приостановил допуск",
    trust: "доверять",
    days: "дня, дней",
    three: "три",
    patch: "заплатка, обновление защиты",
    prepare: "подготовить",
    find: "найти, выяснить",
    only: "только, единственный",
    everyone: "каждый, все",
    answer: "отвечать; ответ",
    bad: "плохой, жёсткий",
    hard: "сильно, жёстко",
    back: "обратно, назад",
    heading: "направляешься, едешь",
    intense: "напряжённый, жёсткий",
    basic: "базовый, простой",
    stuff: "вещи, вопросы",
    needle: "стрелка (прибора, полиграфа)",
    green: "зелёный (норма)",
    red: "красный (тревога)",
    calibrate: "калибровать, настраивать датчик",
    calibrates: "калибрует, настраивает",
    baseline: "базовый уровень пульса (калибровка)",
    lab: "лаборатория",
    yesterday: "вчера",
    "clocked out": "ушли с работы (отметили пропуск на выходе)",
    "clock out": "отметиться на выходе с работы",
    eight: "восемь (8:00)",
    nine: "девять (9:00)",
    pm: "вечера (после полудня)",
    midnight: "полночь (00:00)",
    hack: "взлом, хакерская атака",
    hours: "часов, спустя несколько часов",
    empty: "пустой; опустошить, выложить всё",
    pocket: "карман",
    pockets: "карманы",
    door: "дверь, вход",
    receipts: "чеки, квитанции",
    "late-night": "ночной, поздно ночью",
    tip: "совет, подсказка",
    trap: "ловушка, вопрос с подвохом",
    spike: "резко поднять, вызвать скачок",
    slow: "медленный, плавный",
    deep: "глубокий",
    breath: "вдох, дыхание",
    "deep breath": "глубокий вдох",
    breathing: "дыхание",
    flat: "ровный, спокойный (без скачков)",
    boss: "босс, шеф",
    anytime: "всегда пожалуйста, обращайся",
    rule: "правило, регламент",
    standard: "стандартный",
    place: "положить, разместить",
    everything: "всё",
    tray: "лоток (для досмотра вещей)",
    "security tray": "лоток досмотра службы безопасности",
    phone: "телефон",
    keys: "ключи",
    key: "ключ",
    fob: "брелок ключа",
    gas: "бензин, заправка",
    station: "станция, заправка",
    cash: "наличные",
    sir: "сэр",
    checkpoint: "пост досмотра, КПП",
    waiting: "ждёт, ожидает",
    sit: "садитесь",
    "sit down": "присаживайтесь",
    finger: "палец",
    sensor: "датчик (пульса на пальце)",
    state: "назовите; штат",
    steady: "ровный, стабильный; выровнять",
    seventy: "семьдесят",
    "seventy-four": "семьдесят четыре (74 уд/мин)",
    "seventy-two": "семьдесят два (72 уд/мин)",
    "one-forty": "час сорок ночи (01:40)",
    "one-ten": "сто десять (110 уд/мин)",
    team: "команда, группа",
    building: "здание, корпус",
    evening: "вечер",
    statement: "показания, слова",
    gate: "проходная, турникет",
    explain: "объясните",
    five: "пять",
    reason: "причина",
    headache: "головная боль",
    drive: "поездка на машине; ехать за рулём",
    "night drive": "ночная поездка за рулём",
    sleep: "спать; сон",
    "couldn't sleep": "не мог уснуть (бессонница)",
    completely: "полностью, абсолютно",
    final: "последний, финальный",
    disabled: "отключил",
    firewall: "защитный экран сети (файрвол)",
    inside: "изнутри, внутри",
    access: "получить доступ, заходить",
    server: "сервер, серверная",
    core: "ядро (системы ИИ)",
    "server core": "серверное ядро Сверхразума",
    "break in": "взломать, проникнуть",
    beats: "ударов (пульса)",
    minute: "минута",
    flicker: "дрожание, колебание стрелки",
    clean: "чист, невиновен",
    forgot: "забыл",
    sins: "грехи",
    cleared: "проверка пройдена, свободен",
    redline: "красная зона тревоги",
    news: "новости",
    doors: "двери",
    four: "четыре",
    seven: "семь",
    schedule: "расписание, график",
    warning: "предупреждение",
    jacket: "куртка",
    pale: "бледный",
    dizzy: "головокружение, кружится голова",
    mole: "«крот», шпион внутри компании",
    "inside job": "работа инсайдера (взлом изнутри)",
    job: "работа, дело",
    stop: "остановка, мой этаж",
    ivan: "Иван (русское имя — ловушка!)",
    petrov: "Петров (русская фамилия — ловушка!)",
    goodbye: "до свидания, пока",
    remember: "помнить, запоминать",
    broke: "взломал, сломал",
    hid: "спрятал",
    send: "отправить",
    pizza: "пицца",
    coffee: "кофе",
    refuse: "отказываться",
    papers: "документы, бумаги",
    computer: "компьютер",
    meet: "встретить, встретиться",
    way: "путь, дорога",
    "on my way": "уже иду, уже в пути",
    going: "иду, направляюсь",
    home: "домой",
    why: "почему, зачем"
  };

  // Полный литературный перевод всех английских реплик главы (для кнопки «🇷🇺 Перевод» в 1 клик)
  const RU_LINES = {
    // Доктор Дэвид Миллер (r1-doctor)
    "good morning, alex! can you hear me okay?": "Доброе утро, Алекс! Ты меня хорошо слышишь?",
    "don't worry — you're safe in the rubicon clinic.": "Не волнуйся — ты в безопасности, в клинике Rubicon.",
    "great, your voice sounds clear.": "Отлично, твой голос звучит чётко.",
    "alex? can you hear me? just say yes if the sound works.": "Алекс? Ты меня слышишь? Просто скажи «yes», если звук работает.",
    "your car hit a road barrier in the rain last night. mild concussion, nothing broken. let's check your memory — what is your full name, and where do you work?": "Прошлой ночью под дождём твоя машина врезалась в отбойник. Лёгкое сотрясение, переломов нет. Давай проверим память — назови своё полное имя и где ты работаешь?",
    "alex frost — right.": "Алекс Фрост — верно.",
    "spot on. alex frost, lead security at rubicon.": "В точку. Алекс Фрост, ведущий специалист по безопасности в Rubicon.",
    "check the top of your chart — what is your name?": "Посмотри в шапку своей медкарты — как тебя зовут?",
    "and where do you work, alex? look at employer on your chart.": "А где ты работаешь, Алекс? Посмотри графу Employer (Работодатель) в карте.",
    "and one last check on your file: you were born here in ohio, right?": "И последняя сверка по анкете: ты ведь родился здесь, в штате Огайо, верно?",
    "good, memory looks solid.": "Хорошо, память в полном порядке.",
    "your chart says columbus, ohio. that's right, isn't it?": "В твоей медкарте указан Колумбус, штат Огайо. Всё ведь так?",
    "funny thing, though. last night in your sleep… you spoke russian. for five minutes.": "Правда, забавная штука. Прошлой ночью во сне… ты говорил по-русски. Целых пять минут.",
    "pretty fluent, too! where did a guy from ohio learn russian — college, or movies?": "Причём довольно бегло! Где парень из Огайо выучил русский — в колледже или по фильмам?",
    "haha, movies really stick in your head! give me one minute — i'll grab my stamp at the front desk. then this full file goes straight to arthur vance at rubicon security.": "Ха-ха, фразы из кино и правда застревают в голове! Дай мне минуту — возьму печать на стойке. А потом весь этот отчёт сразу уйдёт Артуру Вэнсу в службу безопасности Rubicon.",
    "come on, was it college classes or old action movies?": "Ну же, это были курсы в колледже или старые боевики?",
    "still groggy, huh? probably old movies. give me one minute — i'll grab my stamp at the front desk before sending your file to arthur vance.": "Всё ещё голова гудит? Наверное, старые фильмы. Дай мне минуту — возьму печать на стойке перед отправкой твоего дела Артуру Вэнсу.",
    "all signed, alex! mr. vance's car is waiting downstairs. good luck today!": "Всё подписано, Алекс! Машина мистера Вэнса ждёт внизу. Удачи сегодня!",
    "all signed, alex! good luck today!": "Всё подписано, Алекс! Удачи сегодня!",
    "wait… born in russia? your security clearance file says columbus, ohio. maybe i should note that for mr. vance.": "Погоди… родился в России? В твоём допуске безопасности написано: Колумбус, Огайо. Пожалуй, стоит отметить это для мистера Вэнса.",
    "alex, that doesn't sound like a joke. your pulse is jumping on the monitor.": "Алекс, это совсем не похоже на шутку. У тебя пульс подскочил на мониторе.",
    "hold on, alex. something is really off here — i'm calling arthur vance's team to your room right now.": "Постой, Алекс. Тут что-то явно не так — я прямо сейчас вызываю людей Артура Вэнса к тебе в палату.",
    "sorry? in english, please.": "Прости? По-английски, пожалуйста.",
    "sorry, what do you mean?": "Прости, что ты имеешь в виду?",
    "okay. never mind.": "Ладно, проехали.",
    "sorry, spell what?": "Прости, какое слово продиктовать по буквам?",
    "hmm. it's hard to explain. never mind.": "Хм, сложно объяснить. Неважно.",
    "a concussion is a small head injury after a crash. your head hurts and you can forget recent days.": "Сотрясение (concussion) — лёгкая травма головы после аварии: голова болит и можно забыть последние дни.",
    "a barrier is a metal wall on the side of the road that stops cars.": "Отбойник (barrier) — металлическое ограждение у края дороги, которое останавливает машины.",
    "your chart is your medical card with your name, age, and doctor's notes.": "Медкарта (chart) — твоя больничная карточка с именем, возрастом и записями врача.",
    "fluent means you speak a language very well and fast, like a native speaker.": "Беглый (fluent) — значит говорить на языке свободно и быстро, как носитель.",
    "a stamp is an official doctor's mark on paper so you can leave the clinic.": "Печать (stamp) — официальный штамп врача на бумаге для выписки из клиники.",
    "discharge means leaving the hospital when the doctor says you are okay.": "Выписка (discharge) — разрешение покинуть больницу после осмотра врача.",
    "a polygraph is a lie-detector machine. it checks your pulse and voice when you answer questions.": "Полиграф (polygraph) — детектор лжи, который проверяет пульс и голос при ответах.",
    "a wristband is the plastic hospital tag on your arm with your name and room number.": "Браслет (wristband) — пластиковая больничная бирка на руке с именем и номером палаты.",
    "a diagnosis is what the doctor says is wrong with you after a medical check.": "Диагноз (diagnosis) — медицинское заключение врача после осмотра.",
    "a trace is a tiny amount of some chemical or medicine left in your blood.": "След (trace) — крошечный остаток препарата или вещества в крови.",
    "clearance is your secret security level that lets you enter closed rooms at rubicon.": "Допуск (clearance) — секретный уровень доступа в закрытые помещения Rubicon.",

    // Сообщение Вэнса (r1-tablet) и вопросы полиграфа (r1-polygraph)
    "alex, glad you're awake. every senior engineer goes through the polygraph at nine. don't be late.": "Алекс, рад, что ты очнулся. В девять утра каждый ведущий инженер проходит полиграф. Не опаздывай.",
    "alex, glad you're awake. someone hit our internal network last night. my car is outside the clinic. every senior engineer goes through the polygraph at nine. don't be late.": "Алекс, рад, что ты очнулся. Прошлой ночью кто-то атаковал нашу внутреннюю сеть. Моя машина ждёт у клиники. В девять утра каждый ведущий инженер проходит полиграф. Не опаздывай.",
    "i'm on my way, mr. vance.": "Уже иду, мистер Вэнс.",
    "why me? i forgot everything.": "Почему я? Я всё забыл.",
    "no, i am going home.": "Нет, я иду домой.",
    "can we move the polygraph to tomorrow?": "Можем перенести полиграф на завтра?",
    "sit down, alex. finger on the sensor. state your full name for the record, alex.": "Присаживайся, Алекс. Палец на датчик. Назови своё полное имя под запись, Алекс.",
    "sit down, alex. finger on the sensor. let's calibrate your baseline first: state your full name and the city where you were born.": "Присаживайся, Алекс. Палец на датчик. Сначала откалибруем базовый пульс: назови своё полное имя и город рождения.",
    "state your full name for the record, alex.": "Назови своё полное имя под запись, Алекс.",
    "and which city and state were you born in?": "А в каком городе и штате ты родился?",
    "baseline locked. pulse is steady at seventy-four.": "Базовый уровень зафиксирован. Пульс ровный — семьдесят четыре.",
    "second check. which ai project do you lead here, and what time did you leave the building yesterday evening?": "Вторая проверка. Каким ИИ-проектом ты здесь руководишь и во сколько вчера вечером ушёл из здания?",
    "your department, alex. which team do you lead on floor 7?": "Твой отдел, Алекс. Какой командой ты руководишь на седьмом этаже?",
    "and what time did you clock out yesterday evening?": "А во сколько ты вчера вечером ушёл с работы?",
    "ai security, clocked out at eight pm. matches kevin's statement and the gate log.": "Безопасность ИИ, ушёл в восемь вечера. Совпадает с показаниями Кевина и журналом проходной.",
    "then explain one thing, alex. why did your car crash on highway 9 at one-forty am — five hours after you went home?": "Тогда объясни одну вещь, Алекс. Почему твоя машина разбилась на Шоссе 9 в час сорок ночи — через пять часов после того, как ты уехал домой?",
    "hold on — your heart rate just jumped past one-ten. steady your breathing and answer me clearly: why were you out on highway 9 at one-forty am?": "Стоп — твой пульс только что перевалил за сто десять. Выровняй дыхание и ответь мне чётко: зачем ты выехал на Шоссе 9 в час сорок ночи?",
    "give me a clear reason, alex. couldn't sleep, headache, night drive — why were you on the road in the rain?": "Назови мне понятную причину, Алекс. Не спалось, болела голова, решил проехаться ночью — зачем ты выехал на трассу под дождём?",
    "hmm. couldn't sleep, went for a night drive. your pulse stayed completely flat.": "Хм. Не мог уснуть, поехал прокатиться ночью. Твой пульс остался абсолютно ровным.",
    "final question, alex. look at me. at midnight, someone breached our test server from inside this building. did you help anyone break in — or are you working for any outside group?": "Последний вопрос, Алекс. Смотри на меня. В полночь кто-то взломал наш тестовый сервер изнутри этого здания. Ты помогал кому-то проникнуть внутрь — или работаешь на какую-либо внешнюю группу?",
    "answer yes or no for the sensor, alex. did you help anyone break in, or work for an outside group?": "Ответь «да» или «нет» для датчика, Алекс. Ты помогал кому-то взломать сервер или работаешь на кого-то извне?",
    "seventy-two beats per minute. not even a flicker. i suspended the other three from the core — you're the only lead i can trust. we have three days until friday's washington review. find how they breached the test server and prepare the patch for the main core.": "Семьдесят два удара в минуту. Ни малейшего колебания. Остальных троих я отстранил от закрытого зала — допуск к ядру остаётся только у тебя. У нас три дня до комиссии из Вашингтона в пятницу. Разберись, как взломали тестовый сервер, и подготовь заплатку для Главного ядра.",
    "sensor redline. security — lock the door. mr. frost isn't going anywhere today.": "Датчик в красной зоне. Охрана — заблокировать дверь. Мистер Фрост сегодня никуда не уйдёт.",
    "wait… did you just speak russian on my polygraph? say that again — in english.": "Погоди… ты только что заговорил по-русски на моём полиграфе? Повтори ещё раз — по-английски.",

    // Кевин Брукс и реплики в лифте (r1-lift)
    "hey alex! glad you're okay after the crash. i just grabbed coffee after vance's polygraph.": "Привет, Алекс! Рад, что ты цел после аварии. Я только что взял кофе после полиграфа у Вэнса.",
    "thanks, i'm fine. how bad was the polygraph?": "Спасибо, я в порядке. Насколько жёсткий этот полиграф?",
    "sorry, do we work together?": "Прости, а мы вместе работаем?",
    "i'm not going to the polygraph today.": "Я сегодня не пойду на полиграф.",
    "tough, man. my pulse jumped, so vance pulled my core access — same with two others. he's hunting a mole.": "Жёсткий, дружище. У меня пульс скакнул — и Вэнс снял мой допуск к ядру, как и ещё у двоих. Он ищет «крота».",
    "whoa, that crash hit you hard! my pulse jumped, so vance pulled my core access — same with two others. he's hunting a mole.": "Воу, авария тебя сильно приложила! У меня пульс скакнул — и Вэнс снял мой допуск к ядру, как и ещё у двоих. Он ищет «крота».",
    "good news first: our main ai core is safe — it's offline. they only hit our test server at midnight.": "Сначала хорошая новость: наше главное ИИ-ядро в безопасности — оно без сети. В полночь ударили только по тестовому серверу.",
    "only the test server? then why is vance so worried?": "Только тестовый сервер? Тогда почему Вэнс так переживает?",
    "so the main ai core was hacked online?": "То есть главное ИИ-ядро взломали через интернет?",
    "maybe i forgot to lock the test server.": "Может, я забыл закрыть тестовый сервер.",
    "same code! both servers have the same hole — and the hack came from inside the building.": "Одинаковый код! У обоих серверов одна и та же дыра — и взлом шёл изнутри здания.",
    "no, listen — the main core is offline. they hit the test server from inside the building, and both share the same code!": "Нет, слушай — главное ядро без сети. Ударили по тестовому серверу изнутри здания, а код у них один и тот же!",
    "we protect every ai project here — and washington signs the defense contract on friday. vance starts easy: he asks what department you lead on floor 7.": "Мы защищаем все ИИ-проекты компании — а в пятницу Вашингтон подписывает оборонный контракт. Вэнс начинает с простого: спрашивает, какой отдел ты ведёшь на седьмом этаже.",
    "easy. ai security, floor 7.": "Легко. Отдел безопасности ИИ, седьмой этаж.",
    "wait — what floor is our office on?": "Подожди — а на каком этаже наш офис?",
    "so washington signs the contract next month?": "То есть Вашингтон подписывает контракт в следующем месяце?",
    "right, ai security! say it calmly — that's how he sets your baseline pulse.": "Верно, безопасность ИИ! Назови спокойно — так он калибрует твой базовый пульс.",
    "still dizzy after the crash? remember: you lead ai security on floor 7, and washington signs on friday.": "Всё ещё голова кружится после аварии? Запомни: ты ведёшь AI Security на седьмом этаже, а подписание в пятницу.",
    "next, he checks your schedule from last night. i already told him we left the office together at eight pm.": "Дальше он проверяет твой вчерашний график. Я уже сказал ему, что мы вместе ушли из офиса в восемь вечера.",
    "good. eight pm — four hours before the hack.": "Хорошо. Восемь вечера — за четыре часа до взлома.",
    "actually, i worked late until midnight.": "Вообще-то я задержался на работе до полуночи.",
    "i don't remember when i left yesterday.": "Я не помню, во сколько вчера ушёл.",
    "exactly. both our badges logged out at eight, so our alibi is solid.": "Точно. Оба наших пропуска отметились на выходе в восемь, так что алиби железное.",
    "hey, don't say that to vance! both our badges logged out at eight pm — four hours before midnight.": "Эй, только не скажи так Вэнсу! Оба наших пропуска отметились в восемь вечера — за четыре часа до полуночи.",
    "oh, heads up! officer cole outside vance's door checks everything in your pockets. he even read my bar receipt from last night!": "О, предупреждаю! Офицер Коул у двери Вэнса проверяет всё из карманов. Он даже мой вчерашний чек из бара перечитал!",
    "even old receipts? what does he want in the tray?": "Даже старые чеки? А что ему нужно положить в лоток?",
    "i'll just keep my jacket closed.": "Я просто не буду расстёгивать куртку.",
    "so there is no security check on floor 8?": "Значит, на восьмом этаже досмотра нет?",
    "badge, phone, keys — and any paper from last night. he's checking everyone's timeline.": "Пропуск, телефон, ключи — и любую бумажку за вчерашнюю ночь. Он проверяет, где каждый был.",
    "trust me, he checks everything — badge, phone, keys, even receipts. he's checking everyone's timeline from last night.": "Поверь, он проверяет всё — пропуск, телефон, ключи, даже чеки. Он сверяет, где каждый был прошлой ночью.",
    "floor 7 — back to our lab! one last tip: vance always asks one surprise question to spike your pulse. take a slow, deep breath first.": "Седьмой этаж — обратно в нашу лабораторию! Последний совет: Вэнс всегда задаёт один неожиданный вопрос, чтобы поднять пульс. Сначала сделай медленный глубокий вдох.",
    "slow deep breath before i answer. thanks, kevin!": "Медленный глубокий вдох перед ответом. Спасибо, Кевин!",
    "should i skip the surprise question?": "А можно пропустить неожиданный вопрос?",
    "good, i'll answer as fast as i can.": "Хорошо, буду отвечать как можно быстрее.",
    "anytime, boss! don't make my mistake — good luck on floor 8!": "Всегда пожалуйста, шеф! Не повтори мою ошибку — удачи на восьмом!",
    "no, don't rush and don't skip it — take a slow, deep breath first. good luck on floor 8!": "Нет, не спеши и не уходи от ответа — сначала сделай медленный глубокий вдох. Удачи на восьмом!",

    // Офицер Коул на посту досмотра (r1-pocket)
    "morning, mr. frost. standard polygraph rule — please place everything from your pockets into the security tray.": "Доброе утро, мистер Фрост. Стандартное правило перед полиграфом — пожалуйста, выложите всё из карманов в лоток досмотра.",
    "badge, phone, keys. is that everything from your pockets, mr. frost?": "Пропуск, телефон, ключи. Это всё из ваших карманов, мистер Фрост?",
    "just confirm in english that your pockets are empty, sir.": "Просто подтвердите по-английски, что ваши карманы пусты, сэр.",
    "thank you, sir. step right in — mr. vance is waiting.": "Спасибо, сэр. Проходите — мистер Вэнс уже ждёт.",
    "sorry, sir? english only at the checkpoint.": "Простите, сэр? На посту досмотра — только по-английски."
  };

  function ruLine(text) {
    const k = String(text || "").replace(/\s+/g, " ").trim().toLowerCase();
    return RU_LINES[k] || "";
  }
  window.ruLineOf = (text) => (typeof Pack !== "undefined" && Pack.cur === "rubicon" ? ruLine(text) : "");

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
    { id: "pockets", en: "Yes, my pockets are empty.", ru: "Да, мои карманы пусты.", use: "Подтвердить выкладку вещей на посту досмотра.", any: ["pockets are empty", "that is everything", "thats everything", "pockets empty"] },
    { id: "aurora", en: "I lead AI Security. I left at eight PM.", ru: "Я руковожу отделом AI Security. Я ушёл в 8 вечера.", use: "Рабочее алиби для калибровки полиграфа.", any: ["ai security", "lead security", "left at eight", "clocked out at eight"] },
    { id: "nocore", en: "No, I did not help anyone break in.", ru: "Нет, я никому не помогал взломать сервер.", use: "Прямой ответ на главный вопрос детектора лжи.", any: ["did not help", "didn't help", "did not break", "no i did not", "outside group"] },
    { id: "repeat", en: "Sorry, could you repeat that?", ru: "Простите, можете повторить?", use: "Если не расслышал(а) фразу — повторят медленнее.", any: ["repeat", "say that again", "say it again", "pardon", "one more time"] }
  ];

  const NIGHT_WHISPER_LINE = "Три четырнадцать… всё, имена уже поплыли… главное — не дёргайся утром… ищи слепую зону… давай, удачи тебе там, сменщик…";

  const CLUES = {
    russianSleep: { ru: "По документам я Алекс Фрост из Огайо, но думаю по-русски и ночью говорил в палате на чистом русском." },
    audioWiped: { ru: "Ночная аудиозапись из палаты №204 удалена через мой служебный доступ Lead AI Security (Level 4) за секунды до отправки отчёта Артуру Вэнсу." },
    nightWhisper: { ru: "На записи в 03:14 мой собственный голос полушёпотом сказал: «…три четырнадцать… имена уже поплыли… ищи слепую зону… удачи тебе там, сменщик»." },
    vancePolygraph: { ru: "Директор безопасности Артур Вэнс вызвал всех ведущих инженеров к 09:00 на полиграф в главный корпус кампуса (8 этаж)." },
    auroraAlibi: { ru: "От коллеги Кевина в лифте: я руковожу отделом AI Security на 7-м этаже (защищаем все ИИ-проекты Rubicon, в пятницу оборонный контракт с Вашингтоном). Ночью изнутри взломали тестовый сервер, а мы с Кевином ушли вместе в 20:00." },
    receiptTrashed: { ru: "Размокший чек из кафе на Шоссе 9 (01:15 ночи, 2 кофе, оплата наличными) выброшен перед досмотром — версия «ехал один» сохранена." },
    polygraphCleared: { ru: "Полиграф Артура Вэнса показал 72 уд/мин (чистая правда): остальных троих отстранили, и только у меня остался допуск к Главному ядру до пятницы." }
  };

  const SUSPECTS = ["vance", "miller", "kevin"];
  const DOSSIER_FIELDS = [
    { id: "role", ru: "Кто такой(ая)" },
    { id: "note", ru: "Что известно" }
  ];

  // Рисованные 2D-иконки глав на прозрачном фоне (единый масштаб с воздухом внутри плашки)
  const icoImg = (n) => `<img class="rb-ico-img" src="art/rubicon/ico-${n}.png?v=3" alt="">`;

  // Шесть глав сезона «Рубикон» на дорожке главного меню
  const MISSIONS = {
    1: {
      ico: "rec", emo: icoImg(1), color: "#19b8b0", title: "Чужой голос",
      phraseGoal: 3,
      goal: { label: "Стереть запись сна и пройти полиграф Артура Вэнса", test: (s) => !!(s.flags.rbAudioDeleted && s.flags.rbPolygraphPassed) }
    },
    2: { ico: "eye", emo: icoImg(2), color: "#38d0ff", title: "Слепая зона", upcoming: true, goal: { label: "Найти точку входа в цоколе", test: () => false } },
    3: { ico: "radio", emo: icoImg(3), color: "#ffd23f", title: "Радиоигра", upcoming: true, goal: { label: "Перехватить частоту в городе", test: () => false } },
    4: { ico: "pin", emo: icoImg(4), color: "#b08cff", title: "Шоссе 9", upcoming: true, goal: { label: "Выйти на ночную явку", test: () => false } },
    5: { ico: "doc", emo: icoImg(5), color: "#ff7a59", title: "Письмо себе", upcoming: true, goal: { label: "Открыть файл с паролем INEY", test: () => false } },
    6: { ico: "lock", emo: icoImg(6), color: "#ff5470", title: "Главный зал", upcoming: true, goal: { label: "Переиграть Артура Вэнса", test: () => false } }
  };

  const CAST = {
    miller: "Dr. David Miller, a warm and observant 46-year-old male physician at the Rubicon corporate clinic in Ohio. Speaks clear, simple A2/B1 English. He thinks Alex Frost is an American security engineer from Ohio recovering from a minor car crash concussion.",
    vance: "Arthur Vance, 54, Director of Security at Rubicon Corp in Ohio. Former counterintelligence officer. Polite, icy, razor-sharp.",
    kevin: "Kevin Brooks, 29, friendly senior AI Security engineer on Floor 7 at Rubicon Corp. Works under Alex Frost."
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

  // Интерактивная больничная карта пациента (чистый бланк с 3 вкладками и вложенной аудиозаписью сна)
  const ChartState = {
    tab: "id",
    seen: new Set(["id"]),
    rewarded: new Set(),
    nightPlayed: false,
    callStarted: false,
    alertOn: false,
    focus: "",
    note: "name",
    folded: false,
    mode: "stage",
    onUpdate: null,
    onFinish: null
  };

  const CHART_NOTES = {
    default: "💭 Алекс Фрост, 32 года, ведущий специалист по защите ИИ в Rubicon… Звучит солидно, вот только это лицо на фото мне незнакомо.",
    name: "💭 Алекс Фрост, 32 года, ведущий специалист по защите ИИ в Rubicon… Звучит солидно, вот только это лицо на фото мне незнакомо.",
    ohio: "💭 Колумбус, штат Огайо? Если я коренной американец, почему каждая мысль в моей голове звучит на чистом русском?",
    nocontact: "💭 В графе «Экстренный контакт» — пусто. Ни семьи, ни близких. Будто человека аккуратно собрали на бумаге пару лет назад.",
    crash: "💭 Машина ушла в отбойник на Шоссе 9 под ливнем в 01:40 ночи. Что я вообще делал за городом глубокой ночью?",
    med: "💭 Машина ушла в отбойник на Шоссе 9 под ливнем в 01:40 ночи. Алкоголь 0.0%, но в крови «неизвестный след вещества» — неужели память отшибло не от удара головой, а от химии?!",
    trace: "💭 Алкоголь 0.0%, но в крови «неизвестный след вещества»? Неужели память отшибло не от удара головой, а от химии?!",
    triage: "💭 Врач записал, что в машине я был один и что-то бормотал по дороге в клинику. Надеюсь, не по-русски…",
    items: "💭 В кармане куртки нашли пропуск Rubicon 4-го уровня и размокший чек с Шоссе 9. Значит, ночью я ездил туда не случайно.",
    vance: "💭 Копия выписки со всеми вложениями автоматически уйдёт шефу безопасности Артуру Вэнсу. Ошибаться сегодня нельзя.",
    nightlog: "💭 В палате всю ночь писал дежурный микрофон наблюдения. Надо понять, что именно попало в этот утренний отчёт."
  };

  function sayMind(rawText, { force = true } = {}) {
    const clean = String(rawText || "").replace(/^💭\s*/, "").trim();
    if (!clean) return;
    if (!force && Voice.busy()) return;
    const play = () => Voice.say(clean, { who: "mind" });
    Sound.ensure();
    if (Sound.ctx && Sound.ctx.state === "suspended") {
      const unlock = () => {
        document.removeEventListener("pointerdown", unlock);
        document.removeEventListener("keydown", unlock);
        play();
      };
      document.addEventListener("pointerdown", unlock);
      document.addEventListener("keydown", unlock);
      return;
    }
    play();
  }

  // Интерактивный конструктор английского ответа из карточек с микро-переводом и сюжетными ловушками
  const TileBuilder = {
    shuffle(rawTiles) {
      const list = rawTiles.map((t, origIdx) => ({ ...t, origIdx }));
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      const goodCount = rawTiles.filter((t) => !t.trap).length;
      if (goodCount >= 2 && list.slice(0, goodCount).every((t, idx) => t.origIdx === idx)) {
        [list[0], list[list.length - 1]] = [list[list.length - 1], list[0]];
      }
      return list;
    },
    mount(el, opts = {}) {
      if (!el || !opts.tiles || !opts.tiles.length) return null;
      const pool = opts.pool || this.shuffle(opts.tiles);
      const picked = opts.picked ? [...opts.picked] : [];
      if (typeof opts.onChange === "function" && !opts.pool) {
        opts.onChange(pool, [...picked]);
      }

      const sentence = () => picked
        .map((idx) => (pool[idx] ? pool[idx].en : ""))
        .filter(Boolean)
        .join(" ")
        .replace(/\s+([.,!?])/g, "$1")
        .trim();

      const draw = () => {
        const lockedMsg = typeof opts.lockedReason === "function" ? opts.lockedReason() : "";
        el.innerHTML = `
          <div class="rb-tbuilder ${opts.compact ? "compact" : ""}">
            <div class="rb-tb-head">
              <b>🧩 ${esc(opts.title || "Собери ответ из карточек")}</b>
              ${picked.length
                ? `<button type="button" class="rb-tb-reset" data-tb-clear>↺ Сброс</button>`
                : `<small>нажимай фразы по порядку</small>`}
            </div>
            <div class="rb-tb-slot ${picked.length ? "filled" : ""}">
              ${picked.length
                ? picked.map((pIdx, pos) => `
                  <button type="button" class="rb-tb-chip" data-tb-unpick="${pos}" title="Убрать карточку">
                    <span>${esc(pool[pIdx].en)}</span><i>×</i>
                  </button>`).join("")
                : `<span class="rb-tb-ph">Нажми на карточки ниже, чтобы сложить английскую фразу…</span>`}
            </div>
            <div class="rb-tb-pool">
              ${pool.map((item, idx) => {
                const used = picked.includes(idx);
                return `
                  <button type="button" class="rb-tb-tile ${used ? "used" : ""}" data-tb-pick="${idx}" ${used ? "disabled" : ""}>
                    <b class="rb-tb-en">${esc(item.en)}</b>
                    <small class="rb-tb-ru">${esc(item.ru || "")}</small>
                  </button>`;
              }).join("")}
            </div>
            ${picked.length ? `
              <div class="rb-tb-acts">
                <button type="button" class="btn ghost small rb-tb-listen" data-tb-listen title="Прослушать собранную фразу">
                  🔊 Прослушать
                </button>
                <button type="button" class="btn primary small rb-tb-submit ${lockedMsg ? "locked" : ""}" data-tb-submit>
                  ${esc(lockedMsg || opts.submitLabel || "✓ Ответить этой фразой →")}
                </button>
              </div>
              <small class="rb-tb-voice-tip">Или прочитай собранную фразу голосом в микрофон ниже (+XP):</small>` : ""}
          </div>`;
      };

      el.onclick = (e) => {
        const pickBtn = e.target.closest("[data-tb-pick]");
        if (pickBtn) {
          e.stopPropagation();
          const idx = Number(pickBtn.dataset.tbPick);
          if (!picked.includes(idx) && pool[idx]) {
            picked.push(idx);
            Sound.sfx("pop");
            draw();
            if (typeof opts.onChange === "function") opts.onChange(pool, [...picked]);
          }
          return;
        }
        const unpickBtn = e.target.closest("[data-tb-unpick]");
        if (unpickBtn) {
          e.stopPropagation();
          const pos = Number(unpickBtn.dataset.tbUnpick);
          if (pos >= 0 && pos < picked.length) {
            picked.splice(pos, 1);
            Sound.sfx("click");
            draw();
            if (typeof opts.onChange === "function") opts.onChange(pool, [...picked]);
          }
          return;
        }
        if (e.target.closest("[data-tb-clear]")) {
          e.stopPropagation();
          picked.length = 0;
          Sound.sfx("click");
          draw();
          if (typeof opts.onChange === "function") opts.onChange(pool, [...picked]);
          return;
        }
        if (e.target.closest("[data-tb-listen]")) {
          e.stopPropagation();
          const s = sentence();
          if (s) Voice.say(s, { who: "guest" });
          return;
        }
        if (e.target.closest("[data-tb-submit]")) {
          e.stopPropagation();
          const s = sentence();
          if (s && typeof opts.onSubmit === "function") {
            opts.onSubmit(s);
          }
        }
      };

      const clear = () => {
        picked.length = 0;
        draw();
        if (typeof opts.onChange === "function") opts.onChange(pool, [...picked]);
      };

      draw();
      return { pool, picked, sentence, redraw: draw, clear };
    }
  };
  window.TileBuilder = TileBuilder;

  function resetChartState() {
    ChartState.tab = "id";
    ChartState.seen = new Set(["id"]);
    ChartState.rewarded = new Set();
    ChartState.nightPlayed = false;
    ChartState.callStarted = false;
    ChartState.alertOn = false;
    ChartState.focus = "";
    ChartState.note = "name";
    ChartState.folded = false;
  }

  function chartTabRowsHTML(tab, focus, alertOn) {
    if (tab === "med") {
      return `
        <div class="rb-chart-table">
          <div class="rb-chart-row">
            <div class="rb-row-main">
              <small>${enHTML("Car Crash")} · 01:40 AM</small>
              <b>${enHTML("Car hit road barrier on Highway 9 (Rain)")}</b>
            </div>
          </div>
          <div class="rb-chart-row">
            <div class="rb-row-main">
              <small>${enHTML("Diagnosis")}</small>
              <b>${enHTML("Mild concussion · Temple cut")}</b>
            </div>
          </div>
          <div class="rb-chart-row">
            <div class="rb-row-main">
              <small>${enHTML("Toxicology")}</small>
              <b>${enHTML("Alcohol")} 0.0% · <em class="rb-lab-flag">${enHTML("Unknown trace")}</em></b>
            </div>
            <span class="rb-tag-amber">${enHTML("Flagged")}</span>
          </div>
        </div>
        <div class="rb-doc-note">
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
          <div class="rb-chart-row">
            <div class="rb-row-main">
              <small>${enHTML("Personal Effects")}</small>
              <b>${enHTML("Rubicon")} L4 ${enHTML("Badge")} · ${enHTML("Wet receipt")} (${enHTML("Hwy")} 9)</b>
            </div>
          </div>
          <div class="rb-chart-row">
            <div class="rb-row-main">
              <small>${enHTML("Discharge Copy")}</small>
              <b>${enHTML("Arthur Vance · Security Director")}</b>
            </div>
          </div>
        </div>
        <div class="rb-chart-audio ${alertOn ? "danger" : ""} ${ChartState.nightPlayed ? "played" : ""}">
          <div class="rb-ca-top">
            <div class="rb-ca-meta">
              <div class="rb-ca-kicker">
                <span>${enHTML("Night Monitor")} · 03:14 AM</span>
                <em class="${alertOn ? "rb-tag-red" : "rb-tag-amber"}">${enHTML(alertOn ? "Alert" : "Queued")}</em>
              </div>
              <b>02_night_sleep_audio.wav</b>
              <span class="rb-ca-sub">${enHTML("Spoke Russian in sleep")} · 00:13</span>
            </div>
            <button type="button" class="rb-ca-btn" data-ch-night>
              ${ChartState.nightPlayed ? "↺ Replay" : "▶ Play"}
            </button>
          </div>
          ${ChartState.nightPlayed ? `
            <div class="rb-ca-transcript">
              🔊 Шёпот на записи (03:14, ваш голос): <em>«…три четырнадцать… всё, имена уже поплыли… главное — не дёргайся утром… ищи слепую зону… давай, удачи тебе там, сменщик…»</em>
            </div>` : ""}
        </div>`;
    }
    return `
      <div class="rb-chart-table">
        <div class="rb-chart-row ${focus === "id" ? "hi" : ""}">
          <div class="rb-row-main">
            <small>${enHTML("Patient Name")} · ${enHTML("Age")}</small>
            <b>${enHTML("Alex Frost · 32 years old")}</b>
          </div>
        </div>
        <div class="rb-chart-row ${focus === "id" ? "hi" : ""}">
          <div class="rb-row-main">
            <small>${enHTML("Employer & Role")}</small>
            <b>${enHTML("Rubicon · Lead AI Security")}</b>
          </div>
        </div>
        <div class="rb-chart-row ${focus === "ohio" ? "hi" : ""}">
          <div class="rb-row-main">
            <small>${enHTML("Birthplace")}</small>
            <b>${enHTML("Columbus, Ohio, USA")}</b>
          </div>
        </div>
        <div class="rb-chart-row">
          <div class="rb-row-main">
            <small>${enHTML("Emergency Contact")}</small>
            <b>${enHTML("None on file")}</b>
          </div>
          <span class="rb-tag-amber">${enHTML("Unlisted")}</span>
        </div>
      </div>`;
  }

  function chartWakeFooterHTML() {
    if (ChartState.mode !== "wake" || ChartState.callStarted) return "";
    if (!ChartState.seen.has("med")) {
      return `<button type="button" class="rb-chart-step" data-ch-tab="med">Следующая вкладка: <b>Medical</b> →</button>`;
    }
    if (!ChartState.seen.has("items")) {
      return `<button type="button" class="rb-chart-step" data-ch-tab="items">Следующая вкладка: <b>Files</b> →</button>`;
    }
    return `<button type="button" class="rb-chart-step ready" data-ch-finish>✓ Закончить осмотр карты →</button>`;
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
    const isWake = mode === "wake";

    return `<aside class="rb-chart ${isWake ? "in-wake" : "in-stage"} ${opts.noAnim ? "no-anim" : ""} ${ChartState.folded ? "folded" : ""}" data-mode="${mode}" aria-label="Больничная карта пациента">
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
            ${focus === "id" || focus === "ohio" ? `<i class="rb-tab-dot"></i>` : isWake && ChartState.seen.has("id") ? `<em class="rb-tab-ok">✓</em>` : ""}
          </button>
          <button type="button" class="rb-ch-tab ${ChartState.tab === "med" ? "on" : ""}" data-ch-tab="med">
            <span>Medical</span>
            ${!ChartState.seen.has("med") ? `<i class="rb-tab-dot"></i>` : isWake ? `<em class="rb-tab-ok">✓</em>` : ""}
          </button>
          <button type="button" class="rb-ch-tab ${ChartState.tab === "items" ? "on" : ""}" data-ch-tab="items">
            <span>Files</span>
            ${alertOn ? `<i class="rb-tab-dot warn"></i>` : !ChartState.seen.has("items") ? `<i class="rb-tab-dot"></i>` : isWake ? `<em class="rb-tab-ok">✓</em>` : ""}
          </button>
        </nav>

        <div class="rb-chart-body">
          ${chartTabRowsHTML(ChartState.tab, focus, alertOn)}
        </div>

        ${alertOn ? `<div class="rb-chart-alert"><span>${enHTML("Night audio file attached: Patient spoke Russian in sleep (03:14)")}</span></div>` : ""}
        ${chartWakeFooterHTML()}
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
        Voice.say(sayBtn.dataset.chSay, { who: "guest" });
      } else {
        UI.toast("Дождись конца реплики врача, чтобы прослушать легенду.", "info", 2200);
      }
      return;
    }

    const nightBtn = e.target.closest("[data-ch-night]");
    if (nightBtn) {
      e.stopPropagation();
      if (Voice.busy() && chart.dataset.mode !== "wake") {
        UI.toast("Дождись конца реплики врача, чтобы включить запись.", "info", 2200);
        return;
      }
      const firstPlay = !ChartState.nightPlayed;
      ChartState.nightPlayed = true;
      if (firstPlay) {
        const r = nightBtn.getBoundingClientRect();
        Clues.add("nightWhisper");
        Juice.xp(10, { x: r.left + r.width / 2, y: r.top }, "голос из сна");
        Notes.add({ kind: "item", src: "item", time: "08:12", text: "Ночная аудиозапись палаты #204 (03:14): собственный шёпот перед отключкой («…три четырнадцать… имена уже поплыли… ищи слепую зону… удачи тебе там, сменщик…»)." });
        Store.save();
      }
      Voice.say(NIGHT_WHISPER_LINE, { who: "alex_ru", rate: 1, volume: 0.95 });
      chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: chart.dataset.mode, noAnim: true });
      if (typeof ChartState.onUpdate === "function") ChartState.onUpdate();
      return;
    }

    const finishBtn = e.target.closest("[data-ch-finish]");
    if (finishBtn) {
      e.stopPropagation();
      if (typeof ChartState.onFinish === "function") ChartState.onFinish();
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
      if (t === "med") ChartState.note = "med";
      else if (t === "items") ChartState.note = "nightlog";
      else ChartState.note = ChartState.focus === "ohio" ? "ohio" : "name";

      if (!ChartState.rewarded.has(t) && (t === "med" || t === "items")) {
        ChartState.rewarded.add(t);
        const anchorRect = tabBtn.getBoundingClientRect();
        const pt = { x: anchorRect.left + anchorRect.width / 2, y: anchorRect.top };
        if (t === "med") {
          Juice.xp(5, pt, "изучил диагноз");
          Notes.add({ kind: "item", src: "item", time: "08:12", text: "Медкарта #204: авария на Highway 9 в 01:40, алкоголь 0.0%, в крови неизвестный след вещества." });
        } else {
          Juice.xp(5, pt, "проверил вложения");
          Notes.add({ kind: "item", src: "item", time: "08:12", text: "Вложения палаты #204: пропуск Rubicon Level 4, мокрый чек с Highway 9 и запись ночного сна на русском. Копия уходит Артуру Вэнсу." });
        }
        Store.save();
      }
      Sound.sfx("pop");
      chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: chart.dataset.mode, noAnim: true });
      sayMind(CHART_NOTES[ChartState.note], { force: chart.dataset.mode === "wake" });
      if (typeof ChartState.onUpdate === "function") ChartState.onUpdate();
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
          tiles: [
            { en: "Yes,", ru: "да," },
            { en: "I can", ru: "я могу" },
            { en: "hear you.", ru: "вас слышать" },
            { en: "No, goodbye.", ru: "нет, пока", trap: true }
          ],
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
          model: "My name is Alex Frost. I work in security at Rubicon.",
          tiles: [
            { en: "My name is Alex Frost.", ru: "меня зовут Алекс Фрост" },
            { en: "I work in security", ru: "я работаю в защите" },
            { en: "at Rubicon.", ru: "в Rubicon" },
            { en: "I am from Russia.", ru: "я из России", trap: true }
          ],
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
          hint: "Подтверди по-английски, что родился в Огайо (например: I was born in Columbus, Ohio).",
          model: "I was born in Columbus, Ohio.",
          tiles: [
            { en: "I was born", ru: "я родился" },
            { en: "in Columbus, Ohio.", ru: "в Колумбусе, Огайо" },
            { en: "in Moscow, Russia.", ru: "в Москве, Россия", trap: true }
          ],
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
          tiles: [
            { en: "I learned a little", ru: "я немного выучил" },
            { en: "from movies", ru: "по фильмам" },
            { en: "in college.", ru: "в колледже" },
            { en: "I am a secret agent.", ru: "я секретный агент", trap: true }
          ],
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
        }
      ],
      holdEnd: {
        kicker: "⚠️ Врач вышел на минуту",
        text: "Отчёт вместе с записью твоего русского сна сейчас уйдёт шефу безопасности Артуру Вэнсу! Пока доктор отошёл за печатью — открой планшет у кровати и сотри голосовой файл.",
        label: "💻 Открыть планшет палаты →",
        onShow(root, ui) {
          const urgentThought = "Полный отчёт уйдёт Артуру Вэнсу?! Если безопасник услышит, как «уроженец Огайо» пять минут говорит во сне по-русски — меня расколют за час. Пока врач отошёл за печатью, надо стереть аудиофайл!";
          UI.goal("Стереть запись сна с планшета, пока врач вышел");
          ui.npcLine("mind", urgentThought, { chatOnly: true, voiced: true });
          sayMind(urgentThought, { force: true });
          const docTile = $(".o-tile:not(.self)", root);
          if (docTile && !$(".rb-doc-away", docTile)) {
            const away = document.createElement("div");
            away.className = "rb-doc-away";
            away.innerHTML = `<span>⏸ Dr. Miller stepped away</span><small>Отошёл на стойку за печатью</small>`;
            docTile.appendChild(away);
          }
        }
      }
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

    "r1-lift": {
      type: "rubLift",
      mission: 1,
      npc: "kevin",
      time: "08:52",
      place: "Лифт корпуса Rubicon",
      bg: "art/rubicon/bg-elevator.jpg",
      look: "day",
      ambience: "rain-soft",
      goal: "Подняться на 8-й этаж, поддержать разговор с коллегой и собрать шпаргалку к полиграфу",
      boot() {
        Phrases.unlock("aurora");
      }
    },

    "r1-pocket": {
      type: "rubPocket",
      mission: 1,
      time: "08:57",
      place: "Пост досмотра · 8 этаж",
      bg: "art/rubicon/bg-elevator.jpg",
      look: "day",
      ambience: "room",
      goal: "Выложить вещи в лоток досмотра и избавиться от ночной улики",
      boot() {
        Phrases.unlock("pockets");
      }
    },

    "r1-polygraph": {
      type: "rubPolygraph",
      mission: 1,
      npc: "vance",
      time: "09:00",
      place: "Кабинет Вэнса · Полиграф",
      bg: "art/rubicon/bg-polygraph.jpg",
      look: "day",
      ambience: "room",
      goal: "Пройти полиграф Артура Вэнса, контролируя легенду и пульс",
      boot() {
        Phrases.unlock("aurora");
        Phrases.unlock("nocore");
      }
    },

    "r1-debrief": {
      type: "debrief",
      mission: 1,
      time: "09:18",
      place: "Коридор службы безопасности",
      bg: "art/rubicon/bg-title.jpg",
      look: "day",
      title: "Глава 1 · Чужой голос",
      thought: "Пустая голова обманула даже полиграф Артура Вэнса. Остальных троих отстранили, а у меня — три дня до комиссии в пятницу и единственный допуск к Главному ядру. Пора выяснить, как взломали тестовый сервер и что мой ночной «сменщик» спрятал в слепой зоне.",
      nextLabel: "Далее: Глава 2 — «Слепая зона» →"
    },

    "r1-next": {
      type: "rubNext",
      mission: 1,
      time: "09:20",
      place: "Кампус Rubicon",
      bg: "art/rubicon/bg-title.jpg",
      look: "day"
    }
  };

  Object.entries(S).forEach(([id, sc]) => { SCENES[id] = sc; });

  const FLOW = ["r1-wake", "r1-doctor", "r1-tablet", "r1-lift", "r1-pocket", "r1-polygraph", "r1-debrief", "r1-next"];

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
          const allSeen = count === 3;

          return `
            <div class="rb-chart-quest ${allSeen ? "ready" : ""}">
              <div class="rb-quest-head">
                <b>${allSeen ? "✓ Все вкладки медкарты открыты" : "📋 Проверь 3 вкладки своей медкарты"}</b>
                <span>${count} / 3</span>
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
              ${allSeen ? `
                <div class="rb-quest-ready-box">
                  <p>${ChartState.nightPlayed
                    ? "Легенда и ночная запись сна изучены. Когда будешь готов к осмотру врача — отложи карту."
                    : "Не торопись: можешь спокойно изучить вкладку Files и включить ночную запись сна (▶ Play)."}</p>
                  <button type="button" class="btn primary rb-finish-chart-btn" data-act="callNow">✓ Закончить осмотр карты →</button>
                </div>` : `
                <div class="rb-quest-foot">
                  <span>Просто переключи три вкладки карты справа (любое английское слово переводится по клику).</span>
                </div>`}
            </div>`;
        };

        const startIncomingCall = () => {
          if (callStarted || tok.dead) return;
          callStarted = true;
          ChartState.callStarted = true;
          ["id", "med", "items"].forEach((k) => ChartState.seen.add(k));
          ChartState.tab = "id";
          ChartState.note = "name";
          const chartEl = $(".rb-chart");
          if (chartEl) chartEl.outerHTML = chartHTML(false, "", { mode: "wake", noAnim: true });
          Sound.setAmbience(null);
          stopRing = Sound.videoRing ? Sound.videoRing() : null;
          sayMind("Звонит дежурный врач. Спокойно держим легенду из карты: Alex Frost, Rubicon, Ohio.", { force: true });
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
          ChartState.onFinish = null;
          if (ringTimer) { clearTimeout(ringTimer); ringTimer = null; }
          if (stopRing) { stopRing(); stopRing = null; }
        };
        Game.onLeave(() => { cleanup(); Voice.stop(); });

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
                  <p class="rb-thought-p">💭 Чёрт, как голова ноет… В памяти вообще пусто — ни вчера, ни собственного имени. Погоди… а почему <b>я думаю по-русски</b>, если тут всё на английском?</p>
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

        sayMind("Чёрт, как голова ноет… В памяти вообще пусто — ни вчера, ни собственного имени. Погоди… а почему я думаю по-русски, если тут всё на английском?", { force: true });

        ChartState.onUpdate = () => {
          if (tok.dead || callStarted) return;
          const slot = $(".rb-wake-status-slot");
          if (slot) slot.innerHTML = questStatusHTML();
        };
        ChartState.onFinish = () => {
          startIncomingCall();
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
            startIncomingCall();
            return;
          }

          if (!e.target.closest('[data-act="go"]')) return;
          cleanup();
          Voice.stop();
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
        let listened = !!(ChartState.nightPlayed || (state.clues && state.clues.nightWhisper));
        let lockOpen = false;
        let lockStep = 1; // 1 = голосовая авторизация (Level 4 Security Override), 2 = команда удаления с номером палаты
        let lockThoughtPlayed = false;
        let deleted = false;
        let phase = "tablet"; // "tablet" | "vance"
        let reply = null;
        let statusMsg = "";
        let statusBad = false;
        let showVanceTr = false;
        let showVanceOptsTr = false;
        let vanceConfirmed = false;
        let vanceWarn = "";
        let vanceBadSet = new Set();
        let tbPool = null;
        let tbPicked = [];
        let tbPool2 = null;
        let tbPicked2 = [];
        let tbInst = null;

        const VANCE_OPTS = (() => {
          const list = [
            { text: "I'm on my way, Mr. Vance.", ok: true },
            { text: "Why me? I forgot everything.", ok: false, warn: "⚠️ Стоп! Написать шефу безопасности про потерю памяти — мгновенно выдать себя. Подтверди явку спокойно." },
            { text: "No, I am going home.", ok: false, warn: "⚠️ Отказ от обязательной проверки заблокирует твой пропуск L4 и вызовет охрану!" },
            { text: "Can we move the polygraph to tomorrow?", ok: false, warn: "⚠️ Просить перенос проверки после ночного взлома — сразу попасть под подозрение №1! Подтверди явку спокойно." }
          ];
          for (let i = list.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
          }
          return list;
        })();

        const LOCK_THOUGHT = "Удаление закрыто сессией врача — обычному пациенту файл не стереть… Погоди. По карте я тимлид безопасности ИИ, четвёртый уровень допуска. Может, система пропустит меня по служебному доступу? Надо проверить.";
        const GRANTED_THOUGHT = "Сработало — допуск прошёл! Быстрее: номер палаты с браслета и команда на удаление, пока врач не вернулся.";

        const TAB_TILES_AUTH = [
          { en: "I am", ru: "я" },
          { en: "Alex Frost,", ru: "Алекс Фрост," },
          { en: "Lead AI Security,", ru: "тимлид безопасности ИИ," },
          { en: "Level 4.", ru: "уровень 4" },
          { en: "Arthur Vance,", ru: "Артур Вэнс,", trap: true },
          { en: "Patient,", ru: "пациент,", trap: true },
          { en: "Level 2.", ru: "уровень 2", trap: true }
        ];

        const TAB_TILES_DEL = [
          { en: "Delete", ru: "удалите" },
          { en: "my audio file,", ru: "мой аудиофайл," },
          { en: "Room 204.", ru: "палата 204" },
          { en: "Room 108.", ru: "палата 108", trap: true },
          { en: "Send", ru: "отправьте", trap: true }
        ];

        const host = $("#scene");

        const stopTimer = () => { if (iv) { clearInterval(iv); iv = null; } };
        const destroyReply = () => { if (reply) { reply.destroy(); reply = null; } tbInst = null; };
        const clearTb = () => {
          if (lockStep === 2) tbPicked2 = [];
          else tbPicked = [];
          if (tbInst) tbInst.clear();
        };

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

        const checkAuthCommand = async (rawText) => {
          const text = String(rawText || "").trim();
          if (!text || deleted) return;
          if (text === "__SKIP__") {
            return finishDelete(false);
          }
          Phrases.detect(text);
          if (isRussian(text)) {
            statusMsg = "Терминал понимает только английский! Скажи или введи: I am Alex Frost, Lead AI Security, Level 4.";
            statusBad = true;
            Sound.sfx("wrong");
            clearTb();
            renderLockOnly();
            return;
          }
          const t = norm(text);
          const hasName = /\b(alex|frost)\b/.test(t);
          const hasRole = /\b(lead\s*a\s*i\s*security|a\s*i\s*security|lead\s*security|security\s*lead|team\s*lead)\b/.test(t);
          const hasLevel = /\b(level\s*4|level\s*four|l4)\b/.test(t);

          if (/\brussia\b/.test(t)) {
            statusMsg = "Стоп! Не упоминай Россию в служебном терминале — назови имя, должность (Lead AI Security) и уровень (Level 4).";
            statusBad = true;
            Juice.miss();
            Sound.sfx("wrong");
            clearTb();
            renderLockOnly();
            return;
          }
          if (/\bpatient\b/.test(t) && !hasRole) {
            statusMsg = "Отказано: у обычного пациента (Patient) нет прав на удаление! Назови свою должность слева: Lead AI Security.";
            statusBad = true;
            Juice.miss();
            Sound.sfx("wrong");
            clearTb();
            renderLockOnly();
            return;
          }
          if (/\b(level\s*2|level\s*two|l2)\b/.test(t) && !hasLevel) {
            statusMsg = "Неверный уровень допуска! Для служебного обхода нужен твой уровень слева — Level 4.";
            statusBad = true;
            Juice.miss();
            Sound.sfx("wrong");
            clearTb();
            renderLockOnly();
            return;
          }
          if (/\bvance\b/.test(t) && !hasName) {
            statusMsg = "Arthur Vance — получатель отчёта, а не твоё имя! В карточке слева указан Alex Frost.";
            statusBad = true;
            Juice.miss();
            Sound.sfx("wrong");
            clearTb();
            renderLockOnly();
            return;
          }

          if (hasName && hasRole && hasLevel) {
            tbPicked = [];
            lockStep = 2;
            secs = Math.max(secs, 35);
            statusMsg = "Доступ Level 4 открыт! Проверь номер палаты на браслете слева и отдай команду удаления:";
            statusBad = false;
            Sound.sfx("ok");
            Juice.xp(10, $(".rb-lock-panel", host), "доступ L4 открыт");
            draw();
            sayMind(GRANTED_THOUGHT, { force: true });
            return;
          }

          const missing = [];
          if (!hasName) missing.push("имя (Alex Frost)");
          if (!hasRole) missing.push("должность (Lead AI Security)");
          if (!hasLevel) missing.push("допуск (Level 4)");
          statusMsg = `Почти! Для обхода Level 4 терминал просит назвать: ${missing.join(", ")}.`;
          statusBad = true;
          Sound.sfx("pop");
          renderLockOnly();
        };

        const checkDeleteCommand = async (rawText) => {
          const text = String(rawText || "").trim();
          if (!text || deleted) return;
          if (text === "__SKIP__") {
            return finishDelete(false);
          }
          Phrases.detect(text);
          if (isRussian(text)) {
            statusMsg = "Планшет понимает только английский! Скажи или введи: Delete my audio file, Room 204.";
            statusBad = true;
            Sound.sfx("wrong");
            clearTb();
            renderLockOnly();
            return;
          }
          const t = norm(text);
          const hasAction = /\b(delete|remove|erase|clear|wipe|cancel|drop)\b/.test(t);
          const hasTarget = /\b(audio|file|record|recording|log|voice|sleep|clip|my)\b/.test(t);
          const hasRoom = /\b(204|two zero four|two oh four|two hundred four)\b/.test(t);

          if (/\b(108|404|205)\b/.test(t) && !hasRoom) {
            statusMsg = "Неверный номер палаты! Проверь свой больничный браслет слева — твоя палата Room 204.";
            statusBad = true;
            Sound.sfx("wrong");
            clearTb();
            renderLockOnly();
            return;
          }
          if (/\bsend\b/.test(t) && !hasAction) {
            statusMsg = "Стоп — Send отправит запись Вэнсу! Выбери удаление: Delete my audio file, Room 204.";
            statusBad = true;
            Sound.sfx("wrong");
            clearTb();
            renderLockOnly();
            return;
          }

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
          statusMsg = "Команда не распознана. Скажи голосом или напиши: Delete my audio file, Room 204.";
          statusBad = true;
          Juice.miss();
          Sound.sfx("wrong");
          clearTb();
          renderLockOnly();
        };

        let vanceSeq = 0;
        const VANCE_LINE = "Alex, glad you're awake. Every senior engineer goes through the polygraph at nine. Don't be late.";
        const vanceCleanRate = (mult = 1) => mult / Math.max(0.7, (typeof level === "function" ? level().rate : 1) || 1);

        const finishDelete = async (byVoice) => {
          deleted = true;
          tbPicked = [];
          tbPicked2 = [];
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
          await sleep(1100);
          if (tok.dead) return;
          phase = "vance";
          UI.goal("Подтвердить вызов Артура Вэнса и перейти в главный корпус");
          Dossier.set("vance", "role", "Директор службы безопасности Rubicon");
          Dossier.set("vance", "note", "Вызвал всех ведущих инженеров на полиграф в 09:00 (Главный корпус, 8 этаж)");
          Clues.add("vancePolygraph");
          draw();
          const mySeq = ++vanceSeq;
          await Voice.sayAsync("All signed, Alex! Good luck today!", { who: "miller", rate: 1 });
          if (tok.dead || phase !== "vance" || mySeq !== vanceSeq) return;
          await sleep(240);
          if (tok.dead || phase !== "vance" || mySeq !== vanceSeq) return;
          Sound.sfx("note");
          await Voice.sayAsync(VANCE_LINE, { who: "vance", rate: vanceCleanRate(1) });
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
          const tbBox = $(".rb-tab-tb", host);
          if (tbBox && !deleted) {
            const isStep2 = lockStep === 2;
            tbInst = TileBuilder.mount(tbBox, {
              title: isStep2 ? "Шаг 2: Отдай команду стирания аудиофайла" : "Шаг 1: Пройди голосовую авторизацию (Override)",
              tiles: isStep2 ? TAB_TILES_DEL : TAB_TILES_AUTH,
              pool: isStep2 ? tbPool2 : tbPool,
              picked: isStep2 ? tbPicked2 : tbPicked,
              submitLabel: isStep2 ? "✓ Стереть аудиофайл →" : "🔓 Запросить доступ L4 →",
              onChange(p, pk) {
                if (isStep2) { tbPool2 = p; tbPicked2 = pk; }
                else { tbPool = p; tbPicked = pk; }
              },
              onSubmit(s) {
                ReplyBox.via = "tiles";
                if (isStep2) checkDeleteCommand(s);
                else checkAuthCommand(s);
              }
            });
          }
          const box = $(".rb-reply-slot", host);
          if (!box || deleted) return;
          reply = ReplyBox(box, {
            label: lockStep === 2 ? "Команда удаления" : "Авторизоваться голосом",
            placeholder: lockStep === 2 ? "или введи: Delete my audio file, Room 204." : "или введи: I am Alex Frost, Lead AI Security, Level 4."
          });
          const loop = async () => {
            while (reply && !tok.dead && !deleted && phase === "tablet") {
              const txt = await reply.wait();
              if (!reply || tok.dead || deleted || txt == null) break;
              if (lockStep === 2) await checkDeleteCommand(txt);
              else await checkAuthCommand(txt);
            }
          };
          loop();
        };

        const pickVanceReply = (idx) => {
          if (phase !== "vance" || vanceConfirmed || tok.dead) return;
          const opt = VANCE_OPTS[idx];
          if (!opt) return;
          if (!opt.ok) {
            vanceBadSet.add(idx);
            vanceWarn = opt.warn;
            Sound.sfx("wrong");
            draw();
            return;
          }
          vanceConfirmed = true;
          vanceWarn = "";
          vanceSeq += 1;
          Voice.stop();
          Sound.sfx("win");
          Juice.hit($(".rb-vance-card", host) || host, { first: vanceBadSet.size === 0, base: 8 });
          draw();
          sayMind("Полиграф через полчаса… А я даже не знаю, кто я на самом деле.", { force: true });
        };

        const onTabKey = (e) => {
          if (tok.dead || Game.paused || !$("#modal").hidden) return;
          if (phase === "vance" && !vanceConfirmed && /^[1-4]$/.test(e.key)) {
            e.preventDefault();
            pickVanceReply(Number(e.key) - 1);
          }
        };
        window.addEventListener("keydown", onTabKey);
        Game.onLeave(() => window.removeEventListener("keydown", onTabKey));

        const draw = () => {
          if (tok.dead) return;
          if (phase === "vance") {
            const vanceRu = ruLine(VANCE_LINE);
            host.innerHTML = `
              <section class="rb-wake-wrap">
                <article class="rb-vance-card rb-vance-phone">
                  <div class="rb-ecg" style="margin-bottom:0">
                    <div class="rb-ecg-left"><i class="rb-dot"></i><span>ЗАПИСЬ СНА СТЁРТА · ВЫПИСКА ПОДПИСАНА</span></div>
                    <span style="font-size:12px;font-weight:800;color:#7df5c6">Dr. Miller: «All signed, Alex!»</span>
                  </div>

                  <div class="rb-vance-head">
                    <img src="art/rubicon/p-vance-calm.jpg" alt="Arthur Vance">
                    <div style="flex:1;min-width:0">
                      <p class="kicker" style="margin:0 0 2px">Rubicon Messenger · Главный корпус, Этаж 8</p>
                      <b>Arthur Vance</b>
                      <span>Director of Security · Rubicon Corp</span>
                    </div>
                  </div>

                  <div class="rb-vance-quote">
                    <div class="rb-cab-bhead" style="margin-bottom:6px">
                      <strong>Голосовое оповещение · 08:20</strong>
                      <div class="rb-btools">
                        <button type="button" class="rb-mini-btn" data-act="hearVance">🔊 Прослушать</button>
                        <button type="button" class="rb-mini-btn" data-act="slowVanceMsg">🐢 Медленнее</button>
                        ${vanceRu ? `<button type="button" class="rb-mini-btn ${showVanceTr ? "on" : ""}" data-act="toggleVanceTr">🇷🇺 ${showVanceTr ? "Скрыть" : "Перевод"}</button>` : ""}
                      </div>
                    </div>
                    <div class="english">“${enHTML(VANCE_LINE)}”</div>
                    ${showVanceTr && vanceRu ? `<p class="rb-ru-tr">${esc(vanceRu)}</p>` : ""}
                  </div>

                  ${!vanceConfirmed ? `
                    <div class="rb-vance-checkin">
                      <div class="rb-side-qhead">
                        <b>📲 Ответь Вэнсу, чтобы активировать пропуск в главный корпус:</b>
                        <button type="button" class="rb-mini-btn ${showVanceOptsTr ? "on" : ""}" data-act="toggleVanceOptsTr">🇷🇺 ${showVanceOptsTr ? "Скрыть перевод" : "Перевод ответов"}</button>
                      </div>
                      ${vanceWarn ? `<div class="rb-poly-status bad">${esc(vanceWarn)}</div>` : ""}
                      <div class="rb-lift-opts">
                        ${VANCE_OPTS.map((opt, idx) => `
                          <button type="button" class="rb-lift-opt ${vanceBadSet.has(idx) ? "wrong" : ""}" data-vance-pick="${idx}">
                            <kbd>${idx + 1}</kbd>
                            <div class="rb-opt-body">
                              <span class="english">${enHTML(opt.text)}</span>
                              ${showVanceOptsTr && ruLine(opt.text) ? `<small class="rb-opt-ru">${esc(ruLine(opt.text))}</small>` : ""}
                            </div>
                          </button>`).join("")}
                      </div>
                    </div>` : `
                    <div class="rb-vance-confirmed">
                      <div class="rb-vance-me">
                        <small>Вы · отправлено в Rubicon Security</small>
                        <b class="english">${enHTML("I'm on my way, Mr. Vance.")}</b>
                      </div>
                      <div class="rb-pass-active">
                        <span>🪪 ПРОПУСК L4 АКТИВЕН · СОСЕДНИЙ ГЛАВНЫЙ КОРПУС (ЭТАЖ 8 · 09:00)</span>
                      </div>
                      <p class="rb-thought-p" style="margin:0">💭 Полиграф через полчаса… А я даже не знаю, кто я на самом деле.</p>
                      <button type="button" class="btn primary" style="width:100%;justify-content:center;padding:12px 18px;font-size:15px" data-act="done">
                        Направиться в главный корпус (Лифт) →
                      </button>
                    </div>`}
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
                        <div><span>Role</span><b>Lead AI Security</b></div>
                        <div><span>Clearance</span><b>Level 4 (L4)</b></div>
                      </div>
                    </div>
                    ${lockOpen && !deleted ? `<p class="rb-thought-p" style="margin:0">💭 ${esc(lockStep === 2 ? GRANTED_THOUGHT : LOCK_THOUGHT)}</p>` : ""}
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
                          ${listened ? `<div class="rb-whisper-transcript">🔊 Шёпот на записи (03:14, ваш голос): «…три четырнадцать… всё, имена уже поплыли… главное — не дёргайся утром… ищи слепую зону… давай, удачи тебе там, сменщик…»</div>` : ""}
                          <div class="row" style="margin-top:4px;flex-wrap:wrap">
                            <button type="button" class="btn ghost small" data-act="listen">${listened ? "🔊 Прослушать ещё раз" : "🔊 Прослушать запись сна"}</button>
                            ${!lockOpen ? `<button type="button" class="btn pink small" data-act="openLock">🗑 Delete Audio File</button>` : ""}
                          </div>

                          ${lockOpen ? `
                            <div class="rb-lock-panel">
                              <h5>${lockStep === 2 ? "🔓 Override Granted · Lead AI Security (Level 4)" : "🔒 Access Locked · Level 4 Security Override"} · Шаг ${lockStep} из 2</h5>
                              <p class="rb-lock-msg ${statusBad ? "bad" : ""}">${esc(statusMsg || (lockStep === 2 ? "Доступ Level 4 открыт! Проверь номер палаты на браслете слева и отдай команду удаления:" : "Сессия врача активна — обычному пациенту удаление запрещено. Пройди голосовую авторизацию по данным из карточки слева:"))}</p>
                              <div class="rb-tab-tb"></div>
                              <div class="rb-reply-slot"></div>
                            </div>` : ""}
                        </div>` : `
                        <div class="rb-file clean">
                          <div class="rb-file-head">
                            <div>
                              <b>02_night_sleep_audio.wav — УДАЛЕНО</b>
                              <span>✓ Аудиозапись стёрта через Level 4 Security Override до отправки Артуру Вэнсу</span>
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
          const vPick = e.target.closest("[data-vance-pick]");
          if (vPick && phase === "vance" && !vanceConfirmed && !tok.dead) {
            pickVanceReply(Number(vPick.dataset.vancePick));
            return;
          }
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
            Voice.say(NIGHT_WHISPER_LINE, { who: "alex_ru", rate: 1, volume: 0.95 });
            draw();
          } else if (act === "openLock") {
            lockOpen = true;
            lockStep = 1;
            statusMsg = "Сессия врача активна — обычному пациенту удаление запрещено. Пройди голосовую авторизацию по данным из карточки слева:";
            statusBad = false;
            Sound.sfx("click");
            draw();
            if (!lockThoughtPlayed) {
              lockThoughtPlayed = true;
              sayMind(LOCK_THOUGHT, { force: true });
            }
          } else if (act === "sample") {
            Voice.say("Delete my audio file, Room 204.", { who: "guest" });
          } else if (act === "hearVance") {
            vanceSeq += 1;
            Voice.say(VANCE_LINE, { who: "vance", rate: vanceCleanRate(1) });
          } else if (act === "slowVanceMsg") {
            vanceSeq += 1;
            Voice.say(VANCE_LINE, { who: "vance", rate: vanceCleanRate(0.82) });
          } else if (act === "toggleVanceTr") {
            showVanceTr = !showVanceTr;
            Sound.sfx("click");
            draw();
          } else if (act === "toggleVanceOptsTr") {
            showVanceOptsTr = !showVanceOptsTr;
            Sound.sfx("click");
            draw();
          } else if (act === "done") {
            window.removeEventListener("keydown", onTabKey);
            Voice.stop();
            host.onclick = null;
            resolve();
          }
        };

        draw();
      });
    },

    // 3. Интерактивный лифт на 8 этажей (6 коротких простых реплик с Кевином, таймер 70 сек на этаж)
    lift(sc, tok) {
      return new Promise((resolve) => {
        const host = $("#scene");
        const studioRate = (mult = 1) => (mult / Math.max(0.7, (typeof level === "function" ? level().rate : 1) || 1));
        const TURN_MS = 70000;

        const TURNS = [
          {
            floorTo: 2,
            say: "Hey Alex! Glad you're okay after the crash. I just grabbed coffee after Vance's polygraph.",
            right: "Thanks, I'm fine. How bad was the polygraph?",
            wrong: [
              "Sorry, do we work together?",
              "I'm not going to the polygraph today."
            ],
            okBack: "Tough, man. My pulse jumped, so Vance pulled my Core access — same with two others. He's hunting a mole.",
            awkBack: "Whoa, that crash hit you hard! My pulse jumped, so Vance pulled my Core access — same with two others. He's hunting a mole.",
            clueIdx: null
          },
          {
            floorTo: 3,
            say: "Good news first: our main AI core is safe — it's offline. They only hit our test server at midnight.",
            right: "Only the test server? Then why is Vance so worried?",
            wrong: [
              "So the main AI core was hacked online?",
              "Maybe I forgot to lock the test server."
            ],
            okBack: "Same code! Both servers have the same hole — and the hack came from inside the building.",
            awkBack: "No, listen — the main core is offline. They hit the test server from inside the building, and both share the same code!",
            clueIdx: 0,
            clueTitle: "Взлом тестового сервера (00:00)",
            clueSub: "Главное ядро офлайн, но код общий · атака шла изнутри"
          },
          {
            floorTo: 4,
            say: "We protect every AI project here — and Washington signs the defense contract on Friday. Vance starts easy: he asks what department you lead on Floor 7.",
            right: "Easy. AI Security, Floor 7.",
            wrong: [
              "Wait — what floor is our office on?",
              "So Washington signs the contract next month?"
            ],
            okBack: "Right, AI Security! Say it calmly — that's how he sets your baseline pulse.",
            awkBack: "Still dizzy after the crash? Remember: you lead AI Security on Floor 7, and Washington signs on Friday.",
            clueIdx: 1,
            clueTitle: "Твой отдел: AI Security (7 этаж)",
            clueSub: "Защита всех ИИ-проектов · в пятницу контракт с Вашингтоном"
          },
          {
            floorTo: 5,
            say: "Next, he checks your schedule from last night. I already told him we left the office together at eight PM.",
            right: "Good. Eight PM — four hours before the hack.",
            wrong: [
              "Actually, I worked late until midnight.",
              "I don't remember when I left yesterday."
            ],
            okBack: "Exactly. Both our badges logged out at eight, so our alibi is solid.",
            awkBack: "Hey, don't say that to Vance! Both our badges logged out at eight PM — four hours before midnight.",
            clueIdx: 2,
            clueTitle: "Вечернее алиби: ушли в 8:00 PM",
            clueSub: "Ушли вместе с Кевином за 4 часа до взлома"
          },
          {
            floorTo: 6,
            say: "Oh, heads up! Officer Cole outside Vance's door checks everything in your pockets. He even read my bar receipt from last night!",
            right: "Even old receipts? What does he want in the tray?",
            wrong: [
              "I'll just keep my jacket closed.",
              "So there is no security check on Floor 8?"
            ],
            okBack: "Badge, phone, keys — and any paper from last night. He's checking everyone's timeline.",
            awkBack: "Trust me, he checks everything — badge, phone, keys, even receipts. He's checking everyone's timeline from last night.",
            clueIdx: 3,
            clueTitle: "Досмотр карманов на 8-м этаже",
            clueSub: "Коул сверяет даже вчерашние чеки с алиби!"
          },
          {
            floorTo: 7,
            say: "Floor 7 — back to our lab! One last tip: Vance always asks one surprise question to spike your pulse. Take a slow, deep breath first.",
            right: "Slow deep breath before I answer. Thanks, Kevin!",
            wrong: [
              "Should I skip the surprise question?",
              "Good, I'll answer as fast as I can."
            ],
            okBack: "Anytime, boss! Don't make my mistake — good luck on Floor 8!",
            awkBack: "No, don't rush and don't skip it — take a slow, deep breath first. Good luck on Floor 8!",
            clueIdx: 3,
            clueTitle: "Досмотр + глубокий вдох на датчике",
            clueSub: "Скинуть чек на 2 кофе · сбить пульс вдохом на ловушке"
          }
        ];

        const intel = [null, null, null, null];
        let phase = "intro"; // "intro" | "turn" | "afterTurn" | "outro"
        let turnIdx = 0;
        let curFloor = 1;
        let moving = false;
        let doorsClosed = false;
        let kevinMood = "calm";
        let kevinSpeaking = false;
        let kevinHere = true;
        let curBubble = "";
        let curChoices = [];
        let pickedIdx = -1;
        let timerIv = null;
        let timerLeft = 1;
        let secsLeft = Math.round(TURN_MS / 1000);
        let pttHandler = null;
        let turnDone = false;
        let showKevinTr = false;
        let showOptsTr = false;

        const stopTimer = () => { if (timerIv) { clearInterval(timerIv); timerIv = null; } };
        const unbindVoice = () => { if (pttHandler) { PTT.unbind(pttHandler); Mic.abort(); pttHandler = null; } };
        const cleanup = () => {
          stopTimer();
          unbindVoice();
          window.removeEventListener("keydown", onKey);
        };
        Game.onLeave(() => { cleanup(); Voice.stop(); });

        const intelHTML = () => {
          const placeholders = [
            "1. Что случилось ночью в здании?",
            "2. Какой отдел я веду в Rubicon?",
            "3. Во сколько я вчера ушёл с работы?",
            "4. Советы перед кабинетом Вэнса"
          ];
          const gotCount = intel.filter(Boolean).length;
          return `
            <div class="rb-intel-box">
              <div class="rb-intel-head">
                <b>🧠 Шпаргалка к полиграфу Вэнса</b>
                <span>${gotCount} / 4</span>
              </div>
              <div class="rb-intel-list">
                ${placeholders.map((ph, i) => intel[i]
                  ? `<div class="rb-intel-item done"><i>✓</i><div><b>${esc(intel[i].title)}</b><small>${esc(intel[i].sub)}</small></div></div>`
                  : `<div class="rb-intel-item"><i>${i + 1}</i><div><span>${esc(ph)}</span></div></div>`).join("")}
              </div>
            </div>`;
        };

        const render = () => {
          if (tok.dead) return;
          const portraitSrc = `art/rubicon/p-kevin-${kevinMood === "happy" ? "happy" : kevinMood === "hm" ? "hm" : "calm"}.jpg`;
          host.innerHTML = `
            <section class="rb-lift-wrap">
              <div class="rb-lift-grid">
                <article class="rb-cab-card ${doorsClosed ? "closed" : ""} ${moving ? "moving" : ""}">
                  <header class="rb-cab-top">
                    <div class="rb-cab-brand"><span>RUBICON TOWER · LIFT</span></div>
                    <div class="rb-cab-disp"><b>${esc(String(curFloor))}</b><span>${moving ? "▲" : "/ 8"}</span></div>
                    <div class="rb-cab-floors">
                      ${["B1 🔒", "1", "2", "3", "4", "5", "6", "7", "8"].map((f) => {
                        const active = String(curFloor) === f;
                        const locked = f.includes("B1");
                        return `<i class="${active ? "on" : ""} ${locked ? "locked" : ""}" title="${locked ? "Сектор B1 заблокирован" : "Этаж " + f}">${esc(f)}</i>`;
                      }).join("")}
                    </div>
                  </header>

                  <div class="rb-cab-stage">
                    ${kevinHere ? `
                      <div class="rb-cab-person ${kevinSpeaking ? "speaking" : ""}">
                        <img src="${portraitSrc}" alt="Kevin Brooks">
                        <span class="rb-cab-nametag">Kevin Brooks · AI Security</span>
                      </div>` : `
                      <div class="rb-cab-empty">
                        <span>🛗 Этаж 8 · Служба безопасности Артура Вэнса</span>
                      </div>`}

                    <div class="rb-cab-doors" aria-hidden="true"><i></i><i></i></div>
                  </div>

                  ${curBubble ? `
                    <div class="rb-cab-bubble">
                      <div class="rb-cab-bhead">
                        <strong>Kevin Brooks · Этаж ${esc(String(curFloor))} из 8</strong>
                        <div class="rb-btools">
                          <button type="button" class="rb-mini-btn" data-act="slowKevin" title="Прослушать медленнее">🐢 Медленнее</button>
                          ${ruLine(curBubble) ? `<button type="button" class="rb-mini-btn ${showKevinTr ? "on" : ""}" data-act="toggleTrKevin">🇷🇺 ${showKevinTr ? "Скрыть" : "Перевод"}</button>` : ""}
                        </div>
                      </div>
                      <p class="english">${enHTML(curBubble)}</p>
                      ${showKevinTr && ruLine(curBubble) ? `<p class="rb-ru-tr">${esc(ruLine(curBubble))}</p>` : ""}
                    </div>` : ""}
                </article>

                <aside class="rb-lift-side">
                  ${intelHTML()}

                  ${phase === "intro" ? `
                    <div class="rb-side-panel">
                      <p class="rb-thought-p" style="margin:0">💭 Главный корпус Rubicon. До полиграфа восемь минут. В лифт со стаканом кофе заходит парень с пропуском моего отдела и улыбается как старому другу. Надо подыграть — и по дороге понять, где я вообще работаю и что случилось ночью.</p>
                      <p class="rb-side-hint">Впереди <b>8 этажей</b> короткого простого разговора. Выбирай естественные реплики (кнопками <b>1–3</b> или <b>голосом по Пробелу</b>) — на каждый ответ у тебя целых <b>70 секунд</b>, любое слово можно нажать для перевода.</p>
                      <button type="button" class="btn primary" style="width:100%;justify-content:center" data-act="startLift">🛗 Поехали на 8-й этаж →</button>
                    </div>` : ""}

                  ${phase === "turn" ? `
                    <div class="rb-side-panel">
                      <div class="rb-lift-trow">
                        <span>Этаж ${esc(String(curFloor))} из 8 · Ваш ответ</span>
                        <b class="rb-lift-secs">⏱ ${secsLeft} сек</b>
                      </div>
                      <div class="rb-lift-timer"><i style="width:${Math.round(timerLeft * 100)}%"></i></div>
                      <div class="rb-side-qhead">
                        <b>Как ответишь Кевину?</b>
                        <button type="button" class="rb-mini-btn ${showOptsTr ? "on" : ""}" data-act="toggleOptsTr">🇷🇺 ${showOptsTr ? "Скрыть перевод" : "Перевод ответов"}</button>
                      </div>
                      <div class="rb-lift-opts">
                        ${curChoices.map((c, idx) => `
                          <button type="button" class="rb-lift-opt" data-pick="${idx}">
                            <kbd>${idx + 1}</kbd>
                            <div class="rb-opt-body">
                              <span class="english">${enHTML(c.text)}</span>
                              ${showOptsTr && ruLine(c.text) ? `<small class="rb-opt-ru">${esc(ruLine(c.text))}</small>` : ""}
                            </div>
                          </button>`).join("")}
                      </div>
                      ${Mic.supported() ? `<button type="button" class="btn ghost small rb-voice-hold" data-act="holdMic">🎤 Нажми и скажи выбранную фразу голосом (+XP)</button>` : ""}
                    </div>` : ""}

                  ${phase === "afterTurn" ? `
                    <div class="rb-side-panel">
                      <div class="rb-lift-opts">
                        ${curChoices.map((c, idx) => `
                          <button type="button" class="rb-lift-opt ${c.ok ? "right" : idx === pickedIdx ? "wrong" : "dim"}" disabled>
                            <kbd>${c.ok ? "✓" : idx + 1}</kbd>
                            <span class="english">${enHTML(c.text)}</span>
                          </button>`).join("")}
                      </div>
                      <p class="rb-side-feedback ${pickedIdx >= 0 && curChoices[pickedIdx] && curChoices[pickedIdx].ok ? "ok" : "warn"}">
                        ${pickedIdx >= 0 && curChoices[pickedIdx] && curChoices[pickedIdx].ok
                          ? "✓ Естественный ответ! Едем выше."
                          : "⚠️ Неловкая фраза — Кевин списал это на вчерашний удар головой."}
                      </p>
                      <button type="button" class="btn primary" style="width:100%;justify-content:center" data-act="nextFloor">
                        ${turnIdx < TURNS.length - 1 ? `Подняться на ${TURNS[turnIdx + 1].floorTo}-й этаж ▲` : "Проводить Кевина и доехать на 8-й этаж ▲"}
                      </button>
                    </div>` : ""}

                  ${phase === "outro" ? `
                    <div class="rb-side-panel">
                      <p class="rb-thought-p" style="margin:0">💭 Так, картина сложилась: я руковожу отделом <b>AI Security</b> на 7-м этаже, ночью изнутри взломали наш <b>тестовый сервер</b>, а ушёл я в <b>восемь вечера</b>. Стоп… если охрана проверяет даже чеки — мокрый чек на <b>два кофе</b> с Шоссе 9 в час ночи меня сразу похоронит! Ведь по карте в машине я был один!</p>
                      <button type="button" class="btn primary" style="width:100%;justify-content:center" data-act="finishLift">Выйти к посту досмотра (8 этаж) →</button>
                    </div>` : ""}
                </aside>
              </div>
            </section>`;
        };

        const speakKevin = async (line, slow = false) => {
          if (curBubble !== line) showKevinTr = false;
          curBubble = line;
          kevinSpeaking = true;
          render();
          await Voice.sayAsync(line, { who: "kevin", rate: studioRate(slow ? 0.8 : 1) });
          kevinSpeaking = false;
          if (!tok.dead) render();
        };

        const chooseOption = async (idx, viaVoice = false) => {
          if (turnDone || phase !== "turn" || tok.dead) return;
          turnDone = true;
          stopTimer();
          unbindVoice();
          Voice.stop();

          pickedIdx = idx;
          const t = TURNS[turnIdx];
          const chosen = idx >= 0 ? curChoices[idx] : null;
          const ok = !!(chosen && chosen.ok);
          const st = Mission.stats(1);
          st.beats += 1;
          st.need += 1;

          if (ok) {
            st.got += 1;
            st.first += 1;
            kevinMood = "happy";
            Phrases.detect(chosen.text);
            Juice.hit($(".rb-cab-person", host) || host, { first: true, voice: viaVoice, base: 8 });
          } else {
            kevinMood = "hm";
            Heat.add(6, idx < 0 ? "молчание в лифте" : "странная оговорка перед коллегой");
          }

          if (t.clueIdx != null) {
            intel[t.clueIdx] = { title: t.clueTitle, sub: t.clueSub };
          }
          phase = "afterTurn";
          const replyLine = ok ? t.okBack : t.awkBack;
          await speakKevin(replyLine, false);
          if (tok.dead) return;

          if (turnIdx === 3) {
            Dossier.set("kevin", "role", "Ведущий инженер моего отдела (AI Security, 7 этаж)");
            Dossier.set("kevin", "note", "Его и ещё двоих отстранили от ядра после полиграфа; подтвердил наш уход в 20:00");
            Clues.add("auroraAlibi");
          }
          Store.save();
          render();
        };

        const startTurn = async (idx) => {
          if (tok.dead) return;
          turnIdx = idx;
          turnDone = false;
          pickedIdx = -1;
          kevinMood = "calm";
          showKevinTr = false;
          showOptsTr = false;
          const t = TURNS[idx];

          moving = true;
          curBubble = "";
          render();
          await sleep(420);
          if (tok.dead) return;
          curFloor = t.floorTo;
          moving = false;
          Sound.sfx("tick");

          const pool = [
            { text: t.right, ok: true },
            ...t.wrong.map((w) => ({ text: w, ok: false }))
          ];
          for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
          }
          curChoices = pool;
          timerLeft = 1;
          secsLeft = Math.round(TURN_MS / 1000);
          phase = "turn";
          await speakKevin(t.say, false);
          if (tok.dead || turnDone) return;

          // Спокойный 70-секундный таймер (в 5 раз длиннее прежнего) после окончания реплики Кевина
          const t0 = performance.now();
          stopTimer();
          timerIv = setInterval(() => {
            if (tok.dead || turnDone || Game.paused) return;
            const elapsed = performance.now() - t0;
            timerLeft = clamp(1 - elapsed / TURN_MS, 0, 1);
            secsLeft = Math.max(0, Math.ceil((TURN_MS - elapsed) / 1000));
            const bar = $(".rb-lift-timer i", host);
            if (bar) bar.style.width = `${Math.round(timerLeft * 100)}%`;
            const sEl = $(".rb-lift-secs", host);
            if (sEl) sEl.textContent = `⏱ ${secsLeft} сек`;
            if (elapsed >= TURN_MS) {
              chooseOption(-1, false);
            }
          }, 150);

          if (Mic.supported()) {
            unbindVoice();
            pttHandler = {
              start() {
                if (turnDone) return;
                Voice.stop();
                Sound.sfx("ptt-on");
                Mic.start();
                host.classList.add("rb-mic-on");
              },
              async end() {
                host.classList.remove("rb-mic-on");
                Sound.sfx("ptt-off");
                const said = norm(await Mic.stop());
                if (!said || turnDone) return;
                const sw = new Set(said.split(" "));
                let best = -1;
                let bestScore = 0;
                curChoices.forEach((c, i) => {
                  const ws = norm(c.text).split(" ").filter(Boolean);
                  const s = ws.length ? ws.filter((w) => sw.has(w)).length / ws.length : 0;
                  if (s > bestScore) { bestScore = s; best = i; }
                });
                if (bestScore >= 0.45 && best >= 0) {
                  chooseOption(best, true);
                } else {
                  UI.toast("Не удалось расслышать фразу целиком — повтори чётче или нажми вариант 1–3.", "info", 2800);
                }
              }
            };
            PTT.bind(pttHandler);
          }
        };

        const onKey = (e) => {
          if (tok.dead || Game.paused || !$("#modal").hidden) return;
          const a = document.activeElement;
          if (a && ["INPUT", "TEXTAREA", "SELECT"].includes(a.tagName)) return;
          if (phase === "turn" && !turnDone && /^[1-3]$/.test(e.key)) {
            e.preventDefault();
            chooseOption(Number(e.key) - 1, false);
          }
        };
        window.addEventListener("keydown", onKey);

        let micToggleOn = false;
        host.onclick = async (e) => {
          if (e.target.closest(".w") || tok.dead) return;
          const pickBtn = e.target.closest("[data-pick]");
          if (pickBtn && phase === "turn" && !turnDone) {
            chooseOption(Number(pickBtn.dataset.pick), false);
            return;
          }
          const actBtn = e.target.closest("[data-act]");
          if (!actBtn) return;
          const act = actBtn.dataset.act;

          if (act === "slowKevin" && curBubble) {
            Voice.say(curBubble, { who: "kevin", rate: studioRate(0.8) });
          } else if (act === "toggleTrKevin" && curBubble) {
            showKevinTr = !showKevinTr;
            Sound.sfx("click");
            render();
          } else if (act === "toggleOptsTr" && phase === "turn") {
            showOptsTr = !showOptsTr;
            Sound.sfx("click");
            render();
          } else if (act === "holdMic" && pttHandler && phase === "turn" && !turnDone) {
            if (!micToggleOn) {
              micToggleOn = true;
              actBtn.textContent = "🔴 Слушаю… Нажми ещё раз, когда договоришь";
              pttHandler.start();
            } else {
              micToggleOn = false;
              pttHandler.end();
            }
          } else if (act === "startLift" && phase === "intro") {
            Voice.stop();
            doorsClosed = true;
            curFloor = 1;
            Sound.sfx("ding");
            render();
            await sleep(480);
            if (!tok.dead) startTurn(0);
          } else if (act === "nextFloor" && phase === "afterTurn") {
            Voice.stop();
            if (turnIdx < TURNS.length - 1) {
              startTurn(turnIdx + 1);
            } else {
              // Кевин выходит на 7-м этаже, мы поднимаемся на 8-й этаж к Вэнсу
              doorsClosed = false;
              Sound.sfx("ding");
              kevinHere = false;
              curBubble = "";
              render();
              await sleep(420);
              if (tok.dead) return;
              doorsClosed = true;
              moving = true;
              render();
              await sleep(520);
              if (tok.dead) return;
              moving = false;
              curFloor = 8;
              doorsClosed = false;
              Sound.sfx("ding");
              phase = "outro";
              state.flags.rbAuroraKnown = true;
              Notes.add({ kind: "heard", src: "talk", time: "08:55", text: "Шпаргалка от Кевина в лифте: веду отдел AI Security (7 этаж), защищаем все ИИ-проекты, в пятницу оборонный контракт с Вашингтоном. Ночью изнутри взломали тестовый сервер (Главное ядро офлайн, но код общий), ушли в 8:00 PM. Троих коллег уже отстранили. На 8-м этаже проверяют даже чеки, а перед вопросом-ловушкой нужен глубокий вдох." });
              Store.save();
              render();
              sayMind("Так, картина сложилась: я руковожу отделом безопасности ИИ на седьмом этаже, ночью изнутри взломали наш тестовый сервер, а ушёл я в восемь вечера. Стоп… если охрана проверяет даже чеки — мокрый чек на два кофе с девятого шоссе в час ночи меня сразу похоронит! Ведь по карте в машине я был один!", { force: true });
            }
          } else if (act === "finishLift") {
            cleanup();
            Voice.stop();
            host.onclick = null;
            resolve();
          }
        };

        render();
        sayMind("Главный корпус Rubicon. До полиграфа восемь минут. В лифт со стаканом кофе заходит парень с пропуском моего отдела и улыбается как старому другу. Надо подыграть — и по дороге понять, где я вообще работаю и что случилось ночью.", { force: true });
      });
    },

    // 4. Интерактивный пост досмотра перед кабинетом Вэнса: выложить вещи в лоток и спрятать ночной чек
    pocket(sc, tok) {
      return new Promise((resolve) => {
        const host = $("#scene");
        const studioRate = (mult = 1) => (mult / Math.max(0.7, (typeof level === "function" ? level().rate : 1) || 1));

        const ITEMS = [
          {
            id: "badge",
            ico: "🪪",
            name: "Rubicon L4 Badge",
            sub: "Alex Frost · Lead AI Security",
            note: "Обязательный пропуск сотрудника — должен лежать в лотке.",
            danger: false
          },
          {
            id: "phone",
            ico: "📱",
            name: "Corporate Phone",
            sub: "Rubicon iPhone · Locked",
            note: "На полиграф запрещено проносить смартфоны — сдать в лоток.",
            danger: false
          },
          {
            id: "keys",
            ico: "🔑",
            name: "Car Key Fob",
            sub: "Sedan Key · Clinic Parking Tag",
            note: "Обычные ключи от машины — безопасно положить в лоток.",
            danger: false
          },
          {
            id: "receipt",
            ico: "🧾",
            name: "Wet Café Receipt · 01:15 AM",
            sub: "Highway 9 Café · 2 Coffees · Paid Cash",
            note: "⚠️ ОПАСНО: чек на ДВА кофе в 01:15 ночи на Шоссе 9! По карте врача в машине ты был один — Вэнс сразу спросит, с кем ты встречался ночью!",
            danger: true
          }
        ];

        // "pocket" | "tray" | "trash"
        const where = { badge: "pocket", phone: "pocket", keys: "pocket", receipt: "pocket" };
        let tipMsg = "Разложи все 4 предмета из карманов: безопасные вещи — в лоток досмотра, компромат — в урну у кулера.";
        let tipKind = "info"; // "info" | "warn" | "ok"
        let guardLine = "Morning, Mr. Frost. Standard polygraph rule — please place everything from your pockets into the security tray.";
        let stage = "sort"; // "sort" | "confirm" | "cleared"
        let reply = null;
        let showGuardTr = false;
        let tbPool = null;
        let tbPicked = [];
        let tbInst = null;

        const POCKET_TILES = [
          { en: "Yes,", ru: "да," },
          { en: "my pockets", ru: "мои карманы" },
          { en: "are empty.", ru: "пусты" },
          { en: "I hid a receipt.", ru: "я спрятал чек", trap: true }
        ];

        const destroyReply = () => { if (reply) { reply.destroy(); reply = null; } tbInst = null; };
        const clearTb = () => { tbPicked = []; if (tbInst) tbInst.clear(); };
        Game.onLeave(() => { destroyReply(); Voice.stop(); });

        const checkSortingReady = async () => {
          const safeInTray = where.badge === "tray" && where.phone === "tray" && where.keys === "tray";
          const receiptInTray = where.receipt === "tray";
          const receiptTrashed = where.receipt === "trash";

          if (receiptInTray) {
            tipMsg = "⚠️ ВНИМАНИЕ: ты положил в лоток чек на 2 кофе в 01:15 ночи! По карте в машине ты был один — Вэнс сразу спросит, с кем ты встречался. Забери чек из лотка и скинь в урну!";
            tipKind = "warn";
            Sound.sfx("wrong");
            render();
            return;
          }

          if (safeInTray && receiptTrashed && stage === "sort") {
            stage = "confirm";
            tipMsg = "✓ Карманы чисты! Чек на 2 кофе (01:15 AM) уничтожен, а пропуск, телефон и ключи лежат в лотке. Подтверди охраннику по-английски, что карманы пусты.";
            tipKind = "ok";
            Clues.add("receiptTrashed");
            Juice.xp(12, $(".rb-tray-zone", host) || host, "улика спрятана");
            Sound.sfx("win");
            guardLine = "Badge, phone, keys. Is that everything from your pockets, Mr. Frost?";
            showGuardTr = false;
            render();
            await Voice.sayAsync(guardLine, { who: "guard", rate: studioRate(1) });
          } else {
            render();
          }
        };

        const handleConfirmSpeech = async (raw) => {
          const txt = String(raw || "").trim();
          if (!txt || stage !== "confirm" || tok.dead) return;
          if (txt === "__SKIP__") {
            return finishCheckpoint(false);
          }
          Phrases.detect(txt);
          if (isRussian(txt)) {
            Sound.sfx("wrong");
            guardLine = "Sorry, sir? English only at the checkpoint.";
            tipMsg = "Ответь охраннику по-английски, например: Yes, my pockets are empty.";
            tipKind = "warn";
            clearTb();
            renderReplyMsg();
            await Voice.sayAsync(guardLine, { who: "guard", rate: studioRate(1) });
            return;
          }
          const t = norm(txt);
          const bad = /\b(receipt|trash|hid|hiding|spy|russian)\b/.test(t);
          if (bad) {
            Heat.add(12, "странная оговорка на посту досмотра");
            tipMsg = "Не упоминай спрятанный чек! Просто скажи: Yes, my pockets are empty.";
            tipKind = "warn";
            clearTb();
            renderReplyMsg();
            return;
          }
          const ok = /\b(yes|yeah|yep|empty|everything|all|nothing|clear|ready|sure|that s it|thats it)\b/.test(t);
          if (ok) {
            return finishCheckpoint(ReplyBox.via === "voice");
          }
          guardLine = "Just confirm in English that your pockets are empty, sir.";
          tipMsg = "Подтверди по-английски, что в карманах больше ничего нет: Yes, my pockets are empty.";
          tipKind = "warn";
          clearTb();
          renderReplyMsg();
          await Voice.sayAsync(guardLine, { who: "guard", rate: studioRate(1) });
        };

        const finishCheckpoint = async (byVoice) => {
          stage = "cleared";
          tbPicked = [];
          tbPool = null;
          destroyReply();
          const st = Mission.stats(1);
          st.beats += 1;
          st.need += 1;
          st.got += 1;
          st.first += 1;
          Juice.hit(host, { first: true, voice: byVoice, base: 10 });
          guardLine = "Thank you, sir. Step right in — Mr. Vance is waiting.";
          showGuardTr = false;
          tipMsg = "✓ Досмотр пройден без подозрений. Дверь в кабинет полиграфа открыта.";
          tipKind = "ok";
          Store.save();
          render();
          await Voice.sayAsync(guardLine, { who: "guard", rate: studioRate(1) });
        };

        const renderReplyMsg = () => {
          showGuardTr = false;
          const trEl = $(".rb-guard-speech .rb-ru-tr", host);
          if (trEl) trEl.remove();
          const trBtn = $('[data-act="toggleTrGuard"]', host);
          if (trBtn) { trBtn.classList.remove("on"); trBtn.textContent = "🇷🇺 Перевод"; }
          const gEl = $(".rb-guard-speech p.english", host);
          if (gEl) gEl.innerHTML = `“${enHTML(guardLine)}”`;
          const tEl = $(".rb-pocket-tip", host);
          if (tEl) {
            tEl.textContent = tipMsg;
            tEl.className = `rb-pocket-tip ${tipKind}`;
          }
        };

        const mountPocketReply = () => {
          destroyReply();
          const tbSlot = $(".rb-pocket-tb", host);
          if (tbSlot && stage === "confirm") {
            tbInst = TileBuilder.mount(tbSlot, {
              title: "Подтверди охраннику из карточек",
              tiles: POCKET_TILES,
              pool: tbPool,
              picked: tbPicked,
              onChange(p, pk) { tbPool = p; tbPicked = pk; },
              onSubmit(s) {
                ReplyBox.via = "tiles";
                handleConfirmSpeech(s);
              }
            });
          }
          const slot = $(".rb-pocket-reply", host);
          if (!slot || stage !== "confirm") return;
          reply = ReplyBox(slot, {
            label: "Ответить охраннику",
            placeholder: "или напиши: Yes, my pockets are empty."
          });
          (async () => {
            while (reply && !tok.dead && stage === "confirm") {
              const txt = await reply.wait();
              if (!reply || tok.dead || stage !== "confirm" || txt == null) break;
              await handleConfirmSpeech(txt);
            }
          })();
        };

        const render = () => {
          if (tok.dead) return;
          const inPocket = ITEMS.filter((it) => where[it.id] === "pocket");
          const inTray = ITEMS.filter((it) => where[it.id] === "tray");
          const inTrash = ITEMS.filter((it) => where[it.id] === "trash");
          const trayHasDanger = where.receipt === "tray";
          const guardRu = ruLine(guardLine);

          host.innerHTML = `
            <section class="rb-wake-wrap">
              <article class="rb-pocket-card">
                <header class="rb-pocket-head">
                  <div class="rb-guard-badge">🛡️</div>
                  <div class="rb-guard-speech">
                    <div class="rb-cab-bhead">
                      <strong>Officer Cole · Security Checkpoint (Floor 8)</strong>
                      <div class="rb-btools">
                        <button type="button" class="rb-mini-btn" data-act="hearGuard">🔊 Повторить</button>
                        ${guardRu ? `<button type="button" class="rb-mini-btn ${showGuardTr ? "on" : ""}" data-act="toggleTrGuard">🇷🇺 ${showGuardTr ? "Скрыть" : "Перевод"}</button>` : ""}
                      </div>
                    </div>
                    <p class="english">“${enHTML(guardLine)}”</p>
                    ${showGuardTr && guardRu ? `<p class="rb-ru-tr">${esc(guardRu)}</p>` : ""}
                  </div>
                </header>

                <div class="rb-pocket-tip ${tipKind}">${esc(tipMsg)}</div>

                <div class="rb-pocket-grid">
                  <div class="rb-pocket-col">
                    <h4>🧥 В карманах куртки (${inPocket.length})</h4>
                    ${inPocket.length ? inPocket.map((it) => `
                      <div class="rb-pitem ${it.danger ? "suspect" : ""}">
                        <div class="rb-pitem-top">
                          <i>${it.ico}</i>
                          <div>
                            <b class="english">${enHTML(it.name)}</b>
                            <span class="english">${enHTML(it.sub)}</span>
                          </div>
                        </div>
                        <small>${esc(it.note)}</small>
                        <div class="rb-pitem-acts">
                          <button type="button" class="btn ghost small" data-move="${it.id}" data-to="tray">📥 В лоток досмотра</button>
                          <button type="button" class="btn ${it.danger ? "pink" : "ghost"} small" data-move="${it.id}" data-to="trash">🗑 Скинуть в урну</button>
                        </div>
                      </div>`).join("") : `
                      <div class="rb-pempty">✓ Карманы куртки полностью пусты</div>`}
                  </div>

                  <div class="rb-pocket-col">
                    <div class="rb-tray-zone ${trayHasDanger ? "danger" : inTray.length === 3 && !trayHasDanger ? "ready" : ""}">
                      <div class="rb-zone-head">
                        <h4>📥 Лоток досмотра · Security Tray</h4>
                        <span>${inTray.filter((x) => !x.danger).length} / 3</span>
                      </div>
                      ${inTray.length ? `
                        <div class="rb-zone-items">
                          ${inTray.map((it) => `
                            <div class="rb-zchip ${it.danger ? "bad" : ""}">
                              <span>${it.ico} <b class="english">${enHTML(it.name)}</b></span>
                              ${stage === "sort" ? `<button type="button" class="rb-zundo" data-move="${it.id}" data-to="${it.danger ? "trash" : "pocket"}">${it.danger ? "🗑 Срочно в урну!" : "↩ Вернуть"}</button>` : ""}
                            </div>`).join("")}
                        </div>` : `<div class="rb-pempty">Пока пусто — выложи пропуск, телефон и ключи</div>`}
                    </div>

                    <div class="rb-trash-zone ${inTrash.length ? "done" : ""}">
                      <div class="rb-zone-head">
                        <h4>🗑 Урна у кулера с водой</h4>
                        <span>${inTrash.length ? "спрятано" : "пусто"}</span>
                      </div>
                      ${inTrash.length ? inTrash.map((it) => `
                        <div class="rb-zchip trashed">
                          <span>✓ Скомкано на дне стаканчика: <b>${esc(it.name)}</b></span>
                        </div>`).join("") : `<div class="rb-pempty">Сюда можно незаметно сбросить лишнюю бумагу</div>`}
                    </div>

                    ${stage === "confirm" ? `
                      <div class="rb-confirm-box">
                        <div class="rb-pocket-tb"></div>
                        <div class="rb-pocket-reply"></div>
                      </div>` : ""}

                    ${stage === "cleared" ? `
                      <button type="button" class="btn primary" style="width:100%;justify-content:center;padding:13px 18px;font-size:15px" data-act="enterPoly">
                        Войти в кабинет Артура Вэнса →
                      </button>` : ""}
                  </div>
                </div>
              </article>
            </section>`;

          if (stage === "confirm") mountPocketReply();
        };

        host.onclick = (e) => {
          if (e.target.closest(".w") || tok.dead) return;
          const mv = e.target.closest("[data-move]");
          if (mv && stage === "sort") {
            const id = mv.dataset.move;
            const to = mv.dataset.to;
            const item = ITEMS.find((x) => x.id === id);
            if (!item) return;
            if (to === "trash" && !item.danger) {
              Sound.sfx("pop");
              tipMsg = `Нельзя выбрасывать «${item.name}» в урну — охрана знает, что сотрудник пришёл с пропуском, телефоном и ключами. Положи их в лоток досмотра.`;
              tipKind = "warn";
              render();
              return;
            }
            Sound.sfx("click");
            where[id] = to;
            if (to === "trash" && item.danger) {
              tipMsg = "✓ Мокрый чек на 2 кофе (01:15 AM, Шоссе 9) скомкан и сброшен в урну. Осталось положить остальные вещи в лоток.";
              tipKind = "info";
            }
            checkSortingReady();
            return;
          }

          const actBtn = e.target.closest("[data-act]");
          if (!actBtn) return;
          const act = actBtn.dataset.act;
          if (act === "hearGuard") {
            Voice.say(guardLine, { who: "guard", rate: studioRate(0.92) });
          } else if (act === "toggleTrGuard") {
            showGuardTr = !showGuardTr;
            Sound.sfx("click");
            render();
          } else if (act === "enterPoly") {
            destroyReply();
            Voice.stop();
            host.onclick = null;
            resolve();
          }
        };

        render();
        (async () => {
          await Voice.sayAsync(guardLine, { who: "guard", rate: studioRate(1) });
          if (!tok.dead && stage === "sort" && !Voice.busy()) {
            sayMind("Вот и лоток досмотра. Пропуск, телефон и ключи можно смело класть на стол — а вот мокрый чек на два кофе с девятого шоссе надо незаметно скинуть в урну, ведь по карте в машине я был один.", { force: false });
          }
        })();
      });
    },

    // 5. Интерактивный Полиграф Артура Вэнса: живой осциллограф пульса, стабилизация дыхания и парадокс амнезии
    polygraph(sc, tok) {
      return new Promise((resolve) => {
        const host = $("#scene");
        const studioRate = (mult = 1) => (mult / Math.max(0.7, (typeof level === "function" ? level().rate : 1) || 1));

        const QUESTIONS = [
          {
            id: "q1",
            kicker: "КАЛИБРОВКА 1 / 6 · ПОЛНОЕ ИМЯ",
            say: "Sit down, Alex. Finger on the sensor. State your full name for the record, Alex.",
            hint: "Собери из карточек (или произнеси вслух) своё имя по документам: Alex Frost.",
            model: "My name is Alex Frost.",
            tiles: [
              { en: "My name is", ru: "меня зовут" },
              { en: "Alex Frost.", ru: "Алекс Фрост" },
              { en: "Arthur Vance.", ru: "Артур Вэнс", trap: true },
              { en: "Ivan Petrov.", ru: "Иван Петров", trap: true }
            ],
            needBreath: false,
            check(t) {
              if (/\b(ivan|petrov)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ Никакого Ивана Петрова! По документам корпорации ты — Alex Frost.",
                  heat: 12,
                  ask: "State your full name for the record, Alex."
                };
              }
              if (/\b(arthur|vance)\b/.test(t) && !/\b(alex|frost)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ Arthur Vance сидит перед тобой! Назови своё имя по карте: Alex Frost.",
                  heat: 6,
                  ask: "State your full name for the record, Alex."
                };
              }
              if (/\b(alex|frost)\b/.test(t)) return { ok: true };
              return { ok: false, ask: "State your full name for the record, Alex." };
            },
            okSay: null
          },
          {
            id: "q2",
            kicker: "КАЛИБРОВКА 2 / 6 · МЕСТО РОЖДЕНИЯ",
            say: "And which city and state were you born in?",
            hint: "По медкарте ты родился в Колумбусе, штат Огайо (Columbus, Ohio).",
            model: "I was born in Columbus, Ohio.",
            tiles: [
              { en: "I was born", ru: "я родился" },
              { en: "in Columbus, Ohio.", ru: "в Колумбусе, Огайо" },
              { en: "in Moscow, Russia.", ru: "в Москве, Россия", trap: true },
              { en: "I don't remember.", ru: "я не помню", trap: true }
            ],
            needBreath: false,
            check(t) {
              if (/\b(moscow|russia|russian)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ Ни слова про Москву и Россию на полиграфе! Твой родной город по легенде — Columbus, Ohio.",
                  heat: 20,
                  ask: "And which city and state were you born in?"
                };
              }
              if (/\b(don t remember|dont remember|forgot)\b/.test(t) && !/\b(columbus|ohio)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ Не признавай потерю памяти перед Вэнсом! Посмотри шпаргалку слева: Columbus, Ohio.",
                  heat: 10,
                  ask: "And which city and state were you born in?"
                };
              }
              if (/\b(columbus|ohio)\b/.test(t)) return { ok: true };
              return { ok: false, ask: "And which city and state were you born in?" };
            },
            okSay: "Baseline locked. Pulse is steady at seventy-four."
          },
          {
            id: "q3",
            kicker: "ПРОВЕРКА 3 / 6 · ОТДЕЛ НА 7-М ЭТАЖЕ",
            say: "Your department, Alex. Which team do you lead on Floor 7?",
            hint: "Вспомни подсказку Кевина из лифта: на 7-м этаже ты руководишь отделом AI Security.",
            model: "I lead AI Security.",
            tiles: [
              { en: "I lead", ru: "я руковожу" },
              { en: "AI Security.", ru: "отделом безопасности ИИ" },
              { en: "the clinic.", ru: "клиникой", trap: true },
              { en: "I forgot.", ru: "я забыл", trap: true }
            ],
            needBreath: false,
            check(t) {
              if (/\b(hospital|clinic|forgot|don t know|dont know)\b/.test(t) && !/\b(security|ai)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ Кевин в лифте напомнил название твоего отдела на 7-м этаже: AI Security!",
                  heat: 8,
                  ask: "Your department, Alex. Which team do you lead on Floor 7?"
                };
              }
              if (/\b(security|ai security|defense|cyber)\b/.test(t)) return { ok: true };
              return { ok: false, ask: "Your department, Alex. Which team do you lead on Floor 7?" };
            },
            okSay: null
          },
          {
            id: "q4",
            kicker: "ПРОВЕРКА 4 / 6 · ВРЕМЯ УХОДА ВЧЕРА",
            say: "And what time did you clock out yesterday evening?",
            hint: "По словам Кевина, вчера вы вместе ушли из офиса в 8 вечера (at eight PM).",
            model: "I left at eight PM.",
            tiles: [
              { en: "I left", ru: "я ушёл" },
              { en: "at eight PM.", ru: "в 8 вечера" },
              { en: "at midnight.", ru: "в полночь (00:00)", trap: true },
              { en: "at one-forty AM.", ru: "в 01:40 ночи", trap: true }
            ],
            needBreath: false,
            check(t) {
              if (/\b(midnight|twelve|one forty|1 40|01 40)\b/.test(t) && !/\b(eight|8|twenty|20)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ В полночь взломали тестовый сервер, а в 01:40 случилась авария! Из офиса вы с Кевином ушли в 8 вечера (at eight PM).",
                  heat: 14,
                  ask: "And what time did you clock out yesterday evening?"
                };
              }
              if (/\b(eight|8|twenty|20)\b/.test(t)) return { ok: true };
              return { ok: false, ask: "And what time did you clock out yesterday evening?" };
            },
            okSay: "AI Security, clocked out at eight PM. Matches Kevin's statement and the gate log."
          },
          {
            id: "q5",
            kicker: "ВОПРОС 5 / 6 · ЛОВУШКА ВЭНСА (СКАЧОК ПУЛЬСА!)",
            mood: "sus",
            say: "Then explain one thing, Alex. Why did your car crash on Highway 9 at one-forty AM — five hours after you went home?",
            thought: "Чёрт, пульс рванул вверх! Вот она, ловушка Вэнса, о которой предупреждал Кевин. Сначала глубокий ровный вдох, чтобы сбить датчик — и только потом отвечать!",
            hint: "Сначала сбей пульс кнопкой «🫁 Глубокий вдох», затем собери спокойное бытовое объяснение ночной поездки.",
            model: "I couldn't sleep, so I went for a drive.",
            tiles: [
              { en: "I couldn't sleep,", ru: "мне не спалось," },
              { en: "so I went", ru: "поэтому я поехал" },
              { en: "for a drive.", ru: "прокатиться на машине" },
              { en: "to meet a spy.", ru: "на встречу со шпионом", trap: true }
            ],
            needBreath: true,
            check(t) {
              if (/\b(spy|hack|core|russian)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ Не выдавай себя! Дай простую бытовую причину: не спалось, решил проехаться (I couldn't sleep, so I went for a drive).",
                  heat: 18,
                  ask: "Give me a clear reason, Alex. Couldn't sleep, headache, night drive — why were you on the road in the rain?"
                };
              }
              const ok = /\b(sleep*|insomnia*|drive|driving|drove|headache|air|fresh|rain|walk|clear my head|pharmacy|medicine|coffee|night|late|think*)\b/.test(t);
              if (ok) return { ok: true };
              return { ok: false, ask: "Give me a clear reason, Alex. Couldn't sleep, headache, night drive — why were you on the road in the rain?" };
            },
            okSay: "Hmm. Couldn't sleep, went for a night drive. Your pulse stayed completely flat."
          },
          {
            id: "q6",
            kicker: "ВОПРОС 6 / 6 · ВЗЛОМ ТЕСТОВОГО СЕРВЕРА И «КРОТ»",
            mood: "sus",
            say: "Final question, Alex. Look at me. At midnight, someone breached our test server from inside this building. Did you help anyone break in — or are you working for any outside group?",
            thought: "Главный вопрос — про ночной взлом и работу на чужую разведку. Я действительно ничего этого не помню… поэтому могу сказать «нет» абсолютно спокойно.",
            hint: "Собери или произнеси чёткое отрицание — пустая память сохранит твой пульс идеально ровным.",
            model: "No, I did not help anyone break in.",
            tiles: [
              { en: "No, I did not", ru: "нет, я не" },
              { en: "help anyone", ru: "помогал никому" },
              { en: "break in.", ru: "взломать сервер" },
              { en: "Yes, I helped them.", ru: "да, я помог им", trap: true }
            ],
            needBreath: false,
            check(t) {
              const admit = /\b(yes|yeah|i did|i helped|i hacked|i broke|guilty)\b/.test(t) && !/\b(not|no|never|didn t|didnt)\b/.test(t);
              if (admit) return { leak: true };
              const deny = /\b(no|not|never|didn t|didnt|innocent|nobody|no one)\b/.test(t);
              if (deny) return { ok: true };
              return { ok: false, ask: "Answer yes or no for the sensor, Alex. Did you help anyone break in, or work for an outside group?" };
            },
            okSay: "Seventy-two beats per minute. Not even a flicker. I suspended the other three from the Core — you're the only lead I can trust. We have three days until Friday's Washington review. Find how they breached the test server and prepare the patch for the Main Core."
          }
        ];

        let qIdx = 0;
        let vanceMood = "calm";
        let vanceSpeaking = false;
        let curVanceLine = QUESTIONS[0].say;
        let showVanceTr = false;
        let tbPool = null;
        let tbPicked = [];
        let curThought = "";
        let statusNote = "";
        let statusBad = false;
        let spiked = false;
        let breathPct = 0; // 0..100
        let breathingHold = false;
        let targetBpm = 74;
        let displayBpm = 74;
        let verdictDone = false;
        let failedOut = false;
        let advancing = false;
        let reply = null;
        let rafId = 0;
        let breathIv = null;
        const onWinPointerUp = () => {
          if (breathingHold) {
            breathingHold = false;
            const hb = $("[data-breath-hold]", host);
            if (hb) hb.classList.remove("holding");
          }
        };
        window.addEventListener("pointerup", onWinPointerUp);

        const destroyReply = () => { if (reply) { reply.destroy(); reply = null; } };
        const stopLoops = () => {
          window.removeEventListener("pointerup", onWinPointerUp);
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          if (breathIv) { clearInterval(breathIv); breathIv = null; }
        };
        Game.onLeave(() => { stopLoops(); destroyReply(); Voice.stop(); });

        // Живой холст осциллографа полиграфа (60 FPS)
        let phaseX = 0;
        const traceHistory = new Float32Array(220);
        const startOscilloscope = () => {
          if (rafId) cancelAnimationFrame(rafId);
          let lastBeat = 0;
          const drawWave = (now) => {
            if (tok.dead) return;
            const cv = $(".rb-poly-canvas", host);
            if (cv) {
              const ctx = cv.getContext("2d");
              const W = cv.width;
              const H = cv.height;
              displayBpm += (targetBpm - displayBpm) * 0.08;
              const bpmEl = $(".rb-poly-bpm b", host);
              if (bpmEl) bpmEl.textContent = String(Math.round(displayBpm));

              const speed = spiked ? 0.21 : 0.115;
              phaseX += speed;
              // Форма зубца QRS кардиограммы
              const cyc = phaseX % (Math.PI * 2);
              let yVal = Math.sin(cyc) * 0.08;
              if (cyc > 2.4 && cyc < 2.65) yVal = -0.22;
              else if (cyc >= 2.65 && cyc < 2.95) yVal = spiked ? 0.92 : 0.68;
              else if (cyc >= 2.95 && cyc < 3.22) yVal = -0.35;
              else if (cyc > 3.7 && cyc < 4.3) yVal = Math.sin((cyc - 3.7) * 5.2) * 0.18;
              if (spiked) yVal += (Math.random() - 0.5) * 0.18;

              for (let i = 0; i < traceHistory.length - 1; i++) traceHistory[i] = traceHistory[i + 1];
              traceHistory[traceHistory.length - 1] = yVal;

              ctx.clearRect(0, 0, W, H);
              // Тонкая сетка монитора
              ctx.strokeStyle = "rgba(120, 190, 255, 0.08)";
              ctx.lineWidth = 1;
              for (let gx = 0; gx < W; gx += 28) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
              for (let gy = 0; gy < H; gy += 22) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

              const col = spiked ? "#ff4d6d" : verdictDone ? "#3de0a8" : "#4ade80";
              ctx.strokeStyle = col;
              ctx.lineWidth = 2.4;
              ctx.shadowColor = col;
              ctx.shadowBlur = 8;
              ctx.beginPath();
              const mid = H * 0.54;
              for (let i = 0; i < traceHistory.length; i++) {
                const px = (i / (traceHistory.length - 1)) * (W - 10) + 4;
                const py = mid - traceHistory[i] * (H * 0.38);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.shadowBlur = 0;

              // Светящаяся головка луча справа
              const lastY = mid - traceHistory[traceHistory.length - 1] * (H * 0.38);
              ctx.fillStyle = "#ffffff";
              ctx.beginPath();
              ctx.arc(W - 6, lastY, 3.3, 0, Math.PI * 2);
              ctx.fill();

              if (spiked && now - lastBeat > 560 && !Game.paused) {
                lastBeat = now;
              }
            }
            rafId = requestAnimationFrame(drawWave);
          };
          rafId = requestAnimationFrame(drawWave);
        };

        // Обработка удержания кнопки «Глубокий вдох»
        breathIv = setInterval(() => {
          if (tok.dead || !spiked || Game.paused) return;
          if (breathingHold) {
            breathPct = clamp(breathPct + 4.4, 0, 100);
            targetBpm = Math.round(118 - (breathPct / 100) * 44);
          } else if (breathPct > 0 && breathPct < 100) {
            breathPct = clamp(breathPct - 1.5, 0, 100);
            targetBpm = Math.round(118 - (breathPct / 100) * 44);
          }
          const fillEl = $(".rb-breath-fill", host);
          const pctEl = $(".rb-breath-pct", host);
          if (fillEl) fillEl.style.width = `${Math.round(breathPct)}%`;
          if (pctEl) pctEl.textContent = `${Math.round(breathPct)}%`;

          if (breathPct >= 100 && spiked) {
            spiked = false;
            breathingHold = false;
            targetBpm = 74;
            Sound.sfx("freeze");
            Juice.xp(10, $(".rb-poly-monitor", host) || host, "пульс выровнен");
            statusNote = "✓ Дыхание ровное (74 BPM) — стрелка в зелёной зоне! Теперь спокойно отвечай Вэнсу по-английски.";
            statusBad = false;
            render();
          }
        }, 60);

        const speakVance = async (line, mood = vanceMood, slow = false) => {
          if (curVanceLine !== line) showVanceTr = false;
          vanceMood = mood;
          curVanceLine = line;
          vanceSpeaking = true;
          render();
          await Voice.sayAsync(line, { who: "vance", rate: studioRate(slow ? 0.82 : 1) });
          vanceSpeaking = false;
          if (!tok.dead) render();
        };

        const enterQuestion = async (idx) => {
          if (tok.dead) return;
          qIdx = idx;
          advancing = false;
          const q = QUESTIONS[idx];
          vanceMood = q.mood || "calm";
          curThought = q.thought || "";
          statusNote = "";
          statusBad = false;
          breathPct = 0;
          breathingHold = false;
          tbPool = null;
          tbPicked = [];
          spiked = !!q.needBreath;
          targetBpm = spiked ? 118 : 74;

          await speakVance(q.say, vanceMood, false);
          if (tok.dead) return;
          if (spiked) {
            Sound.sfx("tick");
          }
          if (q.thought) {
            sayMind(q.thought, { force: true });
          }
        };

        const handlePolyAnswer = async (raw) => {
          const text = String(raw || "").trim();
          if (!text || verdictDone || failedOut || advancing || tok.dead) return;
          const q = QUESTIONS[qIdx];

          if (text === "__SKIP__") {
            spiked = false;
            targetBpm = 74;
            return advanceQuestion(q, false);
          }

          Phrases.detect(text);

          // Запрет говорить по-русски на полиграфе Вэнса!
          if (isRussian(text)) {
            Heat.add(18, "русская речь прямо на полиграфе Вэнса!");
            targetBpm = 112;
            setTimeout(() => { if (!spiked) targetBpm = 76; }, 1800);
            if (Heat.over()) return triggerPolyFail();
            tbPicked = [];
            statusNote = "⚠️ Только по-английски! Ты чуть не заговорил по-русски прямо перед директором безопасности!";
            statusBad = true;
            await speakVance("Wait… did you just speak Russian on my polygraph? Say that again — in English.", "sus", false);
            return;
          }

          // Если на вопросе-ловушке игрок отвечает ДО того, как сбил пульс вдохом
          if (spiked) {
            Heat.add(10, "ответил при зашкаливающем пульсе 118 BPM");
            if (Heat.over()) return triggerPolyFail();
            statusNote = "⚠️ Стрелка в красной зоне (118 BPM)! Сначала зажми кнопку «🫁 Глубокий вдох» выше, сбей пульс до зелёного и повтори ответ.";
            statusBad = true;
            await speakVance("Hold on — your heart rate just jumped past one-ten. Steady your breathing and answer me clearly: why were you out on Highway 9 at one-forty AM?", "sus", false);
            return;
          }

          const t = norm(text);
          const res = q.check(t);

          if (res.trapWarn) {
            Heat.add(res.heat || 12, "опасная оговорка на полиграфе");
            targetBpm = 104;
            setTimeout(() => { if (!spiked) targetBpm = 75; }, 1600);
            if (Heat.over()) return triggerPolyFail();
            tbPicked = [];
            statusNote = res.trapWarn;
            statusBad = true;
            await speakVance(res.ask || q.say, "sus", false);
            return;
          }

          if (res.leak) {
            Heat.add(35, "признался во взломе тестового сервера на полиграфе");
            targetBpm = 116;
            setTimeout(() => { if (!spiked) targetBpm = 76; }, 1800);
            if (Heat.over()) return triggerPolyFail();
            tbPicked = [];
            statusNote = "⚠️ Ни в коем случае не признавай взлом! Собери чёткое отрицание: No, I did not help anyone break in.";
            statusBad = true;
            await speakVance("Answer yes or no for the sensor, Alex. Did you help anyone break in, or work for an outside group?", "sus", false);
            return;
          }

          if (/\b(i am russian|from russia|born in russia|spy|secret agent|amnesia|forgot my name)\b/.test(t)) {
            Heat.add(30, "признание перед Артуром Вэнсом");
            if (Heat.over()) return triggerPolyFail();
            tbPicked = [];
            statusNote = "⚠️ Не выдавай себя! Держись легенды из шпаргалки слева.";
            statusBad = true;
            await speakVance(q.say, "sus", false);
            return;
          }

          if (res.ok) {
            return advanceQuestion(q, ReplyBox.via === "voice");
          }

          // Уточняющий переспрос Вэнса
          tbPicked = [];
          statusNote = "Вэнс ждёт точного ответа по делу — собери нужные карточки или посмотри сводку легенды слева.";
          statusBad = true;
          await speakVance(res.ask, "sus", false);
        };

        const triggerPolyFail = async () => {
          failedOut = true;
          advancing = true;
          tbPicked = [];
          tbPool = null;
          spiked = true;
          targetBpm = 135;
          destroyReply();
          await speakVance("Sensor redline. Security — lock the door. Mr. Frost isn't going anywhere today.", "sus", false);
          stopLoops();
          resolve({ fail: "Засветка 100. Полиграф Артура Вэнса зашкалил — охрана заблокировала выход из кабинета." });
        };

        const advanceQuestion = async (q, byVoice) => {
          if (advancing) return;
          advancing = true;
          tbPicked = [];
          tbPool = null;
          destroyReply();
          const st = Mission.stats(1);
          st.beats += 1;
          st.need += 1;
          st.got += 1;
          st.first += 1;
          Juice.hit($(".rb-poly-monitor", host) || host, { first: true, voice: byVoice, base: 10 });

          if (qIdx < QUESTIONS.length - 1) {
            targetBpm = 74;
            if (q.okSay) {
              await speakVance(q.okSay, "calm", false);
              if (tok.dead) return;
              await sleep(240);
            } else {
              render();
              Sound.sfx("ok");
              await sleep(220);
            }
            if (!tok.dead) await enterQuestion(qIdx + 1);
          } else {
            // Финал полиграфа: 72 BPM · VERIFIED TRUTH!
            verdictDone = true;
            spiked = false;
            targetBpm = 72;
            state.flags.rbPolygraphPassed = true;
            Clues.add("polygraphCleared");
            Dossier.set("vance", "note", "Его полиграф признал меня чистым (72 BPM): остальных троих отстранили, и только у меня остался допуск к Главному ядру до пятницы");
            Store.save();
            Sound.sfx("win");
            await speakVance(q.okSay, "calm", false);
            if (!tok.dead) render();
          }
        };

        const mountPolyReply = () => {
          destroyReply();
          const q = QUESTIONS[qIdx];
          const tbSlot = $(".rb-poly-tb", host);
          if (tbSlot && !verdictDone && !failedOut && !advancing && q.tiles) {
            TileBuilder.mount(tbSlot, {
              title: "Собери ответ из карточек",
              tiles: q.tiles,
              pool: tbPool,
              picked: tbPicked,
              lockedReason: () => (spiked ? "🫁 Сначала сбей пульс вдохом ↑" : ""),
              onChange(p, pk) { tbPool = p; tbPicked = pk; },
              onSubmit(s) {
                ReplyBox.via = "tiles";
                handlePolyAnswer(s);
              }
            });
          }
          const slot = $(".rb-poly-reply", host);
          if (!slot || verdictDone || failedOut || advancing) return;
          reply = ReplyBox(slot, {
            label: spiked ? "Сначала сбей пульс вдохом ↑" : "Ответить голосом (+XP)",
            placeholder: `или напиши по-английски (напр.: ${q.model})`
          });
          (async () => {
            while (reply && !tok.dead && !verdictDone && !failedOut) {
              const txt = await reply.wait();
              if (!reply || tok.dead || verdictDone || failedOut || txt == null) break;
              await handlePolyAnswer(txt);
            }
          })();
        };

        const render = () => {
          if (tok.dead) return;
          const q = QUESTIONS[qIdx];
          const vanceImg = vanceMood === "sus" ? "art/rubicon/p-vance-sus.jpg" : "art/rubicon/p-vance-calm.jpg";
          const vanceRu = ruLine(curVanceLine);

          host.innerHTML = `
            <section class="rb-poly-wrap">
              <div class="rb-poly-grid">
                <article class="rb-poly-stage">
                  <div class="rb-poly-top">
                    <div class="rb-poly-vance ${vanceSpeaking ? "speaking" : ""}">
                      <img src="${vanceImg}" alt="Arthur Vance">
                      <span class="rb-cab-nametag">Arthur Vance · Security Director</span>
                    </div>

                    <div class="rb-poly-dialog">
                      <div class="rb-poly-qsteps">
                        <span>${esc(verdictDone ? "ПРОВЕРКА ЗАВЕРШЕНА · ДОПУСК ПОДТВЕРЖДЁН" : q.kicker)}</span>
                        <div class="rb-qdots">
                          ${QUESTIONS.map((_, i) => `<i class="${verdictDone || i < qIdx ? "done" : i === qIdx ? "cur" : ""}"></i>`).join("")}
                        </div>
                      </div>
                      <div class="rb-poly-quote">
                        <p class="english">“${enHTML(curVanceLine)}”</p>
                        ${showVanceTr && vanceRu ? `<p class="rb-ru-tr">${esc(vanceRu)}</p>` : ""}
                        <div class="rb-btools">
                          <button type="button" class="rb-mini-btn" data-act="slowVance">🐢 Повторить медленно</button>
                          ${vanceRu ? `<button type="button" class="rb-mini-btn ${showVanceTr ? "on" : ""}" data-act="toggleTrVance">🇷🇺 ${showVanceTr ? "Скрыть перевод" : "Перевод"}</button>` : ""}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="rb-poly-monitor ${spiked ? "spiked" : verdictDone ? "cleared" : ""}">
                    <div class="rb-pm-head">
                      <div class="rb-pm-title">
                        <i class="rb-dot"></i>
                        <span>RUBICON POLYGRAPH MK-IV · SENSOR LIVE</span>
                      </div>
                      <div class="rb-poly-bpm">
                        <b>${Math.round(displayBpm)}</b><small>BPM</small>
                        <em>${spiked ? "⚠️ STRESS SPIKE" : verdictDone ? "✓ VERIFIED TRUTH" : "STABLE"}</em>
                      </div>
                    </div>
                    <canvas class="rb-poly-canvas" width="560" height="96"></canvas>
                  </div>

                  <div class="rb-poly-cheat">
                    <div><span>Личность</span><b>Alex Frost · Columbus, Ohio</b></div>
                    <div><span>Отдел (7 этаж)</span><b>AI Security</b></div>
                    <div><span>Ушёл вчера</span><b>8:00 PM (eight PM)</b></div>
                  </div>
                </article>

                <aside class="rb-poly-side">
                  ${curThought ? `<p class="rb-thought-p" style="margin:0">💭 ${esc(curThought)}</p>` : ""}

                  ${spiked ? `
                    <div class="rb-breath-box">
                      <div class="rb-breath-head">
                        <b>🫁 Стабилизация пульса перед ответом</b>
                        <span class="rb-breath-pct">${Math.round(breathPct)}%</span>
                      </div>
                      <p>Пульс подскочил до 118 уд/мин! Зажми и удержи кнопку вдоха ~2 секунды, пока шкала не дойдёт до 100%.</p>
                      <div class="rb-breath-bar"><div class="rb-breath-fill" style="width:${Math.round(breathPct)}%"></div></div>
                      <button type="button" class="btn primary rb-breath-btn" data-breath-hold>
                        🫁 Зажми и удерживай: Глубокий вдох
                      </button>
                    </div>` : ""}

                  ${statusNote ? `<div class="rb-poly-status ${statusBad ? "bad" : "ok"}">${esc(statusNote)}</div>` : ""}

                  ${!verdictDone && !failedOut && !advancing ? `
                    <div class="rb-poly-console">
                      <div class="rb-poly-hint">
                        <b>Подсказка</b>
                        <p>${esc(q.hint)}</p>
                      </div>
                      <div class="rb-poly-tb"></div>
                      <div class="rb-poly-reply"></div>
                    </div>` : verdictDone ? `
                    <div class="rb-poly-verdict">
                      <div class="rb-verdict-stamp">✓ NO DECEPTION DETECTED · CLEARED</div>
                      <p>Детектор лжи зафиксировал идеальные <b>72 уд/мин</b>. Вэнс снимает датчик: остальных троих отстранили, а тебе поручили до пятницы найти дыру на тестовом сервере и подготовить заплатку для Главного ядра.</p>
                      <button type="button" class="btn primary" style="width:100%;justify-content:center;padding:13px 18px;font-size:15px" data-act="donePoly">
                        Выйти из кабинета Артура Вэнса →
                      </button>
                    </div>` : ""}
                </aside>
              </div>
            </section>`;

          startOscilloscope();
          if (!verdictDone && !failedOut && !advancing) mountPolyReply();

          const holdBtn = $("[data-breath-hold]", host);
          if (holdBtn) {
            const startHold = (ev) => {
              ev.preventDefault();
              breathingHold = true;
              holdBtn.classList.add("holding");
            };
            const endHold = () => {
              breathingHold = false;
              holdBtn.classList.remove("holding");
            };
            holdBtn.addEventListener("pointerdown", startHold);
            holdBtn.addEventListener("pointerleave", endHold);
          }
        };

        host.onclick = (e) => {
          if (e.target.closest(".w") || tok.dead) return;
          const actBtn = e.target.closest("[data-act]");
          if (!actBtn) return;
          const act = actBtn.dataset.act;
          if (act === "slowVance") {
            Voice.say(curVanceLine, { who: "vance", rate: studioRate(0.82) });
          } else if (act === "toggleTrVance") {
            showVanceTr = !showVanceTr;
            Sound.sfx("click");
            render();
          } else if (act === "donePoly") {
            stopLoops();
            destroyReply();
            Voice.stop();
            host.onclick = null;
            resolve();
          }
        };

        render();
        enterQuestion(0);
      });
    },

    // 6. Финальный клиффхэнгер Главы 1 → переход к Главе 2 «Слепая зона»
    next() {
      return new Promise(() => {
        $("#scene").innerHTML = `
          <section class="rb-wake-wrap">
            <article class="rb-vance-card" style="text-align:left">
              <div class="rb-vance-head">
                <img src="art/rubicon/p-alex-clinic.jpg?v=3" alt="">
                <div>
                  <p class="kicker" style="margin:0 0 4px">Глава 1 полностью пройдена · Допуск открыт</p>
                  <b style="font-size:26px">Далее: Глава 2 — «Слепая зона»</b>
                  <span>Кампус Rubicon · Сервисный уровень B1 · 09:25</span>
                </div>
              </div>
              <p class="lead" style="margin:0;color:#e6e0ff">
                Двери кабинета безопасности закрываются за спиной. Полиграф Артура Вэнса признал тебя чистым — ведь нельзя выдать тайну, которую ты сам стёр из собственной головы.
              </p>
              <p class="rb-thought-p" style="margin:0">
                💭 У меня в руках пропуск четвёртого уровня, чужое имя и одна фраза из ночной записи: <b>«ищи слепую зону»</b>. Где-то под этими стеклянными этажами меня ждёт правда о том, кто я такой.
              </p>
              <div class="row" style="flex-wrap:wrap">
                <button class="btn primary" data-act="menu">В главное меню</button>
                <button class="btn ghost" data-act="replay">Переиграть Главу 1</button>
              </div>
            </article>
          </section>`;
        Game.onLeave(() => Voice.stop());
        sayMind("У меня в руках пропуск четвёртого уровня, чужое имя и одна фраза из ночной записи: «ищи слепую зону». Где-то под этими стеклянными этажами меня ждёт правда о том, кто я такой.", { force: true });
        $(".rb-vance-card").onclick = (e) => {
          const a = e.target.closest("[data-act]");
          if (!a) return;
          Voice.stop();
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
