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
      img: "art/rubicon/p-miller-calm.jpg?v=9",
      faces: {
        calm: "art/rubicon/p-miller-calm.jpg?v=9",
        happy: "art/rubicon/p-miller-happy.jpg?v=9",
        wow: "art/rubicon/p-miller-happy.jpg?v=9",
        sus: "art/rubicon/p-miller-sus.jpg?v=9",
        hm: "art/rubicon/p-miller-sus.jpg?v=9",
        angry: "art/rubicon/p-miller-worried.jpg?v=9",
        sad: "art/rubicon/p-miller-worried.jpg?v=9",
        worried: "art/rubicon/p-miller-worried.jpg?v=9"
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
      img: "art/rubicon/p-vance-calm.jpg?v=10",
      faces: {
        calm: "art/rubicon/p-vance-calm.jpg?v=10",
        sus: "art/rubicon/p-vance-sus.jpg?v=10",
        hm: "art/rubicon/p-vance-sus.jpg?v=10",
        angry: "art/rubicon/p-vance-sus.jpg?v=10"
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
      img: "art/rubicon/p-kevin-calm.jpg?v=10",
      faces: {
        calm: "art/rubicon/p-kevin-calm.jpg?v=10",
        happy: "art/rubicon/p-kevin-happy.jpg?v=10",
        hm: "art/rubicon/p-kevin-hm.jpg?v=10",
        sus: "art/rubicon/p-kevin-hm.jpg?v=10"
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
      img: "art/rubicon/p-cole-calm.jpg?v=10",
      faces: {
        calm: "art/rubicon/p-cole-calm.jpg?v=10",
        sus: "art/rubicon/p-cole-sus.jpg?v=10",
        hm: "art/rubicon/p-cole-sus.jpg?v=10",
        angry: "art/rubicon/p-cole-sus.jpg?v=10"
      },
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
      img: "art/rubicon/p-alex-clinic.jpg?v=11",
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
    clean: "чисто, без отклонений; невиновен",
    negative: "отрицательный (чистый анализ)",
    test: "анализ, тест, проверка",
    bpm: "ударов в минуту (пульс)",
    level: "уровень (допуска)",
    "level 2": "2-й уровень допуска (недостаточный)",
    "level 4": "4-й уровень допуска (высший)",
    l4: "допуск 4-го уровня (Level 4)",
    override: "служебный обход, перехват прав",
    "security override": "служебный обход (права безопасности)",
    "access locked": "доступ заблокирован",
    "override granted": "служебный доступ открыт",
    granted: "предоставлен, одобрен (доступ)",
    denied: "отказано (в доступе)",
    required: "требуется, необходимо",
    tue: "вторник (сокр. от Tuesday)",
    med: "медицинский (сокр. от medical)",
    "rubicon-med": "внутренняя медсеть Rubicon",
    "med-b4": "терминал медблока B4",
    os: "операционная система (Operating System)",
    away: "отошёл, отсутствует, нет на месте",
    queue: "очередь (на отправку)",
    dispatch: "отправка, рассылка (отчётов)",
    outgoing: "исходящий (отчёт, вызов)",
    "a. vance": "Артур Вэнс (директор безопасности)",
    "dr. d. miller": "доктор Дэвид Миллер (дежурный врач)",
    office: "офис, офисный",
    duty: "служба, рабочие обязанности",
    flag: "флаг, тревожная пометка",
    lock: "блокировка, замок",
    erased: "стёрто, удалено",
    tower: "башня, главный корпус",
    lift: "лифт",
    brooks: "Брукс (фамилия инженера Кевина)",
    cole: "Коул (охранник на посту досмотра)",
    "mk-iv": "модель Mark IV (4-е поколение)",
    live: "активен, в реальном времени",
    stress: "стресс, напряжение",
    verified: "подтверждено, проверено",
    truth: "правда, истина",
    stable: "стабильно, в норме",
    deception: "обман, ложь",
    detected: "обнаружено, зафиксировано",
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
    "lead ai security": "тимлид безопасности ИИ (ваш отдел на 7-м этаже)",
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
    panicking: "паникует, в панике",
    catch: "поймать, схватить",
    rattled: "выбил из колеи, заставил нервничать",
    fall: "попасться (fall for it — повестись на ловушку)",
    ditch: "скинуть, избавиться от",
    weird: "странный, подозрительный",
    touching: "трогать, лезть в",
    fight: "спорить, сопротивляться",
    done: "кончено (you're done — тебе конец)",
    hurts: "болит",
    running: "проводит, гоняет",
    polygraphs: "полиграфы (проверки на детекторе лжи)",
    honestly: "честно говоря",
    leaving: "уход, уходил",
    match: "совпадать",
    wait: "подождать, погоди",
    down: "тише (keep it down — потише)",
    "keep your voice down": "говори потише, сбавь голос",
    "keep it down": "потише",
    "fall for": "попасться на (уловку)",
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
    forgot: "забыл",
    sins: "грехи",
    cleared: "допущен, проверка пройдена",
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
    why: "почему, зачем",
    "see you": "увидимся, до встречи",
    tomorrow: "завтра",
    move: "перенести, сдвинуть",
    black: "чёрный",
    suv: "внедорожник",
    nervous: "нервный, взволнованный",
    before: "до, прежде чем",
    start: "начать, начало",
    refusing: "отказ, отказываясь",
    suspends: "приостанавливает, блокирует",
    sharp: "ровно (о времени)",
    happened: "случилось, произошло",
    after: "после",
    "right after": "сразу после",
    grilled: "жёстко допрашивал",
    session: "рабочая сессия (доступ)",
    locked: "закрыл, заблокировал",
    ditch: "избавиться, выбросить",
    protocol: "протокол, стандартная процедура",
    unprescribed: "не выписанные врачом",
    medication: "лекарства, препараты",
    alcohol: "алкоголь",
    drugs: "наркотики, вещества",
    timeline: "хронология (кто где был по времени)",
    rattled: "выбил из колеи, сбил с толку",
    rush: "торопиться, спешить",
    review: "проверка, приёмка комиссии",
    panicking: "паникует",
    suspended: "отстранил (снял допуск)",
    deal: "сделка, контракт",
    alone: "один, в одиночестве",
    outside: "внешний, со стороны, извне",
    group: "группа, организация",
    lab: "лаборатория, отдел",
    furious: "в бешенстве, в ярости",
    wrecked: "сломал, сбил",
    rides: "зависит, держится (everything rides on you)",
    catch: "подсказка, удачное замечание (good catch)",
    weird: "странный, подозрительный",
    tray: "лоток (для досмотра)"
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
    "i'm on my way, mr. vance. see you at nine.": "Уже еду, мистер Вэнс. Буду ровно в девять.",
    "a polygraph right after a crash? what happened last night?": "Полиграф сразу после аварии? Что случилось прошлой ночью?",
    "i have a mild concussion — can we move it to tomorrow?": "У меня лёгкое сотрясение — можно перенести на завтра?",
    "wait — did dr. miller already send my clinic file?": "Подождите — доктор Миллер уже отправил мою медкарту?",
    "good. my black suv is waiting outside.": "Хорошо. Мой чёрный внедорожник ждёт снаружи.",
    "someone hit our internal network at midnight. don't sound nervous before we even start, alex.": "В полночь кто-то атаковал нашу внутреннюю сеть. Не нервничай раньше времени, Алекс.",
    "dr. miller just signed your clearance. refusing suspends your level 4 badge. nine am sharp.": "Доктор Миллер только что подписал твой допуск. Отказ заблокирует твой пропуск 4-го уровня. Ровно в девять утра.",
    "why are you asking about your clinic file, alex? just get in the car. nine am sharp.": "Почему ты спрашиваешь про свою медкарту, Алекс? Просто садись в машину. Ровно в девять.",
    "why me? i forgot everything.": "Почему я? Я всё забыл.",
    "no, i am going home.": "Нет, я иду домой.",
    "sit down, alex. finger on the sensor. standard protocol before we start: did you take any alcohol, drugs, or unprescribed medication in the last twenty-four hours?": "Присаживайся, Алекс. Палец на датчик. Стандартный протокол перед началом: ты принимал алкоголь, наркотики или невыписанные препараты за последние двадцать четыре часа?",
    "standard protocol, alex — did you take any alcohol or unprescribed medication in the last twenty-four hours?": "Стандартный протокол, Алекс — ты принимал алкоголь или невыписанные препараты за последние двадцать четыре часа?",
    "baseline locked. pulse is steady at seventy-four.": "Базовый уровень зафиксирован. Пульс ровный — семьдесят четыре.",
    "let's verify your timeline from yesterday. what time did you clock out, and who walked out with you?": "Давай сверим твой вчерашний вечер. Во сколько ты вышел из здания и кто уходил вместе с тобой?",
    "check your timeline, alex. what time did you clock out yesterday, and who walked out with you?": "Проверь свою хронологию, Алекс. Во сколько ты вчера ушёл с работы и кто выходил с тобой?",
    "eight pm with kevin. matches his statement and the main gate log.": "Восемь вечера вместе с Кевином. Совпадает с его показаниями и журналом главного турникета.",
    "yesterday evening, before leaving — did you work on the test server, and did you lock the session?": "Вчера вечером, перед уходом — ты работал на тестовом сервере и закрыл ли за собой сессию?",
    "answer carefully, alex. did you work on the test server yesterday, and did you lock the session before leaving?": "Отвечай внимательно, Алекс. Ты работал вчера на тестовом сервере и заблокировал ли сессию перед уходом?",
    "session locked, badges out at eight. four hours before the midnight breach.": "Сессия закрыта, пропуска отметились на выходе в восемь. За четыре часа до полуночного взлома.",
    "then explain one thing, alex. why did your car crash on highway 9 at one-forty am — five hours after you went home?": "Тогда объясни одну вещь, Алекс. Почему твоя машина разбилась на Шоссе 9 в час сорок ночи — через пять часов после того, как ты уехал домой?",
    "hold on — your heart rate just jumped past one-ten. steady your breathing and answer me clearly: why were you out on highway 9 at one-forty am?": "Стоп — твой пульс только что перевалил за сто десять. Выровняй дыхание и ответь мне чётко: зачем ты выехал на Шоссе 9 в час сорок ночи?",
    "give me a clear reason, alex. couldn't sleep, headache, night drive — why were you on the road in the rain?": "Назови мне понятную причину, Алекс. Не спалось, болела голова, решил проехаться ночью — зачем ты выехал на трассу под дождём?",
    "hmm. couldn't sleep, went for a night drive. your pulse stayed completely flat.": "Хм. Не мог уснуть, поехал прокатиться ночью. Твой пульс остался абсолютно ровным.",
    "one more thing about last night. between eight pm and the crash — did you meet anyone from outside rubicon?": "Ещё один вопрос про прошлую ночь. Между восемью вечера и аварией — ты встречался с кем-нибудь извне Rubicon?",
    "answer for the sensor, alex. between eight pm and the crash, did you meet anyone from outside rubicon?": "Ответь для датчика, Алекс. Между восемью вечера и аварией ты встречался с кем-то извне Rubicon?",
    "alone all night. seventy-three beats per minute.": "Один всю ночь. Семьдесят три удара в минуту.",
    "final question, alex. look at me. at midnight, someone breached our test server from inside this building. did you help anyone break in — or are you working for any outside group?": "Последний вопрос, Алекс. Смотри на меня. В полночь кто-то взломал наш тестовый сервер изнутри этого здания. Ты помогал кому-то проникнуть внутрь — или работаешь на какую-либо внешнюю группу?",
    "answer yes or no for the sensor, alex. did you help anyone break in, or work for an outside group?": "Ответь «да» или «нет» для датчика, Алекс. Ты помогал кому-то взломать сервер или работаешь на кого-то извне?",
    "seventy-two beats per minute. not even a flicker. i suspended the other three from the core — you're the only lead i can trust. we have three days until friday's washington review. find how they breached the test server and prepare the patch for the main core.": "Семьдесят два удара в минуту. Ни малейшего колебания. Остальных троих я отстранил от закрытого зала — допуск к ядру остаётся только у тебя. У нас три дня до комиссии из Вашингтона в пятницу. Разберись, как взломали тестовый сервер, и подготовь заплатку для Главного ядра.",
    "sensor redline. security — lock the door. mr. frost isn't going anywhere today.": "Датчик в красной зоне. Охрана — заблокировать дверь. Мистер Фрост сегодня никуда не уйдёт.",
    "wait… did you just speak russian on my polygraph? say that again — in english.": "Погоди… ты только что заговорил по-русски на моём полиграфе? Повтори ещё раз — по-английски.",

    // Кевин Брукс и дедуктивный сплит-скрин в лифте (r1-lift — 4 такта + выбор из 3 реплик)
    "hey alex! glad you're okay after the crash. vance is furious — someone hacked our test server at midnight from inside, right before friday's deal. at least the main core is offline.": "Привет, Алекс! Рад, что ты цел после аварии. Вэнс в бешенстве — в полночь кто-то изнутри взломал наш тестовый сервер, прямо перед пятничной сделкой. Хорошо хоть Главное ядро без сети.",
    "only the test server at midnight? why is vance panicking before friday?": "Только тестовый сервер в полночь? Почему Вэнс так паникует перед пятницей?",
    "a hack on the test server at midnight — and you just left his polygraph. did you fail?": "Взлом тестового сервера в полночь — и ты только что вышел с его полиграфа. Ты его провалил?",
    "it's just the test server at midnight. tell vance i'm skipping his polygraph today.": "Это всего лишь тестовый сервер в полночь. Передай Вэнсу, что сегодня я пропускаю его полиграф.",
    "same code! both servers have the same hole, and washington signs the defense contract on friday. vance already pulled core access from three leads — including me.": "Одинаковый код! У обоих серверов одна и та же дыра, а в пятницу Вашингтон подписывает оборонный контракт. Вэнс уже снял допуск к Ядру с троих лидов — включая меня.",
    "yeah, my pulse jumped — he pulled my core access, same with two others! both servers share the same code right before friday's defense contract with washington.": "Да, пульс скакнул — он снял мой допуск к Ядру, как и ещё у двоих! У обоих серверов общий код прямо перед пятничным оборонным контрактом с Вашингтоном.",
    "whoa, keep your voice down! both servers share the same code before friday's washington deal — he already suspended three leads, don't refuse him!": "Воу, говори потише! У обоих серверов общий код перед пятничной сделкой с Вашингтоном — он уже отстранил троих лидов, не отказывайся!",
    "whoa, slow down! the main core is offline — they hit our test server at midnight! man, that concussion really rattled you.": "Воу, притормози! Главное ядро офлайн — ударили по нашему тестовому серверу в полночь! Дружище, сотрясение тебя реально выбило из колеи.",

    "vance grilled me for twenty minutes about yesterday. he thinks someone left it open, but you and i worked on the test server, locked the session, and walked out together at eight pm — four hours before midnight.": "Вэнс двадцать минут допрашивал меня про вчерашний день. Он думает, кто-то оставил доступ открытым, но мы с тобой работали на тестовом сервере, закрыли сессию и вместе вышли в восемь вечера — за четыре часа до полуночи.",
    "right — we locked the session and walked out at eight pm. our badges match.": "Точно — мы закрыли сессию и ушли в восемь вечера. Наши пропуска совпадут.",
    "we locked the session and left at eight pm — clean alibi. what actually made your pulse jump?": "Мы закрыли сессию и ушли в восемь — чистое алиби. От чего у тебя на самом деле скакнул пульс?",
    "my head's still spinning — glad you told him we locked the session and left at eight pm.": "Голова до сих пор кружится — хорошо, что ты уже сказал ему про закрытую сессию и восемь вечера.",
    "exactly! both badges logged out at eight pm, so our alibi is solid. what wrecked my pulse was his surprise trap question.": "Именно! Оба пропуска отметились на выходе в восемь вечера, так что алиби железное. Мой пульс сломал его неожиданный вопрос-ловушка.",
    "first officer cole rattled me at the door, then vance hit me with a surprise trap question out of nowhere!": "Сначала офицер Коул выбил меня из колеи на входе, а потом Вэнс ударил неожиданным вопросом-ловушкой из ниоткуда!",
    "i've got your back, boss! both badges logged out at eight — just watch out for his surprise trap question.": "Я прикрыл тебя, шеф! Оба пропуска отметились на выходе в восемь — только берегись его вопроса-ловушки.",
    "hey, keep your voice down! don't say that to vance — we locked the session and walked out together at eight pm, remember?": "Эй, говори потише! Не ляпни такого Вэнсу — мы закрыли сессию и вместе вышли в восемь вечера, помнишь?",

    "watch yourself up there. vance suspended three leads when their pulse jumped, so you're the last lead left with core access. before his trap question, don't rush your answer — take a slow deep breath.": "Будь осторожен наверху. Вэнс отстранил троих лидов, когда у них скакнул пульс, так что ты — последний лид с допуском к Ядру. Перед его вопросом-ловушкой не торопись с ответом — сделай медленный глубокий вдох.",
    "got it — i'm the last lead left. take a slow deep breath before his trap.": "Понял — я последний оставшийся лид. Медленный глубокий вдох перед его ловушкой.",
    "so i'm the last lead left — he pulled three clearances over one pulse spike? alright, slow deep breath.": "Значит, я последний оставшийся лид — он снял три допуска из-за скачка пульса? Ладно, медленный глубокий вдох.",
    "a slow deep breath won't stop vance if he thinks the last lead is the mole.": "Медленный глубокий вдох не остановит Вэнса, если он считает «кротом» последнего лида.",
    "yeah, boss. everything rides on you now before friday's washington review.": "Да, шеф. Теперь всё держится на тебе перед пятничной комиссией из Вашингтона.",
    "every single one! friday's washington review has vance on edge — so stay calm and take that slow deep breath.": "Всех троих! Из-за пятничной комиссии из Вашингтона Вэнс на взводе — так что держи себя в руках и сделай тот медленный вдох.",
    "he doesn't — you're the last lead he still trusts before friday's washington review. just keep your pulse steady!": "Он так не считает — ты последний лид, которому он ещё доверяет перед пятничной комиссией. Просто держи пульс ровным!",
    "no, man — don't rush your answer! take a slow deep breath. the other three are out, you're the last lead left!": "Нет, дружище — не торопись с ответом! Сделай медленный глубокий вдох. Остальные трое выбыли, ты последний оставшийся лид!",

    "floor 7 — my stop, back to our ai security lab. quick warning: officer cole at the door checks every pocket — he even read my old receipt from last night! put your badge and keys in the tray, and ditch anything from last night.": "Седьмой этаж — мне выходить, обратно в нашу лабораторию AI Security. Короткое предупреждение: офицер Коул у двери проверяет каждый карман — он даже прочитал мой старый чек за прошлую ночь! Положи пропуск и ключи в лоток и избавься от всего за прошлую ночь.",
    "he reads old receipts from last night? good catch — thanks, kevin.": "Он читает старые чеки за прошлую ночь? Ценная подсказка — спасибо, Кевин.",
    "old receipts from last night? what is cole even looking for?": "Старые чеки за прошлую ночь? Что Коул вообще ищет?",
    "cole isn't checking my pockets for any old receipt from last night.": "Коул не будет шарить у меня в карманах в поисках старого чека за прошлую ночь.",
    "anytime, boss! ditch any weird receipt before the tray — good luck on floor 8!": "Всегда пожалуйста, шеф! Скинь любой странный чек до лотка — удачи на восьмом!",
    "everyone's timeline after eight pm! ditch anything weird from last night before the tray — good luck up there, boss!": "Где каждый был после восьми вечера! Скинь всё странное за прошлую ночь до лотка — удачи наверху, шеф!",
    "easy, man! badge and keys go in the tray — don't fight cole or you're done. ditch anything weird and good luck!": "Тише, дружище! Пропуск и ключи кладёшь в лоток — не спорь с Коулом, иначе тебе конец. Скинь всё странное и удачи!",
    "no, badge and keys go in the tray! he reads old receipts — ditch anything weird from last night before you step up!": "Нет, пропуск и ключи кладёшь в лоток! Он читает старые чеки — избавься от всего странного за прошлую ночь, пока не подошёл к посту!",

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
    { id: "aurora", en: "We locked the session and left at eight PM.", ru: "Мы закрыли сессию и ушли в 8 вечера.", use: "Рабочее алиби вчерашней смены для полиграфа.", any: ["locked the session", "closed the session", "left at eight", "clocked out at eight", "with kevin"] },
    { id: "nocore", en: "No, I did not help anyone break in.", ru: "Нет, я никому не помогал взломать сервер.", use: "Прямой ответ на главный вопрос детектора лжи.", any: ["did not help", "didn't help", "did not break", "no i did not", "outside group"] },
    { id: "repeat", en: "Sorry, could you repeat that?", ru: "Простите, можете повторить?", use: "Если не расслышал(а) фразу — повторят медленнее.", any: ["repeat", "say that again", "say it again", "pardon", "one more time"] }
  ];

  const NIGHT_WHISPER_LINE = "Три четырнадцать… всё, имена уже поплыли… главное — не дёргайся утром… ищи слепую зону… давай, удачи тебе там, сменщик…";

  const CLUES = {
    russianSleep: { ru: "По документам я Алекс Фрост из Огайо, но думаю по-русски и ночью говорил в палате на чистом русском." },
    audioWiped: { ru: "Ночная аудиозапись из палаты №204 удалена через мой служебный доступ Lead AI Security (Level 4) за секунды до отправки отчёта Артуру Вэнсу." },
    nightWhisper: { ru: "На записи в 03:14 мой собственный голос полушёпотом сказал: «…три четырнадцать… имена уже поплыли… ищи слепую зону… удачи тебе там, сменщик»." },
    vancePolygraph: { ru: "Директор безопасности Артур Вэнс вызвал всех ведущих инженеров к 09:00 на полиграф в главный корпус кампуса (8 этаж)." },
    auroraAlibi: { ru: "Из разговора с Кевином в лифте: ночью в 00:00 изнутри взломали тестовый сервер (Главное ядро офлайн, но код общий перед контрактом с Вашингтоном в пятницу). Вчера мы работали на тестовом сервере, закрыли сессию и ушли вдвоём в 20:00; остальных троих лидов уже отстранили." },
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
      any: ["i am russian", "im russian", "from russia", "born in russia", "in russia", "from moscow", "in moscow", "moscow", "not from ohio"],
      sus: 38,
      reply: "Wait… born in Russia? Your security clearance file says Columbus, Ohio. Maybe I should note that for Mr. Vance."
    },
    {
      id: "admitSpy", label: "ляпнуть про разведку или амнезию личности",
      ai: "mentions being a spy, intelligence agent, undercover, or having no idea who Alex Frost is",
      any: ["spy", "secret agent", "undercover", "intelligence", "who is alex", "not alex"],
      sus: 42,
      reply: "Alex, that doesn't sound like a joke. Your pulse is jumping on the monitor."
    }
  ];

  // Интерактивная больничная карта пациента (чистый бланк с 3 вкладками и вложенной аудиозаписью сна)
  const ChartState = {
    tab: "id",
    seen: new Set(["id"]),
    pocketsSeen: new Set(),
    rewarded: new Set(),
    heardNotes: new Set(),
    legendChecked: false,
    blisterTrashed: false,
    badgeFlipped: false,
    receiptWarned: false,
    threatChecked: false,
    nightPlayed: false,
    lockWarn: false,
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
    med: "💭 Машина ушла в отбойник на Шоссе 9 под ливнем в 01:40 ночи. Что я вообще делал за городом глубокой ночью?",
    tox: "💭 По больничному анализу кровь абсолютно чистая — ни алкоголя, ни следов препаратов. Для врачей и службы безопасности это обычное сотрясение.",
    blister: "💭 Пустой блистер на одну капсулу без единой надписи… А в больничной карте кровь абсолютно чистая. Что бы я ни выпил ночью перед аварией, обычный тест клиники это не берёт.",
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
    ChartState.pocketsSeen = new Set();
    ChartState.rewarded = new Set();
    ChartState.heardNotes = new Set();
    ChartState.legendChecked = false;
    ChartState.blisterTrashed = false;
    ChartState.badgeFlipped = false;
    ChartState.receiptWarned = false;
    ChartState.threatChecked = false;
    ChartState.nightPlayed = false;
    ChartState.lockWarn = false;
    ChartState.callStarted = false;
    ChartState.alertOn = false;
    ChartState.focus = "";
    ChartState.note = "name";
    ChartState.folded = false;
  }

  function chartTabRowsHTML(tab, focus, alertOn) {
    const n = ChartState.note;
    if (tab === "med") {
      return `
        <div class="rb-chart-table">
          <div class="rb-chart-row rbp-click-row ${n === "crash" ? "hi" : ""}" data-ch-note="crash">
            <div class="rb-row-main">
              <small>${enHTML("Car Crash")} · 01:40 AM</small>
              <b>${enHTML("Car hit road barrier on Highway 9 (Rain)")}</b>
            </div>
          </div>
          <div class="rb-chart-row rbp-click-row ${n === "triage" ? "hi" : ""}" data-ch-note="triage">
            <div class="rb-row-main">
              <small>${enHTML("Diagnosis")}</small>
              <b>${enHTML("Mild concussion · Temple cut")}</b>
            </div>
          </div>
          <div class="rb-chart-row rbp-click-row ${n === "tox" ? "hi" : ""}" data-ch-note="tox">
            <div class="rb-row-main">
              <small>${enHTML("Toxicology")}</small>
              <b>${enHTML("Alcohol")} 0.0% · ${enHTML("Blood test")}: ${enHTML("Clean")}</b>
            </div>
            <span class="rb-tag-green">${enHTML("Clean")}</span>
          </div>
        </div>
        <div class="rb-doc-note rbp-click-row" data-ch-note="triage">
          <div class="rb-doc-head">
            <strong class="rb-doc-author">${enHTML("Physician Note · Dr. D. Miller")}</strong>
            <time class="rb-doc-time">02:15 ${enHTML("AM")}</time>
          </div>
          <p class="rb-doc-quote">“${enHTML("Found alone in car. Mild concussion — check memory before discharge.")}”</p>
        </div>`;
    }
    if (tab === "items") {
      const bars = [18, 24, 15, 22, 19, 28, 78, 96, 88, 92, 64, 24, 17, 21, 16, 14];
      return `
        <div class="rb-chart-table">
          <div class="rb-chart-row rbp-click-row ${n === "items" ? "hi" : ""}" data-ch-note="items">
            <div class="rb-row-main">
              <small>${enHTML("Personal Effects")}</small>
              <b>${enHTML("Rubicon L4 Badge · Wet receipt (Hwy 9)")}</b>
            </div>
          </div>
          <div class="rb-chart-row rbp-click-row ${n === "vance" ? "hi" : ""}" data-ch-note="vance">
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
                <span>${enHTML("Night Monitor")} · 03:14 ${enHTML("AM")}</span>
                <em class="${alertOn ? "rb-tag-red" : "rb-tag-amber"}">${enHTML(alertOn ? "Alert" : "Queued")} → ${enHTML("Vance")}</em>
              </div>
              <b>${enHTML("02_night_sleep_audio.wav")}</b>
              <span class="rb-ca-sub">${enHTML("Spoke Russian in sleep")} · 00:13</span>
            </div>
            <div style="display:flex;gap:6px;align-items:center">
              <button type="button" class="rb-ca-btn" data-ch-night>
                ${ChartState.nightPlayed ? "↺ Replay" : "▶ Play"}
              </button>
              <button type="button" class="rb-ca-btn rbp-del-locked" data-ch-del-try title="Попытаться удалить запись">
                🔒 Delete
              </button>
            </div>
          </div>
          <div class="rbp-wave-strip" aria-hidden="true">
            ${bars.map((h, idx) => `<i class="${idx >= 6 && idx <= 10 ? "spike" : ""}" style="height:${h}%"></i>`).join("")}
          </div>
          ${ChartState.lockWarn ? `
            <div class="rbp-lock-toast">
              🔒 Удаление закрыто активной сессией врача — ответь на звонок и вымани доктора от терминала!
            </div>` : ""}
          ${ChartState.nightPlayed ? `
            <div class="rb-ca-transcript">
              Шёпот на записи (03:14, твой голос): <em>«…три четырнадцать… всё, имена уже поплыли… главное — не дёргайся утром… ищи слепую зону… давай, удачи тебе там, сменщик…»</em>
            </div>` : ""}
        </div>`;
    }
    return `
      <div class="rb-chart-table">
        <div class="rb-chart-row rbp-click-row ${n === "name" && ChartState.heardNotes.has("name") ? "hi" : ""}" data-ch-note="name">
          <div class="rb-row-main">
            <small>${enHTML("Patient Name")} · ${enHTML("Age")}</small>
            <b>${enHTML("Alex Frost · 32 years old")}</b>
          </div>
        </div>
        <div class="rb-chart-row rbp-click-row ${n === "name" && ChartState.heardNotes.has("name") ? "hi" : ""}" data-ch-note="name">
          <div class="rb-row-main">
            <small>${enHTML("Employer & Role")}</small>
            <b>${enHTML("Rubicon · Lead AI Security")}</b>
          </div>
        </div>
        <div class="rb-chart-row rbp-click-row ${n === "ohio" && ChartState.heardNotes.has("ohio") ? "hi" : ""}" data-ch-note="ohio">
          <div class="rb-row-main">
            <small>${enHTML("Birthplace")}</small>
            <b>${enHTML("Columbus, Ohio, USA")}</b>
          </div>
        </div>
        <div class="rb-chart-row rbp-click-row ${n === "nocontact" ? "hi" : ""}" data-ch-note="nocontact">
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
    const isWake = mode === "wake";
    if ((focus === "id" || focus === "ohio") && focus !== prevFocus) {
      ChartState.tab = "id";
      ChartState.folded = false;
      ChartState.note = focus === "ohio" ? "ohio" : "name";
    }
    if (ChartState.tab === "items") {
      ChartState.tab = "id";
    }
    const thoughtText = CHART_NOTES[ChartState.note] || CHART_NOTES.default;

    return `<aside class="rb-chart ${isWake ? "in-wake" : "in-stage"} ${!opts.noAnim && !isWake ? "rbp-chart-reveal" : ""} ${opts.noAnim ? "no-anim" : ""} ${ChartState.folded ? "folded" : ""}" data-mode="${mode}" aria-label="Больничная карта пациента">
      <div class="rb-chart-headbar">
        <div class="rb-headbar-brand">
          <span class="rb-med-cross">✚</span>
          <b>${enHTML("RUBICON MEDBAY")}</b>
        </div>
        <span class="rb-headbar-id">${enHTML("CHART")} #204</span>
        <button type="button" class="rb-chart-fold" data-ch-fold title="Show or hide chart">
          ${ChartState.folded ? "Show" : "Hide"}
        </button>
      </div>

      <div class="rb-chart-paper">
        <div class="rb-paper-head">
          <div class="rb-patient-photo">
            <img src="art/rubicon/p-alex-clinic.jpg?v=11" alt="Alex Frost">
          </div>
          <div class="rb-patient-meta">
            <div class="rb-meta-top">
              <b>${enHTML("Alex Frost")}</b>
              <button type="button" class="rb-say-legend" data-ch-say="My name is Alex Frost. I work in security at Rubicon. I was born in Columbus, Ohio." title="Прослушать произношение">▶ Listen</button>
            </div>
            <div class="rb-meta-sub">${enHTML("Room 204")} · ${enHTML("Age")} 32 · ${enHTML("Blood")} O+ · 74 ${enHTML("BPM")}</div>
          </div>
        </div>

        <nav class="rb-chart-tabs cols-2" role="tablist">
          <button type="button" class="rb-ch-tab ${ChartState.tab === "id" ? "on" : ""}" data-ch-tab="id">
            <span>Profile</span>
          </button>
          <button type="button" class="rb-ch-tab ${ChartState.tab === "med" ? "on" : ""}" data-ch-tab="med">
            <span>Medical</span>
            ${!ChartState.seen.has("med") ? `<i class="rb-tab-dot"></i>` : ""}
          </button>
        </nav>

        <div class="rb-chart-body">
          ${chartTabRowsHTML(ChartState.tab, focus, alertOn)}
        </div>

        ${alertOn ? `<div class="rb-chart-alert"><span>${enHTML("Night audio file attached: Patient spoke Russian in sleep (03:14)")}</span></div>` : ""}
      </div>

      ${isWake ? "" : `<div class="rb-chart-thought">${esc(thoughtText)}</div>`}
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
        if (chart.dataset.mode === "wake" && !ChartState.legendChecked) {
          ChartState.legendChecked = true;
          if (!ChartState.rewarded.has("legend")) {
            ChartState.rewarded.add("legend");
            const r = sayBtn.getBoundingClientRect();
            Juice.xp(5, { x: r.left + r.width / 2, y: r.top }, "легенда закреплена");
            Store.save();
          }
          chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: chart.dataset.mode, noAnim: true });
          if (typeof ChartState.onUpdate === "function") {
            ChartState.onUpdate("", { keepVoice: true });
          }
        }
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
      ChartState.threatChecked = true;
      if (firstPlay) {
        const r = nightBtn.getBoundingClientRect();
        Clues.add("nightWhisper");
        Juice.xp(10, { x: r.left + r.width / 2, y: r.top }, "голос из сна");
        Notes.add({ kind: "item", src: "item", time: "08:12", text: "Ночная аудиозапись палаты #204 (03:14): собственный шёпот перед отключкой («…три четырнадцать… имена уже поплыли… ищи слепую зону… удачи тебе там, сменщик…»)." });
        Store.save();
      }
      Voice.say(NIGHT_WHISPER_LINE, { who: "alex_ru", rate: 1, volume: 0.95 });
      chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: chart.dataset.mode, noAnim: true });
      if (typeof ChartState.onUpdate === "function") {
        ChartState.onUpdate("На записи — мой собственный шёпот в 03:14 ночи про какого-то «сменщика» и слепую зону! А кнопка удаления заблокирована сессией врача…", { keepVoice: true });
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

    const delTry = e.target.closest("[data-ch-del-try]");
    if (delTry) {
      e.stopPropagation();
      ChartState.lockWarn = true;
      ChartState.threatChecked = true;
      ChartState.note = "vance";
      ChartState.heardNotes.add("vance");
      Sound.sfx("wrong");
      chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: chart.dataset.mode, noAnim: true });
      sayMind(CHART_NOTES.vance, { force: chart.dataset.mode === "wake" });
      if (typeof ChartState.onUpdate === "function") ChartState.onUpdate(CHART_NOTES.vance);
      return;
    }

    const noteRow = e.target.closest("[data-ch-note]");
    if (noteRow) {
      e.stopPropagation();
      const nk = noteRow.dataset.chNote;
      if (!nk) return;
      ChartState.note = nk;
      ChartState.heardNotes.add(nk);
      if (chart.dataset.mode === "wake" && (nk === "name" || nk === "ohio" || nk === "nocontact") && !ChartState.legendChecked) {
        ChartState.legendChecked = true;
        if (!ChartState.rewarded.has("legend")) {
          ChartState.rewarded.add("legend");
          const r = noteRow.getBoundingClientRect();
          Juice.xp(5, { x: r.left + r.width / 2, y: r.top }, "легенда закреплена");
          Store.save();
        }
      }
      Sound.sfx("pop");
      chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: chart.dataset.mode, noAnim: true });
      sayMind(CHART_NOTES[nk] || CHART_NOTES.default, { force: chart.dataset.mode === "wake" });
      if (typeof ChartState.onUpdate === "function") ChartState.onUpdate(CHART_NOTES[nk] || CHART_NOTES.default);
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
      if (t === "med") ChartState.note = "crash";
      else if (t === "items") ChartState.note = "nightlog";
      else ChartState.note = ChartState.focus === "ohio" ? "ohio" : "name";
      ChartState.heardNotes.add(ChartState.note);

      if (!ChartState.rewarded.has(t) && (t === "med" || t === "items")) {
        ChartState.rewarded.add(t);
        const anchorRect = tabBtn.getBoundingClientRect();
        const pt = { x: anchorRect.left + anchorRect.width / 2, y: anchorRect.top };
        if (t === "med") {
          Juice.xp(5, pt, "изучил диагноз");
          Notes.add({ kind: "item", src: "item", time: "08:12", text: "Медкарта #204: авария на Highway 9 в 01:40, лёгкое сотрясение, анализ крови чист (Alcohol 0.0%, Clean)." });
        } else {
          Juice.xp(5, pt, "проверил вложения");
          Notes.add({ kind: "item", src: "item", time: "08:12", text: "Вложения палаты #204: запись русского сна (03:14) стоит в очереди на отправку директору безопасности Артуру Вэнсу." });
        }
        Store.save();
      }
      Sound.sfx("pop");
      chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: chart.dataset.mode, noAnim: true });
      sayMind(CHART_NOTES[ChartState.note], { force: chart.dataset.mode === "wake" });
      if (typeof ChartState.onUpdate === "function") ChartState.onUpdate(CHART_NOTES[ChartState.note]);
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
      goal: "Ответить на входящий видеовызов врача",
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
      situation: "Alex Frost just woke up in Room 204 of Rubicon's corporate clinic after a minor rain car accident into a road barrier last night. Dr. Miller is doing a quick video discharge check before sending his medical report to Security Director Arthur Vance.",
      failSay: "Hold on, Alex. Something is really off here — I'm calling Arthur Vance's team to your room right now.",
      failText: "Засветка 100. Врач вызвал службу безопасности Rubicon прямо в палату — легенда рухнула.",
      beats: [
        {
          lines: [
            { who: "mind", text: "Камера включилась. Не показывай, что в голове пусто — просто отвечай спокойно по-английски." }
          ],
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
          forbid: [
            {
              id: "hangup", label: "попытка оборвать осмотр врача",
              ai: "refuses to talk or says goodbye to hang up on the doctor",
              any: ["goodbye", "bye", "hang up"],
              sus: 14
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
          effect: () => Sound.sfx("pop"),
          lines: [
            { who: "mind", text: "Вот она, медкарта — если спросит имя или работу, подсматриваем слева." }
          ],
          say: "Your car hit a road barrier in the rain last night. Mild concussion, nothing broken. Let's check your memory — what is your full name, and where do you work?",
          hint: "Подсмотри своё имя и компанию в медкарте слева и ответь врачу по-английски.",
          model: "My name is Alex Frost. I work in security at Rubicon.",
          tiles: [
            { en: "My name is Alex Frost.", ru: "меня зовут Алекс Фрост" },
            { en: "My name is David Brooks.", ru: "меня зовут Дэвид Брукс", trap: true },
            { en: "I work", ru: "я работаю" },
            { en: "at Rubicon.", ru: "в Rubicon" },
            { en: "at Horizon.", ru: "в Horizon", trap: true }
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
          forbid: [
            {
              id: "wrongName", label: "назвать чужое имя вместо Alex Frost",
              ai: "gives a wrong name like David Brooks instead of Alex Frost",
              any: ["david brooks", "brooks"],
              sus: 18
            },
            {
              id: "wrongCompany", label: "назвать чужую компанию вместо Rubicon",
              ai: "says they work at Horizon instead of Rubicon",
              any: ["horizon"],
              sus: 18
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
          stageExtra: () => chartHTML(false, "ohio", { noAnim: true }),
          lines: [
            { who: "mind", text: "Прокатило — врач даже не моргнул. Но по карте я родился в Огайо, а в графе близких пусто… Кто я вообще такой?" }
          ],
          say: "And one last check on your file: you were born here in Ohio, right?",
          hint: "Сверь город рождения в медкарте слева и подтверди врачу по-английски.",
          model: "I was born in Columbus, Ohio.",
          tiles: [
            { en: "I was born", ru: "я родился" },
            { en: "in Columbus, Ohio.", ru: "в Колумбусе, Огайо" },
            { en: "in Chicago, Illinois.", ru: "в Чикаго, Иллинойс", trap: true },
            { en: "in Moscow, Russia.", ru: "в Москве, Россия", trap: true }
          ],
          facts: [
            {
              id: "bornOhio", label: "подтвердить рождение в Огайо",
              ai: "confirms being born in Ohio or agrees (yes / right / correct / in Ohio)",
              any: ["yes", "yeah", "right", "correct", "ohio", "columbus", "sure", "true", "born here", "of course"]
            }
          ],
          forbid: [
            {
              id: "wrongCity", label: "перепутать город рождения из медкарты",
              ai: "says they were born in Chicago or Illinois instead of Columbus, Ohio",
              any: ["chicago", "illinois"],
              sus: 18
            }
          ],
          ok: "Good, memory looks solid.",
          ask: { bornOhio: "Your chart says Columbus, Ohio. That's right, isn't it?" }
        },

        {
          mood: "happy",
          stageExtra: () => chartHTML(true, "ohio", { noAnim: true }),
          effect: () => {
            Clues.add("russianSleep");
            Dossier.set("miller", "role", "Дежурный врач клиники Rubicon");
            Dossier.set("miller", "note", "Слышал ночную запись моего русского сна");
          },
          lines: [
            { who: "miller", text: "Funny thing, though. Last night in your sleep… you spoke Russian. For five minutes." },
            { who: "mind", text: "Чёрт… Значит, русский не только у меня в голове — я пять минут болтал вслух под запись! Спокойно, надо быстро отшутиться, пока врач не насторожился." }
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
      goal: "Стереть запись сна до возвращения врача"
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
      goal: "Собрать картину вчерашнего вечера из слов Кевина и не выдать потерю памяти",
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
      bg: "art/rubicon/bg-polygraph.jpg?v=9",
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
      bg: "art/rubicon/bg-title.jpg?v=10",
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
      bg: "art/rubicon/bg-title.jpg?v=10",
      look: "day"
    }
  };

  Object.entries(S).forEach(([id, sc]) => { SCENES[id] = sc; });

  const FLOW = ["r1-wake", "r1-doctor", "r1-tablet", "r1-lift", "r1-pocket", "r1-polygraph", "r1-debrief", "r1-next"];

  // ───────── ИНТЕРАКТИВНЫЕ СЦЕНЫ ГЛАВЫ 1 ─────────
  RubiconPlay = {
    // 1. Сцена пробуждения в палате 204: один фокус — входящий видеозвонок доктора Миллера и кнопка ответа (никакого перегруза!)
    wake(sc, tok) {
      return new Promise((resolve) => {
        const INITIAL_THOUGHT = "Чёрт, как голова ноет… В памяти вообще пусто — ни вчера, ни собственного имени. Погоди… а почему я думаю по-русски, если тут всё на английском?";

        let stopRing = null;
        let ringWaitIv = null;
        let answerTimer = null;
        let answered = false;
        let answering = false;
        let callReady = false;

        if (Voice.preload) Voice.preload("miller", "Good morning, Alex! Can you hear me okay?");

        const cleanup = () => {
          ChartState.onUpdate = null;
          ChartState.onFinish = null;
          if (ringWaitIv) { clearInterval(ringWaitIv); ringWaitIv = null; }
          if (answerTimer) { clearTimeout(answerTimer); answerTimer = null; }
          if (stopRing) { stopRing(); stopRing = null; }
          window.removeEventListener("keydown", onKey);
        };

        const finalizeAnswer = () => {
          if (answered || tok.dead) return;
          answered = true;
          cleanup();
          Voice.stop();
          Sound.setAmbience(null);
          ChartState.tab = "id";
          ChartState.note = "name";
          ChartState.folded = false;
          Notes.add({ kind: "item", src: "item", time: sc.time, text: "Палата 204 · Клиника Rubicon (Огайо). Очнулся без памяти, думаю по-русски — на линии дежурный врач Dr. David Miller." });
          Store.save();
          resolve();
        };

        let triggerSlideAnswer = () => {
          if (answering || answered || tok.dead) return;
          answering = true;
          Sound.sfx("callpick");
          finalizeAnswer();
        };

        const onKey = (e) => {
          if (tok.dead || Game.paused) return;
          if (!$("#modal").hidden) return;
          if (e.key === "Enter" || (e.key === " " && document.activeElement && document.activeElement.closest(".rbp-ws-slider"))) {
            e.preventDefault();
            triggerSlideAnswer();
          }
        };
        window.addEventListener("keydown", onKey);
        Game.onLeave(() => { cleanup(); Voice.stop(); });

        $("#scene").innerHTML = `
          <section class="rbp-wake-outer rbp-wake-enter rbp-wake-solo-wrap">
            <article class="rbp-wake-solo is-intro" aria-label="Входящий видеовызов доктора Миллера">
              <div class="rbp-ww-toprow is-high">
                <div class="rbp-ww-pulse">
                  <i class="rb-dot"></i>
                  <span>ПАЛАТА 204 · RUBICON CLINIC</span>
                </div>
                <svg class="rbp-ww-ecg" viewBox="0 0 180 24" aria-hidden="true">
                  <path d="M0 13 H36 L43 5 L50 20 L58 3 L66 21 L73 13 H122 L129 7 L135 19 L142 13 H180"/>
                </svg>
                <b class="rbp-ww-bpm">96 <small>BPM</small></b>
              </div>

              <div class="rbp-ws-caller">
                <div class="rb-inc-ava rbp-ws-ava">
                  <i class="rb-ring-wave w1"></i>
                  <i class="rb-ring-wave w2"></i>
                  <img src="art/rubicon/p-miller-calm.jpg?v=9" alt="Dr. David Miller">
                  <span class="rb-ring-dot"></span>
                </div>
                <div class="rb-inc-kicker rbp-ws-kicker">
                  <span class="rb-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                  <span>ВХОДЯЩИЙ ВИДЕОВЫЗОВ</span>
                </div>
                <h2 class="rbp-ws-name">Dr. David Miller</h2>
                <p class="rbp-ws-role">Дежурный врач · Проверка после аварии</p>
              </div>

              <aside class="rbp-thought-panel rbp-ws-thought" aria-live="polite">
                <div class="rbp-lt-bar">
                  <span class="rbp-lt-kicker"><i></i>Внутренний голос</span>
                  <button type="button" class="rbp-lt-replay" data-act="replayThought" title="Прослушать ещё раз">🔊</button>
                </div>
                <p class="rbp-lt-text">${esc(INITIAL_THOUGHT)}</p>
              </aside>

              <div class="rbp-ws-foot">
                <div class="rbp-ws-slider" data-act="go" role="button" tabindex="0" aria-label="Ответить врачу">
                  <span class="rbp-ws-slide-fill" aria-hidden="true"></span>
                  <span class="rbp-ws-slide-thumb" aria-hidden="true">
                    <span class="rb-ans-ico">${ICON.phone}</span>
                  </span>
                  <span class="rbp-ws-slide-label">Ответить врачу</span>
                  <span class="rbp-ws-slide-chevs" aria-hidden="true"><i>›</i><i>›</i><i>›</i></span>
                </div>
                <p class="rbp-ws-tip">Разговор на английском · любое незнакомое слово переводится кликом</p>
              </div>
            </article>
          </section>`;

        const soloCard = $(".rbp-wake-solo");
        const sliderEl = $(".rbp-ws-slider");
        const slideFill = $(".rbp-ws-slide-fill");
        const slideThumb = $(".rbp-ws-slide-thumb");
        const slideLabel = $(".rbp-ws-slide-label");
        const slideChevs = $(".rbp-ws-slide-chevs");

        let dragging = false;
        let dragMoved = false;
        let dragStartX = 0;
        let pointerDownX = 0;
        let slideX = 0;
        let suppressNextClick = false;

        const getMaxTravel = () => {
          if (!sliderEl || !slideThumb) return 0;
          return Math.max(0, sliderEl.clientWidth - slideThumb.offsetWidth - 8);
        };

        const setSlidePos = (px, animate) => {
          if (!slideThumb || !slideFill) return;
          const maxT = getMaxTravel();
          const clamped = Math.max(0, Math.min(maxT, px));
          slideX = clamped;
          const p = maxT > 0 ? clamped / maxT : 0;
          const tr = animate ? "0.26s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
          slideThumb.style.transition = animate ? `transform ${tr}` : "none";
          slideFill.style.transition = animate ? `width ${tr}, opacity ${tr}` : "none";
          slideThumb.style.transform = `translateX(${clamped}px)`;
          slideFill.style.width = `${slideThumb.offsetWidth + 8 + clamped}px`;
          if (slideLabel && !answering) {
            slideLabel.style.opacity = String(Math.max(0.14, 1 - p * 1.25));
          }
          if (slideChevs && !answering) {
            slideChevs.style.opacity = String(Math.max(0, 1 - p * 1.8));
          }
        };

        triggerSlideAnswer = () => {
          if (answering || answered || tok.dead) return;
          answering = true;
          dragging = false;
          if (stopRing) { stopRing(); stopRing = null; }
          Sound.sfx("callpick");
          if (sliderEl) {
            sliderEl.classList.remove("is-dragging");
            sliderEl.classList.add("is-answering");
          }
          if (slideLabel) {
            slideLabel.textContent = "Подключаем видеоканал…";
            slideLabel.style.opacity = "1";
          }
          if (slideChevs) slideChevs.style.opacity = "0";
          setSlidePos(getMaxTravel(), true);
          answerTimer = setTimeout(finalizeAnswer, 240);
        };

        if (sliderEl) {
          sliderEl.addEventListener("pointerdown", (e) => {
            if (tok.dead || answering || answered) return;
            if (e.button && e.button !== 0) return;
            dragging = true;
            dragMoved = false;
            pointerDownX = e.clientX;
            dragStartX = e.clientX - slideX;
            sliderEl.classList.add("is-dragging");
            try { sliderEl.setPointerCapture(e.pointerId); } catch {}
          });

          sliderEl.addEventListener("pointermove", (e) => {
            if (!dragging || answering || answered) return;
            const deltaRight = e.clientX - pointerDownX;
            if (!dragMoved) {
              if (deltaRight <= 8) return;
              dragMoved = true;
            }
            const nextX = e.clientX - dragStartX;
            setSlidePos(nextX, false);
            const maxT = getMaxTravel();
            if (maxT > 0 && slideX >= maxT * 0.94) {
              suppressNextClick = true;
              setTimeout(() => { suppressNextClick = false; }, 0);
              try { if (sliderEl.hasPointerCapture(e.pointerId)) sliderEl.releasePointerCapture(e.pointerId); } catch {}
              triggerSlideAnswer();
            }
          });

          const finishDrag = (e) => {
            if (!dragging) return;
            dragging = false;
            sliderEl.classList.remove("is-dragging");
            suppressNextClick = true;
            setTimeout(() => { suppressNextClick = false; }, 0);
            try { if (e && sliderEl.hasPointerCapture(e.pointerId)) sliderEl.releasePointerCapture(e.pointerId); } catch {}
            if (answering || answered) return;
            const maxT = getMaxTravel();
            if (!dragMoved || (maxT > 0 && slideX >= maxT * 0.50)) {
              triggerSlideAnswer();
            } else {
              setSlidePos(0, true);
            }
          };

          sliderEl.addEventListener("pointerup", finishDrag);
          sliderEl.addEventListener("pointercancel", (e) => {
            if (!dragging) return;
            dragging = false;
            sliderEl.classList.remove("is-dragging");
            try { if (sliderEl.hasPointerCapture(e.pointerId)) sliderEl.releasePointerCapture(e.pointerId); } catch {}
            if (!answering) setSlidePos(0, true);
          });
        }

        const activateCall = () => {
          if (tok.dead || answered || answering) return;
          callReady = true;
          if (soloCard) {
            soloCard.classList.remove("is-intro");
            soloCard.classList.add("is-ringing");
          }
          if (!stopRing && Sound.videoRing) {
            stopRing = Sound.videoRing();
          }
        };

        // Синхронно включаем рингтон, волны вызова и яркий акцент кнопки ровно после русской реплики героя
        const waitForThoughtThenRing = () => {
          if (ringWaitIv) { clearInterval(ringWaitIv); ringWaitIv = null; }
          const startedAt = Date.now();
          const voiceMuted = (Settings.get().voiceVol ?? 1) <= 0.01;
          ringWaitIv = setInterval(() => {
            if (tok.dead || answered || answering) {
              clearInterval(ringWaitIv);
              ringWaitIv = null;
              return;
            }
            const elapsed = Date.now() - startedAt;
            const ready = voiceMuted
              ? elapsed >= 2600
              : ((elapsed >= 1200 && !Voice.busy()) || elapsed >= 16500);
            if (ready) {
              clearInterval(ringWaitIv);
              ringWaitIv = null;
              activateCall();
            }
          }, 180);
        };

        setTimeout(() => { if (!tok.dead) Sound.sfx("tick"); }, 140);
        sayMind(INITIAL_THOUGHT, { force: true });
        waitForThoughtThenRing();

        $(".rbp-wake-outer").addEventListener("click", (e) => {
          if (tok.dead || answered || answering) return;
          if (e.target.closest('[data-act="replayThought"]')) {
            if (stopRing) { stopRing(); stopRing = null; }
            sayMind(INITIAL_THOUGHT, { force: true });
            if (!callReady && soloCard) {
              soloCard.classList.add("is-intro");
              soloCard.classList.remove("is-ringing");
            }
            waitForThoughtThenRing();
            return;
          }
          if (e.target.closest('[data-act="go"]')) {
            if (suppressNextClick) return;
            triggerSlideAnswer();
          }
        });
      });
    },

    // 2. Взлом больничного планшета за 60 секунд, пока врач отошла за печатью
    tablet(sc, tok) {
      return new Promise((resolve) => {
        let secs = 60;
        let wristSeen = false;
        let listened = !!(ChartState.nightPlayed || (state.clues && state.clues.nightWhisper));
        let whisperPlaying = false;
        let whisperSeq = 0;
        let listenGuardWarn = false;
        let lockOpen = false;
        let lockStep = 1; // 1 = голосовая авторизация (Level 4 Security Override), 2 = команда удаления с номером палаты
        let lockThoughtPlayed = false;
        let deleted = false;
        let millerReturned = false;
        let phoneUnlocked = false;
        let phase = "tablet"; // "tablet" | "vance"
        let reply = null;
        let statusMsg = "";
        let statusBad = false;
        let showVanceTr = false;
        let showVanceOptsTr = false;
        let vanceConfirmed = false;
        let vanceFailed = false;
        let vanceVoicePlaying = false;
        let vanceTyping = false;
        let vanceMood = "calm";
        let vanceOutcome = "";
        let vanceChat = [];
        let vanceUsedSet = new Set();
        let tbPool = null;
        let tbPicked = [];
        let tbPool2 = null;
        let tbPicked2 = [];
        let tbInst = null;

        const VANCE_OPTS = (() => {
          const list = [
            {
              id: "pro",
              mode: "clean",
              text: "I'm on my way, Mr. Vance. See you at nine.",
              reply: "Good. My black SUV is waiting outside."
            },
            {
              id: "probe",
              mode: "heat",
              heat: 12,
              heatWhy: "нервный вопрос Вэнсу",
              text: "A polygraph right after a crash? What happened last night?",
              reply: "Someone hit our internal network at midnight. Don't sound nervous before we even start, Alex."
            },
            {
              id: "dodge",
              mode: "block",
              heat: 16,
              heatWhy: "попытка отложить полиграф",
              text: "I have a mild concussion — can we move it to tomorrow?",
              reply: "Dr. Miller just signed your clearance. Refusing suspends your Level 4 badge. Nine AM sharp."
            },
            {
              id: "slip",
              mode: "block",
              heat: 20,
              heatWhy: "подозрительный вопрос о медкарте",
              text: "Wait — did Dr. Miller already send my clinic file?",
              reply: "Why are you asking about your clinic file, Alex? Just get in the car. Nine AM sharp."
            }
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
        const triggerTabletFail = (reason) => {
          stopTimer();
          destroyReply();
          window.removeEventListener("keydown", onTabKey);
          Voice.stop();
          host.onclick = null;
          resolve({ fail: reason });
        };
        const clearTb = () => {
          if (lockStep === 2) tbPicked2 = [];
          else tbPicked = [];
          if (tbInst) tbInst.clear();
        };

        let iv = setInterval(() => {
          if (tok.dead || deleted || phase !== "tablet" || Game.paused || whisperPlaying) return;
          secs = Math.max(0, secs - 1);
          const tEl = $(".rb-tab-timer", host);
          if (tEl) {
            tEl.textContent = `⏱ 00:${String(secs).padStart(2, "0")}`;
            tEl.classList.toggle("urgent", secs <= 18);
            tEl.classList.remove("is-paused");
          }
          const fillEl = $(".rbp-os-tbar-fill", host);
          if (fillEl) {
            fillEl.style.width = `${Math.max(2, Math.round((secs / 60) * 100))}%`;
            fillEl.classList.toggle("urgent", secs <= 18);
          }
          if (secs === 15) Sound.sfx("tick");
          if (secs === 0) {
            // Мягкий откат без тупика: врач задержался у стойки, но засветка выросла ощутимо
            Heat.add(20, "врач почти вернулся");
            if (Heat.over()) {
              return triggerTabletFail("Засветка 100. Доктор Миллер вернулся слишком рано и застал тебя за служебным планшетом — запись сна ушла к Артуру Вэнсу.");
            }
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
            Heat.add(12, "русская речь при голосовой авторизации");
            if (Heat.over()) {
              return triggerTabletFail("Засветка 100. Система безопасности MedBay зафиксировала русскую речь при голосовой авторизации.");
            }
            statusMsg = "Терминал понимает только английский! Скажи или введи: I am Alex Frost, Lead AI Security, Level 4.";
            statusBad = true;
            clearTb();
            renderLockOnly();
            return;
          }
          const t = norm(text);
          const hasName = /\b(alex|frost)\b/.test(t);
          const hasRole = /\b(lead\s*a\s*i\s*security|a\s*i\s*security|lead\s*security|security\s*lead|team\s*lead)\b/.test(t);
          const hasLevel = /\b(level\s*4|level\s*four|l4)\b/.test(t);

          if (/\brussia\b/.test(t)) {
            Heat.add(22, "упомянул Россию в терминале MedBay");
            if (Heat.over()) {
              return triggerTabletFail("Засветка 100. Тревожный триггер в терминале MedBay поднял охрану Rubicon.");
            }
            statusMsg = "Стоп! Не упоминай Россию в служебном терминале — назови имя, должность (Lead AI Security) и уровень (Level 4).";
            statusBad = true;
            clearTb();
            renderLockOnly();
            return;
          }
          if (/\bpatient\b/.test(t) && !hasRole) {
            Heat.add(12, "попытка удаления с правами пациента");
            if (Heat.over()) {
              return triggerTabletFail("Засветка 100. Слишком много отказов доступа на служебном терминале MedBay — сработала тревога.");
            }
            statusMsg = "Отказано: у обычного пациента (Patient) нет прав на удаление! Назови свою должность из карточки слева: Lead AI Security.";
            statusBad = true;
            clearTb();
            renderLockOnly();
            return;
          }
          if (/\b(level\s*2|level\s*two|l2)\b/.test(t) && !hasLevel) {
            Heat.add(12, "неверный уровень допуска");
            if (Heat.over()) {
              return triggerTabletFail("Засветка 100. Слишком много ошибок верификации допуска на служебном терминале MedBay.");
            }
            statusMsg = "Неверный уровень допуска! Для служебного обхода нужен твой уровень из карточки слева — Level 4.";
            statusBad = true;
            clearTb();
            renderLockOnly();
            return;
          }
          if (/\bvance\b/.test(t) && !hasName) {
            Heat.add(14, "чужое имя при авторизации");
            if (Heat.over()) {
              return triggerTabletFail("Засветка 100. Попытка авторизации чужим именем заблокировала терминал MedBay.");
            }
            statusMsg = "Arthur Vance — получатель отчёта, а не твоё имя! Голосовой слепок не совпадёт — в карточке слева указан Alex Frost.";
            statusBad = true;
            clearTb();
            renderLockOnly();
            return;
          }

          if (hasName && hasRole && hasLevel) {
            tbPicked = [];
            lockStep = 2;
            secs = Math.max(secs, 40);
            statusMsg = "Доступ Level 4 открыт! Проверь номер палаты на браслете внизу и отдай команду удаления:";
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
            Heat.add(12, "русская команда на служебном планшете");
            if (Heat.over()) {
              return triggerTabletFail("Засветка 100. Терминал MedBay зафиксировал русскую речь в голосовой команде и заблокировал учётку.");
            }
            statusMsg = "Планшет понимает только английский! Скажи или введи: Delete my audio file, Room 204.";
            statusBad = true;
            clearTb();
            renderLockOnly();
            return;
          }
          const t = norm(text);
          const hasAction = /\b(delete|remove|erase|clear|wipe|cancel|drop)\b/.test(t);
          const hasTarget = /\b(audio|file|record|recording|log|voice|sleep|clip|my)\b/.test(t);
          const hasRoom = /\b(204|two zero four|two oh four|two hundred four)\b/.test(t);

          if (/\b(108|404|205)\b/.test(t) && !hasRoom) {
            Heat.add(10, "ошибка номера палаты в системе");
            if (Heat.over()) {
              return triggerTabletFail("Засветка 100. Слишком много ошибочных попыток доступа к служебному планшету — сработала тревога MedBay.");
            }
            statusMsg = "Неверный номер палаты! Проверь свой больничный браслет под планшетом — твоя палата Room 204.";
            statusBad = true;
            clearTb();
            renderLockOnly();
            return;
          }
          if (/\bsend\b/.test(t) && !hasAction) {
            Heat.add(20, "попытка отправить запись сна Вэнсу");
            if (Heat.over()) {
              return triggerTabletFail("Засветка 100. Вместо удаления ты инициировал отправку отчёта — служба безопасности Rubicon перехватила файл.");
            }
            statusMsg = "Стоп — Send отправит запись Вэнсу! Выбери удаление: Delete my audio file, Room 204.";
            statusBad = true;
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

        const playVanceVoice = async (rateMult = 1) => {
          const mySeq = ++vanceSeq;
          vanceVoicePlaying = true;
          const scEl = $(".rbp-seccom", host);
          if (scEl) scEl.classList.add("is-rx-live");
          const wv = $(".rbp-vm-wave", host);
          if (wv) wv.classList.add("is-playing");
          const pb = $('[data-act="hearVance"]', host);
          if (pb) pb.classList.add("is-playing");
          await Voice.sayAsync(VANCE_LINE, { who: "vance", rate: vanceCleanRate(rateMult) });
          if (tok.dead || mySeq !== vanceSeq) return;
          vanceVoicePlaying = false;
          const scEl2 = $(".rbp-seccom", host);
          if (scEl2) scEl2.classList.remove("is-rx-live");
          const wv2 = $(".rbp-vm-wave", host);
          if (wv2) wv2.classList.remove("is-playing");
          const pb2 = $('[data-act="hearVance"]', host);
          if (pb2) pb2.classList.remove("is-playing");
        };

        const openVanceMessage = () => {
          if (tok.dead || phase !== "vance" || phoneUnlocked) return;
          phoneUnlocked = true;
          Sound.sfx("click");
          UI.goal("Ответить Вэнсу и открыть пропуск");
          draw();
          playVanceVoice(1);
        };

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
          await sleep(750);
          if (tok.dead) return;
          // Такт 1: прямо на планшете возвращается доктор Миллер и ставит печать — речь звучит в кадре с врачом!
          millerReturned = true;
          Sound.sfx("stamp");
          draw();
          const mySeq = ++vanceSeq;
          await sleep(180);
          if (tok.dead || mySeq !== vanceSeq) return;
          await Voice.sayAsync("All signed, Alex! Good luck today!", { who: "miller", rate: 1 });
          if (tok.dead || mySeq !== vanceSeq) return;
          await sleep(1650);
          if (tok.dead || mySeq !== vanceSeq) return;
          // Такт 2: в руке вибрирует экран блокировки корпоративного телефона с отчётливым пушем от Вэнса
          phase = "vance";
          phoneUnlocked = false;
          const hudTime = $("#hud-time");
          if (hudTime) hudTime.textContent = "08:20";
          const hudPlace = $("#hud-place");
          if (hudPlace) hudPlace.textContent = "Личный телефон";
          UI.goal("Открыть голосовое от Вэнса");
          Dossier.set("vance", "role", "Директор службы безопасности Rubicon");
          Dossier.set("vance", "note", "Вызвал всех ведущих инженеров на полиграф в 09:00 (Главный корпус, 8 этаж)");
          Clues.add("vancePolygraph");
          Sound.sfx("msgpush");
          draw();
        };

        const renderLockOnly = () => {
          const msgEl = $(".rb-lock-msg", host);
          if (msgEl) {
            msgEl.innerHTML = enHTML(statusMsg);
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
              compact: true,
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

        const scrollPhoneFeed = () => {
          const feed = $(".rbp-ph-feed", host);
          if (feed) feed.scrollTop = feed.scrollHeight;
        };

        const playVanceLine = async (line, rateMult = 1) => {
          const mySeq = ++vanceSeq;
          vanceVoicePlaying = false;
          const scEl = $(".rbp-seccom", host);
          if (scEl) scEl.classList.add("is-rx-live");
          await Voice.sayAsync(line, { who: "vance", rate: vanceCleanRate(rateMult) });
          if (tok.dead || mySeq !== vanceSeq) return false;
          const scEl2 = $(".rbp-seccom", host);
          if (scEl2) scEl2.classList.remove("is-rx-live");
          return true;
        };

        const pickVanceReply = async (idx) => {
          if (phase !== "vance" || vanceConfirmed || vanceFailed || vanceTyping || tok.dead) return;
          const opt = VANCE_OPTS[idx];
          if (!opt || vanceUsedSet.has(idx)) return;
          vanceUsedSet.add(idx);
          vanceSeq += 1;
          vanceVoicePlaying = false;
          Voice.stop();
          Sound.sfx("pop");
          vanceChat.push({ from: "me", en: opt.text, time: "08:20" });
          vanceTyping = true;
          draw();
          scrollPhoneFeed();

          await sleep(620);
          if (tok.dead || phase !== "vance") return;
          vanceTyping = false;

          if (opt.mode === "block") {
            vanceMood = "sus";
            Heat.add(opt.heat || 16, opt.heatWhy || "попытка уклониться");
            if (Heat.over()) vanceFailed = true;
            vanceChat.push({ from: "vance", en: opt.reply, kind: "bad", time: "08:20" });
            draw();
            scrollPhoneFeed();
            await playVanceLine(opt.reply, 1);
            if (!tok.dead && vanceFailed) {
              return triggerTabletFail("Засветка 100. Артур Вэнс раскусил твою панику ещё по переписке — к клинике выехала охрана Rubicon.");
            }
            return;
          }

          if (opt.mode === "heat") {
            vanceMood = "sus";
            vanceOutcome = "heat";
            Heat.add(opt.heat || 12, opt.heatWhy || "нервный вопрос");
            vanceChat.push({ from: "vance", en: opt.reply, kind: "warn", time: "08:20" });
            if (Heat.over()) {
              vanceFailed = true;
              draw();
              scrollPhoneFeed();
              await playVanceLine(opt.reply, 1);
              if (!tok.dead) {
                return triggerTabletFail("Засветка 100. Артур Вэнс раскусил твою нервозность ещё до полиграфа — пропуск Level 4 заблокирован.");
              }
              return;
            }
            Sound.sfx("ok");
          } else {
            vanceOutcome = vanceMood === "sus" ? "recovered" : "clean";
            Sound.sfx("win");
            vanceChat.push({ from: "vance", en: opt.reply, kind: "ok", time: "08:20" });
          }

          vanceConfirmed = true;
          Juice.hit($(".rbp-l4pass", host) || host, { first: opt.mode === "clean" && vanceUsedSet.size === 1, base: opt.mode === "clean" ? 10 : 5 });
          draw();
          scrollPhoneFeed();
          const spokeOk = await playVanceLine(opt.reply, 1);
          if (spokeOk && !tok.dead && phase === "vance") {
            await sleep(220);
            if (!tok.dead && phase === "vance") {
              sayMind("Полиграф через полчаса… А я даже не знаю, кто я на самом деле.", { force: true });
            }
          }
        };

        const onTabKey = (e) => {
          if (tok.dead || Game.paused || !$("#modal").hidden) return;
          if (phase === "vance" && !phoneUnlocked && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            openVanceMessage();
            return;
          }
          if (phase === "vance" && phoneUnlocked && !vanceConfirmed && !vanceTyping && /^[1-4]$/.test(e.key)) {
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
            const vanceImg = vanceMood === "sus" ? "art/rubicon/p-vance-sus.jpg?v=10" : "art/rubicon/p-vance-calm.jpg?v=10";
            const vmBars = [26, 46, 72, 54, 88, 94, 60, 38, 76, 90, 62, 42, 82, 68, 48, 32, 58, 86, 68, 44, 64, 76, 48, 32];
            const showRu = showVanceTr || showVanceOptsTr;
            const phoneState = vanceConfirmed ? "is-cleared" : vanceMood === "sus" ? "is-alert" : "is-pending";

            host.innerHTML = `
              <section class="rb-wake-wrap rbp-vance-stage">
                <!-- Один вертикальный корпоративный смартфон Rubicon по центру -->
                <article class="rbp-seccom rbp-rphone ${phoneState} ${!phoneUnlocked ? "is-buzz" : ""} ${vanceVoicePlaying ? "is-rx-live" : ""}">
                  <span class="rbp-rp-btn b-vol1" aria-hidden="true"></span>
                  <span class="rbp-rp-btn b-vol2" aria-hidden="true"></span>
                  <span class="rbp-rp-btn b-pwr" aria-hidden="true"></span>

                  <div class="rbp-rp-topbezel" aria-hidden="true">
                    <span class="rbp-rp-led"></span>
                    <span class="rbp-rp-ear"></span>
                    <span class="rbp-rp-cam"></span>
                  </div>

                  <div class="rbp-rp-screen ${!phoneUnlocked ? "is-locked-screen" : ""}">
                    <div class="rbp-rp-status">
                      <b>08:20</b>
                      <span>${enHTML("RUBICON")}</span>
                      <span class="rbp-oss-bat">91% <i><b style="width:90%"></b></i></span>
                    </div>

                    ${!phoneUnlocked ? `
                      <div class="rbp-rpl-body">
                        <div class="rbp-rpl-clock">
                          <span class="rbp-rpl-lockico" aria-hidden="true">🔒</span>
                          <strong>08:20</strong>
                          <small>Вторник · ${enHTML("Rubicon Clinic")}</small>
                        </div>

                        <button type="button" class="rbp-rpl-push" data-act="unlockVance">
                          <div class="rbp-rpl-phead">
                            <span>RUBICON SECURE · СЕЙЧАС</span>
                            <b>09:00</b>
                          </div>
                          <div class="rbp-rpl-prow">
                            <img src="${vanceImg}" alt="Arthur Vance">
                            <div class="rbp-rpl-pinfo">
                              <b>Arthur Vance</b>
                              <span>🎙 Новое голосовое сообщение · 0:08</span>
                            </div>
                          </div>
                        </button>

                        <button type="button" class="rbp-rpl-open" data-act="unlockVance">
                          <span>▶ Открыть и прослушать</span>
                        </button>
                      </div>
                    ` : `
                    <header class="rbp-rp-contact">
                      <div class="rbp-rp-ava ${vanceMood === "sus" ? "is-sus" : ""}">
                        <img src="${vanceImg}" alt="Arthur Vance">
                      </div>
                      <div class="rbp-rp-who">
                        <b>${enHTML("Arthur Vance")}</b>
                        <span>Директор безопасности · 8 этаж</span>
                      </div>
                      <span class="rbp-rp-pill">${vanceConfirmed ? "L4 открыт" : "09:00"}</span>
                    </header>

                    <div class="rbp-ph-feed rbp-rp-feed">
                      <div class="rbp-rp-voice">
                        <div class="rbp-rp-vbar">
                          <button type="button" class="rbp-vm-play rbp-rp-play ${vanceVoicePlaying ? "is-playing" : ""}" data-act="hearVance" title="Прослушать голосовое Вэнса">▶</button>
                          <div class="rbp-vm-wave rbp-rp-wave ${vanceVoicePlaying ? "is-playing" : ""}" aria-hidden="true">
                            ${vmBars.map((h) => `<i style="height:${h}%"></i>`).join("")}
                          </div>
                          <span class="rbp-rp-dur">0:08</span>
                        </div>
                        <div class="rbp-rp-vtext english">“${enHTML(VANCE_LINE)}”</div>
                        ${showVanceTr && vanceRu ? `<p class="rbp-rp-ru">${esc(vanceRu)}</p>` : ""}
                        <div class="rbp-rp-vtools">
                          <button type="button" class="rbp-rp-chip" data-act="slowVanceMsg">0.8× Медленнее</button>
                          ${vanceRu ? `<button type="button" class="rbp-rp-chip ${showVanceTr ? "on" : ""}" data-act="toggleVanceTr">${showVanceTr ? "Скрыть перевод" : "Перевод"}</button>` : ""}
                        </div>
                      </div>

                      ${vanceChat.map((m, ci) => `
                        <div class="rbp-rp-msg ${m.from === "me" ? "is-me" : "is-vance"} ${m.kind ? "is-" + m.kind : ""}">
                          <div class="rbp-rp-mhead">
                            <span>${m.from === "me" ? "Вы" : enHTML("Arthur Vance")}</span>
                            ${m.from !== "me" ? `<button type="button" class="rbp-rp-say" data-vance-replay="${ci}" title="Прослушать ещё раз">🔊</button>` : ""}
                          </div>
                          <div class="rbp-rp-mtext english">${enHTML(m.en)}</div>
                          ${showRu && ruLine(m.en) ? `<small class="rbp-rp-mru">${esc(ruLine(m.en))}</small>` : ""}
                        </div>`).join("")}

                      ${vanceTyping ? `
                        <div class="rbp-rp-typing" aria-live="polite">
                          <span>${enHTML("Arthur Vance")} отвечает</span><i></i><i></i><i></i>
                        </div>` : ""}
                    </div>

                    <footer class="rbp-rp-foot">
                      ${!vanceConfirmed ? `
                        <div class="rbp-rp-fhead">
                          <span>Ответить Вэнсу:</span>
                          <button type="button" class="rbp-rp-chip ${showVanceOptsTr ? "on" : ""}" data-act="toggleVanceOptsTr">${showVanceOptsTr ? "Скрыть перевод" : "Перевод"}</button>
                        </div>
                        <div class="rbp-rp-opts">
                          ${VANCE_OPTS.map((opt, idx) => {
                            const used = vanceUsedSet.has(idx);
                            return `
                              <button type="button" class="rbp-rp-opt ${used ? "is-used" : ""}" data-vance-pick="${idx}" ${used || vanceTyping || vanceFailed ? "disabled" : ""}>
                                <kbd>${idx + 1}</kbd>
                                <div class="rbp-rp-obody">
                                  <span class="english">${enHTML(opt.text)}</span>
                                  ${showVanceOptsTr && ruLine(opt.text) ? `<small>${esc(ruLine(opt.text))}</small>` : ""}
                                </div>
                              </button>`;
                          }).join("")}
                        </div>
                      ` : `
                        <div class="rbp-l4pass rbp-rp-pass is-active">
                          <div class="rbp-rp-ptop">
                            <div class="rbp-kc-chip" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                            <div class="rbp-rp-pmeta">
                              <b>Пропуск ${enHTML("Level 4")} активен</b>
                              <span>${vanceOutcome === "clean" ? "Хладнокровный ответ — без подозрений" : vanceOutcome === "recovered" ? "Вэнс запомнил попытку уклониться (+Засветка)" : "Вэнс заметил нервозность (+Засветка)"}</span>
                            </div>
                          </div>
                          <p class="rbp-rp-thought">Полиграф через полчаса… А я даже не знаю, кто я на самом деле.</p>
                          <button type="button" class="btn primary rbp-l4-go rbp-rp-go" data-act="done">
                            Направиться к лифту →
                          </button>
                        </div>
                      `}
                    </footer>
                    `}

                    <div class="rbp-rp-bar" aria-hidden="true"><span></span></div>
                  </div>
                </article>
              </section>`;
            return;
          }

          const waveBars = [18, 26, 20, 32, 24, 38, 82, 98, 86, 94, 72, 54, 28, 22, 30, 18, 24, 16];
          const pctLeft = Math.max(2, Math.round((secs / 60) * 100));
          const activeThought = deleted
            ? "Чисто. Вэнс не услышит, что я говорил во сне по-русски."
            : lockOpen
              ? (lockStep === 2 ? GRANTED_THOUGHT : LOCK_THOUGHT)
              : listened
                ? "На записи мой собственный шёпот про «слепую зону» и «сменщика». Нельзя, чтобы это ушло Вэнсу — жму удаление!"
                : "Врач отошёл на минуту. Сначала прослушаю запись — надо понять, что я наговорил во сне, и сразу её стереть.";
          const canReplayThought = !deleted && lockOpen;

          host.innerHTML = `
            <section class="rb-tab-wrap rbp-tablet-stage">
              <div class="rbp-ipad-chassis">
                <span class="rbp-hw-btn b-pwr" aria-hidden="true"></span>
                <span class="rbp-hw-btn b-vol1" aria-hidden="true"></span>
                <span class="rbp-hw-btn b-vol2" aria-hidden="true"></span>

                <div class="rbp-ipad-bezel-l" aria-hidden="true">
                  <i class="rbp-hw-sensor"></i>
                  <span class="rbp-hw-cam"><i></i></span>
                  <i class="rbp-hw-led ${deleted ? "ok" : "busy"}"></i>
                </div>

                <article class="rb-tablet rbp-ipad-screen">
                  <div class="rbp-os-status">
                    <div class="rbp-oss-l">
                      <b>08:18</b>
                      <span class="rbp-oss-date">${enHTML("Tue · MedBay")}</span>
                      <span class="rbp-oss-net">
                        <svg viewBox="0 0 16 12" fill="none" aria-hidden="true"><path d="M1.5 4.5a9.5 9.5 0 0 1 13 0M4 7.2a6 6 0 0 1 8 0M6.6 9.8a2.2 2.2 0 0 1 2.8 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
                        ${enHTML("Rubicon-Med")}
                      </span>
                    </div>
                    <div class="rbp-oss-c">${enHTML("MEDBAY OS 4.2")}</div>
                    <div class="rbp-oss-r">
                      <span class="rbp-oss-sess ${deleted || (lockOpen && lockStep === 2) ? "ok" : ""}">● ${enHTML(millerReturned ? "SIGNED BY DR. MILLER" : deleted ? "QUEUE CLEAR" : (lockOpen && lockStep === 2) ? "L4 OVERRIDE ACTIVE" : "DR. MILLER AWAY")}</span>
                      <span class="rbp-oss-bat">86% <i><b></b></i></span>
                    </div>
                  </div>

                  <header class="rbp-os-appbar">
                    <div class="rbp-osa-brand">
                      <span class="rbp-osa-cross">✚</span>
                      <div>
                        <b>${enHTML("Discharge Dispatch")}</b>
                        <small>${enHTML("Outgoing Report → Arthur Vance (Security)")}</small>
                      </div>
                    </div>
                    <div class="rbp-osa-timerbox">
                      <span class="rbp-osa-tlabel">${whisperPlaying ? "Таймер на паузе (запись)" : "До возвращения врача"}</span>
                      <div class="rb-tab-timer ${whisperPlaying ? "is-paused" : secs <= 18 ? "urgent" : ""}">${whisperPlaying ? "⏸" : "⏱"} 00:${String(secs).padStart(2, "0")}</div>
                    </div>
                  </header>
                  <div class="rbp-os-tbar" aria-hidden="true">
                    <div class="rbp-os-tbar-fill ${secs <= 18 ? "urgent" : ""}" style="width:${pctLeft}%"></div>
                  </div>

                  <div class="rbp-os-workspace">
                    <aside class="rbp-os-sidebar">
                      <div class="rbp-os-patient">
                        <img src="art/rubicon/p-alex-clinic.jpg?v=11" alt="Alex Frost">
                        <div>
                          <b>${enHTML("Alex Frost")}</b>
                          <span>${enHTML("Lead AI Security · Level 4")}</span>
                        </div>
                      </div>
                      <div class="rbp-os-meta">
                        <div class="rbp-osm-row"><span>Получатель</span><b class="is-vance">${enHTML("A. Vance (Security)")}</b></div>
                        <div class="rbp-osm-row"><span>Должность</span><b>${enHTML("Lead AI Security")}</b></div>
                        <div class="rbp-osm-row"><span>Допуск</span><b>${enHTML("Level 4")} (${enHTML("L4")})</b></div>
                        <div class="rbp-osm-row"><span>Статус</span><b class="${deleted || (lockOpen && lockStep === 2) ? "is-ok" : "is-warn"}">${deleted ? "Очередь чиста" : (lockOpen && lockStep === 2) ? "Доступ L4 открыт" : "Ждёт печать врача"}</b></div>
                      </div>
                      <div class="rbp-os-thought ${lockOpen && !deleted ? (lockStep === 2 ? "is-granted" : "is-lock") : ""}">
                        <div class="rbp-ost-bar">
                          <span><i></i>Внутренний голос</span>
                          ${canReplayThought ? `<button type="button" class="rbp-ost-play" data-act="replayMind" title="Прослушать мысль ещё раз">🔊</button>` : ""}
                        </div>
                        <p>${esc(activeThought)}</p>
                      </div>
                    </aside>

                    <div class="rbp-os-main">
                      <div class="rbp-osm-head">
                        <span>ПРИКРЕПЛЁННЫЕ ФАЙЛЫ · ${enHTML("RUBICON SECURITY")}</span>
                        <b>${deleted ? "1 ИЗ 2 (ОЧИЩЕНО)" : "2 ФАЙЛА В ОЧЕРЕДИ"}</b>
                      </div>

                      <div class="rbp-os-file is-safe">
                        <div class="rbp-osf-ico pdf">${enHTML("PDF")}</div>
                        <div class="rbp-osf-info">
                          <b class="english">${enHTML("01_concussion_scan.pdf")}</b>
                          <span>${enHTML("Mild concussion · Cleared for office duty")}</span>
                        </div>
                        <em class="rbp-osf-pill ok">${enHTML("CLEAN")}</em>
                      </div>

                      ${!deleted ? `
                        <div class="rbp-os-file is-danger ${listened ? "is-listened" : ""}">
                          <div class="rbp-osf-top">
                            <div class="rbp-osf-ico wav">${enHTML("WAV")}</div>
                            <div class="rbp-osf-info">
                              <b class="english">${enHTML("02_night_sleep_audio.wav")}</b>
                              <span>⚠️ ${enHTML("Flag: Patient spoke fluent Russian in sleep (03:14 AM)")}</span>
                            </div>
                            <em class="rbp-osf-pill warn">${enHTML("QUEUED FOR VANCE")}</em>
                          </div>

                          <div class="rbp-osf-wave ${whisperPlaying ? "is-playing" : ""}" aria-hidden="true">
                            ${waveBars.map((h, i) => `<i class="${i >= 6 && i <= 11 ? "spike" : ""}" style="height:${h}%"></i>`).join("")}
                          </div>

                          ${listened ? `<div class="rbp-osf-whisper">🔊 Шёпот на записи (03:14, ваш голос): <em>«…три четырнадцать… всё, имена уже поплыли… главное — не дёргайся утром… ищи слепую зону… давай, удачи тебе там, сменщик…»</em></div>` : ""}

                          ${listenGuardWarn && !listened ? `<div class="rbp-osf-guard">🔒 ${enHTML("MedBay OS")}: сначала прослушай аудиофайл перед удалением — нужно понять, что именно ты наговорил во сне!</div>` : ""}

                          <div class="rbp-osf-acts">
                            <button type="button" class="rbp-os-btn is-play ${!listened ? "is-cta" : ""}" data-act="listen">${whisperPlaying ? "🔊 Идёт запись 03:14…" : listened ? "↺ Прослушать ещё раз" : "▶ Прослушать запись сна"}</button>
                            <button type="button" class="rbp-os-btn is-del ${!listened ? "is-locked" : ""} ${lockOpen ? "is-open" : ""}" data-act="openLock">${listened ? `<span aria-hidden="true">${lockOpen ? (lockStep === 2 ? "🔓" : "🔒") : "🗑"}</span>${enHTML("Delete Audio File")}` : "🔒 Прослушай перед удалением"}</button>
                          </div>

                          ${lockOpen ? `
                            <div class="rb-lock-panel rbp-os-lock ${lockStep === 2 ? "is-granted" : "is-locked"}">
                              <div class="rbp-osl-head">
                                <h5>${lockStep === 2 ? `🔓 ${enHTML("Override Granted · Lead AI Security (Level 4)")}` : `🔒 ${enHTML("Access Locked · Level 4 Security Override")}`} · Шаг ${lockStep}/2</h5>
                                <span>${lockStep === 2 ? "Служебный доступ открыт · Команда удаления" : "Голосовая авторизация · Перехват прав"}</span>
                              </div>
                              <p class="rb-lock-msg ${statusBad ? "bad" : ""}">${enHTML(statusMsg || (lockStep === 2 ? "Доступ Level 4 открыт! Проверь номер палаты на браслете внизу и отдай команду удаления:" : "Сессия врача активна — обычному пациенту удаление запрещено. Пройди голосовую авторизацию по данным из карточки слева:"))}</p>
                              <div class="rb-tab-tb"></div>
                              <div class="rb-reply-slot"></div>
                            </div>` : ""}
                        </div>` : `
                        <div class="rbp-os-file is-erased">
                          <div class="rbp-osf-ico erased">✓</div>
                          <div class="rbp-osf-info">
                            <b class="english">${enHTML("02_night_sleep_audio.wav")} — УДАЛЕНО</b>
                            <span>Аудиозапись стёрта через ${enHTML("Level 4 Security Override")} до отправки Артуру Вэнсу</span>
                          </div>
                          <em class="rbp-osf-pill ok">${enHTML("ERASED")}</em>
                        </div>
                        ${millerReturned ? `
                          <div class="rbp-os-miller" role="status">
                            <img src="art/rubicon/p-miller-happy.jpg?v=9" alt="Dr. David Miller">
                            <div class="rbp-osm-speech">
                              <small>${enHTML("Dr. David Miller")} вернулся с печатью</small>
                              <b class="english">“${enHTML("All signed, Alex! Good luck today!")}”</b>
                              <span>Всё подписано, Алекс! Удачи сегодня!</span>
                            </div>
                            <em class="rbp-osm-stamp">✓ ${enHTML("SIGNED")}</em>
                          </div>` : ""}`}
                    </div>
                  </div>

                  <div class="rbp-os-homebar" aria-hidden="true"><span></span></div>
                </article>

                <div class="rbp-ipad-bezel-r" aria-hidden="true">
                  <span class="rbp-hw-touchid"></span>
                </div>
              </div>

              <div class="rbp-wrist-dock">
                ${!wristSeen ? `
                  <button type="button" class="rbp-wrist-strip ${lockOpen && lockStep === 2 && !deleted ? "is-hint" : ""}" data-act="wrist">
                    <span class="rbp-ws-clasp" aria-hidden="true"><i></i><i></i></span>
                    <span class="rbp-ws-tag">
                      <b>⌚ Посмотреть на свой больничный браслет на руке</b>
                      <small>Узнать номер палаты для голосового сброса записи</small>
                    </span>
                    <span class="rbp-ws-barcode" aria-hidden="true"></span>
                  </button>
                ` : `
                  <div class="rbp-wrist-strip is-open" role="status">
                    <span class="rbp-ws-clasp" aria-hidden="true"><i></i><i></i></span>
                    <span class="rbp-ws-printed">
                      <small>${enHTML("RUBICON MEDBAY · PATIENT WRISTBAND")}</small>
                      <b class="english">${enHTML("ROOM 204 · ALEX FROST")}</b>
                    </span>
                    <span class="rbp-ws-code">Код палаты: <b>${enHTML("Room 204")}</b></span>
                    <span class="rbp-ws-barcode" aria-hidden="true"></span>
                  </div>
                `}
              </div>
            </section>`;

          if (lockOpen && !deleted && phase === "tablet") mountReply();
        };

        const openPrivacyLock = () => {
          whisperPlaying = false;
          whisperSeq += 1;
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
        };

        host.onclick = (e) => {
          const w = e.target.closest(".w");
          if (w) {
            const delBtn = phase === "tablet" && !deleted && !lockOpen && listened
              ? w.closest('[data-act="openLock"]')
              : null;
            if (delBtn && !tok.dead) {
              e.stopPropagation();
              const tappedWord = w.dataset.w;
              const lineEl = w.closest("[data-line]");
              const tappedLine = lineEl ? lineEl.dataset.line : w.textContent;
              openPrivacyLock();
              const nextW = [...host.querySelectorAll('[data-act="openLock"] .w')]
                .find((el) => el.dataset.w === tappedWord) || $('[data-act="openLock"] .w', host);
              if (nextW) Words.tap(tappedWord, tappedLine, nextW);
            }
            return;
          }
          const vRep = e.target.closest("[data-vance-replay]");
          if (vRep && phase === "vance" && !tok.dead) {
            const msg = vanceChat[Number(vRep.dataset.vanceReplay)];
            if (msg && msg.en) playVanceLine(msg.en, 1);
            return;
          }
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
            listenGuardWarn = false;
            whisperPlaying = true;
            const myWSeq = ++whisperSeq;
            if (firstListen) {
              Clues.add("nightWhisper");
              Juice.xp(10, b, "голос из прошлого");
            }
            draw();
            Voice.sayAsync(NIGHT_WHISPER_LINE, { who: "alex_ru", rate: 1, volume: 0.95 }).then(() => {
              if (tok.dead || myWSeq !== whisperSeq) return;
              whisperPlaying = false;
              if (phase === "tablet" && !deleted) {
                const tEl = $(".rb-tab-timer", host);
                if (tEl) {
                  tEl.textContent = `⏱ 00:${String(secs).padStart(2, "0")}`;
                  tEl.classList.remove("is-paused");
                  tEl.classList.toggle("urgent", secs <= 18);
                }
                const lbl = $(".rbp-osa-tlabel", host);
                if (lbl) lbl.textContent = "До возвращения врача";
                const wv = $(".rbp-osf-wave", host);
                if (wv) wv.classList.remove("is-playing");
                const pBtn = $('[data-act="listen"]', host);
                if (pBtn) pBtn.textContent = "↺ Прослушать ещё раз";
              }
            });
          } else if (act === "openLock") {
            if (!listened) {
              listenGuardWarn = true;
              Sound.sfx("wrong");
              draw();
              const gEl = $(".rbp-osf-guard", host);
              if (gEl) {
                gEl.classList.remove("rbp-shake");
                void gEl.offsetWidth;
                gEl.classList.add("rbp-shake");
              }
              return;
            }
            if (lockOpen) return;
            openPrivacyLock();
          } else if (act === "replayMind") {
            whisperPlaying = false;
            whisperSeq += 1;
            sayMind(lockStep === 2 ? GRANTED_THOUGHT : LOCK_THOUGHT, { force: true });
          } else if (act === "sample") {
            Voice.say("Delete my audio file, Room 204.", { who: "guest" });
          } else if (act === "unlockVance") {
            openVanceMessage();
          } else if (act === "hearVance") {
            playVanceVoice(1);
          } else if (act === "slowVanceMsg") {
            playVanceVoice(0.82);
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

    // 3. Диагональный сплит-скрин лифта (Концепт 6 + «Собери картину реальности руками» в духе Golden Idol)
    lift(sc, tok) {
      return new Promise((resolve) => {
        const host = $("#scene");
        const studioRate = (mult = 1) => (mult / Math.max(0.7, (typeof level === "function" ? level().rate : 1) || 1));

        const FRAMES = {
          alexCalm: "art/rubicon/lift-alex-calm.jpg?v=1",
          alexTense: "art/rubicon/lift-alex-tense.jpg?v=1",
          kevinCalm: "art/rubicon/lift-kevin-calm.jpg?v=1",
          kevinHappy: "art/rubicon/lift-kevin-happy.jpg?v=1",
          kevinSus: "art/rubicon/lift-kevin-sus.jpg?v=1",
          rightEmpty: "art/rubicon/lift-right-empty.jpg?v=1"
        };
        Object.values(FRAMES).forEach((src) => { const im = new Image(); im.src = src; });

        const BEATS = [
          {
            id: "hack",
            floor: 2,
            tag: "01 ВЗЛОМ",
            chip: "test server · 00:00",
            template: "Hey Alex! Glad you're okay after the crash. Vance is furious — someone hacked our {test server} at {midnight} from inside, right before {Friday's deal}. At least the {Main Core} is offline.",
            shardGloss: {
              "test server": "тестовый сервер",
              "midnight": "полночь (00:00)",
              "Friday's deal": "пятничная сделка",
              "Main Core": "Главное ядро"
            },
            slots: [
              { label: "Ночью взломали:", ok: "test server" },
              { label: "Время взлома:", ok: "midnight" }
            ],
            choices: [
              {
                makeText: (s0, s1) => `Only the ${s0} at ${s1}? Why is Vance panicking before Friday?`,
                followUp: true,
                mood: "calm",
                heat: 0,
                reply: "Same code! Both servers have the same hole, and Washington signs the defense contract on Friday. Vance already pulled Core access from three leads — including me."
              },
              {
                makeText: (s0, s1) => `A hack on the ${s0} at ${s1} — and you just left his polygraph. Did you fail?`,
                followUp: true,
                mood: "calm",
                heat: 0,
                reply: "Yeah, my pulse jumped — he pulled my Core access, same with two others! Both servers share the same code right before Friday's defense contract with Washington."
              },
              {
                makeText: (s0, s1) => `It's just the ${s0} at ${s1}. Tell Vance I'm skipping his polygraph today.`,
                followUp: false,
                mood: "sus",
                heat: 14,
                why: "резкий отказ от полиграфа перед коллегой",
                reply: "Whoa, keep your voice down! Both servers share the same code before Friday's Washington deal — he already suspended three leads, don't refuse him!"
              }
            ],
            slipReply: "Whoa, slow down! The Main Core is offline — they hit our test server at midnight! Man, that concussion really rattled you.",
            slipWhy: "перепутал детали ночного взлома перед коллегой"
          },
          {
            id: "shift",
            floor: 4,
            tag: "02 СМЕНА",
            chip: "locked · 8 PM",
            template: "Vance grilled me for twenty minutes about yesterday. He thinks someone {left it open}, but you and I worked on the test server, {locked the session}, and walked out together at {eight PM} — four hours before {midnight}.",
            shardGloss: {
              "left it open": "оставил открытым",
              "locked the session": "закрыли сессию",
              "eight PM": "8 вечера (20:00)",
              "midnight": "полночь (00:00)"
            },
            slots: [
              { label: "После работы на сервере мы:", ok: "locked the session" },
              { label: "Вышли вдвоём из здания в:", ok: "eight PM" }
            ],
            choices: [
              {
                makeText: (s0, s1) => `Right — we ${s0} and walked out at ${s1}. Our badges match.`,
                followUp: true,
                mood: "happy",
                heat: 0,
                reply: "Exactly! Both badges logged out at eight PM, so our alibi is solid. What wrecked my pulse was his surprise trap question."
              },
              {
                makeText: (s0, s1) => `We ${s0} and left at ${s1} — clean alibi. What actually made your pulse jump?`,
                followUp: true,
                mood: "calm",
                heat: 0,
                reply: "First Officer Cole rattled me at the door, then Vance hit me with a surprise trap question out of nowhere!"
              },
              {
                makeText: (s0, s1) => `My head's still spinning — glad you told him we ${s0} and left at ${s1}.`,
                followUp: false,
                mood: "happy",
                heat: 0,
                reply: "I've got your back, boss! Both badges logged out at eight — just watch out for his surprise trap question."
              }
            ],
            slipReply: "Hey, keep your voice down! Don't say that to Vance — we locked the session and walked out together at eight PM, remember?",
            slipWhy: "оговорился о вчерашней смене перед Кевином"
          },
          {
            id: "leads",
            floor: 6,
            tag: "03 ПОЛИГРАФ",
            chip: "last lead · breath",
            template: "Watch yourself up there. Vance suspended {three leads} when their pulse jumped, so you're the {last lead} left with Core access. Before his trap question, don't {rush your answer} — take a {slow deep breath}.",
            shardGloss: {
              "three leads": "трое ведущих",
              "last lead": "последний лид",
              "rush your answer": "торопить ответ",
              "slow deep breath": "медленный глубокий вдох"
            },
            slots: [
              { label: "С допуском к Ядру остался я —", ok: "last lead" },
              { label: "Перед ловушкой Вэнса нужен:", ok: "slow deep breath" }
            ],
            choices: [
              {
                makeText: (s0, s1) => (s0 === "last lead"
                  ? `Got it — I'm the last lead left. Take a ${s1} before his trap.`
                  : `Got it — ${s0} left. ${s1} before his trap.`),
                followUp: false,
                mood: "calm",
                heat: 0,
                reply: "Yeah, boss. Everything rides on you now before Friday's Washington review."
              },
              {
                makeText: (s0, s1) => (s0 === "last lead"
                  ? `So I'm the last lead left — he pulled three clearances over one pulse spike? Alright, ${s1}.`
                  : `So ${s0} left — and I should ${s1}?`),
                followUp: true,
                mood: "sus",
                heat: 0,
                reply: "Every single one! Friday's Washington review has Vance on edge — so stay calm and take that slow deep breath."
              },
              {
                makeText: (s0, s1) => (s0 === "last lead"
                  ? `A ${s1} won't stop Vance if he thinks the last lead is the mole.`
                  : `${s1} won't stop Vance if he suspects ${s0}.`),
                followUp: true,
                mood: "calm",
                heat: 0,
                reply: "He doesn't — you're the last lead he still trusts before Friday's Washington review. Just keep your pulse steady!"
              }
            ],
            slipReply: "No, man — don't rush your answer! Take a slow deep breath. The other three are out, you're the last lead left!",
            slipWhy: "растерялся на совете Кевина перед полиграфом"
          },
          {
            id: "cole",
            floor: 7,
            tag: "04 ДОСМОТР",
            chip: "old receipts",
            template: "Floor 7 — my stop, back to our AI Security lab. Quick warning: Officer Cole at the door checks {every pocket} — he even read my {old receipt} from last night! Put your {badge and keys} in the tray, and ditch anything {from last night}.",
            shardGloss: {
              "every pocket": "каждый карман",
              "old receipt": "старый чек",
              "badge and keys": "пропуск и ключи",
              "from last night": "за прошлую ночь"
            },
            slots: [
              { label: "Офицер Коул на входе читает:", ok: "old receipt" },
              { label: "До лотка нужно спрятать вещи:", ok: "from last night" }
            ],
            choices: [
              {
                makeText: (s0, s1) => (s0 === "old receipt"
                  ? `He reads old receipts ${s1}? Good catch — thanks, Kevin.`
                  : `He reads ${s0} ${s1}? Good catch — thanks, Kevin.`),
                followUp: false,
                mood: "happy",
                heat: 0,
                reply: "Anytime, boss! Ditch any weird receipt before the tray — good luck on Floor 8!"
              },
              {
                makeText: (s0, s1) => (s0 === "old receipt"
                  ? `Old receipts ${s1}? What is Cole even looking for?`
                  : `Checking ${s0} ${s1}? What is Cole looking for?`),
                followUp: true,
                mood: "calm",
                heat: 0,
                reply: "Everyone's timeline after eight PM! Ditch anything weird from last night before the tray — good luck up there, boss!"
              },
              {
                makeText: (s0, s1) => (s0 === "old receipt"
                  ? `Cole isn't checking my pockets for any old receipt ${s1}.`
                  : `Cole isn't touching my ${s0} ${s1}.`),
                followUp: false,
                mood: "sus",
                heat: 12,
                why: "нервная реакция на досмотр карманов перед коллегой",
                reply: "Easy, man! Badge and keys go in the tray — don't fight Cole or you're done. Ditch anything weird and good luck!"
              }
            ],
            slipReply: "No, badge and keys go in the tray! He reads old receipts — ditch anything weird from last night before you step up!",
            slipWhy: "перепутал предупреждение про досмотр Коула"
          }
        ];

        const cleanLine = (tpl) => String(tpl || "").replace(/\{([^}]+)\}/g, "$1");

        const INTRO_THOUGHT = "Главный корпус Rubicon. Никто не знает, что я потерял память — коллега рядом уверен, что я помню вчерашний вечер. Не спрашиваю в лоб: выхватываю ключевые английские слова из его речи и собираю картину до 8-го этажа.";
        const OUTRO_THOUGHT = "Картина сложилась: ночью изнутри взломали тестовый сервер, а вчера мы работали на нём, закрыли сессию и ушли с Кевином в восемь вечера. Трое остальных лидов отстранены — допуск к Ядру остался только у меня. Стоп… если Коул на входе читает даже старые чеки — мокрый чек на два кофе с девятого шоссе в час ночи меня похоронит!";

        const FLOOR_NAMES = {
          1: "ХОЛЛ",
          2: "ПОДЪЁМ",
          3: "ПОДЪЁМ",
          4: "ПОДЪЁМ",
          5: "ПОДЪЁМ",
          6: "ПОДЪЁМ",
          7: "AI SECURITY",
          8: "КАБИНЕТ ВЭНСА"
        };

        let autoNextTimer = null;
        let autoPaused = false;
        let liftMistakes = 0;
        let beatSlips = 0;
        let phase = "intro"; // "intro" | "transit" | "deduce" | "react" | "outro"
        let beatIdx = 0;
        let curFloor = 1;
        let moving = false;
        let alexMood = "calm"; // "calm" | "tense"
        let kevinMood = "calm"; // "calm" | "happy" | "sus"
        let kevinSpeaking = false;
        let kevinHere = true;
        let curBubble = "";
        let slipBanner = "";
        let slipFeedback = "";
        let wrongTimer = null;
        let lastAlexLine = "";
        let slotValues = [null, null];
        let activeSlot = 0;
        let wrongSlots = new Set();
        let solvedChips = {};
        let askedKeys = new Set();
        let floatingPool = [];
        let reactBusy = false;
        let beatLocked = false;
        let showKevinTr = false;
        let showBluffTr = false;
        let micToggleOn = false;
        let pttHandler = null;
        let dragShard = null;

        const clearAuto = () => { if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = null; } };
        const clearWrongTimer = () => { if (wrongTimer) { clearTimeout(wrongTimer); wrongTimer = null; } };
        const unbindVoice = () => { if (pttHandler) { PTT.unbind(pttHandler); Mic.abort(); pttHandler = null; } };
        const cleanup = () => {
          clearAuto();
          clearWrongTimer();
          unbindVoice();
          window.removeEventListener("keydown", onKey);
          host.ondragstart = null;
          host.ondragend = null;
          host.ondragover = null;
          host.ondragleave = null;
          host.ondrop = null;
        };
        Game.onLeave(() => { cleanup(); Voice.stop(); });

        const renderShardHTML = (beat) => {
          const used = new Set(slotValues.filter(Boolean));
          const allDone = !!(slotValues[0] && slotValues[1]);
          return beat.template.split(/(\{[^}]+\})/g).map((part) => {
            if (part.startsWith("{") && part.endsWith("}")) {
              const phrase = part.slice(1, -1);
              const isUsed = used.has(phrase);
              if (allDone && !isUsed) return enHTML(phrase);
              const gloss = beat.shardGloss && beat.shardGloss[phrase] ? beat.shardGloss[phrase] : "";
              return `<button type="button" class="rbp-shard ${isUsed ? "is-used" : ""} ${allDone ? "is-done" : ""}" draggable="${allDone || isUsed ? "false" : "true"}" data-shard="${esc(phrase)}" title="${esc(allDone || isUsed ? "Факт зафиксирован" : gloss ? `Кликни или перетащи влево (${gloss})` : "Кликни или перетащи в слот слева")}"><span>${esc(phrase)}</span>${showKevinTr && gloss ? `<em class="rbp-shard-ru">${esc(gloss)}</em>` : ""}</button>`;
            }
            return enHTML(part);
          }).join("");
        };

        const currentChoices = () => {
          const b = BEATS[beatIdx];
          if (!b || !slotValues[0] || !slotValues[1]) return [];
          return b.choices.map((c, idx) => ({
            idx,
            text: c.makeText(slotValues[0], slotValues[1]),
            followUp: !!c.followUp,
            mood: c.mood,
            heat: c.heat || 0,
            why: c.why || "",
            reply: c.reply
          }));
        };

        const syncVisuals = () => {
          const sceneEl = $(".rbp-split-scene", host);
          if (!sceneEl) return;
          sceneEl.classList.toggle("is-moving", moving);
          sceneEl.classList.toggle("is-empty", !kevinHere);
          sceneEl.classList.toggle("is-tense", alexMood === "tense");

          const alexKey = alexMood === "tense" ? "alexTense" : "alexCalm";
          const kevinKey = !kevinHere ? "rightEmpty" : kevinMood === "happy" ? "kevinHappy" : kevinMood === "sus" ? "kevinSus" : "kevinCalm";
          host.querySelectorAll(".rbp-split-img[data-side='left']").forEach((im) => {
            im.classList.toggle("is-on", im.dataset.frame === alexKey);
          });
          host.querySelectorAll(".rbp-split-img[data-side='right']").forEach((im) => {
            im.classList.toggle("is-on", im.dataset.frame === kevinKey);
          });

          const fNum = $(".rbp-ticker-num", host);
          if (fNum) fNum.textContent = `${String(curFloor).padStart(2, "0")} / 08`;
          const fLbl = $(".rbp-ticker-lbl", host);
          if (fLbl) fLbl.textContent = FLOOR_NAMES[curFloor] || `ЭТАЖ ${curFloor}`;
          const spk = $(".rbp-kevin-spk", host);
          if (spk) spk.classList.toggle("is-speaking", kevinSpeaking);
        };

        const renderUI = () => {
          if (tok.dead) return;
          const b = BEATS[beatIdx];

          // 4 микро-точки прогресса прямо внутри табло этажей (никаких лишних панелей сверху!)
          const dotsEl = $(".rbp-ticker-dots", host);
          if (dotsEl) {
            dotsEl.innerHTML = BEATS.map((bt, i) => {
              const done = !!solvedChips[bt.id];
              const isCur = phase !== "intro" && phase !== "outro" && i === beatIdx && !done;
              return `<i class="${done ? "is-done" : isCur ? "is-cur" : ""}" title="${esc(done ? solvedChips[bt.id] : bt.tag)}"></i>`;
            }).join("");
          }

          // Левая (на ПК) / Нижняя (на телефоне) бесрамочная зона Алекса
          const alexPane = $(".rbp-alex-pane", host);
          if (alexPane) {
            if (phase === "intro") {
              alexPane.innerHTML = `
                <div class="rbp-a-plate">
                  <span class="rbp-a-name">ALEX FROST</span>
                  <span class="rbp-a-line"></span>
                  <button type="button" class="rbp-ghost-ctl" data-act="replayIntro" title="Прослушать мысль">🔊</button>
                </div>
                <p class="rbp-alex-thought">${esc(INTRO_THOUGHT)}</p>
                <div class="rbp-a-foot">
                  <button type="button" class="btn primary rbp-split-cta" data-act="startLift">▲ Поехать на 8-й этаж</button>
                </div>`;
            } else if (phase === "transit") {
              alexPane.innerHTML = `
                <div class="rbp-pane-transit">
                  <span>▲ Поднимаемся · этаж ${curFloor} / 08</span>
                </div>`;
            } else if (phase === "deduce" && b) {
              const bothFilled = !!(slotValues[0] && slotValues[1]);
              const opts = bothFilled ? currentChoices() : [];
              alexPane.innerHTML = bothFilled ? `
                <div class="rbp-a-plate">
                  <span class="rbp-a-name">ALEX</span>
                  <span class="rbp-a-line"></span>
                  <span class="rbp-picked-tags">${esc(slotValues[0])} · ${esc(slotValues[1])}</span>
                </div>

                <div class="rbp-split-choices">
                  ${opts.map((c, idx) => {
                    const tr = ruLine(c.text);
                    return `
                      <div class="rbp-split-opt" data-pick="${idx}">
                        <div class="rbp-split-opt-in">
                          <button type="button" class="rbp-opt-num" data-pick="${idx}" title="Сказать вариант ${idx + 1}">0${idx + 1}</button>
                          <div class="rbp-split-obody">
                            <span class="english">${enHTML(c.text)}</span>
                            ${showBluffTr && tr ? `<small>${esc(tr)}</small>` : ""}
                          </div>
                          <button type="button" class="rbp-opt-arr" data-pick="${idx}" title="Сказать эту фразу">▶</button>
                        </div>
                      </div>`;
                  }).join("")}
                </div>

                <div class="rbp-a-foot">
                  ${Mic.supported()
                    ? `<button type="button" class="rbp-ghost-mic ${micToggleOn ? "is-live" : ""}" data-act="holdMic">${micToggleOn ? "🔴 Слушаю… нажми ещё раз" : "🎤 Сказать голосом (+XP)"}</button>`
                    : `<span></span>`}
                  <button type="button" class="rbp-ghost-ctl ${showBluffTr ? "on" : ""}" data-act="toggleBluffTr">🇷🇺 ${showBluffTr ? "Скрыть" : "Перевод"}</button>
                </div>` : `
                <div class="rbp-a-plate">
                  <span class="rbp-a-name">ALEX · ЗАФИКСИРУЙ ФАКТЫ</span>
                  <span class="rbp-a-line"></span>
                </div>
                ${slipFeedback ? `<p class="rbp-slip-warn" role="status">⚠ ${esc(slipFeedback)}</p>` : ""}
                <div class="rbp-ded-slots">
                  ${b.slots.map((sl, idx) => {
                    const val = slotValues[idx];
                    const isAct = activeSlot === idx && !val;
                    const isWrong = wrongSlots.has(idx);
                    return `
                      <div class="rbp-ded-row ${val ? "is-filled" : ""} ${isAct ? "is-active" : ""} ${isWrong ? "is-wrong" : ""}">
                        <div class="rbp-ded-row-in">
                          <span class="rbp-ded-num">0${idx + 1}</span>
                          <span class="rbp-ded-lbl">${esc(sl.label)}</span>
                          <button type="button" class="rbp-slot ${val ? "is-filled" : ""} ${isAct ? "is-active" : ""} ${isWrong ? "is-wrong" : ""}" data-slot="${idx}">
                            ${val
                              ? `<span class="rbp-slot-val">✓ ${esc(val)}</span>`
                              : `<span class="rbp-slot-ph">выбери слово у Кевина</span>`}
                          </button>
                        </div>
                      </div>`;
                  }).join("")}
                </div>`;
            } else if (phase === "react") {
              const nextFl = beatIdx < BEATS.length - 1 ? BEATS[beatIdx + 1].floor : 8;
              const visibleFloats = floatingPool.slice(0, 2);
              alexPane.innerHTML = `
                <div class="rbp-a-plate is-ok">
                  <span class="rbp-a-name">ALEX</span>
                  <span class="rbp-a-line"></span>
                </div>
                <p class="rbp-alex-spoken english">${enHTML(lastAlexLine)}</p>
                ${visibleFloats.length ? `
                  <div class="rbp-float-wrap">
                    <div class="rbp-float-head">
                      <span>↩ МОЖНО ДОСПРОСИТЬ, ПОКА ЕДЕМ</span>
                      <button type="button" class="rbp-ghost-ctl ${showBluffTr ? "on" : ""}" data-act="toggleBluffTr">🇷🇺 ${showBluffTr ? "Скрыть" : "Перевод"}</button>
                    </div>
                    <div class="rbp-float-list">
                      ${visibleFloats.map((fq, fi) => {
                        const tr = ruLine(fq.text);
                        return `
                          <div class="rbp-split-opt rbp-float-opt ${reactBusy ? "is-disabled" : ""}" data-float="${fi}">
                            <div class="rbp-split-opt-in">
                              <button type="button" class="rbp-opt-num" data-float="${fi}" title="Доспросить Кевина">↩</button>
                              <div class="rbp-split-obody">
                                <span class="english">${enHTML(fq.text)}</span>
                                ${showBluffTr && tr ? `<small>${esc(tr)}</small>` : ""}
                              </div>
                              <button type="button" class="rbp-opt-arr" data-float="${fi}" title="Задать вопрос">▶</button>
                            </div>
                          </div>`;
                      }).join("")}
                    </div>
                  </div>` : ""}
                <div class="rbp-a-foot">
                  <button type="button" class="btn primary rbp-split-cta" data-act="continueNow">▲ На ${nextFl}-й этаж →</button>
                </div>`;
            } else if (phase === "outro") {
              alexPane.innerHTML = `
                <div class="rbp-a-plate is-ok">
                  <span class="rbp-a-name">ЭТАЖ 08 · ДОСМОТР</span>
                  <span class="rbp-a-line"></span>
                  <button type="button" class="rbp-ghost-ctl" data-act="replayOutro" title="Прослушать">🔊</button>
                </div>
                <p class="rbp-alex-thought">${esc(OUTRO_THOUGHT)}</p>
                <div class="rbp-a-foot">
                  <button type="button" class="btn primary rbp-split-cta" data-act="finishLift">Выйти к посту досмотра →</button>
                </div>`;
            }
          }

          // Правая (на ПК) / Верхняя (на телефоне) бесрамочная зона Кевина — 1-в-1 Концепт 6
          const kevinPane = $(".rbp-kevin-pane", host);
          if (kevinPane) {
            if (phase === "intro") {
              kevinPane.innerHTML = `
                <div class="rbp-k-plate">
                  <span class="rbp-kevin-spk"><b>KEVIN</b></span>
                  <span class="rbp-k-line"></span>
                  <span class="rbp-k-sub">AI SECURITY · FL 7</span>
                </div>
                <p class="rbp-kevin-note">Только что вышел с полиграфа Вэнса. Уверен, что ты помнишь вчерашнюю смену.</p>`;
            } else if (phase === "transit") {
              kevinPane.innerHTML = `
                <div class="rbp-pane-transit is-amber">
                  <span>${kevinHere ? "Кевин смотрит на табло этажей…" : "Лифт подходит к 8-му этажу…"}</span>
                </div>`;
            } else if (phase === "deduce" && b) {
              const mainPlain = cleanLine(b.template);
              const mainRu = ruLine(mainPlain);
              const slipRu = slipBanner ? ruLine(slipBanner) : "";
              kevinPane.innerHTML = `
                <div class="rbp-k-plate">
                  <span class="rbp-kevin-spk ${kevinSpeaking ? "is-speaking" : ""}">
                    <span class="rb-eq" aria-hidden="true"><i></i><i></i><i></i></span>
                    <b>KEVIN</b>
                  </span>
                  <span class="rbp-k-line"></span>
                  <button type="button" class="rbp-ghost-ctl" data-act="slowKevin" title="Медленнее">0.8×</button>
                  ${mainRu ? `<button type="button" class="rbp-ghost-ctl ${showKevinTr ? "on" : ""}" data-act="toggleTrKevin">🇷🇺 ${showKevinTr ? "Скрыть" : "Перевод"}</button>` : ""}
                </div>
                ${slipBanner ? `
                  <div class="rbp-slip-line" role="status">
                    <span class="rbp-slip-tag">⚠ НАСТОРОЖИЛСЯ</span>
                    <span class="english">“${enHTML(slipBanner)}”</span>
                    ${showKevinTr && slipRu ? `<small>${esc(slipRu)}</small>` : ""}
                  </div>` : ""}
                <p class="rbp-kevin-en english">${renderShardHTML(b)}</p>
                ${showKevinTr && mainRu ? `<p class="rbp-lift-ru">${esc(mainRu)}</p>` : ""}`;
            } else if (phase === "react") {
              const reactRu = curBubble ? ruLine(curBubble) : "";
              kevinPane.innerHTML = `
                <div class="rbp-k-plate">
                  <span class="rbp-kevin-spk ${kevinSpeaking ? "is-speaking" : ""}">
                    <span class="rb-eq" aria-hidden="true"><i></i><i></i><i></i></span>
                    <b>KEVIN</b>
                  </span>
                  <span class="rbp-k-line"></span>
                  <button type="button" class="rbp-ghost-ctl" data-act="slowKevin" title="Медленнее">0.8×</button>
                  ${reactRu ? `<button type="button" class="rbp-ghost-ctl ${showKevinTr ? "on" : ""}" data-act="toggleTrKevin">🇷🇺 ${showKevinTr ? "Скрыть" : "Перевод"}</button>` : ""}
                </div>
                <p class="rbp-kevin-en english">${enHTML(curBubble)}</p>
                ${showKevinTr && reactRu ? `<p class="rbp-lift-ru">${esc(reactRu)}</p>` : ""}`;
            } else if (phase === "outro") {
              kevinPane.innerHTML = `
                <div class="rbp-k-plate">
                  <span class="rbp-kevin-spk"><b>ЭТАЖ 07 ПРОЙДЕН</b></span>
                  <span class="rbp-k-line"></span>
                </div>
                <p class="rbp-kevin-note">Кевин вышел в лабораторию. В кармане куртки — мокрый чек на два кофе с Шоссе 9 (01:15).</p>`;
            }
          }

          syncVisuals();
        };

        const mountScene = () => {
          host.innerHTML = `
            <section class="rbp-split-scene">
              <div class="rbp-split-left">
                <div class="rbp-split-art-left">
                  <img class="rbp-split-img is-on" data-side="left" data-frame="alexCalm" src="${FRAMES.alexCalm}" alt="Alex Frost">
                  <img class="rbp-split-img" data-side="left" data-frame="alexTense" src="${FRAMES.alexTense}" alt="">
                </div>
              </div>

              <div class="rbp-split-right">
                <div class="rbp-split-art-right">
                  <img class="rbp-split-img is-on" data-side="right" data-frame="kevinCalm" src="${FRAMES.kevinCalm}" alt="Kevin Brooks">
                  <img class="rbp-split-img" data-side="right" data-frame="kevinHappy" src="${FRAMES.kevinHappy}" alt="">
                  <img class="rbp-split-img" data-side="right" data-frame="kevinSus" src="${FRAMES.kevinSus}" alt="">
                  <img class="rbp-split-img" data-side="right" data-frame="rightEmpty" src="${FRAMES.rightEmpty}" alt="">
                </div>
              </div>

              <div class="rbp-lift-shaft" aria-hidden="true"><i></i><i></i></div>

              <svg class="rbp-split-seam-svg is-desk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <line x1="54" y1="0" x2="44" y2="100" class="rbp-seam-glow" />
                <line x1="54" y1="0" x2="44" y2="100" class="rbp-seam-core" />
              </svg>

              <svg class="rbp-split-seam-svg is-mob" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <line x1="0" y1="49" x2="100" y2="45" class="rbp-seam-glow" />
                <line x1="0" y1="49" x2="100" y2="45" class="rbp-seam-core" />
              </svg>

              <div class="rbp-seam-ticker" role="status" aria-live="polite">
                <div class="rbp-ticker-in">
                  <span class="rbp-ticker-main"><em class="rbp-led-arr">▲</em><b class="rbp-ticker-num">01 / 08</b></span>
                  <span class="rbp-ticker-lbl">ХОЛЛ</span>
                  <div class="rbp-ticker-dots" aria-hidden="true"></div>
                </div>
              </div>

              <div class="rbp-alex-pane"></div>
              <div class="rbp-kevin-pane"></div>
            </section>`;
          renderUI();
        };

        const rejectWrongShard = (targetIdx, phrase, isWrongSlotOnly = false) => {
          const b = BEATS[beatIdx];
          if (!b || tok.dead) return;
          beatSlips += 1;
          liftMistakes += 1;
          wrongSlots.clear();
          wrongSlots.add(targetIdx);
          alexMood = "tense";
          kevinMood = "sus";
          slipFeedback = isWrongSlotOnly
            ? `«${phrase}» — верный факт, но не для этого пункта.`
            : `«${phrase}» не подходит — прислушайся внимательнее к словам Кевина!`;
          Heat.add(8, b.slipWhy || "перепутал деталь в разговоре с Кевином");
          renderUI();

          if (Heat.over()) {
            cleanup();
            Voice.stop();
            host.onclick = null;
            resolve({ fail: "Засветка 100. Ты слишком часто путался в деталях вчерашнего дня — Кевин заподозрил неладное и предупредил охрану." });
            return;
          }

          clearWrongTimer();
          wrongTimer = setTimeout(() => {
            if (tok.dead) return;
            wrongSlots.clear();
            alexMood = "calm";
            if (phase === "deduce") kevinMood = "calm";
            renderUI();
          }, 1500);
        };

        const placeShardInSlot = (phrase, targetIdx) => {
          if (phase !== "deduce" || beatLocked || !phrase || (slotValues[0] && slotValues[1])) return;
          const b = BEATS[beatIdx];
          if (!b) return;
          const idx = (targetIdx === 0 || targetIdx === 1) ? targetIdx : (slotValues[0] ? (slotValues[1] ? activeSlot : 1) : 0);

          if (phrase !== b.slots[idx].ok) {
            const other = idx === 0 ? 1 : 0;
            rejectWrongShard(idx, phrase, phrase === b.slots[other].ok);
            return;
          }

          slotValues[idx] = phrase;
          wrongSlots.delete(idx);
          slipFeedback = "";
          alexMood = "calm";
          kevinMood = "calm";
          if (!slotValues[0]) activeSlot = 0;
          else if (!slotValues[1]) activeSlot = 1;
          else activeSlot = idx;
          Sound.sfx(slotValues[0] && slotValues[1] ? "ok" : "pop");
          renderUI();
        };

        const clickShard = (phrase) => {
          if (phase !== "deduce" || beatLocked || !phrase || (slotValues[0] && slotValues[1])) return;
          const b = BEATS[beatIdx];
          if (!b) return;
          // Если слово уже зафиксировано в слоте — ничего не сбрасываем, оно уже верное
          if (slotValues.includes(phrase)) return;

          // Автоматически подставляем верное слово в его правильный пустой слот
          if (!slotValues[activeSlot] && phrase === b.slots[activeSlot].ok) {
            placeShardInSlot(phrase, activeSlot);
            return;
          }
          const matchIdx = b.slots.findIndex((sl, i) => !slotValues[i] && sl.ok === phrase);
          if (matchIdx !== -1) {
            placeShardInSlot(phrase, matchIdx);
            return;
          }

          // Слово-ловушка → сразу отбрасываем с засветкой!
          const focusIdx = !slotValues[activeSlot] ? activeSlot : (!slotValues[0] ? 0 : 1);
          rejectWrongShard(focusIdx, phrase, false);
        };

        const glideToFloor = async (targetFloor) => {
          if (tok.dead) return;
          moving = true;
          phase = "transit";
          renderUI();
          const steps = Math.max(1, targetFloor - curFloor);
          for (let s = 1; s <= steps; s++) {
            await sleep(steps > 1 ? 340 : 460);
            if (tok.dead) return;
            curFloor += 1;
            Sound.sfx("tick");
            syncVisuals();
            const trEl = $(".rbp-alex-pane .rbp-pane-transit span", host);
            if (trEl) trEl.textContent = `▲ Поднимаемся · этаж ${curFloor} из 8`;
          }
          moving = false;
          syncVisuals();
        };

        const speakKevin = async (line, slow = false) => {
          curBubble = line;
          kevinSpeaking = true;
          renderUI();
          await Voice.sayAsync(line, { who: "kevin", rate: studioRate(slow ? 0.8 : 1) });
          kevinSpeaking = false;
          if (!tok.dead) syncVisuals();
        };

        const advanceAfterReact = async () => {
          if (tok.dead || phase !== "react") return;
          clearAuto();
          Voice.stop();
          if (beatIdx < BEATS.length - 1) {
            await startBeat(beatIdx + 1);
          } else {
            // Кевин выходит на 7-м этаже → пустая кабина справа едет на 8-й этаж
            phase = "transit";
            curBubble = "";
            Sound.sfx("ding");
            kevinHere = false;
            renderUI();
            await sleep(560);
            if (tok.dead) return;
            await glideToFloor(8);
            if (tok.dead) return;
            Sound.sfx("ding");
            phase = "outro";
            state.flags.rbAuroraKnown = true;
            if (liftMistakes === 0 && (state.heat || 0) > 0) {
              Heat.add(-8);
              UI.toast("<b>Безупречная выдержка</b> · Ты собрал картину без единой оговорки", "ok", 3200);
            }
            Notes.add({ kind: "heard", src: "talk", time: "08:55", text: "Из разговора с Кевином в лифте: ночью в 00:00 изнутри взломали тестовый сервер (Главное ядро офлайн, но код общий перед пятничным контрактом с Вашингтоном). Вчера мы работали на тестовом сервере, закрыли сессию и ушли вдвоём в 8:00 PM. Троих лидов отстранили — допуск к Ядру остался только у меня. Коул на входе читает даже старые чеки, а перед ловушкой Вэнса нужен глубокий вдох." });
            Store.save();
            renderUI();
            sayMind(OUTRO_THOUGHT, { force: true });
          }
        };

        const submitBluff = async (choiceIdx = 0, viaVoice = false) => {
          if (beatLocked || phase !== "deduce" || tok.dead) return;
          const b = BEATS[beatIdx];
          if (!b || !slotValues[0] || !slotValues[1]) return;
          const opts = currentChoices();
          const chosen = opts[choiceIdx] || opts[0];
          if (!chosen) return;

          const ok0 = slotValues[0] === b.slots[0].ok;
          const ok1 = slotValues[1] === b.slots[1].ok;

          beatLocked = true;
          micToggleOn = false;
          unbindVoice();
          Voice.stop();

          if (ok0 && ok1) {
            const st = Mission.stats(1);
            st.beats += 1;
            st.need += 1;

            lastAlexLine = chosen.text;
            solvedChips[b.id] = b.chip;
            alexMood = chosen.heat ? "tense" : "calm";
            kevinMood = chosen.mood || "calm";
            slipBanner = "";
            wrongSlots.clear();

            if (!chosen.heat) {
              st.got += 1;
              if (beatSlips === 0) st.first += 1;
              Phrases.detect(chosen.text);
              Juice.hit($(".rbp-alex-pane", host) || host, { first: beatSlips === 0, voice: viaVoice, base: 12 });
            } else {
              liftMistakes += 1;
              Heat.add(chosen.heat, chosen.why || "рискованная реплика в лифте");
            }

            if (beatIdx === 1) {
              Dossier.set("kevin", "role", "Ведущий инженер моего отдела (AI Security, 7 этаж)");
              Dossier.set("kevin", "note", "Его и ещё двоих отстранили после полиграфа; подтвердил, что вчера мы закрыли сессию и ушли вместе в 20:00");
              Clues.add("auroraAlibi");
            }
            Store.save();

            // Добавляем неспрошенные логичные вопросы этого такта в «плавающий» пул (чтобы не терялись!)
            askedKeys.add(`${beatIdx}:${choiceIdx}`);
            const newFloats = [];
            opts.forEach((o, i) => {
              const key = `${beatIdx}:${i}`;
              if (i !== choiceIdx && o.followUp && !askedKeys.has(key) && !floatingPool.some((f) => f.key === key)) {
                newFloats.push({ key, text: o.text, mood: o.mood, reply: o.reply });
              }
            });
            if (newFloats.length) {
              // Свежий вопрос этого этажа — первым, прошлый переплывший — следом (макс. 2 на экране)
              floatingPool = [...newFloats, ...floatingPool].slice(0, 3);
            }

            phase = "react";
            reactBusy = true;
            autoPaused = false;
            await speakKevin(chosen.reply, false);
            reactBusy = false;
            if (tok.dead) return;
            renderUI();

            if (Heat.over()) {
              cleanup();
              Voice.stop();
              host.onclick = null;
              resolve({ fail: "Засветка 100. Слишком много опасных оговорок в лифте — Кевин насторожился и предупредил охрану на 8-м этаже." });
              return;
            }

            // Без принудительного автоперехода: игрок спокойно дочитывает Кевина, переводит слова или жмёт «На N-й этаж →»
            clearAuto();
          } else {
            // Оговорка по фактам — живая реакция Кевина без сброса сцены!
            beatSlips += 1;
            liftMistakes += 1;
            wrongSlots.clear();
            if (!ok0) wrongSlots.add(0);
            if (!ok1) wrongSlots.add(1);
            alexMood = "tense";
            kevinMood = "sus";
            slipBanner = b.slipReply;
            Heat.add(10, b.slipWhy || "оговорка в лифте");

            if (Heat.over()) {
              cleanup();
              Voice.stop();
              host.onclick = null;
              resolve({ fail: "Засветка 100. Слишком много оговорок в лифте — Кевин понял, что с тобой что-то не так, и предупредил службу безопасности." });
              return;
            }

            await speakKevin(b.slipReply, false);
            if (tok.dead) return;
            beatLocked = false;
            curBubble = cleanLine(b.template);
            bindMicForBeat();
            renderUI();
          }
        };

        const askFloatingQuestion = async (floatIdx) => {
          if (tok.dead || phase !== "react" || reactBusy) return;
          const fq = floatingPool[floatIdx];
          if (!fq) return;
          clearAuto();
          Voice.stop();
          reactBusy = true;
          askedKeys.add(fq.key);
          floatingPool = floatingPool.filter((_, i) => i !== floatIdx);
          lastAlexLine = fq.text;
          alexMood = "calm";
          kevinMood = fq.mood || "calm";
          Phrases.detect(fq.text);
          Juice.xp(6, $(".rbp-alex-pane", host) || host, "уточнил деталь");
          Sound.sfx("pop");
          await speakKevin(fq.reply, false);
          reactBusy = false;
          if (tok.dead) return;
          renderUI();
        };

        const bindMicForBeat = () => {
          if (!Mic.supported()) return;
          unbindVoice();
          pttHandler = {
            start() {
              if (beatLocked || phase !== "deduce") return;
              Voice.stop();
              Sound.sfx("ptt-on");
              Mic.start();
              host.classList.add("rb-mic-on");
            },
            async end() {
              host.classList.remove("rb-mic-on");
              Sound.sfx("ptt-off");
              const said = norm(await Mic.stop());
              if (!said || beatLocked || phase !== "deduce") return;
              const opts = currentChoices();
              if (!opts.length) return;
              const sw = new Set(said.split(" "));
              let best = -1;
              let bestScore = 0;
              opts.forEach((c, i) => {
                const ws = norm(c.text).split(" ").filter(Boolean);
                const s = ws.length ? ws.filter((w) => sw.has(w)).length / ws.length : 0;
                if (s > bestScore) { bestScore = s; best = i; }
              });
              if (bestScore >= 0.34 && best >= 0) {
                submitBluff(best, true);
              } else {
                UI.toast("Не расслышал фразу целиком — повтори чётче или кликни один из ответов 01–03.", "info", 2800);
              }
            }
          };
          PTT.bind(pttHandler);
        };

        const startBeat = async (idx) => {
          if (tok.dead) return;
          beatIdx = idx;
          beatLocked = false;
          beatSlips = 0;
          micToggleOn = false;
          showKevinTr = false;
          showBluffTr = false;
          alexMood = "calm";
          kevinMood = "calm";
          slipBanner = "";
          slipFeedback = "";
          slotValues = [null, null];
          activeSlot = 0;
          wrongSlots.clear();

          const b = BEATS[idx];
          if (curFloor < b.floor) {
            await glideToFloor(b.floor);
            if (tok.dead) return;
          }

          phase = "deduce";
          await speakKevin(cleanLine(b.template), false);
          if (tok.dead || beatLocked) return;
          bindMicForBeat();
        };

        const startLiftRide = async () => {
          if (phase !== "intro" || tok.dead) return;
          Voice.stop();
          Sound.sfx("ding");
          await startBeat(0);
        };

        const finishLiftRide = () => {
          cleanup();
          Voice.stop();
          host.onclick = null;
          resolve();
        };

        const onKey = (e) => {
          if (tok.dead || Game.paused || !$("#modal").hidden) return;
          const a = document.activeElement;
          if (a && ["INPUT", "TEXTAREA", "SELECT"].includes(a.tagName)) return;
          if (phase === "deduce" && !beatLocked && slotValues[0] && slotValues[1] && /^[1-3]$/.test(e.key)) {
            e.preventDefault();
            submitBluff(Number(e.key) - 1, false);
          } else if (e.key === "Enter") {
            if (phase === "intro") { e.preventDefault(); startLiftRide(); }
            else if (phase === "react") { e.preventDefault(); advanceAfterReact(); }
            else if (phase === "outro") { e.preventDefault(); finishLiftRide(); }
          }
        };
        window.addEventListener("keydown", onKey);

        // Drag & Drop поддержка для осколков из речи Кевина в слоты Алекса
        host.ondragstart = (e) => {
          const sh = e.target.closest("[data-shard]");
          if (!sh || phase !== "deduce" || beatLocked) return;
          dragShard = sh.dataset.shard;
          try { e.dataTransfer.setData("text/plain", dragShard); e.dataTransfer.effectAllowed = "copyMove"; } catch (_) {}
          const scEl = $(".rbp-split-scene", host);
          if (scEl) scEl.classList.add("is-dragging");
        };
        host.ondragend = () => {
          dragShard = null;
          const scEl = $(".rbp-split-scene", host);
          if (scEl) scEl.classList.remove("is-dragging");
          host.querySelectorAll(".rbp-slot.is-over").forEach((el) => el.classList.remove("is-over"));
        };
        host.ondragover = (e) => {
          const sl = e.target.closest("[data-slot]");
          if (!sl || phase !== "deduce" || beatLocked) return;
          e.preventDefault();
          sl.classList.add("is-over");
        };
        host.ondragleave = (e) => {
          const sl = e.target.closest("[data-slot]");
          if (sl) sl.classList.remove("is-over");
        };
        host.ondrop = (e) => {
          const sl = e.target.closest("[data-slot]");
          if (!sl || phase !== "deduce" || beatLocked) return;
          e.preventDefault();
          sl.classList.remove("is-over");
          const phrase = dragShard || (e.dataTransfer ? e.dataTransfer.getData("text/plain") : "");
          if (phrase) placeShardInSlot(phrase, Number(sl.dataset.slot));
        };

        host.onclick = async (e) => {
          if (tok.dead) return;
          if (e.target.closest(".w")) {
            if (phase === "react") { autoPaused = true; clearAuto(); }
            return;
          }
          const shardBtn = e.target.closest("[data-shard]");
          if (shardBtn && phase === "deduce" && !beatLocked) {
            clickShard(shardBtn.dataset.shard);
            return;
          }
          const slotBtn = e.target.closest("[data-slot]");
          if (slotBtn && phase === "deduce" && !beatLocked) {
            const idx = Number(slotBtn.dataset.slot);
            if (!slotValues[idx]) {
              activeSlot = idx;
              renderUI();
            }
            return;
          }
          const floatBtn = e.target.closest("[data-float]");
          if (floatBtn && phase === "react" && !reactBusy) {
            askFloatingQuestion(Number(floatBtn.dataset.float));
            return;
          }
          const pickBtn = e.target.closest("[data-pick]");
          if (pickBtn && phase === "deduce" && !beatLocked) {
            submitBluff(Number(pickBtn.dataset.pick), false);
            return;
          }
          const actBtn = e.target.closest("[data-act]");
          if (!actBtn) return;
          const act = actBtn.dataset.act;

          if (act === "slowKevin") {
            const lineToSay = phase === "react" ? curBubble : (BEATS[beatIdx] ? cleanLine(BEATS[beatIdx].template) : curBubble);
            if (!lineToSay) return;
            if (phase === "react") { autoPaused = true; clearAuto(); }
            kevinSpeaking = true;
            syncVisuals();
            await Voice.sayAsync(lineToSay, { who: "kevin", rate: studioRate(0.8) });
            kevinSpeaking = false;
            if (!tok.dead) syncVisuals();
          } else if (act === "replayIntro") {
            sayMind(INTRO_THOUGHT, { force: true });
          } else if (act === "replayOutro") {
            sayMind(OUTRO_THOUGHT, { force: true });
          } else if (act === "toggleTrKevin") {
            if (phase === "react") { autoPaused = true; clearAuto(); }
            showKevinTr = !showKevinTr;
            Sound.sfx("click");
            renderUI();
          } else if (act === "toggleBluffTr") {
            showBluffTr = !showBluffTr;
            Sound.sfx("click");
            renderUI();
          } else if (act === "submitBluff" && phase === "deduce" && !beatLocked) {
            submitBluff(false);
          } else if (act === "continueNow" && phase === "react") {
            advanceAfterReact();
          } else if (act === "holdMic" && pttHandler && phase === "deduce" && !beatLocked) {
            if (!micToggleOn) {
              micToggleOn = true;
              renderUI();
              pttHandler.start();
            } else {
              micToggleOn = false;
              renderUI();
              pttHandler.end();
            }
          } else if (act === "startLift" && phase === "intro") {
            startLiftRide();
          } else if (act === "finishLift") {
            finishLiftRide();
          }
        };

        mountScene();
        sayMind(INTRO_THOUGHT, { force: true });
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
        let pocketMistakes = 0;

        const POCKET_TILES = [
          { en: "Yes,", ru: "да," },
          { en: "my pockets", ru: "мои карманы" },
          { en: "are empty.", ru: "пусты" },
          { en: "I hid a receipt.", ru: "я спрятал чек", trap: true }
        ];

        const destroyReply = () => { if (reply) { reply.destroy(); reply = null; } tbInst = null; };
        const clearTb = () => { tbPicked = []; if (tbInst) tbInst.clear(); };
        const triggerPocketFail = () => {
          destroyReply();
          Voice.stop();
          host.onclick = null;
          resolve({ fail: "Засветка 100. Офицер Коул на посту досмотра заблокировал пропуск Level 4 и вызвал Артура Вэнса." });
        };
        Game.onLeave(() => { destroyReply(); Voice.stop(); });

        const checkSortingReady = async () => {
          const safeInTray = where.badge === "tray" && where.phone === "tray" && where.keys === "tray";
          const receiptInTray = where.receipt === "tray";
          const receiptTrashed = where.receipt === "trash";

          if (receiptInTray) {
            pocketMistakes += 1;
            Heat.add(16, "выложил чек на два кофе в лоток охраны");
            if (Heat.over()) return triggerPocketFail();
            tipMsg = "⚠️ ВНИМАНИЕ: ты положил в лоток чек на 2 кофе в 01:15 ночи! По карте в машине ты был один — забери чек из лотка и скинь в урну!";
            tipKind = "warn";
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
            pocketMistakes += 1;
            Heat.add(14, "русская речь на посту досмотра");
            const burned = Heat.over();
            if (burned) {
              stage = "failed";
              destroyReply();
            }
            guardLine = "Sorry, sir? English only at the checkpoint.";
            tipMsg = "Ответь охраннику по-английски, например: Yes, my pockets are empty.";
            tipKind = "warn";
            clearTb();
            renderReplyMsg();
            await Voice.sayAsync(guardLine, { who: "guard", rate: studioRate(1) });
            if (!tok.dead && burned) return triggerPocketFail();
            return;
          }
          const t = norm(txt);
          const bad = /\b(receipt|trash|hid|hiding|spy|russian)\b/.test(t);
          if (bad) {
            pocketMistakes += 1;
            Heat.add(24, "опасная оговорка на посту досмотра");
            if (Heat.over()) return triggerPocketFail();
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
          if (pocketMistakes === 0 && (state.heat || 0) > 0) {
            Heat.add(-6);
          }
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
          const gBadge = $(".rb-guard-badge", host);
          if (gBadge) {
            const isSus = tipKind === "warn";
            gBadge.classList.toggle("is-sus", isSus);
            const gImg = $("img", gBadge);
            if (gImg) gImg.src = isSus ? "art/rubicon/p-cole-sus.jpg?v=10" : "art/rubicon/p-cole-calm.jpg?v=10";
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
          const coleSus = tipKind === "warn";
          const coleImg = coleSus ? "art/rubicon/p-cole-sus.jpg?v=10" : "art/rubicon/p-cole-calm.jpg?v=10";

          host.innerHTML = `
            <section class="rb-wake-wrap">
              <article class="rb-pocket-card">
                <header class="rb-pocket-head">
                  <div class="rb-guard-badge ${coleSus ? "is-sus" : ""}"><img src="${coleImg}" alt="Officer Cole"></div>
                  <div class="rb-guard-speech">
                    <div class="rb-cab-bhead">
                      <strong>${enHTML("Officer Cole · Security Checkpoint (Floor 8)")}</strong>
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
                        <h4>📥 Лоток досмотра · ${enHTML("Security Tray")}</h4>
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
                          <span>✓ Скомкано на дне стаканчика: <b class="english">${enHTML(it.name)}</b></span>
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
            kicker: "КАЛИБРОВКА 1 / 6 · ПРОТОКОЛ ДОПРОСА",
            say: "Sit down, Alex. Finger on the sensor. Standard protocol before we start: did you take any alcohol, drugs, or unprescribed medication in the last twenty-four hours?",
            thought: "Стандартный вопрос перед любым полиграфом. Ничего запрещённого я не помню — отвечаю спокойно и прямо.",
            hint: "Обязательный вопрос калибровки полиграфа. Спокойно ответь отрицанием: No, nothing at all.",
            model: "No, nothing at all.",
            tiles: [
              { en: "No,", ru: "нет," },
              { en: "nothing at all.", ru: "вообще ничего" },
              { en: "Yes, a secret pill.", ru: "да, секретную таблетку", trap: true },
              { en: "I forgot everything.", ru: "я всё забыл", trap: true }
            ],
            needBreath: false,
            check(t) {
              if (/\b(pill|drug|alcohol|vodka|drunk)\b/.test(t) && !/\b(no|nothing|never|didn t|did not)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ Не выдумывай лишнего на полиграфе! Ответь просто и спокойно: No, nothing at all.",
                  heat: 22,
                  ask: "Standard protocol, Alex — did you take any alcohol or unprescribed medication in the last twenty-four hours?"
                };
              }
              if (/\b(forgot|don t remember|dont remember|amnesia)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ Ни слова про потерю памяти перед Вэнсом! Просто ответь: No, nothing at all.",
                  heat: 20,
                  ask: "Standard protocol, Alex — did you take any alcohol or unprescribed medication in the last twenty-four hours?"
                };
              }
              if (/\b(no|nope|nothing|never|none|clean|clear|negative)\b/.test(t)) return { ok: true };
              return { ok: false, ask: "Standard protocol, Alex — did you take any alcohol or unprescribed medication in the last twenty-four hours?" };
            },
            okSay: "Baseline locked. Pulse is steady at seventy-four."
          },
          {
            id: "q2",
            kicker: "ПРОВЕРКА 2 / 6 · ВЧЕРАШНИЙ УХОД С РАБОТЫ",
            say: "Let's verify your timeline from yesterday. What time did you clock out, and who walked out with you?",
            hint: "Из разговора в лифте: вчера вы с Кевином вместе вышли с работы в 8 вечера (at eight PM with Kevin).",
            model: "I left at eight PM with Kevin.",
            tiles: [
              { en: "I left", ru: "я ушёл" },
              { en: "at eight PM", ru: "в 8 вечера" },
              { en: "with Kevin.", ru: "с Кевином" },
              { en: "at midnight alone.", ru: "в полночь один", trap: true }
            ],
            needBreath: false,
            check(t) {
              if (/\b(midnight|twelve|one forty|1 40|01 40)\b/.test(t) && !/\b(eight|8|twenty|20)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ В полночь взломали тестовый сервер, а в 01:40 случилась авария! Из офиса вы с Кевином ушли в 8 вечера (at eight PM with Kevin).",
                  heat: 24,
                  ask: "Check your timeline, Alex. What time did you clock out yesterday, and who walked out with you?"
                };
              }
              if (/\b(eight|8|twenty|20)\b/.test(t)) return { ok: true };
              return { ok: false, ask: "Check your timeline, Alex. What time did you clock out yesterday, and who walked out with you?" };
            },
            okSay: "Eight PM with Kevin. Matches his statement and the main gate log."
          },
          {
            id: "q3",
            kicker: "ПРОВЕРКА 3 / 6 · ВЧЕРАШНЯЯ РАБОТА НА ТЕСТОВОМ СЕРВЕРЕ",
            say: "Yesterday evening, before leaving — did you work on the test server, and did you lock the session?",
            hint: "Кевин в лифте подтвердил: вчера вы работали на тестовом сервере и закрыли сессию перед уходом (worked on the test server and locked the session).",
            model: "Yes, we worked on the test server and locked the session.",
            tiles: [
              { en: "Yes, we worked", ru: "да, мы работали" },
              { en: "on the test server", ru: "на тестовом сервере" },
              { en: "and locked the session.", ru: "и закрыли сессию" },
              { en: "and left it open.", ru: "и оставили его открытым", trap: true }
            ],
            needBreath: false,
            check(t) {
              if (/\b(left it open|unlocked|left open|main core)\b/.test(t) && !/\b(lock*|clos*)\b/.test(t)) {
                return {
                  trapWarn: "⚠️ Не оговаривай себя! Вы с Кевином работали на тестовом сервере и закрыли сессию (locked the session) до ухода.",
                  heat: 24,
                  ask: "Answer carefully, Alex. Did you work on the test server yesterday, and did you lock the session before leaving?"
                };
              }
              if (/\b(lock*|clos*|shut|secur*)\b/.test(t) || (/\b(test|server)\b/.test(t) && /\b(yes|yeah|worked|did)\b/.test(t))) return { ok: true };
              return { ok: false, ask: "Answer carefully, Alex. Did you work on the test server yesterday, and did you lock the session before leaving?" };
            },
            okSay: "Session locked, badges out at eight. Four hours before the midnight breach."
          },
          {
            id: "q4",
            kicker: "ВОПРОС 4 / 6 · ЛОВУШКА ВЭНСА (СКАЧОК ПУЛЬСА!)",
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
                  heat: 36,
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
            id: "q5",
            kicker: "ВОПРОС 5 / 6 · НОЧНАЯ ВСТРЕЧА",
            mood: "sus",
            say: "One more thing about last night. Between eight PM and the crash — did you meet anyone from outside Rubicon?",
            thought: "Стоп… в кармане был чек на два кофе с Шоссе 9 в час ночи! Хорошо, что я сбросил его на посту Коула. Я никого не помню — значит, смогу ответить чисто.",
            hint: "Подтверди версию из справки врача: ты был один всю ночь (No, I was alone all night.).",
            model: "No, I was alone all night.",
            tiles: [
              { en: "No,", ru: "нет," },
              { en: "I was alone", ru: "я был один" },
              { en: "all night.", ru: "всю ночь" },
              { en: "Yes, I bought two coffees.", ru: "да, я купил два кофе", trap: true }
            ],
            needBreath: false,
            check(t) {
              const bad = /\b(coffee|coffees|met someone|stranger|spy|yes|yeah)\b/.test(t) && !/\b(no|not|never|alone|nobody|no one|didn t|did not)\b/.test(t);
              if (bad) {
                return {
                  trapWarn: "⚠️ Ни слова про два кофе и ночные встречи! По справке врача ты ехал один: No, I was alone all night.",
                  heat: 30,
                  ask: "Answer for the sensor, Alex. Between eight PM and the crash, did you meet anyone from outside Rubicon?"
                };
              }
              if (/\b(no|alone|nobody|no one|myself|only me|didn t meet|did not meet|never)\b/.test(t)) return { ok: true };
              return { ok: false, ask: "Answer for the sensor, Alex. Between eight PM and the crash, did you meet anyone from outside Rubicon?" };
            },
            okSay: "Alone all night. Seventy-three beats per minute."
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
            if ((state.heat || 0) > 0) Heat.add(-8);
            else Sound.sfx("freeze");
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
            Heat.add(25, "русская речь прямо на полиграфе Вэнса!");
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
            Heat.add(18, "ответил при зашкаливающем пульсе 118 BPM");
            if (Heat.over()) return triggerPolyFail();
            statusNote = "⚠️ Стрелка в красной зоне (118 BPM)! Сначала зажми кнопку «🫁 Глубокий вдох» выше, сбей пульс до зелёного и повтори ответ.";
            statusBad = true;
            await speakVance("Hold on — your heart rate just jumped past one-ten. Steady your breathing and answer me clearly: why were you out on Highway 9 at one-forty AM?", "sus", false);
            return;
          }

          const t = norm(text);
          const res = q.check(t);

          if (res.trapWarn) {
            Heat.add(res.heat || 18, "опасная оговорка на полиграфе");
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
            Heat.add(48, "признался во взломе тестового сервера на полиграфе");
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
            Heat.add(42, "признание перед Артуром Вэнсом");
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
          const vanceImg = vanceMood === "sus" ? "art/rubicon/p-vance-sus.jpg?v=10" : "art/rubicon/p-vance-calm.jpg?v=10";
          const vanceRu = ruLine(curVanceLine);

          host.innerHTML = `
            <section class="rb-poly-wrap">
              <div class="rb-poly-grid">
                <article class="rb-poly-stage">
                  <div class="rb-poly-top">
                    <div class="rb-poly-vance ${vanceSpeaking ? "speaking" : ""}">
                      <img src="${vanceImg}" alt="Arthur Vance">
                      <span class="rb-cab-nametag">${enHTML("Arthur Vance · Security Director")}</span>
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
                        <span>${enHTML("RUBICON POLYGRAPH MK-IV · SENSOR LIVE")}</span>
                      </div>
                      <div class="rb-poly-bpm">
                        <b>${Math.round(displayBpm)}</b><small>${enHTML("BPM")}</small>
                        <em>${spiked ? `⚠️ ${enHTML("STRESS SPIKE")}` : verdictDone ? `✓ ${enHTML("VERIFIED TRUTH")}` : enHTML("STABLE")}</em>
                      </div>
                    </div>
                    <canvas class="rb-poly-canvas" width="560" height="96"></canvas>
                  </div>

                  <div class="rb-poly-cheat">
                    <div><span>Ушёл вчера</span><b>${enHTML("8:00 PM · with Kevin")}</b></div>
                    <div><span>Тестовый сервер</span><b>${enHTML("Worked · Session locked")}</b></div>
                    <div><span>Ночная версия</span><b>${enHTML("Alone · Night drive")}</b></div>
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
                      <div class="rb-verdict-stamp">✓ ${enHTML("NO DECEPTION DETECTED · CLEARED")}</div>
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
                <img src="art/rubicon/p-alex-clinic.jpg?v=11" alt="">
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
