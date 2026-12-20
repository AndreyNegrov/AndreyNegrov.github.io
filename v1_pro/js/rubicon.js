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
      img: "art/rubicon/p-vance-calm.jpg?v=9",
      faces: {
        calm: "art/rubicon/p-vance-calm.jpg?v=9",
        sus: "art/rubicon/p-vance-sus.jpg?v=9",
        hm: "art/rubicon/p-vance-sus.jpg?v=9",
        angry: "art/rubicon/p-vance-sus.jpg?v=9"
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
      name: "Kevin Brooks", role: "ведущий ИИ-инженер · Project Aurora", gender: "m",
      img: "art/rubicon/p-kevin-calm.jpg?v=9",
      faces: {
        calm: "art/rubicon/p-kevin-calm.jpg?v=9",
        happy: "art/rubicon/p-kevin-happy.jpg?v=9",
        hm: "art/rubicon/p-kevin-hm.jpg?v=9",
        sus: "art/rubicon/p-kevin-hm.jpg?v=9"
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
      img: "art/rubicon/p-alex-clinic.jpg?v=9",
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
    clean: "чисто, без отклонений и следов веществ",
    negative: "отрицательный (чистый анализ)",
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
    "ai security": "защита ИИ",
    kevin: "Кевин Брукс (инженер вашей команды)",
    aurora: "«Аврора» (ваш ИИ-проект в Rubicon)",
    "project aurora": "проект «Аврора» (ваша лаборатория на 5-м этаже)",
    project: "проект",
    floor: "этаж",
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
    "sit down, alex. finger on the sensor. state your full name for the record, alex.": "Присаживайся, Алекс. Палец на датчик. Назови своё полное имя под запись, Алекс.",
    "sit down, alex. finger on the sensor. let's calibrate your baseline first: state your full name and the city where you were born.": "Присаживайся, Алекс. Палец на датчик. Сначала откалибруем базовый пульс: назови своё полное имя и город рождения.",
    "state your full name for the record, alex.": "Назови своё полное имя под запись, Алекс.",
    "and which city and state were you born in?": "А в каком городе и штате ты родился?",
    "baseline locked. pulse is steady at seventy-four.": "Базовый уровень зафиксирован. Пульс ровный — семьдесят четыре.",
    "second check. which ai project do you lead here, and what time did you leave the building yesterday evening?": "Вторая проверка. Каким ИИ-проектом ты здесь руководишь и во сколько вчера вечером ушёл из здания?",
    "your project name, alex. which team do you lead on floor 5?": "Название твоего проекта, Алекс. Какой командой ты руководишь на пятом этаже?",
    "and what time did you clock out yesterday evening?": "А во сколько ты вчера вечером ушёл с работы?",
    "project aurora, clocked out at eight pm. matches kevin's statement and the gate log.": "Проект «Аврора», ушёл в восемь вечера. Совпадает с показаниями Кевина и журналом проходной.",
    "then explain one thing, alex. why did your car crash on highway 9 at one-forty am — five hours after you went home?": "Тогда объясни одну вещь, Алекс. Почему твоя машина разбилась на Шоссе 9 в час сорок ночи — через пять часов после того, как ты уехал домой?",
    "hold on — your heart rate just jumped past one-ten. steady your breathing and answer me clearly: why were you out on highway 9 at one-forty am?": "Стоп — твой пульс только что перевалил за сто десять. Выровняй дыхание и ответь мне чётко: зачем ты выехал на Шоссе 9 в час сорок ночи?",
    "give me a clear reason, alex. couldn't sleep, headache, night drive — why were you on the road in the rain?": "Назови мне понятную причину, Алекс. Не спалось, болела голова, решил проехаться ночью — зачем ты выехал на трассу под дождём?",
    "hmm. couldn't sleep, went for a night drive. your pulse stayed completely flat.": "Хм. Не мог уснуть, поехал прокатиться ночью. Твой пульс остался абсолютно ровным.",
    "final question, alex. look at me. at midnight, someone disabled our internal ai firewall from inside this building. did you access the server core last night, or help anyone break in?": "Последний вопрос, Алекс. Смотри на меня. В полночь кто-то отключил наш внутренний ИИ-файрвол прямо из этого здания. Ты заходил прошлой ночью в серверное ядро или помогал кому-то проникнуть внутрь?",
    "answer yes or no for the sensor, alex. did you access the server core last night?": "Ответь «да» или «нет» для датчика, Алекс. Ты заходил прошлой ночью в серверное ядро?",
    "seventy-two beats per minute. not even a flicker. either you're completely clean, alex… or you forgot your own sins. you're cleared. get back to work.": "Семьдесят два удара в минуту. Ни малейшего колебания. Либо ты абсолютно чист, Алекс… либо забыл собственные грехи. Проверка пройдена. Возвращайся к работе.",
    "sensor redline. security — lock the door. mr. frost isn't going anywhere today.": "Датчик в красной зоне. Охрана — заблокировать дверь. Мистер Фрост сегодня никуда не уйдёт.",
    "wait… did you just speak russian on my polygraph? say that again — in english.": "Погоди… ты только что заговорил по-русски на моём полиграфе? Повтори ещё раз — по-английски.",

    // Кевин Брукс и реплики в лифте (r1-lift)
    "hey alex! i heard about your car crash. are you feeling okay?": "Привет, Алекс! Слышал про твою аварию. Ты как, нормально себя чувствуешь?",
    "i'm fine, thanks. just a small headache.": "Я в порядке, спасибо. Только лёгкая головная боль.",
    "who are you? i forgot my name.": "Ты кто? Я забыл своё имя.",
    "no, i am a russian agent.": "Нет, я русский агент.",
    "glad to hear it! i just came down from vance's polygraph on floor 8.": "Рад слышать! Я как раз спустился с полиграфа у Вэнса на восьмом этаже.",
    "whoa, easy man — you look pale. i just came from vance's polygraph on floor 8.": "Воу, полегче, дружище — ты бледный. Я только что с полиграфа у Вэнса на восьмом этаже.",
    "did you hear the news? someone turned off our ai firewall at midnight.": "Слышал новости? Кто-то отключил наш ИИ-файрвол ровно в полночь.",
    "yeah, vance called me. was it an inside job?": "Да, Вэнс мне звонил. Это сделал кто-то изнутри?",
    "yes, i turned it off last night.": "Да, это я отключил его прошлой ночью.",
    "what is a computer?": "А что такое компьютер?",
    "looks like it. nobody broke the doors — someone used a level 4 badge.": "Похоже на то. Двери никто не ломал — кто-то открыл их пропуском четвёртого уровня.",
    "careful, don't joke about that! someone used a level 4 badge at midnight.": "Осторожнее, не шути так! В полночь кто-то воспользовался пропуском четвёртого уровня.",
    "don't worry, his first check is easy. he asks which project we lead on floor 5.": "Не переживай, первая проверка простая. Он спрашивает, какой проект мы ведём на пятом этаже.",
    "easy. that's our team — project aurora.": "Легко. Это наша команда — проект «Аврора».",
    "we make coffee and pizza here, right?": "Мы ведь тут готовим кофе и пиццу, да?",
    "i have never worked in this building.": "Я никогда не работал в этом здании.",
    "right, project aurora! just say it calmly to lock your baseline.": "Верно, проект «Аврора»! Просто назови его спокойно, чтобы откалибровать датчик.",
    "still dizzy, huh? remember — we lead project aurora on floor 5.": "Всё ещё голова кружится? Запомни — мы ведём проект «Аврора» на пятом этаже.",
    "next, vance checks yesterday's schedule. we both left the lab at eight pm, right?": "Дальше Вэнс сверяет вчерашний график. Мы ведь оба ушли из лаборатории в восемь вечера, верно?",
    "right, we left together at eight pm.": "Верно, мы ушли вместе в восемь вечера.",
    "no, i stayed in the office at midnight.": "Нет, я оставался в офисе в полночь.",
    "i don't remember yesterday at all.": "Я вообще не помню вчерашний день.",
    "exactly! eight pm — four hours before the midnight hack.": "Точно! В восемь вечера — за четыре часа до полуночного взлома.",
    "hey, don't mix that up! we both clocked out at eight pm yesterday.": "Эй, не перепутай! Вчера мы оба ушли с работы в восемь вечера.",
    "oh, one warning! the guard on floor 8 makes you empty your pockets into a tray.": "О, одно предупреждение! Охранник на восьмом этаже просит выложить всё из карманов в лоток.",
    "good to know. only badge, phone, and keys?": "Хорошо, что сказал. Только пропуск, телефон и ключи?",
    "what if i have secret spy papers?": "А что, если у меня секретные шпионские бумаги?",
    "i refuse to show my pockets.": "Я отказываюсь показывать карманы.",
    "yeah, just don't leave any late-night receipts in your jacket!": "Да, главное — не оставь в куртке никаких ночных чеков!",
    "trust me, check your jacket first — don't show him any late-night receipts!": "Поверь мне, сначала проверь куртку — не показывай ему никаких ночных чеков!",
    "floor 7 — my stop! last tip: take a slow deep breath before his trap question.": "Седьмой этаж — мне выходить! Последний совет: сделай медленный глубокий вдох перед его вопросом-ловушкой.",
    "take a slow deep breath. thanks, kevin!": "Сделать медленный глубокий вдох. Спасибо, Кевин!",
    "can i hide in your lab instead?": "А можно я лучше спрячусь у тебя в лаборатории?",
    "i'm going to break his polygraph.": "Я собираюсь сломать его полиграф.",
    "anytime, boss! good luck on floor 8!": "Всегда пожалуйста, шеф! Удачи на восьмом этаже!",
    "seriously, take a slow deep breath or the sensor goes red. good luck on floor 8!": "Серьёзно, сделай медленный глубокий вдох, иначе датчик уйдёт в красную зону. Удачи на восьмом!",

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
    { id: "aurora", en: "I lead Project Aurora. I left at eight PM.", ru: "Я руковожу проектом Aurora. Я ушёл в 8 вечера.", use: "Рабочее алиби для калибровки полиграфа.", any: ["project aurora", "left at eight", "clocked out at eight"] },
    { id: "nocore", en: "No, I did not access the server core.", ru: "Нет, я не заходил в серверное ядро.", use: "Прямой ответ на главный вопрос детектора лжи.", any: ["did not access", "didn't access", "never accessed", "no i did not"] },
    { id: "repeat", en: "Sorry, could you repeat that?", ru: "Простите, можете повторить?", use: "Если не расслышал(а) фразу — повторят медленнее.", any: ["repeat", "say that again", "say it again", "pardon", "one more time"] }
  ];

  const NIGHT_WHISPER_LINE = "Три четырнадцать… всё, имена уже поплыли… главное — не дёргайся утром… ищи слепую зону… давай, удачи тебе там, сменщик…";

  const CLUES = {
    russianSleep: { ru: "По документам я Алекс Фрост из Огайо, но думаю по-русски и ночью говорил в палате на чистом русском." },
    audioWiped: { ru: "Ночная аудиозапись из палаты №204 удалена за секунды до отправки отчёта в службу безопасности Rubicon." },
    nightWhisper: { ru: "На записи в 03:14 мой собственный голос полушёпотом сказал: «…три четырнадцать… имена уже поплыли… ищи слепую зону… удачи тебе там, сменщик»." },
    vancePolygraph: { ru: "Директор безопасности Артур Вэнс вызвал всех ведущих инженеров к 09:00 на полиграф в главный корпус кампуса (8 этаж)." },
    auroraAlibi: { ru: "От коллеги Кевина в лифте: я руковожу Project Aurora на 5-м этаже, а вчера мы вместе ушли из офиса в 20:00 (взлом случился в полночь)." },
    receiptTrashed: { ru: "Размокший чек с заправки на Шоссе 9 (01:28 ночи возле кампуса) выброшен перед досмотром — вечернее алиби сохранено." },
    polygraphCleared: { ru: "Полиграф Артура Вэнса показал 72 уд/мин (чистая правда): стёртая память позволила пройти детектор лжи без единого скачка." }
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
    kevin: "Kevin Brooks, 29, friendly senior AI engineer on Project Aurora at Rubicon Corp. Works under Alex Frost."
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

      draw();
      return { pool, picked, sentence, redraw: draw };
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
            <strong class="rb-doc-author">${enHTML("Physician Note")} · Dr. D. Miller</strong>
            <time class="rb-doc-time">02:15 AM</time>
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
              <b>${enHTML("Rubicon")} L4 ${enHTML("Badge")} · ${enHTML("Wet receipt")} (${enHTML("Hwy")} 9)</b>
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
                <span>${enHTML("Night Monitor")} · 03:14 AM</span>
                <em class="${alertOn ? "rb-tag-red" : "rb-tag-amber"}">${enHTML(alertOn ? "Alert" : "Queued")} → Vance</em>
              </div>
              <b>02_night_sleep_audio.wav</b>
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
        <div class="rb-chart-row rbp-click-row ${focus === "id" || n === "name" ? "hi" : ""}" data-ch-note="name">
          <div class="rb-row-main">
            <small>${enHTML("Patient Name")} · ${enHTML("Age")}</small>
            <b>${enHTML("Alex Frost · 32 years old")}</b>
          </div>
        </div>
        <div class="rb-chart-row rbp-click-row ${focus === "id" ? "hi" : ""}" data-ch-note="name">
          <div class="rb-row-main">
            <small>${enHTML("Employer & Role")}</small>
            <b>${enHTML("Rubicon · Lead AI Security")}</b>
          </div>
        </div>
        <div class="rb-chart-row rbp-click-row ${focus === "ohio" || n === "ohio" ? "hi" : ""}" data-ch-note="ohio">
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
            <img src="art/rubicon/p-alex-clinic.jpg?v=9" alt="Alex Frost">
          </div>
          <div class="rb-patient-meta">
            <div class="rb-meta-top">
              <b>${enHTML("Alex Frost")}</b>
              <button type="button" class="rb-say-legend" data-ch-say="My name is Alex Frost. I work in security at Rubicon. I was born in Columbus, Ohio." title="Прослушать произношение">▶ Listen</button>
            </div>
            <div class="rb-meta-sub">${enHTML("Room 204")} · ${enHTML("Age")} 32 · ${enHTML("Blood")} O+ · 74 ${enHTML("BPM")}</div>
          </div>
        </div>

        <nav class="rb-chart-tabs cols-3" role="tablist">
          <button type="button" class="rb-ch-tab ${ChartState.tab === "id" ? "on" : ""}" data-ch-tab="id">
            <span>Profile</span>
            ${focus === "id" || focus === "ohio" ? `<i class="rb-tab-dot"></i>` : isWake ? (ChartState.legendChecked ? `<em class="rb-tab-ok">✓</em>` : `<i class="rb-tab-dot"></i>`) : ""}
          </button>
          <button type="button" class="rb-ch-tab ${ChartState.tab === "med" ? "on" : ""}" data-ch-tab="med">
            <span>Medical</span>
            ${!ChartState.seen.has("med") ? `<i class="rb-tab-dot"></i>` : isWake ? `<em class="rb-tab-ok">✓</em>` : ""}
          </button>
          <button type="button" class="rb-ch-tab ${ChartState.tab === "items" ? "on" : ""} ${isWake && !ChartState.threatChecked ? "has-rec" : ""}" data-ch-tab="items">
            <span>Files</span>
            ${alertOn
              ? `<i class="rb-tab-dot warn"></i>`
              : isWake && !ChartState.threatChecked
                ? `<span class="rbp-tab-rec">REC</span>`
                : isWake && ChartState.nightPlayed
                  ? `<em class="rb-tab-ok">✓</em>`
                  : isWake
                    ? `<i class="rb-tab-dot warn"></i>`
                    : !ChartState.seen.has("items")
                      ? `<i class="rb-tab-dot"></i>`
                      : ""}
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
      goal: "Собери легенду и убери улику до звонка",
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
      ambience: "room",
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
      thought: "Пустая голова обманула даже полиграф Артура Вэнса. Я официально чист и свободен внутри корпуса Rubicon — пора выяснить, что мой ночной «сменщик» спрятал в слепой зоне.",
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
    // 1. Сцена пробуждения в палате 204: врач уже на линии — быстрая тактильная подготовка по карте и карманам с живым пульсом
    wake(sc, tok) {
      return new Promise((resolve) => {
        const INITIAL_THOUGHT = "Не помню ни вчерашнего дня, ни собственного имени — в голове пусто. Ясно одно: я думаю по-русски, а моя больничная карта рядом заполнена по-английски.";
        const CALL_THOUGHT = "Звонит дежурный врач. Спокойно, держим легенду из медкарты: меня зовут Алекс Фрост, работаю в Рубиконе, родился в штате Огайо.";

        let pocketItem = "";
        let callStarted = false;
        let callRinging = false;
        let stopRing = null;
        let ringWaitIv = null;
        let liveThought = INITIAL_THOUGHT;
        let lastVoiced = { kind: "mind", text: INITIAL_THOUGHT };
        let lastBpm = 104;

        const cleanThought = (t) => String(t || "").replace(/^💭\s*/, "").trim();

        const POCKET_ICONS = {
          badge: `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <rect x="6" y="8" width="28" height="25" rx="4" fill="#101c2c" stroke="#62c6f2" stroke-width="1.6"/>
            <rect x="16" y="5" width="8" height="4" rx="1.5" fill="#1b2d44" stroke="#88d8fa" stroke-width="1.2"/>
            <circle cx="14" cy="18.5" r="3.2" fill="#62c6f2" fill-opacity="0.28" stroke="#88d8fa" stroke-width="1.2"/>
            <path d="M9.8 26.5c.8-2.3 2.3-3.5 4.2-3.5s3.4 1.2 4.2 3.5" stroke="#88d8fa" stroke-width="1.3" stroke-linecap="round"/>
            <line x1="21" y1="16" x2="30" y2="16" stroke="#dff2ff" stroke-width="1.6" stroke-linecap="round"/>
            <line x1="21" y1="20" x2="28" y2="20" stroke="#7fbce0" stroke-width="1.4" stroke-linecap="round"/>
            <rect x="21" y="23.5" width="8.5" height="4.5" rx="1.2" fill="#f2a93b" fill-opacity="0.22" stroke="#f2a93b" stroke-width="1.1"/>
          </svg>`,
          receipt: `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M10 6.5h20v27l-2.6-1.8-2.4 1.8-2.5-1.8-2.5 1.8-2.5-1.8-2.5 1.8-2.4-1.8L10 33.5v-27Z" fill="#142234" stroke="#9ec5e6" stroke-width="1.5" stroke-linejoin="round"/>
            <line x1="14" y1="12.5" x2="26" y2="12.5" stroke="#e2eef9" stroke-width="1.6" stroke-linecap="round"/>
            <line x1="14" y1="17" x2="22" y2="17" stroke="#7fa6c9" stroke-width="1.3" stroke-linecap="round"/>
            <line x1="14" y1="21" x2="25" y2="21" stroke="#7fa6c9" stroke-width="1.3" stroke-linecap="round"/>
            <line x1="14" y1="26" x2="26" y2="26" stroke="#62c6f2" stroke-width="1.5" stroke-dasharray="2 2" stroke-linecap="round"/>
          </svg>`,
          blister: `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <rect x="8" y="7" width="24" height="26" rx="5" fill="#162232" stroke="#b6cade" stroke-width="1.5"/>
            <rect x="11" y="10" width="18" height="20" rx="3" stroke="#5d7896" stroke-width="1" stroke-dasharray="2 2"/>
            <ellipse cx="20" cy="20" rx="4.6" ry="6.8" fill="#f2a93b" fill-opacity="0.14" stroke="#f2a93b" stroke-width="1.5"/>
            <path d="M17.2 17.5l5.6 5M22.4 17l-4.6 6" stroke="#ffd089" stroke-width="1.2" stroke-linecap="round"/>
          </svg>`
        };

        const POCKET_ITEMS = {
          badge: {
            label: "Пропуск L4",
            sub: () => (ChartState.badgeFlipped ? "Этаж 5 · Aurora" : "Перевернуть ↻"),
            noteKey: "name"
          },
          receipt: {
            label: "Мокрый чек",
            sub: () => (ChartState.receiptWarned ? "В описи врача" : "01:28 · Шоссе 9"),
            noteKey: "items"
          },
          blister: {
            label: "Пустой блистер",
            sub: () => (ChartState.blisterTrashed ? "Сброшен в урну" : "Вне описи!"),
            noteKey: "blister"
          }
        };

        const readyCount = () => (
          (ChartState.legendChecked ? 1 : 0) +
          (ChartState.blisterTrashed ? 1 : 0) +
          (ChartState.threatChecked ? 1 : 0)
        );
        const isPrepComplete = () => readyCount() >= 3;

        const pulseState = () => {
          const n = readyCount();
          if (n >= 3) return { bpm: 74, cls: "is-ready", label: "ПУЛЬС РОВНЫЙ · ГОТОВ" };
          if (n === 2) return { bpm: 82, cls: "is-calm", label: "ПУЛЬС ВЫРАВНИВАЕТСЯ" };
          if (n === 1) return { bpm: 92, cls: "is-mid", label: "ПУЛЬС ПОВЫШЕН" };
          return { bpm: 104, cls: "is-high", label: "ТРЕВОГА · ВРАЧ НА ЛИНИИ" };
        };

        const nextNudgeText = () => {
          if (!ChartState.legendChecked) return "Проверь имя и город в карте справа (или переверни пропуск)";
          if (!ChartState.blisterTrashed) return "В куртке спрятан пустой блистер — убери улику до звонка";
          if (!ChartState.threatChecked) return "Во вкладке Files горит REC — проверь файл 03:14 для Вэнса";
          if (!ChartState.nightPlayed) return "Готово к звонку · можно ещё послушать запись 03:14 в Files";
          return "Легенда и улики проверены · держи спокойный тон";
        };

        const setThought = (raw, voicedInfo = null) => {
          const next = cleanThought(raw);
          if (!next) return;
          liveThought = next;
          if (voicedInfo) lastVoiced = voicedInfo;
          const el = $(".rbp-lt-text");
          if (el) {
            el.textContent = liveThought;
            el.classList.remove("rbp-lt-flash");
            void el.offsetWidth;
            el.classList.add("rbp-lt-flash");
          }
        };

        const pulseBarHTML = () => {
          const p = pulseState();
          return `
            <div class="rbp-ww-pulse">
              <i class="rb-dot"></i>
              <span>ПАЛАТА 204 · ${p.label}</span>
            </div>
            <svg class="rbp-ww-ecg" viewBox="0 0 180 24" aria-hidden="true">
              <path d="M0 13 H36 L43 5 L50 20 L58 3 L66 21 L73 13 H122 L129 7 L135 19 L142 13 H180"/>
            </svg>
            <b class="rbp-ww-bpm">${p.bpm} <small>BPM</small></b>`;
        };

        const prepPillsHTML = () => {
          const items = [
            { id: "legend", label: "Легенда", done: ChartState.legendChecked },
            { id: "blister", label: "Блистер", done: ChartState.blisterTrashed },
            { id: "threat", label: "Файл 03:14", done: ChartState.threatChecked }
          ];
          return items.map((it) => `
            <button type="button" class="rbp-prep-pill ${it.done ? "done" : ""}" data-prep="${it.id}" title="${it.done ? "Выполнено" : "Перейти к проверке"}">
              <i>${it.done ? "✓" : "○"}</i><span>${it.label}</span>
            </button>`).join("");
        };

        const itemDetailHTML = () => {
          if (pocketItem === "badge") {
            const flipped = ChartState.badgeFlipped;
            return `
              <div class="rbp-badge-inspect ${flipped ? "is-back" : ""}">
                <div class="rbp-mini-card">
                  ${flipped ? `
                    <div class="rbp-mc-stripe"></div>
                    <div class="rbp-mc-back-body">
                      <span class="rbp-mc-kicker">CLEARANCE LEVEL 4 · BACK</span>
                      <b>FLOOR 5 · PROJECT AURORA</b>
                      <small>ID-0419-RF · INTERNAL AI CORE ACCESS</small>
                    </div>
                  ` : `
                    <img class="rbp-mc-photo" src="art/rubicon/p-alex-clinic.jpg?v=9" alt="Alex Frost">
                    <div class="rbp-mc-front-body">
                      <span class="rbp-mc-kicker">RUBICON CORP · L4</span>
                      <b>ALEX FROST</b>
                      <small>Lead AI Security</small>
                    </div>
                  `}
                </div>
                <div class="rbp-inspect-side">
                  <p>${flipped
                    ? "На обороте — 5-й этаж и Project Aurora. Этого отдела нет в медкарте, а допуск открывает закрытое ИИ-ядро."
                    : "На пластике чужое лицо и имя из медкарты. Посмотри, что напечатано на обороте пропуска."}</p>
                  <button type="button" class="rbp-act-btn is-cyan" data-pocket-act="flip-badge">
                    ${flipped ? "↺ Лицевая сторона" : "↻ Перевернуть пропуск"}
                  </button>
                </div>
              </div>`;
          }

          if (pocketItem === "receipt") {
            return `
              <div class="rbp-receipt-inspect">
                <div class="rbp-mini-slip">
                  <span>HWY 9 FUEL STOP · MILE 14</span>
                  <b>01:28 AM · CASH $24.00</b>
                  <small>2 mi from Rubicon · 12 min before crash</small>
                </div>
                <div class="rbp-inspect-side">
                  ${ChartState.receiptWarned ? `
                    <div class="rbp-inline-warn">
                      ⚠️ Стоп! Чек уже вписан в опись медкарты (Files → Personal Effects) — врач заметит пропажу. Избавимся позже, до охраны.
                    </div>
                  ` : `
                    <p>Ночной чек возле кампуса за 12 минут до аварии. Опасная улика — проверить, можно ли выкинуть его прямо сейчас?</p>
                    <button type="button" class="rbp-act-btn is-amber" data-pocket-act="try-receipt">
                      🗑️ Выбросить чек в урну
                    </button>
                  `}
                </div>
              </div>`;
          }

          if (pocketItem === "blister") {
            if (ChartState.blisterTrashed) {
              return `
                <div class="rbp-blister-done">
                  <b>✓ Блистер смят и сброшен в урну под раковиной</b>
                  <p>В больничной описи его не было — никто не хватится. Что бы я ни выпил ночью, следов в палате не осталось.</p>
                </div>`;
            }
            return `
              <div class="rbp-blister-inspect">
                <div class="rbp-inspect-side">
                  <b>Пустой блистер на 1 капсулу · Без маркировки</b>
                  <p>Медсестра не заметила его в шве куртки (в описи Files только пропуск и чек), а анализ крови в карте чист. Убери улику до звонка!</p>
                </div>
                <button type="button" class="rbp-act-btn is-danger" data-pocket-act="trash-blister">
                  🗑️ Смять и выбросить в урну
                </button>
              </div>`;
          }

          return `<p>Врач уже ждёт на линии. Быстро проверь карманы куртки и карту справа, чтобы не выдать себя при ответе.</p>`;
        };

        const jacketHTML = () => {
          const trashed = ChartState.blisterTrashed;
          return `
            <div class="rbp-jacket-head">
              <div class="rbp-jh-title">
                <span class="rbp-jh-dot ${trashed ? "done" : "warn"}"></span>
                <b>Вещи в карманах куртки</b>
              </div>
              <span class="rbp-jh-count ${trashed ? "done" : "warn"}">${trashed ? "✓ Улика скрыта" : "⚠️ 1 улика вне описи"}</span>
            </div>
            <div class="rbp-pocket-grid">
              ${Object.entries(POCKET_ITEMS).map(([k, it]) => {
                const isBlister = k === "blister";
                const disposed = isBlister && ChartState.blisterTrashed;
                const done = disposed || (k === "badge" && ChartState.badgeFlipped) || (k === "receipt" && ChartState.receiptWarned) || ChartState.pocketsSeen.has(k);
                const active = pocketItem === k;
                const urgent = isBlister && !ChartState.blisterTrashed;
                return `
                  <button type="button" class="rbp-item-tile ${done ? "seen" : ""} ${active ? "active" : ""} ${urgent ? "is-urgent" : ""} ${disposed ? "is-disposed" : ""}" data-pocket="${k}">
                    <span class="rbp-it-ico">${POCKET_ICONS[k]}</span>
                    <span class="rbp-it-meta">
                      <b>${esc(it.label)}</b>
                      <small>${esc(it.sub())}</small>
                    </span>
                    <i class="rbp-it-mark" aria-hidden="true">${disposed || (k === "badge" && ChartState.badgeFlipped) || (k === "receipt" && ChartState.receiptWarned) ? "✓" : urgent ? "!" : done ? "✓" : ""}</i>
                  </button>`;
              }).join("")}
            </div>
            <div class="rbp-item-detail ${pocketItem ? "" : "is-idle"} ${pocketItem === "blister" && ChartState.blisterTrashed ? "is-ok" : ""}">
              ${itemDetailHTML()}
            </div>`;
        };

        const monitorHTML = () => {
          const ready = isPrepComplete();
          const p = pulseState();
          if (ready) {
            return `
              <div class="rb-incoming ringing rbp-ready-call">
                <div class="rb-inc-who">
                  <div class="rb-inc-ava">
                    <i class="rb-ring-wave w1"></i>
                    <i class="rb-ring-wave w2"></i>
                    <img src="art/rubicon/p-miller-calm.jpg?v=9" alt="Dr. David Miller">
                    <span class="rb-ring-dot"></span>
                  </div>
                  <div class="rb-inc-meta">
                    <div class="rb-inc-kicker">
                      <span class="rb-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                      <span>ЛЕГЕНДА ГОТОВА · ${p.bpm} BPM</span>
                    </div>
                    <b>Dr. David Miller</b>
                    <span class="rb-inc-sub">${nextNudgeText()}</span>
                  </div>
                </div>
                <button type="button" class="btn rb-answer-btn" data-act="go">
                  <span class="rb-ans-ico" aria-hidden="true">${ICON.phone}</span>
                  <span>Ответить врачу</span>
                </button>
              </div>`;
          }
          return `
            <div class="rb-incoming rbp-waiting-call">
              <div class="rb-inc-who">
                <div class="rb-inc-ava">
                  <i class="rb-ring-wave w1"></i>
                  <img src="art/rubicon/p-miller-calm.jpg?v=9" alt="Dr. David Miller">
                  <span class="rb-ring-dot"></span>
                </div>
                <div class="rb-inc-meta">
                  <div class="rb-inc-kicker">
                    <span class="rbp-wait-dot" aria-hidden="true"></span>
                    <span>ВХОДЯЩИЙ ВИДЕОВЫЗОВ · ОЖИДАНИЕ</span>
                  </div>
                  <b>Dr. David Miller</b>
                  <span class="rb-inc-sub">${nextNudgeText()}</span>
                </div>
              </div>
              <button type="button" class="btn rb-answer-btn is-early" data-act="go" title="Ответить на звонок сейчас (можно подготовиться быстрее)">
                <span class="rb-ans-ico" aria-hidden="true">${ICON.phone}</span>
                <span>Ответить</span>
              </button>
            </div>`;
        };

        const refreshPulseAndPills = () => {
          const p = pulseState();
          const row = $(".rbp-ww-toprow");
          if (row) {
            row.className = `rbp-ww-toprow ${p.cls}`;
            row.innerHTML = pulseBarHTML();
            if (p.bpm < lastBpm) {
              const bpmEl = $(".rbp-ww-bpm", row);
              if (bpmEl) {
                bpmEl.classList.remove("rbp-bpm-drop");
                void bpmEl.offsetWidth;
                bpmEl.classList.add("rbp-bpm-drop");
              }
            }
            lastBpm = p.bpm;
          }
          const pills = $(".rbp-prep-pills");
          if (pills) pills.innerHTML = prepPillsHTML();
        };

        const refreshMonitor = () => {
          const mSlot = $(".rbp-monitor-slot");
          if (mSlot) mSlot.innerHTML = monitorHTML();
        };

        const refreshJacket = () => {
          const jEl = $(".rbp-jacket-panel");
          if (jEl) jEl.innerHTML = jacketHTML();
        };

        const refreshChartInWake = () => {
          const chart = $(".rbp-wake-chart .rb-chart");
          if (chart) {
            chart.outerHTML = chartHTML(ChartState.alertOn, ChartState.focus, { mode: "wake", noAnim: true });
          }
        };

        const nudgeChart = () => {
          const wrap = $(".rbp-wake-chart");
          if (!wrap) return;
          wrap.classList.remove("rbp-chart-nudge");
          void wrap.offsetWidth;
          wrap.classList.add("rbp-chart-nudge");
        };

        const beginRingAudio = () => {
          if (callRinging || tok.dead) return;
          callRinging = true;
          UI.goal("Ответить на видеовызов доктора Миллера");
          refreshPulseAndPills();
          refreshMonitor();
          Sound.setAmbience(null);
          stopRing = Sound.videoRing ? Sound.videoRing() : null;
          setThought(CALL_THOUGHT, { kind: "mind", text: CALL_THOUGHT });
          sayMind(CALL_THOUGHT, { force: true });
        };

        const maybeTriggerReadyCall = () => {
          if (callStarted || tok.dead || !isPrepComplete()) return;
          callStarted = true;
          ChartState.callStarted = true;
          Sound.sfx("ok");
          const mSlot = $(".rbp-monitor-slot");
          if (mSlot && !ChartState.rewarded.has("prepAll")) {
            ChartState.rewarded.add("prepAll");
            const r = mSlot.getBoundingClientRect();
            Juice.xp(10, { x: r.left + r.width / 2, y: r.top }, "готов к осмотру");
            Store.save();
          }
          const startedAt = Date.now();
          ringWaitIv = setInterval(() => {
            if (tok.dead) {
              clearInterval(ringWaitIv);
              ringWaitIv = null;
              return;
            }
            const elapsed = Date.now() - startedAt;
            if ((elapsed >= 450 && !Voice.busy()) || elapsed >= 15500) {
              clearInterval(ringWaitIv);
              ringWaitIv = null;
              beginRingAudio();
            }
          }, 200);
        };

        const syncAll = () => {
          refreshPulseAndPills();
          refreshJacket();
          refreshMonitor();
          if (isPrepComplete()) maybeTriggerReadyCall();
        };

        if (Voice.preload) Voice.preload("miller", "Good morning, Alex! Can you hear me okay?");

        const cleanup = () => {
          ChartState.onUpdate = null;
          ChartState.onFinish = null;
          if (ringWaitIv) { clearInterval(ringWaitIv); ringWaitIv = null; }
          if (stopRing) { stopRing(); stopRing = null; }
        };
        Game.onLeave(() => { cleanup(); Voice.stop(); });

        $("#scene").innerHTML = `
          <section class="rbp-wake-outer rbp-wake-enter">
            <div class="rbp-wake-stage">
              <article class="rbp-wake-window">
                <div class="rbp-ww-head">
                  <div class="rbp-ww-toprow is-high">
                    ${pulseBarHTML()}
                  </div>

                  <div class="rbp-ww-titlerow">
                    <h2 class="rbp-ww-title">Чужое имя</h2>
                    <div class="rbp-prep-pills" aria-label="Подготовка к звонку">
                      ${prepPillsHTML()}
                    </div>
                  </div>

                  <aside class="rbp-thought-panel" aria-live="polite">
                    <div class="rbp-lt-bar">
                      <span class="rbp-lt-kicker"><i></i>Внутренний голос</span>
                      <button type="button" class="rbp-lt-replay" data-act="replayThought" title="Прослушать ещё раз">🔊</button>
                    </div>
                    <p class="rbp-lt-text">${esc(liveThought)}</p>
                  </aside>
                </div>

                <section class="rbp-jacket-panel" aria-label="Вещи в карманах куртки">
                  ${jacketHTML()}
                </section>

                <div class="rbp-monitor-slot">
                  ${monitorHTML()}
                </div>
              </article>

              <div class="rbp-wake-chart">
                ${chartHTML(false, "", { mode: "wake" })}
              </div>
            </div>
          </section>`;

        setTimeout(() => { if (!tok.dead) Sound.sfx("tick"); }, 140);
        sayMind(INITIAL_THOUGHT, { force: true });

        ChartState.onUpdate = (thoughtRaw, meta = {}) => {
          if (tok.dead) return;
          if (thoughtRaw) {
            if (meta && meta.keepVoice) {
              setThought(thoughtRaw, { kind: "whisper", text: NIGHT_WHISPER_LINE });
            } else {
              setThought(thoughtRaw, { kind: "mind", text: cleanThought(thoughtRaw) });
            }
          }
          syncAll();
        };

        $(".rbp-wake-outer").addEventListener("click", (e) => {
          if (e.target.closest(".w") || tok.dead) return;

          if (e.target.closest('[data-act="replayThought"]')) {
            if (lastVoiced && lastVoiced.kind === "whisper") {
              Voice.say(NIGHT_WHISPER_LINE, { who: "alex_ru", rate: 1, volume: 0.95 });
            } else {
              sayMind((lastVoiced && lastVoiced.text) || INITIAL_THOUGHT, { force: true });
            }
            return;
          }

          const prepBtn = e.target.closest("[data-prep]");
          if (prepBtn) {
            const kind = prepBtn.dataset.prep;
            Sound.sfx("click");
            if (kind === "legend") {
              ChartState.tab = "id";
              ChartState.folded = false;
              ChartState.note = "name";
              refreshChartInWake();
              nudgeChart();
              if (!ChartState.legendChecked) {
                setThought("Нажми на имя Alex Frost или родной город в медкарте справа, чтобы закрепить легенду.", { kind: "mind", text: INITIAL_THOUGHT });
              }
            } else if (kind === "blister") {
              pocketItem = "blister";
              ChartState.pocketsSeen.add("blister");
              refreshJacket();
              if (!ChartState.heardNotes.has("blister")) {
                ChartState.heardNotes.add("blister");
                setThought(CHART_NOTES.blister, { kind: "mind", text: cleanThought(CHART_NOTES.blister) });
                sayMind(CHART_NOTES.blister, { force: true });
              }
            } else if (kind === "threat") {
              ChartState.tab = "items";
              ChartState.folded = false;
              ChartState.seen.add("items");
              ChartState.note = "nightlog";
              refreshChartInWake();
              nudgeChart();
              if (!ChartState.heardNotes.has("nightlog")) {
                ChartState.heardNotes.add("nightlog");
                setThought(CHART_NOTES.nightlog, { kind: "mind", text: cleanThought(CHART_NOTES.nightlog) });
                sayMind(CHART_NOTES.nightlog, { force: true });
              }
            }
            return;
          }

          const pAct = e.target.closest("[data-pocket-act]");
          if (pAct) {
            e.stopPropagation();
            const act = pAct.dataset.pocketAct;
            if (act === "flip-badge") {
              ChartState.badgeFlipped = !ChartState.badgeFlipped;
              Sound.sfx("pin");
              if (ChartState.badgeFlipped && !ChartState.rewarded.has("badgeFlip")) {
                ChartState.rewarded.add("badgeFlip");
                ChartState.legendChecked = true;
                const r = pAct.getBoundingClientRect();
                Juice.xp(5, { x: r.left + r.width / 2, y: r.top }, "оборот пропуска");
                Notes.add({ kind: "item", src: "item", time: sc.time, text: "Пропуск Rubicon L4 (оборот): 5-й этаж · Project Aurora · доступ ID-0419 к закрытому ИИ-ядру." });
                Store.save();
                refreshChartInWake();
              }
              syncAll();
              return;
            }
            if (act === "trash-blister") {
              if (ChartState.blisterTrashed) return;
              ChartState.blisterTrashed = true;
              Sound.sfx("whoosh");
              setTimeout(() => { if (!tok.dead) Sound.sfx("ok"); }, 95);
              const r = pAct.getBoundingClientRect();
              Juice.xp(8, { x: r.left + r.width / 2, y: r.top }, "улика уничтожена");
              Notes.add({ kind: "item", src: "item", time: sc.time, text: "Карман куртки: пустой блистер на 1 капсулу без маркировки (анализ крови чист). Смят и сброшен в урну палаты." });
              Store.save();
              syncAll();
              return;
            }
            if (act === "try-receipt") {
              ChartState.receiptWarned = true;
              Sound.sfx("wrong");
              if (!ChartState.rewarded.has("receiptWarn")) {
                ChartState.rewarded.add("receiptWarn");
                Notes.add({ kind: "item", src: "item", time: sc.time, text: "Мокрый чек с заправки на Шоссе 9 (01:28 ночи) уже вписан в опись медкарты — в палате выбрасывать нельзя, избавлюсь позже перед охраной." });
                Store.save();
              }
              refreshJacket();
              const warnEl = $(".rbp-inline-warn");
              if (warnEl) {
                warnEl.classList.remove("rbp-shake");
                void warnEl.offsetWidth;
                warnEl.classList.add("rbp-shake");
              }
              return;
            }
          }

          const pBtn = e.target.closest("[data-pocket]");
          if (pBtn) {
            const pk = pBtn.dataset.pocket;
            if (!POCKET_ITEMS[pk]) return;
            pocketItem = pk;
            const firstTime = !ChartState.pocketsSeen.has(pk);
            ChartState.pocketsSeen.add(pk);
            Sound.sfx("pop");
            if (firstTime) {
              const r = pBtn.getBoundingClientRect();
              Juice.xp(3, { x: r.left + r.width / 2, y: r.top }, "осмотрел карман");
              if (pk === "receipt") {
                Notes.add({ kind: "item", src: "item", time: sc.time, text: "Карман куртки: пропуск Rubicon Level 4 (Project Aurora) и мокрый чек с заправки у Шоссе 9 (01:28 ночи)." });
                Store.save();
              }
            }
            refreshJacket();
            const nk = POCKET_ITEMS[pk].noteKey;
            if (nk && CHART_NOTES[nk] && !ChartState.heardNotes.has(nk)) {
              ChartState.heardNotes.add(nk);
              setThought(CHART_NOTES[nk], { kind: "mind", text: cleanThought(CHART_NOTES[nk]) });
              sayMind(CHART_NOTES[nk], { force: true });
            }
            return;
          }

          if (!e.target.closest('[data-act="go"]')) return;
          cleanup();
          Voice.stop();
          Sound.sfx("callpick");
          ChartState.tab = "id";
          ChartState.note = "name";
          ChartState.folded = false;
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

        const VANCE_OPTS = (() => {
          const list = [
            { text: "I'm on my way, Mr. Vance.", ok: true },
            { text: "Why me? I forgot everything.", ok: false, warn: "⚠️ Стоп! Написать шефу безопасности про потерю памяти — мгновенно выдать себя. Подтверди явку спокойно." },
            { text: "No, I am going home.", ok: false, warn: "⚠️ Отказ от обязательной проверки заблокирует твой пропуск L4 и вызовет охрану!" }
          ];
          for (let i = list.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
          }
          return list;
        })();

        const TAB_TILES = [
          { en: "Delete", ru: "удалите" },
          { en: "my audio file,", ru: "мой аудиофайл," },
          { en: "Room 204.", ru: "палата 204" },
          { en: "Room 108.", ru: "палата 108", trap: true },
          { en: "Send", ru: "отправьте", trap: true }
        ];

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

          if (/\b(108|404|205)\b/.test(t) && !hasRoom) {
            statusMsg = "Неверный номер палаты! Проверь свой больничный браслет слева — твоя палата Room 204.";
            statusBad = true;
            Sound.sfx("wrong");
            renderLockOnly();
            return;
          }
          if (/\bsend\b/.test(t) && !hasAction) {
            statusMsg = "Стоп — Send отправит запись Вэнсу! Выбери удаление: Delete my audio file, Room 204.";
            statusBad = true;
            Sound.sfx("wrong");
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
          statusMsg = "Команда не распознана. Скажи голосом или напиши: Delete my audio file, Room 204";
          statusBad = true;
          Juice.miss();
          Sound.sfx("wrong");
          renderLockOnly();
        };

        let vanceSeq = 0;
        const VANCE_LINE = "Alex, glad you're awake. Every senior engineer goes through the polygraph at nine. Don't be late.";
        const vanceCleanRate = (mult = 1) => mult / Math.max(0.7, (typeof level === "function" ? level().rate : 1) || 1);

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
            TileBuilder.mount(tbBox, {
              title: "Собери голосовую команду удаления",
              tiles: TAB_TILES,
              pool: tbPool,
              picked: tbPicked,
              submitLabel: "✓ Выполнить команду →",
              onChange(p, pk) { tbPool = p; tbPicked = pk; },
              onSubmit(s) {
                ReplyBox.via = "tiles";
                checkDeleteCommand(s);
              }
            });
          }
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
          if (phase === "vance" && !vanceConfirmed && /^[1-3]$/.test(e.key)) {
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
                    <img src="art/rubicon/p-vance-calm.jpg?v=9" alt="Arthur Vance">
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
                          ${listened ? `<div class="rb-whisper-transcript">🔊 Шёпот на записи (03:14, ваш голос): «…три четырнадцать… всё, имена уже поплыли… главное — не дёргайся утром… ищи слепую зону… давай, удачи тебе там, сменщик…»</div>` : ""}
                          <div class="row" style="margin-top:4px;flex-wrap:wrap">
                            <button type="button" class="btn ghost small" data-act="listen">${listened ? "🔊 Прослушать ещё раз" : "🔊 Прослушать запись сна"}</button>
                            ${!lockOpen ? `<button type="button" class="btn pink small" data-act="openLock">🗑 Delete Audio File</button>` : ""}
                          </div>

                          ${lockOpen ? `
                            <div class="rb-lock-panel">
                              <h5>🔒 Patient Voice Privacy Lock · Подтверждение пациента</h5>
                              <p class="rb-lock-msg ${statusBad ? "bad" : ""}">${esc(statusMsg || "Собери из карточек ниже (или скажи голосом) команду удаления и номер своей палаты:")}</p>
                              <div class="rb-tab-tb"></div>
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
            if (!wristSeen) {
              wristSeen = true;
              statusMsg = "На браслете виден номер палаты (Room 204). Собери команду из карточек или скажи голосом:";
            } else {
              statusMsg = "Собери команду из карточек ниже или произнеси голосом:";
            }
            statusBad = false;
            Sound.sfx("click");
            draw();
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
            say: "Hey Alex! I heard about your car crash. Are you feeling okay?",
            right: "I'm fine, thanks. Just a small headache.",
            wrong: [
              "Who are you? I forgot my name.",
              "No, I am a Russian agent."
            ],
            okBack: "Glad to hear it! I just came down from Vance's polygraph on Floor 8.",
            awkBack: "Whoa, easy man — you look pale. I just came from Vance's polygraph on Floor 8.",
            clueIdx: null
          },
          {
            floorTo: 3,
            say: "Did you hear the news? Someone turned off our AI firewall at midnight.",
            right: "Yeah, Vance called me. Was it an inside job?",
            wrong: [
              "Yes, I turned it off last night.",
              "What is a computer?"
            ],
            okBack: "Looks like it. Nobody broke the doors — someone used a Level 4 badge.",
            awkBack: "Careful, don't joke about that! Someone used a Level 4 badge at midnight.",
            clueIdx: 0,
            clueTitle: "Ночной инцидент: 00:00 (полночь)",
            clueSub: "Файрвол отключили изнутри пропуском 4-го уровня"
          },
          {
            floorTo: 4,
            say: "Don't worry, his first check is easy. He asks which project we lead on Floor 5.",
            right: "Easy. That's our team — Project Aurora.",
            wrong: [
              "We make coffee and pizza here, right?",
              "I have never worked in this building."
            ],
            okBack: "Right, Project Aurora! Just say it calmly to lock your baseline.",
            awkBack: "Still dizzy, huh? Remember — we lead Project Aurora on Floor 5.",
            clueIdx: 1,
            clueTitle: "Твой проект: Project Aurora",
            clueSub: "Руководишь командой Aurora на 5-м этаже"
          },
          {
            floorTo: 5,
            say: "Next, Vance checks yesterday's schedule. We both left the lab at eight PM, right?",
            right: "Right, we left together at eight PM.",
            wrong: [
              "No, I stayed in the office at midnight.",
              "I don't remember yesterday at all."
            ],
            okBack: "Exactly! Eight PM — four hours before the midnight hack.",
            awkBack: "Hey, don't mix that up! We both clocked out at eight PM yesterday.",
            clueIdx: 2,
            clueTitle: "Вечернее алиби: ушли в 8:00 PM",
            clueSub: "Ушли вместе за 4 часа до полуночного взлома"
          },
          {
            floorTo: 6,
            say: "Oh, one warning! The guard on Floor 8 makes you empty your pockets into a tray.",
            right: "Good to know. Only badge, phone, and keys?",
            wrong: [
              "What if I have secret spy papers?",
              "I refuse to show my pockets."
            ],
            okBack: "Yeah, just don't leave any late-night receipts in your jacket!",
            awkBack: "Trust me, check your jacket first — don't show him any late-night receipts!",
            clueIdx: 3,
            clueTitle: "На входе: досмотр карманов",
            clueSub: "Не класть в лоток охраны ночные чеки из куртки!"
          },
          {
            floorTo: 7,
            say: "Floor 7 — my stop! Last tip: take a slow deep breath before his trap question.",
            right: "Take a slow deep breath. Thanks, Kevin!",
            wrong: [
              "Can I hide in your lab instead?",
              "I'm going to break his polygraph."
            ],
            okBack: "Anytime, boss! Good luck on Floor 8!",
            awkBack: "Seriously, take a slow deep breath or the sensor goes red. Good luck on Floor 8!",
            clueIdx: 3,
            clueTitle: "Досмотр + глубокий вдох на датчике",
            clueSub: "Спрятать ночной чек у двери · Сбить пульс вдохом на ловушке"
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
            "2. Какой проект я веду в Rubicon?",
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
          const portraitSrc = `art/rubicon/p-kevin-${kevinMood === "happy" ? "happy" : kevinMood === "hm" ? "hm" : "calm"}.jpg?v=9`;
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
                        <span class="rb-cab-nametag">Kevin Brooks · Project Aurora</span>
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
                      <p class="rb-thought-p" style="margin:0">💭 Стеклянный холл Rubicon. До полиграфа восемь минут — а в кабину лифта с кофе заходит парень из моего отдела и улыбается мне как старому другу.</p>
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
                      <p class="rb-thought-p" style="margin:0">💭 Отлично: мой проект — <b>Aurora</b>, а из офиса я вчера ушёл в <b>восемь вечера</b>. Но если на входе заставят вывернуть карманы — мокрый ночной чек с девятого шоссе меня тут же похоронит!</p>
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
            Dossier.set("kevin", "role", "Ведущий инженер моей команды (Project Aurora)");
            Dossier.set("kevin", "note", "Подтвердил, что вчера мы ушли из офиса вместе в 20:00");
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
              Notes.add({ kind: "heard", src: "talk", time: "08:55", text: "Шпаргалка от Кевина в лифте: веду Project Aurora (5 этаж), ушёл вчера в 8:00 PM. На 8-м этаже у Вэнса проверяют карманы, а перед вопросом-ловушкой нужен глубокий вдох." });
              Store.save();
              render();
              sayMind("Отлично: мой проект — Aurora, а из офиса я вчера ушёл в восемь вечера. Но если на входе заставят вывернуть карманы — мокрый ночной чек с девятого шоссе меня тут же похоронит!", { force: true });
            }
          } else if (act === "finishLift") {
            cleanup();
            Voice.stop();
            host.onclick = null;
            resolve();
          }
        };

        render();
        sayMind("Стеклянный холл Rubicon. До полиграфа восемь минут — а в кабину лифта с кофе заходит парень из моего отдела и улыбается мне как старому другу.", { force: true });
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
            name: "Wet Gas Receipt · 01:28 AM",
            sub: "Highway 9 Station (2 mi from Rubicon) · Paid Cash",
            note: "⚠️ ОПАСНО: время 01:28 ночи возле кампуса ломает твоё алиби про уход домой в 8:00 PM!",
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

        const POCKET_TILES = [
          { en: "Yes,", ru: "да," },
          { en: "my pockets", ru: "мои карманы" },
          { en: "are empty.", ru: "пусты" },
          { en: "I hid a receipt.", ru: "я спрятал чек", trap: true }
        ];

        const destroyReply = () => { if (reply) { reply.destroy(); reply = null; } };
        Game.onLeave(() => { destroyReply(); Voice.stop(); });

        const checkSortingReady = async () => {
          const safeInTray = where.badge === "tray" && where.phone === "tray" && where.keys === "tray";
          const receiptInTray = where.receipt === "tray";
          const receiptTrashed = where.receipt === "trash";

          if (receiptInTray) {
            tipMsg = "⚠️ ВНИМАНИЕ: ты положил в лоток ночной чек на 01:28 ночи! Вэнс сразу поймёт, что ночью ты был у кампуса, а не дома с 8 вечера. Забери чек из лотка и скинь в урну!";
            tipKind = "warn";
            Sound.sfx("wrong");
            render();
            return;
          }

          if (safeInTray && receiptTrashed && stage === "sort") {
            stage = "confirm";
            tipMsg = "✓ Карманы чисты! Чек на 01:28 ночи уничтожен, а пропуск, телефон и ключи лежат в лотке. Подтверди охраннику по-английски, что карманы пусты.";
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
          renderReplyMsg();
          await Voice.sayAsync(guardLine, { who: "guard", rate: studioRate(1) });
        };

        const finishCheckpoint = async (byVoice) => {
          stage = "cleared";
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
            TileBuilder.mount(tbSlot, {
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
              tipMsg = "✓ Ночной чек с Шоссе 9 (01:28 AM) скомкан и сброшен в урну. Осталось положить остальные вещи в лоток.";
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
            sayMind("Вот и лоток досмотра. Пропуск, телефон и ключи можно смело класть на стол — а вот ночной чек с заправки у кампуса надо незаметно скинуть в урну.", { force: false });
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
            kicker: "ПРОВЕРКА 3 / 6 · ПРОЕКТ НА 5-М ЭТАЖЕ",
            say: "Your project name, Alex. Which team do you lead on Floor 5?",
            hint: "Вспомни подсказку Кевина из лифта: вы ведёте Project Aurora.",
            model: "I lead Project Aurora.",
            tiles: [
              { en: "I lead", ru: "я руковожу" },
              { en: "Project Aurora.", ru: "проектом Aurora" },
              { en: "the hospital.", ru: "больницей", trap: true },
              { en: "I forgot.", ru: "я забыл", trap: true }
            ],
            needBreath: false,
            check(t) {
              if (/\b(hospital|clinic|forgot|don t know|dont know)\b/.test(t) && !/\baurora\b/.test(t)) {
                return {
                  trapWarn: "⚠️ Кевин в лифте напомнил название твоей лаборатории на 5-м этаже: Project Aurora!",
                  heat: 8,
                  ask: "Your project name, Alex. Which team do you lead on Floor 5?"
                };
              }
              if (/\b(aurora)\b/.test(t)) return { ok: true };
              return { ok: false, ask: "Your project name, Alex. Which team do you lead on Floor 5?" };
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
                  trapWarn: "⚠️ В полночь отключили файрвол, а в 01:40 случилась авария! Из офиса вы с Кевином ушли в 8 вечера (at eight PM).",
                  heat: 14,
                  ask: "And what time did you clock out yesterday evening?"
                };
              }
              if (/\b(eight|8|twenty|20)\b/.test(t)) return { ok: true };
              return { ok: false, ask: "And what time did you clock out yesterday evening?" };
            },
            okSay: "Project Aurora, clocked out at eight PM. Matches Kevin's statement and the gate log."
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
            kicker: "ВОПРОС 6 / 6 · ГЛАВНЫЙ ВОПРОС О НОЧНОМ ВЗЛОМЕ",
            mood: "sus",
            say: "Final question, Alex. Look at me. At midnight, someone disabled our internal AI firewall from inside this building. Did you access the server core last night, or help anyone break in?",
            thought: "Главный вопрос. Я действительно понятия не имею, где был в полночь… поэтому могу сказать «нет» абсолютно спокойно.",
            hint: "Собери или произнеси чёткое отрицание — пустая память сохранит твой пульс идеально ровным.",
            model: "No, I did not access the server core.",
            tiles: [
              { en: "No, I did not", ru: "нет, я не" },
              { en: "access", ru: "заходил в" },
              { en: "the server core.", ru: "серверное ядро" },
              { en: "Yes, I broke in.", ru: "да, я взломал его", trap: true }
            ],
            needBreath: false,
            check(t) {
              const admit = /\b(yes|yeah|i did|i hacked|i broke|guilty)\b/.test(t) && !/\b(not|no|never|didn t|didnt)\b/.test(t);
              if (admit) return { leak: true };
              const deny = /\b(no|not|never|didn t|didnt|innocent|nobody|no one)\b/.test(t);
              if (deny) return { ok: true };
              return { ok: false, ask: "Answer yes or no for the sensor, Alex. Did you access the server core last night?" };
            },
            okSay: "Seventy-two beats per minute. Not even a flicker. Either you're completely clean, Alex… or you forgot your own sins. You're cleared. Get back to work."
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
          if (!text || verdictDone || failedOut || tok.dead) return;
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
            statusNote = res.trapWarn;
            statusBad = true;
            await speakVance(res.ask || q.say, "sus", false);
            return;
          }

          if (res.leak) {
            Heat.add(35, "признался во взломе ядра на полиграфе");
            targetBpm = 116;
            setTimeout(() => { if (!spiked) targetBpm = 76; }, 1800);
            if (Heat.over()) return triggerPolyFail();
            statusNote = "⚠️ Ни в коем случае не признавай взлом! Собери чёткое отрицание: No, I did not access the server core.";
            statusBad = true;
            await speakVance("Answer yes or no for the sensor, Alex. Did you access the server core last night?", "sus", false);
            return;
          }

          if (/\b(i am russian|from russia|born in russia|spy|secret agent|amnesia|forgot my name)\b/.test(t)) {
            Heat.add(30, "признание перед Артуром Вэнсом");
            if (Heat.over()) return triggerPolyFail();
            statusNote = "⚠️ Не выдавай себя! Держись легенды из шпаргалки слева.";
            statusBad = true;
            await speakVance(q.say, "sus", false);
            return;
          }

          if (res.ok) {
            return advanceQuestion(q, ReplyBox.via === "voice");
          }

          // Уточняющий переспрос Вэнса
          statusNote = "Вэнс ждёт точного ответа по делу — собери нужные карточки или посмотри сводку легенды слева.";
          statusBad = true;
          await speakVance(res.ask, "sus", false);
        };

        const triggerPolyFail = async () => {
          failedOut = true;
          spiked = true;
          targetBpm = 135;
          destroyReply();
          await speakVance("Sensor redline. Security — lock the door. Mr. Frost isn't going anywhere today.", "sus", false);
          stopLoops();
          resolve({ fail: "Засветка 100. Полиграф Артура Вэнса зашкалил — охрана заблокировала выход из кабинета." });
        };

        const advanceQuestion = async (q, byVoice) => {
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
            Dossier.set("vance", "note", "Его полиграф признал меня чистым (72 BPM): пустая память спасла мне жизнь");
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
          if (tbSlot && !verdictDone && !failedOut && q.tiles) {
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
          if (!slot || verdictDone || failedOut) return;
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
          const vanceImg = vanceMood === "sus" ? "art/rubicon/p-vance-sus.jpg?v=9" : "art/rubicon/p-vance-calm.jpg?v=9";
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
                    <div><span>Проект (5 этаж)</span><b>Project Aurora</b></div>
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

                  ${!verdictDone ? `
                    <div class="rb-poly-console">
                      <div class="rb-poly-hint">
                        <b>Подсказка</b>
                        <p>${esc(q.hint)}</p>
                      </div>
                      <div class="rb-poly-tb"></div>
                      <div class="rb-poly-reply"></div>
                    </div>` : `
                    <div class="rb-poly-verdict">
                      <div class="rb-verdict-stamp">✓ NO DECEPTION DETECTED · CLEARED</div>
                      <p>Детектор лжи зафиксировал идеальные <b>72 уд/мин</b>. Вэнс снимает датчик с твоего пальца и открывает доступ ко всем этажам корпуса.</p>
                      <button type="button" class="btn primary" style="width:100%;justify-content:center;padding:13px 18px;font-size:15px" data-act="donePoly">
                        Выйти из кабинета Артура Вэнса →
                      </button>
                    </div>`}
                </aside>
              </div>
            </section>`;

          startOscilloscope();
          if (!verdictDone && !failedOut) mountPolyReply();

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
                <img src="art/rubicon/p-alex-clinic.jpg?v=9" alt="">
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
