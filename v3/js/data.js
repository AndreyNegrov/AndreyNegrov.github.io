// ═══════════════════════════════════════════════════════════════════════════
// ПОЗЫВНОЙ: ИНЕЙ (v3 Graphic-Novel Caper Edition) — Сценарий и Словарь
// ═══════════════════════════════════════════════════════════════════════════

window.INEY_DATA = (() => {
  const CAST = {
    claire: {
      id: "claire",
      name: "Доктор Клэр Беннетт",
      enName: "Dr. Claire Bennett",
      role: "Дежурный врач · Медблок Rubicon",
      lang: "en",
      gender: "f",
      shots: {
        calm: "art/gn-claire-calm.jpg",
        warm: "art/gn-claire-warm.jpg",
        probe: "art/gn-claire-probe.jpg",
        alert: "art/gn-claire-alert.jpg"
      }
    },
    vance: {
      id: "vance",
      name: "Артур Вэнс",
      enName: "Arthur Vance",
      role: "Шеф безопасности · Rubicon",
      lang: "en",
      gender: "m",
      portrait: "art/gn-vance.jpg"
    },
    aura: {
      id: "aura",
      name: "AURA MedOS",
      lang: "en",
      gender: "f"
    },
    alex_en: {
      id: "alex_en",
      name: "Alex Frost",
      lang: "en",
      gender: "m"
    },
    mind: {
      id: "mind",
      name: "Мысли",
      lang: "ru",
      gender: "m"
    },
    alex_whisper: {
      id: "alex_whisper",
      name: "Запись 03:14",
      lang: "ru",
      gender: "m"
    }
  };

  const GLOSSARY = {
    room: "палата, комната",
    "two-oh-four": "204 (два-ноль-четыре)",
    awake: "очнулся, проснулся",
    heading: "иду, захожу",
    morning: "доброе утро; утро",
    alex: "Алекс (имя по документам)",
    frost: "Фрост (фамилия по легенде)",
    highway: "шоссе, трасса",
    patrol: "дорожный патруль",
    brought: "привёз, доставил",
    around: "около, примерно в",
    two: "два (02:00)",
    car: "машина",
    clipped: "задела по касательной",
    guardrail: "отбойник, ограждение",
    feeling: "самочувствие; чувствуешь себя",
    still: "всё ещё, по-прежнему",
    "in one piece": "цел и невредим",
    piece: "часть, кусок",
    doc: "док (разг. к врачу)",
    bad: "сильно (повреждена); плохо",
    barely: "едва, почти нет",
    dent: "вмятина",
    bumper: "бампер",
    dry: "сухой, сдержанный (юмор); пересохший",
    humor: "юмор",
    intact: "цел, на месте",
    alright: "в порядке; ладно",
    thanks: "спасибо",
    slight: "лёгкая, небольшая",
    headache: "головная боль",
    expected: "ожидаемо, нормально",
    mild: "лёгкое",
    concussion: "сотрясение мозга",
    vitals: "пульс и давление (показатели)",
    steady: "ровные, в норме",
    clear: "ясная (голова), чистый",
    enough: "достаточно, вполне",
    anyone: "кто-нибудь",
    hurt: "пострадал",
    road: "дорога",
    empty: "пустой",
    stretch: "участок трассы",
    speech: "речь",
    pupils: "зрачки",
    normal: "нормальные",
    plain: "простой, обычный",
    standard: "стандартный",
    protocol: "протокол, порядок",
    sign: "подписать",
    work: "работа, рабочий",
    clearance: "допуск к работе / уровень секретности",
    full: "полное",
    name: "имя и фамилия",
    position: "должность",
    rubicon: "Rubicon (ИИ-корпорация)",
    where: "откуда, где",
    lead: "руководитель, ведущий спец",
    ai: "ИИ (искусственный интеллект)",
    security: "безопасность, киберзащита",
    columbus: "Колумбус (столица Огайо)",
    ohio: "штат Огайо, США",
    run: "руковожу, веду",
    born: "родился",
    "in charge of": "отвечаю за, руковожу",
    charge: "ответственность",
    "across the board": "по всем пунктам",
    wristband: "больничный браслет на руке",
    role: "должность, роль",
    "grow up": "вырасти (где вырос)",
    unusual: "необычная, любопытная",
    note: "пометка, запись",
    night: "ночной; ночь",
    monitor: "монитор наблюдения, датчик",
    though: "впрочем, правда",
    three: "три (03:00)",
    spoke: "говорил",
    sleep: "сон; спать",
    sounded: "звучало",
    fluent: "беглый, свободный (о языке)",
    russian: "русский язык",
    "hold on": "погоди, стоп",
    "heart rate": "пульс, сердцебиение",
    jumped: "подскочил",
    "one-sixteen": "116 (ударов в минуту)",
    guy: "парень",
    "pick up": "выучить, подхватить",
    hospitals: "больницы",
    jumpy: "нервный, напряжённый",
    lines: "фразы, реплики из кино",
    "cold war": "Холодная война",
    movies: "фильмы, кино",
    "fair point": "логично, справедливо",
    nervous: "нервничать",
    stick: "застревать в голове",
    took: "брал, слушал (курс)",
    semesters: "семестра",
    college: "колледж",
    guess: "видимо, наверное",
    shook: "встряхнуло",
    loose: "наружу (всплыло в памяти)",
    brains: "мозг",
    strange: "странные",
    bump: "удар головой",
    explains: "объясняет",
    plenty: "вполне достаточно",
    years: "годы",
    "late-night": "ночные",
    online: "онлайн, сетевые",
    games: "игры",
    eastern: "восточно-",
    european: "европейские",
    servers: "серверы",
    engineers: "инженеры",
    campus: "кампус",
    chart: "медкарта",
    classes: "курсы, занятия",
    joke: "шутка",
    file: "личное дело",
    arthur: "Артур (Вэнс)",
    vance: "Вэнс (шеф безопасности)",
    syncing: "отправляю, синхронизирую",
    log: "запись, журнал",
    wait: "подождите",
    mouth: "во рту, рот",
    completely: "совсем, полностью",
    cold: "холодная",
    water: "вода",
    first: "сначала",
    grab: "захватить, принести",
    something: "что-нибудь (таблетку)",
    before: "прежде чем, до",
    send: "отправить",
    second: "секунда",
    dizzy: "кружится голова",
    chance: "шанс, можно ли",
    glass: "стакан",
    stand: "вставать",
    ibuprofen: "ибупрофен (от головы)",
    station: "пост медсестёр",
    hall: "коридор",
    forty: "сорок",
    seconds: "секунд",
    session: "сессия планшета",
    locked: "заблокирована",
    attending: "лечащий",
    physician: "врач",
    credentials: "доступ врача",
    required: "требуется",
    voice: "голосовой; голос",
    privacy: "конфиденциальность",
    override: "сброс блокировки",
    command: "команда",
    target: "файл",
    number: "номер",
    rejected: "отклонено",
    confirm: "подтвердите",
    cancel: "отменить",
    delete: "удалить, стереть",
    audio: "аудио, запись",
    upload: "отправка, загрузка",
    purged: "полностью стёрта",
    packet: "пакет выписки",
    transfer: "отправка",
    clean: "чисто",
    discharge: "выписка",
    "went through": "ушла, прошла",
    slow: "поспокойнее, не спеша",
    breached: "взломал",
    internal: "внутренняя",
    network: "сеть",
    midnight: "полночь",
    inside: "изнутри",
    perimeter: "периметр здания",
    downstairs: "внизу, у входа",
    senior: "ведущий, старший",
    polygraph: "полиграф (детектор лжи)",
    nine: "девять (09:00)",
    waiting: "ждать",
    understood: "понял, принято",
    "on my way": "уже выхожу",
    "copy that": "принято",
    ten: "десять",
    minutes: "минут",
    sharp: "ровно",
    floor: "этаж",
    eight: "восемь (8-й этаж)",
    receipt: "чек",
    sublingual: "подъязычная (капсула)",
    capsule: "капсула",
    blister: "блистер"
  };

  const RU_LINES = {
    "room two-oh-four is awake. i'm heading in now.":
      "Двести четвёртая проснулась. Я захожу.",
    "morning, alex. highway patrol brought you in around two am after your car clipped a guardrail. how are you feeling?":
      "Доброе утро, Алекс. Около двух ночи патруль привёз тебя с трассы — машина чиркнула об отбойник. Как самочувствие?",
    "still in one piece, doc. how bad is the car?":
      "Вроде цел, док. Насколько плоха машина?",
    "i'm alright, thanks. just a slight headache.":
      "Я в порядке, спасибо. Только лёгкая головная боль.",
    "clear enough. did anyone else get hurt on that road?":
      "Голова ясная. На дороге больше никто не пострадал?",
    "barely a dent on the bumper. good to see your dry humor is intact.":
      "На бампере едва заметная вмятина. Рада, что твой сухой юмор при тебе.",
    "that's expected after a mild concussion. your vitals look steady.":
      "После лёгкого ушиба это нормально. Пульс и давление ровные.",
    "no, empty stretch of highway 9. just you and the guardrail.":
      "Нет, пустой участок девятого шоссе. Только ты и отбойник.",
    "good. speech is clear, pupils look normal.":
      "Хорошо. Речь чистая, зрачки в норме.",
    "tell me in plain english, alex — how does your head feel right now?":
      "Скажи по-английски, Алекс — как сейчас голова?",
    "standard protocol before i sign your work clearance. give me your full name, your position at rubicon, and where you're from.":
      "Формальность перед подписью допуска. Назови полное имя, должность в Rubicon и откуда ты родом.",
    "alex frost. lead ai security at rubicon. columbus, ohio.":
      "Алекс Фрост. Руководитель защиты ИИ в Rubicon. Колумбус, Огайо.",
    "i'm alex frost. i run ai security here, born in ohio.":
      "Я Алекс Фрост. Веду здесь защиту ИИ, родился в Огайо.",
    "still alex frost from ohio, and still in charge of ai security.":
      "По-прежнему Алекс Фрост из Огайо — и всё ещё отвечаю за защиту ИИ.",
    "clean across the board. alex frost, ai security, ohio.":
      "Точно по всем пунктам. Алекс Фрост, защита ИИ, Огайо.",
    "start with your full name on the wristband, alex.":
      "Начни с полного имени на браслете, Алекс.",
    "and your role here at rubicon?":
      "А кем ты работаешь в Rubicon?",
    "and where did you grow up?":
      "А где ты вырос?",
    "one unusual note on the night monitor, though. around three am, you spoke in your sleep. sounded like fluent russian.":
      "Правда, на ночном мониторе осталась любопытная запись. Около трёх ночи ты говорил во сне. Звучало как беглый русский.",
    "hold on — your heart rate just jumped to one-sixteen. where did a guy from ohio pick up russian like that?":
      "Стоп — у тебя пульс только что подскочил до ста шестнадцати. Где это парень из Огайо так нахватался русского?",
    "hospitals make me jumpy. the russian is just lines from old cold war movies.":
      "Больницы действуют мне на нервы. А русский — просто фразы из старых фильмов про Холодную войну.",
    "took two semesters in college. guess the concussion shook it loose.":
      "Ходил два семестра в колледже. Видимо, от удара головой всплыло.",
    "years of late-night online games with eastern european servers, doc.":
      "Годы ночных онлайн-игр на восточноевропейских серверах, док.",
    "fair point — monitors make everyone nervous. old movies do stick with you.":
      "Справедливо — от датчиков все нервничают. А старое кино и правда заседает в голове.",
    "brains do strange things after a bump. two semesters explains plenty.":
      "После удара мозг выдаёт странные штуки. Два семестра всё объясняют.",
    "okay, i've actually heard that one from half the engineers on campus.":
      "Ладно, вот это я слышу от половины инженеров вашего кампуса.",
    "give me something to put on the chart, alex — college classes, movies, or games?":
      "Мне нужно что-то указать в карте, Алекс — колледж, кино или игры?",
    "that doesn't sound like a joke, alex. your clearance file says ohio. should i call arthur vance in here?":
      "Не похоже на шутку, Алекс. В твоей анкете указан Огайо. Мне позвать сюда Артура Вэнса?",
    "alright, i'm syncing your chart and night monitor log over to arthur vance in security right now.":
      "Ладно, сейчас отправляю твою карту и запись ночного монитора Артуру Вэнсу в службу безопасности.",
    "wait, doc — my mouth is completely dry. could i get some cold water first?":
      "Подождите, док — во рту совсем пересохло. Можно сначала стакан холодной воды?",
    "hold on. could you grab me something for this headache before you send that?":
      "Секунду. Не принесёте что-нибудь от головы, прежде чем отправлять карту?",
    "give me a second — i feel a bit dizzy. any chance of a glass of water?":
      "Погодите — слегка кружится голова. Можно попросить стакан воды?",
    "sure, don't stand up yet. i'll grab water and an ibuprofen from the station down the hall. back in forty seconds.":
      "Конечно, только не вставай. Возьму воду и ибупрофен на посту по коридору. Вернусь через сорок секунд.",
    "before i hit send — did you need water or something for that headache?":
      "Прежде чем я нажму отправку — тебе принести воды или таблетку от головы?",
    "session locked. attending physician credentials required.":
      "Экран заблокирован. Нужен доступ лечащего врача.",
    "voice privacy override. state command, target log, and room number.":
      "Голосовой сброс записи. Назовите команду, файл и номер палаты.",
    "override rejected. confirm room two-oh-four and cancel or delete command.":
      "Отклонено. Назовите палату 204 и команду отмены или удаления.",
    "night audio log purged from security packet. transfer clean.":
      "Ночная аудиозапись стёрта из пакета безопасности. Отчёт чист.",
    "cancel audio upload, room 204.":
      "Отменить загрузку аудио, палата 204.",
    "delete night audio, room 204.":
      "Удалить ночное аудио, палата 204.",
    "here's your water. looks like the discharge packet already went through. take it slow today, alex.":
      "Держи воду. О, карта выписки уже ушла сама. Побереги голову сегодня, Алекс.",
    "alex. glad you're awake. someone breached our internal ai network at midnight — from inside the perimeter. my car is downstairs. every senior lead goes on the polygraph at nine. don't keep me waiting.":
      "Алекс. Рад, что ты на ногах. В полночь кто-то вскрыл нашу внутреннюю сеть ИИ — прямо изнутри здания. Моя машина у входа. В девять утра все руководители проходят полиграф. Не опаздывай.",
    "understood, arthur. i'm heading downstairs now.":
      "Понял, Артур. Уже спускаюсь.",
    "on my way, mr. vance. see you at nine.":
      "Выхожу, мистер Вэнс. До встречи в девять.",
    "copy that. give me ten minutes.":
      "Принято. Дайте десять минут.",
    "nine sharp, floor eight. vance out.":
      "Ровно в девять, восьмой этаж. Конец связи.",
    "sorry? speak english with me, alex.":
      "Прости? Говори со мной по-английски, Алекс."
  };

  const OPENING_THOUGHT =
    "Так. Потолок дорогой, руки-ноги целы, голова почти не гудит. Не хватает ровно двух мелочей: я не помню, как меня зовут… и почему-то думаю об этом по-русски.";

  const ROOM_NODES = [
    {
      id: "wrist",
      idx: "01",
      x: 38,
      y: 78,
      label: "Запястье",
      closeupImg: "art/gn-closeup-wrist.jpg",
      kicker: "БРАСЛЕТ ПАЦИЕНТА · ПАЛАТА 204",
      title: "Биометрический браслет и датчик пульса",
      unlocksCover: true,
      rows: [
        ["ИМЯ В КАРТЕ", "Alex Frost · 32"],
        ["ДОЛЖНОСТЬ", "Lead AI Security · Rubicon"],
        ["МЕСТО РОЖДЕНИЯ", "Columbus, Ohio, USA"]
      ],
      sampleEn: "Alex Frost. Lead AI security at Rubicon. Columbus, Ohio.",
      thought: "Алекс Фрост, тридцать два года. Руководитель защиты ИИ в компании Рубикон, родом из Колумбуса, штат Огайо. Что ж — будем знакомы, Алекс."
    },
    {
      id: "jacket",
      idx: "02",
      x: 13,
      y: 74,
      label: "Куртка",
      closeupImg: "art/gn-closeup-jacket.jpg",
      kicker: "ЛИЧНЫЕ ВЕЩИ НА КРЕСЛЕ",
      title: "Внутренний карман кожаной куртки",
      rows: [
        ["ЧЕК В КАРМАНЕ", "Highway 9 Overlook · 01:28 AM"],
        ["УПАКОВКА", "Sublingual capsule · 1 blister empty"],
        ["АНАЛИЗ КРОВИ", "Alcohol 0.00% · Clean"]
      ],
      thought: "Ночной чек с девятого шоссе, ноль алкоголя в крови — и пустая упаковка от одной капсулы под язык. Значит, память отшибло не бампером. Я выключил её сам."
    },
    {
      id: "terminal",
      idx: "03",
      x: 85,
      y: 51,
      label: "Планшет",
      closeupImg: "art/gn-heist-pad.jpg",
      kicker: "ПРИКРОВАТНЫЙ ЭКРАН AURA",
      title: "Черновик выписки для службы безопасности",
      unlocksThreat: true,
      hasAudioWhisper: true,
      whisperText: "Если ты это слушаешь — препарат сработал и память чистая. В девять утра Вэнс прогонит всех через полиграф. Удали эту запись до выписки… и не дёргайся.",
      rows: [
        ["ПОЛУЧАТЕЛЬ", "Arthur Vance · Security Director"],
        ["ВЛОЖЕНИЕ", "night_monitor_0314.wav · Russian speech"],
        ["ДОСТУП", "Session locked by physician"]
      ],
      thought: "А вот и привет от ночного меня: в три часа ночи я заговорил во сне по-русски, и умная палата аккуратно подшила запись к отчёту для шефа безопасности. Надо убирать."
    },
    {
      id: "window",
      idx: "04",
      x: 25,
      y: 42,
      label: "Окно",
      closeupImg: "art/gn-menu.jpg",
      kicker: "ВИД НА КАМПУС RUBICON",
      title: "Главный корпус и машина у входа",
      rows: [
        ["ГЛАВНЫЙ ЗАЛ", "Rubicon AI Core · Floor 8"],
        ["У ПОДЪЕЗДА", "Black security SUV waiting downstairs"],
        ["ВРЕМЯ СБОРА", "09:00 AM Mandatory Polygraph"]
      ],
      thought: "Через двор — главный корпус Рубикон, а у входа уже греет мотор чёрный внедорожник охраны. Ждут явно меня."
    }
  ];

  const DOCTOR_BEATS = [
    {
      id: "status",
      step: "Сцена 1/4 · Осмотр",
      shot: "calm",
      say: "Morning, Alex. Highway patrol brought you in around two AM after your car clipped a guardrail. How are you feeling?",
      bpmTarget: 72,
      options: [
        {
          style: "irony",
          tag: "С иронией",
          en: "Still in one piece, Doc. How bad is the car?",
          nextShot: "warm",
          bpmDelta: -3,
          reply: "Barely a dent on the bumper. Good to see your dry humor is intact."
        },
        {
          style: "calm",
          tag: "Спокойно",
          en: "I'm alright, thanks. Just a slight headache.",
          nextShot: "calm",
          bpmDelta: -2,
          reply: "That's expected after a mild concussion. Your vitals look steady."
        },
        {
          style: "tactical",
          tag: "Расспросить",
          en: "Clear enough. Did anyone else get hurt on that road?",
          nextShot: "calm",
          bpmDelta: 0,
          reply: "No, empty stretch of Highway 9. Just you and the guardrail."
        }
      ],
      chips: [
        { en: "Still in one piece,", ru: "вроде цел," },
        { en: "Doc.", ru: "док." },
        { en: "How bad", ru: "насколько плоха" },
        { en: "is the car?", ru: "машина?" },
        { en: "Who am I?", ru: "кто я?", trap: true }
      ],
      freeCheck(normTxt) {
        if (/\b(russian|russia|moscow|spy|agent)\b/.test(normTxt)) return { trap: true };
        if (/\b(fine|good|okay|ok|alright|better|well|piece|clear|headache|dizzy|hurt|car|thanks|morning)\b/.test(normTxt)) {
          return {
            ok: true,
            style: /\b(car|piece|bumper)\b/.test(normTxt) ? "irony" : "calm",
            nextShot: "calm",
            bpmDelta: -2,
            reply: "Good. Speech is clear, pupils look normal."
          };
        }
        return { ok: false, ask: "Tell me in plain English, Alex — how does your head feel right now?" };
      }
    },

    {
      id: "cover",
      step: "Сцена 2/4 · Проверка памяти",
      shot: "probe",
      say: "Standard protocol before I sign your work clearance. Give me your full name, your position at Rubicon, and where you're from.",
      bpmTarget: 75,
      checklist: [
        { id: "name", label: "Alex Frost" },
        { id: "role", label: "Rubicon AI Security" },
        { id: "origin", label: "Ohio" }
      ],
      options: [
        {
          style: "calm",
          tag: "Чётко по карте",
          en: "Alex Frost. Lead AI security at Rubicon. Columbus, Ohio.",
          nextShot: "warm",
          bpmDelta: -3,
          reply: "Clean across the board. Alex Frost, AI security, Ohio."
        },
        {
          style: "calm",
          tag: "Непринуждённо",
          en: "I'm Alex Frost. I run AI security here, born in Ohio.",
          nextShot: "calm",
          bpmDelta: -2,
          reply: "Clean across the board. Alex Frost, AI security, Ohio."
        },
        {
          style: "irony",
          tag: "С усмешкой",
          en: "Still Alex Frost from Ohio, and still in charge of AI security.",
          nextShot: "warm",
          bpmDelta: -3,
          reply: "Clean across the board. Alex Frost, AI security, Ohio."
        }
      ],
      chips: [
        { en: "Alex Frost.", ru: "Алекс Фрост." },
        { en: "Lead AI security", ru: "глава защиты ИИ" },
        { en: "at Rubicon.", ru: "в Rubicon." },
        { en: "Columbus, Ohio.", ru: "Колумбус, Огайо." },
        { en: "Moscow.", ru: "Москва.", trap: true }
      ],
      freeCheck(normTxt, acc) {
        if (/\b(moscow|russia|russian|spy|agent)\b/.test(normTxt)) return { trap: true };
        if (/\b(alex|frost)\b/.test(normTxt)) acc.add("name");
        if (/\b(rubicon|security|ai|lead)\b/.test(normTxt)) acc.add("role");
        if (/\b(ohio|columbus)\b/.test(normTxt)) acc.add("origin");
        if (acc.size >= 3) {
          return {
            ok: true,
            style: "calm",
            nextShot: "warm",
            bpmDelta: -3,
            reply: "Clean across the board. Alex Frost, AI security, Ohio."
          };
        }
        if (!acc.has("name")) return { ok: false, ask: "Start with your full name on the wristband, Alex." };
        if (!acc.has("role")) return { ok: false, ask: "And your role here at Rubicon?" };
        return { ok: false, ask: "And where did you grow up?" };
      }
    },

    {
      id: "russian_spike",
      step: "Сцена 3/4 · Сюрприз в 03:14 (116 BPM!)",
      shot: "probe",
      intro: "One unusual note on the night monitor, though. Around three AM, you spoke in your sleep. Sounded like fluent Russian.",
      spikeBpm: 116,
      thought: "Пульс сто шестнадцать — датчик меня сейчас сдаст. Выдыхаем и спокойно выдаём самую банальную американскую байку про кино или колледж.",
      shotAfterIntro: "alert",
      say: "Hold on — your heart rate just jumped to one-sixteen. Where did a guy from Ohio pick up Russian like that?",
      options: [
        {
          style: "irony",
          tag: "Шутка про кино",
          en: "Hospitals make me jumpy. The Russian is just lines from old Cold War movies.",
          nextShot: "warm",
          bpmSet: 71,
          reply: "Fair point — monitors make everyone nervous. Old movies do stick with you."
        },
        {
          style: "calm",
          tag: "Курс в колледже",
          en: "Took two semesters in college. Guess the concussion shook it loose.",
          nextShot: "calm",
          bpmSet: 73,
          reply: "Brains do strange things after a bump. Two semesters explains plenty."
        },
        {
          style: "tactical",
          tag: "Ночные игры",
          en: "Years of late-night online games with Eastern European servers, Doc.",
          nextShot: "warm",
          bpmSet: 72,
          reply: "Okay, I've actually heard that one from half the engineers on campus."
        }
      ],
      chips: [
        { en: "Took two semesters", ru: "брал два семестра" },
        { en: "in college.", ru: "в колледже." },
        { en: "Guess the concussion", ru: "видимо, удар головой" },
        { en: "shook it loose.", ru: "это встряхнул." },
        { en: "I am Russian.", ru: "я русский.", trap: true }
      ],
      freeCheck(normTxt) {
        if (/\b(i am russian|im russian|from russia|from moscow|secret agent|i am a spy)\b/.test(normTxt)) {
          return { trap: true };
        }
        if (/\b(movie|movies|film|films|college|semester|semesters|school|university|class|classes|game|games|online|friend|friends|book|books|youtube|jumpy|nervous)\b/.test(normTxt)) {
          return {
            ok: true,
            style: "calm",
            nextShot: "warm",
            bpmSet: 72,
            reply: "Brains do strange things after a bump. Two semesters explains plenty."
          };
        }
        return { ok: false, ask: "Give me something to put on the chart, Alex — college classes, movies, or games?" };
      }
    },

    {
      id: "distract",
      step: "Сцена 4/4 · Отвлечь врача",
      shot: "calm",
      say: "Alright, I'm syncing your chart and night monitor log over to Arthur Vance in Security right now.",
      bpmTarget: 86,
      thought: "Сейчас она одним касанием отправит карту и мою запись прямиком Вэнсу. Надо выпроводить её из палаты секунд на сорок — попросить воды или таблетку от головы.",
      options: [
        {
          style: "tactical",
          tag: "Стакан воды",
          en: "Wait, Doc — my mouth is completely dry. Could I get some cold water first?",
          nextShot: "calm",
          bpmDelta: -6,
          reply: "Sure, don't stand up yet. I'll grab water and an ibuprofen from the station down the hall. Back in forty seconds."
        },
        {
          style: "calm",
          tag: "Таблетка от головы",
          en: "Hold on. Could you grab me something for this headache before you send that?",
          nextShot: "calm",
          bpmDelta: -5,
          reply: "Sure, don't stand up yet. I'll grab water and an ibuprofen from the station down the hall. Back in forty seconds."
        },
        {
          style: "irony",
          tag: "Кружится голова",
          en: "Give me a second — I feel a bit dizzy. Any chance of a glass of water?",
          nextShot: "calm",
          bpmDelta: -5,
          reply: "Sure, don't stand up yet. I'll grab water and an ibuprofen from the station down the hall. Back in forty seconds."
        }
      ],
      chips: [
        { en: "Hold on.", ru: "секунду." },
        { en: "Could you grab me", ru: "не принесёте" },
        { en: "something for this headache", ru: "что-нибудь от головы" },
        { en: "before you send that?", ru: "до отправки?" },
        { en: "Send it now.", ru: "отправляйте.", trap: true }
      ],
      freeCheck(normTxt) {
        if (/\bsend it\b/.test(normTxt) && !/\bbefore\b/.test(normTxt)) {
          return { ok: false, ask: "Before I hit send — did you need water or something for that headache?" };
        }
        if (/\b(water|drink|thirsty|dry|mouth|dizzy|headache|pill|aspirin|ibuprofen|painkiller|medicine|glass|cup|wait|hold on)\b/.test(normTxt)) {
          return {
            ok: true,
            style: "tactical",
            nextShot: "calm",
            bpmDelta: -5,
            reply: "Sure, don't stand up yet. I'll grab water and an ibuprofen from the station down the hall. Back in forty seconds."
          };
        }
        return { ok: false, ask: "Before I hit send — did you need water or something for that headache?" };
      }
    }
  ];

  const HEIST = {
    seconds: 42,
    thought: "Сорок секунд, пока она идёт до поста. Тормозим отправку и сбрасываем звуковой файл голосовой командой палаты.",
    auraPrompt: "Voice privacy override. State command, target log, and room number.",
    auraDeny: "Override rejected. Confirm room two-oh-four and cancel or delete command.",
    auraOk: "Night audio log purged from security packet. Transfer clean.",
    claireBack: "Here's your water. Looks like the discharge packet already went through. Take it slow today, Alex.",
    presets: [
      { tag: "Вариант А", en: "Cancel audio upload, Room 204." },
      { tag: "Вариант Б", en: "Delete night audio, Room 204." }
    ],
    chips: [
      { en: "Cancel", ru: "отменить" },
      { en: "audio upload,", ru: "загрузку аудио," },
      { en: "Room 204.", ru: "палата 204." },
      { en: "Room 108.", ru: "палата 108.", trap: true },
      { en: "Confirm send,", ru: "отправить сейчас,", trap: true }
    ]
  };

  const VANCE = {
    say: "Alex. Glad you're awake. Someone breached our internal AI network at midnight — from inside the perimeter. My car is downstairs. Every senior lead goes on the polygraph at nine. Don't keep me waiting.",
    out: "Nine sharp, Floor eight. Vance out.",
    thought: "Хвост в клинике зачищен. А через двадцать минут — детектор лжи у бывшего контрразведчика. Похоже, пустая голова сегодня очень кстати.",
    options: [
      { style: "calm", tag: "Спокойно", en: "Understood, Arthur. I'm heading downstairs now." },
      { style: "calm", tag: "Вежливо", en: "On my way, Mr. Vance. See you at nine." },
      { style: "irony", tag: "Коротко", en: "Copy that. Give me ten minutes." }
    ]
  };

  const CHAPTERS = [
    { n: "01", title: "Чужой голос", sub: "VIP-палата · Доктор Клэр Беннетт и чужая биография", active: true },
    { n: "02", title: "Восьмой этаж", sub: "Разговор в лифте и полиграф Артура Вэнса", active: false },
    { n: "03", title: "Слепая зона", sub: "Сервисный шкаф в цоколе и пароль NE_BUDI_LIHO", active: false },
    { n: "04", title: "Ночной эфир", sub: "Охота по радиоперехватам на самих себя", active: false },
    { n: "05", title: "Комната 14", sub: "Мотель у трассы · Антидот и запись из понедельника", active: false },
    { n: "06", title: "Главный зал", sub: "Пятница, 09:00 · Финальный блеф у пульта ядра", active: false }
  ];

  return { OPENING_THOUGHT, CAST, GLOSSARY, RU_LINES, ROOM_NODES, DOCTOR_BEATS, HEIST, VANCE, CHAPTERS };
})();
