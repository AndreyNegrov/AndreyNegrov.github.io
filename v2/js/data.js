// ═══════════════════════════════════════════════════════════════════════════
// ИНЕЙ (v2 Cinematic Thriller Edition) — Данные, словарь и сценарий Сцены 1
// ═══════════════════════════════════════════════════════════════════════════

window.INEY_DATA = (() => {
  const CAST = {
    claire: {
      id: "claire",
      name: "Dr. Claire Bennett",
      role: "Attending Physician · Rubicon MedBay",
      lang: "en",
      gender: "f",
      shots: {
        calm: "art/cine-claire-calm.jpg",
        warm: "art/cine-claire-warm.jpg",
        probe: "art/cine-claire-probe.jpg",
        alert: "art/cine-claire-alert.jpg"
      }
    },
    vance: {
      id: "vance",
      name: "Arthur Vance",
      role: "Director of Security · Rubicon Corp",
      lang: "en",
      gender: "m",
      portrait: "art/cine-vance.jpg"
    },
    aura: {
      id: "aura",
      name: "AURA Clinical OS",
      role: "Terminal Voice Interface",
      lang: "en",
      gender: "f"
    },
    alex_en: {
      id: "alex_en",
      name: "Alex Frost",
      role: "Lead AI Security",
      lang: "en",
      gender: "m"
    },
    mind: {
      id: "mind",
      name: "Внутренний голос",
      lang: "ru",
      gender: "m"
    },
    alex_whisper: {
      id: "alex_whisper",
      name: "Запись 03:14 AM",
      lang: "ru",
      gender: "m"
    }
  };

  const GLOSSARY = {
    room: "палата, комната",
    "two-oh-four": "204 (два-ноль-четыре)",
    awake: "очнулся, в сознании",
    heading: "направляюсь, захожу",
    morning: "доброе утро; утро",
    alex: "Алекс (ваше имя по документам)",
    frost: "Фрост (фамилия по легенде)",
    highway: "шоссе, трасса",
    patrol: "дорожный патруль",
    brought: "доставил, привёз",
    around: "около, примерно в",
    two: "два (02:00)",
    car: "машина, автомобиль",
    clipped: "задела по касательной",
    guardrail: "дорожный отбойник, ограждение",
    feeling: "самочувствие; чувствуешь себя",
    still: "всё ещё, по-прежнему",
    "in one piece": "цел и невредим",
    piece: "часть, кусок",
    doc: "док (разг. к врачу)",
    bad: "плохо; сильно повреждена",
    barely: "едва, почти нет",
    dent: "вмятина",
    bumper: "бампер",
    dry: "сухой, сдержанный (юмор); пересохший",
    humor: "юмор",
    intact: "цел, не пострадал",
    alright: "в порядке; итак",
    thanks: "спасибо",
    slight: "лёгкая, небольшая",
    headache: "головная боль",
    expected: "ожидаемо, нормально",
    mild: "лёгкое",
    concussion: "сотрясение мозга",
    vitals: "показатели жизнедеятельности (пульс, давление)",
    steady: "ровные, стабильные",
    clear: "ясный, чистый",
    enough: "достаточно, вполне",
    anyone: "кто-нибудь",
    hurt: "пострадал, ранен",
    road: "дорога, шоссе",
    empty: "пустой, безлюдный",
    stretch: "участок (дороги)",
    speech: "речь",
    pupils: "зрачки",
    normal: "в норме",
    plain: "простой, обычный",
    standard: "стандартный",
    protocol: "протокол, регламент",
    sign: "подписать",
    work: "работа, рабочий",
    clearance: "допуск безопасности / разрешение к работе",
    full: "полное",
    name: "имя и фамилия",
    position: "должность",
    rubicon: "Rubicon (оборонная ИИ-корпорация)",
    where: "откуда, где",
    lead: "руководитель, ведущий специалист",
    ai: "ИИ (искусственный интеллект)",
    security: "безопасность, киберзащита",
    columbus: "Колумбус (столица Огайо)",
    ohio: "штат Огайо, США",
    run: "руковожу, веду",
    born: "родился",
    "in charge of": "ответственный за, во главе",
    charge: "руководство, ответственность",
    "across the board": "по всем пунктам",
    board: "доска; все пункты проверки",
    wristband: "медицинский браслет на запястье",
    role: "роль, должность",
    "grow up": "вырасти (где вырос)",
    unusual: "необычная, странная",
    note: "отметка, запись",
    night: "ночной; ночь",
    monitor: "монитор наблюдения, датчик",
    though: "однако, впрочем",
    three: "три (03:00)",
    spoke: "говорил",
    sleep: "сон; спать",
    sounded: "звучало",
    fluent: "беглый, свободный (о языке)",
    russian: "русский язык",
    "hold on": "погоди, стоп",
    "heart rate": "частота пульса, сердцебиение",
    heart: "сердце",
    rate: "частота",
    jumped: "подскочил",
    "one-sixteen": "116 (ударов в минуту)",
    guy: "парень, человек",
    "pick up": "выучить, нахвататься",
    hospitals: "больницы",
    jumpy: "нервный, дёрганый",
    lines: "реплики, фразы (из кино)",
    "cold war": "Холодная война",
    movies: "фильмы, кино",
    "fair point": "справедливо замечено",
    nervous: "нервничать",
    stick: "застревать в памяти",
    took: "брал, проходил (курс)",
    semesters: "семестра",
    college: "колледж, университет",
    guess: "видимо, полагаю",
    shook: "встряхнуло",
    loose: "наружу (освободило из памяти)",
    brains: "мозг",
    strange: "странные",
    bump: "удар головой",
    explains: "объясняет",
    plenty: "вполне достаточно, многое",
    years: "годы",
    "late-night": "ночные",
    online: "онлайн, сетевые",
    games: "игры",
    eastern: "восточно-",
    european: "европейские",
    servers: "серверы",
    engineers: "инженеры",
    campus: "кампус корпорации",
    chart: "медкарта пациента",
    classes: "курсы, занятия",
    joke: "шутка",
    file: "личное дело, досье",
    arthur: "Артур (Вэнс)",
    vance: "Вэнс (директор безопасности)",
    syncing: "синхронизирую, отправляю",
    log: "журнал, аудиозапись",
    wait: "подождите",
    mouth: "рот, во рту",
    completely: "совершенно, полностью",
    cold: "холодная",
    water: "вода",
    first: "сначала",
    grab: "захватить, принести",
    something: "что-нибудь (таблетку)",
    before: "прежде чем, до того как",
    send: "отправить",
    second: "секунда",
    dizzy: "кружится голова",
    chance: "возможность",
    glass: "стакан; стеклянный",
    stand: "вставать",
    ibuprofen: "ибупрофен (обезболивающее)",
    station: "пост медсестёр",
    hall: "коридор",
    forty: "сорок",
    seconds: "секунд",
    session: "сессия терминала",
    locked: "заблокирована",
    attending: "лечащий",
    physician: "врач",
    credentials: "ключ доступа, полномочия",
    required: "требуются",
    voice: "голосовой; голос",
    privacy: "конфиденциальность",
    override: "принудительный сброс",
    command: "команда",
    target: "целевой (файл)",
    number: "номер",
    rejected: "отклонено",
    confirm: "подтвердите",
    cancel: "отменить",
    delete: "удалить, стереть",
    audio: "аудио, звуковой файл",
    upload: "загрузка, отправка",
    purged: "полностью стёрт, уничтожен",
    packet: "пакет данных",
    transfer: "передача",
    clean: "чисто",
    discharge: "выписка",
    "went through": "прошла, завершилась",
    slow: "спокойно, без спешки",
    breached: "взломал, пробил защиту",
    internal: "внутренняя",
    network: "сеть",
    midnight: "полночь (00:00)",
    inside: "изнутри",
    perimeter: "охраняемый периметр",
    downstairs: "внизу, у входа",
    senior: "ведущий, старший",
    polygraph: "полиграф (детектор лжи)",
    nine: "девять (09:00)",
    waiting: "ждать",
    understood: "принято, понял",
    "on my way": "уже выхожу",
    "copy that": "принято (радио/служ.)",
    ten: "десять",
    minutes: "минут",
    sharp: "ровно (по времени)",
    floor: "этаж",
    eight: "восемь (8-й этаж)",
    patient: "пациент",
    origin: "место рождения",
    receipt: "чек",
    sublingual: "подъязычный (препарат)",
    capsule: "капсула",
    blister: "блистерная упаковка"
  };

  const RU_LINES = {
    "room two-oh-four is awake. i'm heading in now.":
      "Двести четвёртая проснулась. Я захожу.",
    "morning, alex. highway patrol brought you in around two am after your car clipped a guardrail. how are you feeling?":
      "Доброе утро, Алекс. Около двух ночи патруль привёз тебя с трассы — машина задела отбойник. Как самочувствие?",
    "still in one piece, doc. how bad is the car?":
      "Вроде цел, док. Насколько плоха машина?",
    "i'm alright, thanks. just a slight headache.":
      "Я в порядке, спасибо. Только лёгкая головная боль.",
    "clear enough. did anyone else get hurt on that road?":
      "Голова ясная. На дороге больше никто не пострадал?",
    "barely a dent on the bumper. good to see your dry humor is intact.":
      "На бампере едва заметная вмятина. Рада, что твой сухой юмор не пострадал.",
    "that's expected after a mild concussion. your vitals look steady.":
      "После лёгкого ушиба это ожидаемо. Показатели ровные.",
    "no, empty stretch of highway 9. just you and the guardrail.":
      "Нет, пустой участок девятого шоссе. Только ты и отбойник.",
    "good. speech is clear, pupils look normal.":
      "Хорошо. Речь чистая, зрачки в норме.",
    "tell me in plain english, alex — how does your head feel right now?":
      "Скажи по-английски, Алекс — как сейчас голова?",
    "standard protocol before i sign your work clearance. give me your full name, your position at rubicon, and where you're from.":
      "Стандартный протокол перед подписью рабочего допуска. Назови полное имя, должность в Rubicon и откуда ты родом.",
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
      "А твоя должность здесь, в Rubicon?",
    "and where did you grow up?":
      "А где ты вырос?",
    "one unusual note on the night monitor, though. around three am, you spoke in your sleep. sounded like fluent russian.":
      "Впрочем, на ночном мониторе есть одна странная отметка. Около трёх ночи ты говорил во сне. Звучало как беглый русский.",
    "hold on — your heart rate just jumped to one-sixteen. where did a guy from ohio pick up russian like that?":
      "Стоп — у тебя пульс только что прыгнул до ста шестнадцати. Откуда парень из Огайо так знает русский?",
    "hospitals make me jumpy. the russian is just lines from old cold war movies.":
      "Больницы действуют мне на нервы. А русский — просто фразы из старых фильмов про Холодную войну.",
    "took two semesters in college. guess the concussion shook it loose.":
      "Брал два семестра в колледже. Видимо, от удара головой всплыло.",
    "years of late-night online games with eastern european servers, doc.":
      "Годы ночных онлайн-игр на восточноевропейских серверах, док.",
    "fair point — monitors make everyone nervous. old movies do stick with you.":
      "Логично — датчики кого угодно заставляют нервничать. А старое кино действительно врезается в память.",
    "brains do strange things after a bump. two semesters explains plenty.":
      "После ушиба мозг выдаёт странные вещи. Два семестра всё объясняют.",
    "okay, i've actually heard that one from half the engineers on campus.":
      "Ладно, вот это я слышу от половины инженеров вашего кампуса.",
    "give me something to put on the chart, alex — college classes, movies, or games?":
      "Мне нужно указать причину в карте, Алекс — курсы в колледже, кино или игры?",
    "that doesn't sound like a joke, alex. your clearance file says ohio. should i call arthur vance in here?":
      "На шутку не похоже, Алекс. В твоём допуске указан Огайо. Мне позвать сюда Артура Вэнса?",
    "alright, i'm syncing your chart and night monitor log over to arthur vance in security right now.":
      "Хорошо, сейчас отправляю твою карту и запись ночного монитора Артуру Вэнсу в службу безопасности.",
    "wait, doc — my mouth is completely dry. could i get some cold water first?":
      "Подождите, док — во рту совсем пересохло. Можно сначала стакан холодной воды?",
    "hold on. could you grab me something for this headache before you send that?":
      "Секунду. Не принесёте что-нибудь от головы, прежде чем отправлять карту?",
    "give me a second — i feel a bit dizzy. any chance of a glass of water?":
      "Погодите секунду — слегка кружится голова. Можно попросить стакан воды?",
    "sure, don't stand up yet. i'll grab water and an ibuprofen from the station down the hall. back in forty seconds.":
      "Конечно, пока не вставай. Возьму воду и ибупрофен на посту в конце коридора. Вернусь через сорок секунд.",
    "before i hit send — did you need water or something for that headache?":
      "Прежде чем я нажму отправку — тебе принести воды или таблетку от головы?",
    "session locked. attending physician credentials required.":
      "Сессия заблокирована. Требуется доступ лечащего врача.",
    "voice privacy override. state command, target log, and room number.":
      "Голосовой сброс конфиденциальности. Назовите команду, запись и номер палаты.",
    "override rejected. confirm room two-oh-four and cancel or delete command.":
      "Отказ. Подтвердите палату 204 и команду отмены или удаления.",
    "night audio log purged from security packet. transfer clean.":
      "Ночная аудиозапись удалена из пакета безопасности. Очередь чиста.",
    "cancel audio upload, room 204.":
      "Отменить загрузку аудио, палата 204.",
    "delete night audio, room 204.":
      "Удалить ночное аудио, палата 204.",
    "here's your water. looks like the discharge packet already went through. take it slow today, alex.":
      "Вот вода. Похоже, пакет выписки уже ушёл. Побереги себя сегодня, Алекс.",
    "alex. glad you're awake. someone breached our internal ai network at midnight — from inside the perimeter. my car is downstairs. every senior lead goes on the polygraph at nine. don't keep me waiting.":
      "Алекс. Рад, что ты очнулся. В полночь кто-то вскрыл нашу внутреннюю сеть ИИ — прямо изнутри периметра. Моя машина внизу. В девять все руководители проходят полиграф. Не заставляй себя ждать.",
    "understood, arthur. i'm heading downstairs now.":
      "Принято, Артур. Уже спускаюсь.",
    "on my way, mr. vance. see you at nine.":
      "Выхожу, мистер Вэнс. До встречи в девять.",
    "copy that. give me ten minutes.":
      "Принял. Дайте мне десять минут.",
    "nine sharp, floor eight. vance out.":
      "Ровно в девять, восьмой этаж. Конец связи.",
    "sorry? speak english with me, alex.":
      "Прости? Говори со мной по-английски, Алекс."
  };

  // Оптические точки фокуса в палате (без эмодзи, с макро-кадрами крупного плана!)
  const ROOM_NODES = [
    {
      id: "wrist",
      idx: "01",
      x: 38,
      y: 78,
      tag: "WRISTBAND // ЗАПЯСТЬЕ",
      closeupImg: "art/cine-closeup-wrist.jpg",
      code: "BIOMETRIC ID BAND · ROOM 204",
      title: "Браслет пациента и датчик пульса",
      unlocksCover: true,
      rows: [
        ["SUBJECT", "Alex Frost · 32"],
        ["POSITION", "Lead AI Security · Rubicon Corp"],
        ["ORIGIN", "Columbus, Ohio, USA"]
      ],
      sampleEn: "Alex Frost. Lead AI security at Rubicon. Columbus, Ohio.",
      thought: "Алекс Фрост. Тридцать два года, руководитель защиты ИИ в Рубикон. Место рождения — Колумбус, штат Огайо. Пока держимся за эти три строчки."
    },
    {
      id: "jacket",
      idx: "02",
      x: 11,
      y: 71,
      tag: "COAT POCKET // ПАЛЬТО",
      closeupImg: "art/cine-closeup-jacket.jpg",
      code: "PERSONAL EFFECTS · UNSEARCHED",
      title: "Внутренний карман куртки",
      rows: [
        ["RECEIPT", "Highway 9 Overlook · 01:28 AM"],
        ["BLISTER", "Sublingual capsule · 1 slot empty"],
        ["TOXICOLOGY", "Blood alcohol 0.00%"]
      ],
      thought: "Ночной чек с девятого шоссе, алкоголь по нулям — и пустая ячейка подъязычной капсулы без маркировки. Это не сотрясение. Память я отключил себе сам."
    },
    {
      id: "terminal",
      idx: "03",
      x: 82,
      y: 50,
      tag: "TERMINAL // ТЕРМИНАЛ",
      closeupImg: "art/cine-heist-pad.jpg",
      code: "AURA CLINICAL OS · QUEUED PACKET",
      title: "Прикроватный терминал выписки",
      unlocksThreat: true,
      hasAudioWhisper: true,
      whisperText: "Слушай внимательно. Память я заблокировал сам — иначе в девять утра полиграф Вэнса не пройти. Удали эту запись из медкарты и ничему не удивляйся.",
      rows: [
        ["RECIPIENT", "Arthur Vance · Security Director"],
        ["FLAGGED LOG", "night_monitor_0314.wav · Russian speech"],
        ["ACCESS", "Physician session locked"]
      ],
      thought: "К утренней выписке прикреплена запись ночного микрофона палаты. Отчёт уходит директору безопасности Артуру Вэнсу. Надо убрать этот файл до отправки."
    },
    {
      id: "window",
      idx: "04",
      x: 26,
      y: 44,
      tag: "COURTYARD // ОКНО",
      closeupImg: "art/cine-menu.jpg",
      code: "EXTERIOR · RUBICON CORE ATRIUM",
      title: "Вид на центральный корпус Rubicon",
      rows: [
        ["FACILITY", "Rubicon AI Core · Floor 8 Security"],
        ["ENTRANCE", "Armored black SUV idling downstairs"],
        ["DEADLINE", "09:00 AM Mandatory Polygraph"]
      ],
      thought: "Главный корпус Рубикон через двор. Внизу у входа уже дежурит чёрный внедорожник службы безопасности. Времени в обрез."
    }
  ];

  const DOCTOR_BEATS = [
    {
      id: "status",
      code: "01 / 04 · ОСМОТР",
      shot: "calm",
      say: "Morning, Alex. Highway patrol brought you in around two AM after your car clipped a guardrail. How are you feeling?",
      bpmTarget: 72,
      directive: "Ответь врачу: сухой иронией, спокойно или встречным вопросом.",
      options: [
        {
          style: "irony",
          tag: "СУХАЯ ИРОНИЯ",
          en: "Still in one piece, Doc. How bad is the car?",
          nextShot: "warm",
          bpmDelta: -3,
          reply: "Barely a dent on the bumper. Good to see your dry humor is intact."
        },
        {
          style: "calm",
          tag: "СДЕРЖАННО",
          en: "I'm alright, thanks. Just a slight headache.",
          nextShot: "calm",
          bpmDelta: -2,
          reply: "That's expected after a mild concussion. Your vitals look steady."
        },
        {
          style: "tactical",
          tag: "РАЗВЕДКА",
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
      code: "02 / 04 · СВЕРКА ЛЕГЕНДЫ",
      shot: "probe",
      say: "Standard protocol before I sign your work clearance. Give me your full name, your position at Rubicon, and where you're from.",
      bpmTarget: 75,
      checklist: [
        { id: "name", label: "ALEX FROST" },
        { id: "role", label: "RUBICON AI SECURITY" },
        { id: "origin", label: "OHIO" }
      ],
      directive: "Подтверди три строки легенды: Alex Frost · AI Security в Rubicon · Ohio.",
      options: [
        {
          style: "calm",
          tag: "КОРОТКО И ТОЧНО",
          en: "Alex Frost. Lead AI security at Rubicon. Columbus, Ohio.",
          nextShot: "warm",
          bpmDelta: -3,
          reply: "Clean across the board. Alex Frost, AI security, Ohio."
        },
        {
          style: "calm",
          tag: "РОВНЫЙ ТОН",
          en: "I'm Alex Frost. I run AI security here, born in Ohio.",
          nextShot: "calm",
          bpmDelta: -2,
          reply: "Clean across the board. Alex Frost, AI security, Ohio."
        },
        {
          style: "irony",
          tag: "С УСМЕШКОЙ",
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
      code: "03 / 04 · НОЧНАЯ ЗАПИСЬ (116 BPM)",
      shot: "probe",
      intro: "One unusual note on the night monitor, though. Around three AM, you spoke in your sleep. Sounded like fluent Russian.",
      spikeBpm: 116,
      thought: "Пульс сто шестнадцать. Спокойнее. Выдохнуть — и дать самую скучную бытовую причину, откуда американец знает пару русских фраз.",
      shotAfterIntro: "alert",
      say: "Hold on — your heart rate just jumped to one-sixteen. Where did a guy from Ohio pick up Russian like that?",
      directive: "Погаси скачок пульса: дай правдоподобное бытовое объяснение (кино, два семестра в колледже, онлайн-игры).",
      options: [
        {
          style: "irony",
          tag: "САМОИРОНИЯ",
          en: "Hospitals make me jumpy. The Russian is just lines from old Cold War movies.",
          nextShot: "warm",
          bpmSet: 71,
          reply: "Fair point — monitors make everyone nervous. Old movies do stick with you."
        },
        {
          style: "calm",
          tag: "КОЛЛЕДЖ",
          en: "Took two semesters in college. Guess the concussion shook it loose.",
          nextShot: "calm",
          bpmSet: 73,
          reply: "Brains do strange things after a bump. Two semesters explains plenty."
        },
        {
          style: "tactical",
          tag: "ОНЛАЙН-СЕРВЕРЫ",
          en: "Years of late-night online games with Eastern European servers, Doc.",
          nextShot: "warm",
          bpmSet: 72,
          reply: "Okay, I've actually heard that one from half the engineers on campus."
        }
      ],
      chips: [
        { en: "Took two semesters", ru: "брал два семестра" },
        { en: "in college.", ru: "в колледже." },
        { en: "Guess the concussion", ru: "видимо, сотрясение" },
        { en: "shook it loose.", ru: "это встряхнуло." },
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
            nextShot: "calm",
            bpmSet: 72,
            reply: "Brains do strange things after a bump. Two semesters explains plenty."
          };
        }
        return { ok: false, ask: "Give me something to put on the chart, Alex — college classes, movies, or games?" };
      }
    },

    {
      id: "distract",
      code: "04 / 04 · ОТВЛЕКАЮЩИЙ МАНЁВР",
      shot: "calm",
      say: "Alright, I'm syncing your chart and night monitor log over to Arthur Vance in Security right now.",
      bpmTarget: 86,
      thought: "Сейчас она отправит карту Вэнсу вместе с аудиофайлом. Нужно попросить воды или таблетку от головы — чтобы она вышла хотя бы на полминуты.",
      directive: "Уведи врача из палаты до нажатия Sync: попроси воды или обезболивающее.",
      options: [
        {
          style: "tactical",
          tag: "СТАКАН ВОДЫ",
          en: "Wait, Doc — my mouth is completely dry. Could I get some cold water first?",
          nextShot: "calm",
          bpmDelta: -6,
          reply: "Sure, don't stand up yet. I'll grab water and an ibuprofen from the station down the hall. Back in forty seconds."
        },
        {
          style: "calm",
          tag: "ОТ ГОЛОВНОЙ БОЛИ",
          en: "Hold on. Could you grab me something for this headache before you send that?",
          nextShot: "calm",
          bpmDelta: -5,
          reply: "Sure, don't stand up yet. I'll grab water and an ibuprofen from the station down the hall. Back in forty seconds."
        },
        {
          style: "irony",
          tag: "ГОЛОВОКРУЖЕНИЕ",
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
    thought: "У меня сорок секунд, пока она у поста. Остановить синхронизацию и сбросить звуковой файл голосовой командой палаты.",
    auraPrompt: "Voice privacy override. State command, target log, and room number.",
    auraDeny: "Override rejected. Confirm room two-oh-four and cancel or delete command.",
    auraOk: "Night audio log purged from security packet. Transfer clean.",
    claireBack: "Here's your water. Looks like the discharge packet already went through. Take it slow today, Alex.",
    presets: [
      { tag: "КОМАНДА 01", en: "Cancel audio upload, Room 204." },
      { tag: "КОМАНДА 02", en: "Delete night audio, Room 204." }
    ],
    chips: [
      { en: "Cancel", ru: "отменить" },
      { en: "audio upload,", ru: "загрузку аудио," },
      { en: "Room 204.", ru: "палата 204." },
      { en: "Room 108.", ru: "палата 108.", trap: true },
      { en: "Confirm send,", ru: "подтвердить отправку,", trap: true }
    ]
  };

  const VANCE = {
    say: "Alex. Glad you're awake. Someone breached our internal AI network at midnight — from inside the perimeter. My car is downstairs. Every senior lead goes on the polygraph at nine. Don't keep me waiting.",
    out: "Nine sharp, Floor eight. Vance out.",
    thought: "Запись стёрта. Через двадцать минут — полиграф у бывшего контрразведчика. Похоже, пустая голова сегодня мой главный козырь.",
    options: [
      { style: "calm", tag: "ВЫДЕРЖКА", en: "Understood, Arthur. I'm heading downstairs now." },
      { style: "calm", tag: "ПО ПРОТОКОЛУ", en: "On my way, Mr. Vance. See you at nine." },
      { style: "irony", tag: "КРАТКО", en: "Copy that. Give me ten minutes." }
    ]
  };

  const CHAPTERS = [
    { n: "I", title: "Чужой голос", sub: "Медблок кампуса · Доктор Клэр Беннетт и перехват терминала", active: true },
    { n: "II", title: "Восьмой этаж", sub: "Лифт корпуса и полиграф Артура Вэнса", active: false },
    { n: "III", title: "Слепая зона", sub: "Цоколь сектора B · Сервисный ключ NE_BUDI_LIHO", active: false },
    { n: "IV", title: "Ночной эфир", sub: "Девятое шоссе · Пеленг собственной группы", active: false },
    { n: "V", title: "Комната 14", sub: "Мотель Пайн-Крик · Антидот и запись из понедельника", active: false },
    { n: "VI", title: "Изолированный зал", sub: "Пятница, 09:00 · Финальный разговор у пульта ядра", active: false }
  ];

  return { CAST, GLOSSARY, RU_LINES, ROOM_NODES, DOCTOR_BEATS, HEIST, VANCE, CHAPTERS };
})();
