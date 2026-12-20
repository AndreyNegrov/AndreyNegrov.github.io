// ═══════════════════════════════════════════════════════════════════════════
// ПОЗЫВНОЙ: ИНЕЙ (v4) — TACTICAL UNDERCOVER CONSOLE (Port 4720)
// Полная база улик, смартфона, терминала MedOS, конструктора блефа и словаря
// ═══════════════════════════════════════════════════════════════════════════

window.INEY_V4_DATA = (() => {
  const MENU_DISPATCH = {
    freq: "154.80 MHz · OHIO HIGHWAY PATROL",
    time: "01:42 AM · HWY 9 MILE 14",
    en: "Unit four on Highway Nine, half a mile from the Rubicon campus. Single black sedan into the guardrail. Driver unconscious — corporate badge reads Alex Frost. Medics taking him to Rubicon MedBay now.",
    ru: "Экипаж четыре на девятом шоссе, в полумиле от кампуса Rubicon. Чёрный седан ушёл в отбойник. Водитель без сознания — по корпоративному пропуску Алекс Фрост. Медики везут его в клинику Rubicon."
  };

  // Внутренний голос героя (сухая взрослая самоирония, без пафоса)
  const THOUGHTS = {
    wake:
      "Голова почти не болит — просто внутри абсолютная пустота. За дверью уже слышен голос врача. У меня есть пара минут, чтобы пошарить в планшете, карманах и телефоне и понять, чью жизнь я сейчас должен изображать.",
    profile:
      "Алекс Фрост, тридцать два года. Руководитель защиты ИИ в корпорации Рубикон, уроженец Колумбуса, штат Огайо. И ни единого родственника в графе экстренной связи — чистая бумага.",
    peptide:
      "Алкоголь по нулям, а в крови — след селективного блокатора памяти на семьдесят два часа. Значит, память отшибло не об отбойник. Я стёр её себе сам перед аварией.",
    night_locked:
      "Вот это уже паршиво. В три четырнадцать ночи микрофон палаты записал мой русский голос и поставил файл в очередь шефу безопасности Вэнсу. Удаление закрыто под ключ врача — придётся дождаться её сессии и выманить её за дверь.",
    badge_pin:
      "Пропуск четвёртого уровня: пятый этаж, проект Аврора. На обороте выбит личный номер ноль-четыре-один-девять — наверняка подойдёт как пин-код к телефону.",
    phone_open:
      "Подошёл. Посмотрим, с кем общался Алекс Фрост вчера вечером — пока ещё помнил, кто он такой.",
    msg_kevin:
      "Напарник Кевин пишет, что вчера мы ушли из лаборатории вместе ровно в восемь вечера. А в кармане куртки лежит мокрый чек с трассы на час двадцать восемь ночи — эту бумажку лучше уничтожить.",
    msg_bio:
      "Отлично: в заметках сохранена анкета для коллег. Окончил университет штата Огайо, брал два семестра русского и любит старые фильмы про Холодную войну. Готовая отмазка, если спросят про акцент или сны.",
    photo_basement:
      "Снято вчера в девятнадцать сорок восемь — за двенадцать минут до ухода с работы. Слепая зона камер в подвале, открытый шкаф и чужой радио-модем в порту сети… И снял это я сам.",
    shred_receipt:
      "Минус ночной чек с девятого шоссе. Теперь моё вечернее алиби на восемь часов никто не оспорит.",
    trash_blister:
      "Пустой блистер ушёл в утиль. Лишние вопросы про химию на досмотре мне ни к чему."
  };

  const NIGHT_WHISPER =
    "Если ты это слушаешь — препарат сработал и память чистая. В девять утра Вэнс прогонит всех через полиграф. Удали эту запись до выписки… и не дёргайся.";

  // 6 ключевых слотов легенды, которые игрок находит сам в MedOS, смартфоне и вещах
  const COVER_SLOTS = [
    {
      id: "identity",
      label: "Имя по легенде",
      unknown: "Проверь MedOS → Profile",
      en: "Alex Frost, age 32",
      ru: "Алекс Фрост, 32 года",
      say: "My name is Alex Frost."
    },
    {
      id: "hometown",
      label: "Родной город",
      unknown: "Проверь MedOS или права",
      en: "Columbus, Ohio",
      ru: "Колумбус, штат Огайо",
      say: "I was born in Columbus, Ohio."
    },
    {
      id: "project",
      label: "Отдел и проект",
      unknown: "Проверь бейдж или телефон",
      en: "Project Aurora · AI Security (Floor 5)",
      ru: "Project Aurora · защита ИИ (5 этаж)",
      say: "I lead Project Aurora in AI security."
    },
    {
      id: "alibi",
      label: "Вечернее алиби",
      unknown: "Проверь чат с Кевином",
      en: "Clocked out at 8:00 PM with Kevin",
      ru: "Ушёл из офиса в 20:00 с Кевином",
      say: "I clocked out at eight PM with Kevin."
    },
    {
      id: "russian_cover",
      label: "Отмазка про русский",
      unknown: "Проверь заметки телефона",
      en: "2 semesters at Ohio State + Cold War movies",
      ru: "2 семестра в Ohio State и старое кино",
      say: "I took two semesters at Ohio State and love old Cold War movies."
    },
    {
      id: "secret",
      label: "Скрытая правда",
      unknown: "Анализ крови + фото в телефоне",
      en: "72h memory blocker + Sector B radio modem",
      ru: "Блокатор памяти 72ч + модем в подвале",
      say: "Blind spot in Sector B."
    }
  ];

  // Содержимое смартфона Алекса (PIN: 0419 с оборота бейджа Rubicon)
  const PHONE_DATA = {
    pin: "0419",
    messages: [
      {
        id: "kevin",
        from: "Kevin Brooks",
        role: "Senior Engineer · Project Aurora",
        time: "Yesterday, 8:04 PM",
        unread: false,
        coverUnlock: ["project", "alibi"],
        thoughtKey: "msg_kevin",
        bubbles: [
          {
            them: true,
            en: "Glad we finally clocked out together at eight PM, boss. Twelve hours on Floor 5 was brutal.",
            ru: "Рад, что мы наконец ушли вместе в восемь вечера, шеф. Двенадцать часов на пятом этаже — это жёстко."
          },
          {
            them: false,
            en: "Get some rest, Kevin. Project Aurora demo is Friday.",
            ru: "Отдыхай, Кевин. Демонстрация проекта «Аврора» в пятницу."
          },
          {
            them: true,
            en: "See you at nine AM tomorrow!",
            ru: "Увидимся завтра в девять утра!"
          }
        ]
      },
      {
        id: "vance",
        from: "Arthur Vance",
        role: "Director of Security · Rubicon",
        time: "Today, 7:55 AM",
        unread: true,
        bubbles: [
          {
            them: true,
            en: "Alex — call me the minute you wake up in MedBay. Someone breached our internal firewall at midnight from inside the building.",
            ru: "Алекс — набери в ту же минуту, как очнёшься в медблоке. В полночь кто-то пробил наш внутренний файрвол прямо изнутри здания."
          },
          {
            them: true,
            en: "Every Floor 5 team lead goes on my polygraph at nine AM sharp on Floor 8. My black SUV is waiting downstairs.",
            ru: "Каждый руководитель с пятого этажа проходит мой полиграф ровно в девять утра на восьмом этаже. Мой чёрный внедорожник ждёт внизу."
          }
        ]
      },
      {
        id: "bio",
        from: "Pinned Note · Campus Bio",
        role: "Личная шпаргалка профиля",
        time: "Saved Draft",
        unread: true,
        coverUnlock: ["russian_cover", "hometown"],
        thoughtKey: "msg_bio",
        bubbles: [
          {
            them: false,
            en: "HR Bio Card: Born and raised in Columbus, Ohio. Computer Science at Ohio State University.",
            ru: "Анкета HR: родился и вырос в Колумбусе, штат Огайо. Компьютерные науки в университете штата Огайо."
          },
          {
            them: false,
            en: "Small-talk detail: took two semesters of Russian in college and collect old Cold War submarine movies.",
            ru: "Деталь для светских бесед: брал два семестра русского в колледже и собираю старые фильмы про подлодки Холодной войны."
          }
        ]
      }
    ],
    photos: [
      {
        id: "basement",
        title: "IMG_4092.JPG · Yesterday 7:48 PM",
        sub: "Rubicon Basement · Sector B (Cam 04/05 Blind Spot)",
        img: "art/v4-basement-photo.jpg",
        captionEn: "Service cabinet B-12 unlocked. Black radio modem wired to internal LAN port. Access log prefix: USER_KEY = NE_BUDI_...",
        captionRu: "Сервисный шкаф B-12 открыт. Чёрный радио-модем подключён к внутреннему порту сети. В логе клавиатуры: USER_KEY = NE_BUDI_...",
        thoughtKey: "photo_basement",
        coverUnlock: ["secret"]
      },
      {
        id: "idscan",
        title: "OH_DRIVER_LICENSE.JPG",
        sub: "Document Backup · Columbus, OH",
        img: "art/v4-alex-id.jpg",
        captionEn: "State of Ohio Driver License · Alex Frost · DOB 04/19/1994 · 412 Elmwood Ave, Columbus, OH.",
        captionRu: "Водительское удостоверение штата Огайо · Алекс Фрост · дата рожд. 19.04.1994 · Колумбус, Огайо.",
        coverUnlock: ["identity", "hometown"]
      }
    ]
  };

  // Сцены живого разговора с доктором Клэр Беннетт (5 раундов конструктора блефа с реальными ловушками!)
  const DOORWAY_CUE = {
    en: "Room two-oh-four is awake. Let me grab my tablet and head right in.",
    ru: "Двести четвёртая проснулась. Сейчас возьму планшет и захожу."
  };

  const DOCTOR_BEATS = [
    {
      id: "concussion",
      shot: "art/gn-claire-calm.jpg",
      kicker: "РАУНД 1 ИЗ 5 · ПРОВЕРКА СОЗНАНИЯ",
      claireEn:
        "Morning, Alex. Highway Patrol brought you in around two AM after your car clipped a guardrail on Highway 9. How is your head feeling right now?",
      hintRu: "Спокойно подтверди, что голова ясная. Не вздумай ляпнуть про полную потерю памяти — иначе снимут с допуска и вызовут охрану.",
      slots: [
        {
          label: "1. Состояние",
          chips: [
            { en: "I'm alright, doc —", ru: "я в порядке, док", ok: true },
            { en: "Still in one piece —", ru: "всё ещё цел", ok: true },
            { en: "I lost my entire memory —", ru: "я полностью потерял память", ok: false, reason: "Признание в тяжёлой амнезии автоматически блокирует рабочий допуск!" }
          ]
        },
        {
          label: "2. Симптомы",
          chips: [
            { en: "just a mild headache.", ru: "только лёгкая головная боль", ok: true },
            { en: "my vision is clear.", ru: "зрение ясное", ok: true },
            { en: "who is Alex Frost?", ru: "кто такой Алекс Фрост?", ok: false, reason: "Ты только что спросил врача, кто такой Алекс Фрост!" }
          ]
        }
      ],
      freeKeywords: ["alright", "fine", "okay", "piece", "good", "headache", "clear", "better", "mild"],
      freeForbid: ["memory", "amnesia", "forgot", "who am i", "who is alex", "russian", "spy"],
      trapShot: "art/gn-claire-alert.jpg",
      trapEn:
        "Whoa, hold on — don't joke like that after a head impact. If you have severe amnesia, I have to cancel your work clearance and call security. Take a breath — how does your head really feel?",
      okShot: "art/gn-claire-warm.jpg",
      okEn:
        "Good — speech is steady and pupils look normal. That's a relief after a late-night crash."
    },

    {
      id: "identity",
      shot: "art/gn-claire-probe.jpg",
      kicker: "РАУНД 2 ИЗ 5 · СВЕРКА ЛИЧНОСТИ И ПРОЕКТА",
      claireEn:
        "Standard protocol before I sign your Rubicon clearance. State your full name, which project you lead there, and the city where you grew up.",
      hintRu: "Сверься с MedOS (Profile) и бейджем/телефоном справа: выбери точное имя, свой проект на 5-м этаже и родной город.",
      slots: [
        {
          label: "1. Полное имя",
          chips: [
            { en: "Alex Frost.", ru: "Алекс Фрост", ok: true },
            { en: "Kevin Brooks.", ru: "Кевин Брукс", ok: false, reason: "Кевин Брукс — твой напарник из чата, а не ты!" }
          ]
        },
        {
          label: "2. Проект в Rubicon",
          chips: [
            { en: "I lead Project Aurora in AI security.", ru: "веду Project Aurora в защите ИИ", ok: true },
            { en: "I fix server hardware on Floor 2.", ru: "чиню серверное железо на 2 этаже", ok: false, reason: "Не тот отдел! В бейдже и чате указан Project Aurora (AI Security, Floor 5)." }
          ]
        },
        {
          label: "3. Родной город",
          chips: [
            { en: "Born in Columbus, Ohio.", ru: "родился в Колумбусе, Огайо", ok: true },
            { en: "Born in Cleveland, Ohio.", ru: "родился в Кливленде, Огайо", ok: false, reason: "Промах по городу! В медкарте и правах указан Columbus, Ohio." }
          ]
        }
      ],
      freeKeywords: ["alex", "frost", "aurora", "security", "columbus", "ohio"],
      freeRequireCount: 3,
      freeForbid: ["kevin", "cleveland", "hardware", "moscow", "russia"],
      trapShot: "art/gn-claire-alert.jpg",
      trapEn:
        "Wait a second — that doesn't match your Rubicon file at all. Glance at your chart if you're still foggy, Alex: full name, your Floor 5 project, and your hometown.",
      okShot: "art/gn-claire-calm.jpg",
      okEn:
        "Clean across the board. Alex Frost, Project Aurora, Columbus, Ohio."
    },

    {
      id: "timeline",
      shot: "art/gn-claire-probe.jpg",
      kicker: "РАУНД 3 ИЗ 5 · ЛОВУШКА ВРЕМЕНИ (ВЗЛОМ В ПОЛНОЧЬ)",
      claireEn:
        "One question for the incident log. Security says someone hit Rubicon's network at midnight, and patrol found your car at 1:40 AM. What time did you leave the office yesterday, and why were you on Highway 9?",
      hintRu: "Осторожно: взлом случился в полночь! Проверь в смартфоне сообщение от Kevin Brooks, во сколько вы ушли из лаборатории.",
      slots: [
        {
          label: "1. Уход из офиса",
          chips: [
            { en: "I clocked out at eight PM with Kevin.", ru: "ушёл в 20:00 вместе с Кевином", ok: true },
            { en: "I stayed in the lab until midnight.", ru: "оставался в лаборатории до полуночи", ok: false, reason: "Взлом сети произошёл ровно в полночь! По чату с Кевином вы ушли в 8 PM." }
          ]
        },
        {
          label: "2. Ночное шоссе в 01:40",
          chips: [
            { en: "Couldn't sleep, so I went for a night drive.", ru: "не спалось — поехал прокатиться", ok: true },
            { en: "I was testing a radio modem on the highway.", ru: "проверял радио-модем на трассе", ok: false, reason: "Никогда не упоминай радио-модем — именно через него ломали сеть!" }
          ]
        }
      ],
      freeKeywords: ["eight", "8", "kevin", "sleep", "drive", "headache", "air"],
      freeRequireCount: 2,
      freeForbid: ["midnight", "modem", "radio", "hack", "basement"],
      trapShot: "art/gn-claire-alert.jpg",
      trapEn:
        "Hold on — your heart rate is climbing, and saying you were at the lab at midnight puts you right inside a security breach. Think carefully, Alex: when did you actually leave work?",
      okShot: "art/gn-claire-calm.jpg",
      okEn:
        "Eight PM matches the gate log, and a late drive explains Highway 9. Almost done here."
    },

    {
      id: "russian_spike",
      shot: "art/gn-claire-alert.jpg",
      kicker: "РАУНД 4 ИЗ 5 · РУССКИЙ ВО СНЕ И СКАЧОК ПУЛЬСА (124 BPM!)",
      spikeBpm: 124,
      needsBreath: true,
      claireEn:
        "One unusual flag on the night monitor, though. At 3:14 AM, you spoke in your sleep — fluent Russian. Wait, your pulse just jumped past one-twenty! Where did a guy from Ohio pick up Russian like that?",
      hintRu: "Сначала сбей пульс дыханием на мониторе, затем дай легенду из «Pinned Note · Campus Bio» в смартфоне!",
      slots: [
        {
          label: "1. Объяснить скачок пульса",
          chips: [
            { en: "Hospitals just make me jumpy —", ru: "больницы действуют мне на нервы", ok: true },
            { en: "Your microphone is broken, I know zero Russian —", ru: "микрофон сломан, я не знаю русского", ok: false, reason: "Отрицать очевидную аудиозапись бессмысленно — врач слышала её сама!" }
          ]
        },
        {
          label: "2. Откуда русский язык",
          chips: [
            { en: "I took two semesters at Ohio State and love old Cold War movies.", ru: "брал 2 семестра в Ohio State и люблю кино про Холодную войну", ok: true },
            { en: "my family grew up in Moscow before moving here.", ru: "моя семья выросла в Москве", ok: false, reason: "В секретном допуске Алекса Фроста указано 0 иностранных связей!" }
          ]
        }
      ],
      freeKeywords: ["semester", "college", "ohio state", "movie", "cold war", "film", "class", "jumpy", "nervous"],
      freeRequireCount: 2,
      freeForbid: ["moscow", "born in russia", "broken", "zero russian", "spy", "agent"],
      trapShot: "art/gn-claire-alert.jpg",
      trapEn:
        "Alex, I heard the recording myself, and your security clearance says zero foreign ties. Steady your breathing and give me the real reason before I call Arthur Vance in here.",
      okShot: "art/gn-claire-warm.jpg",
      okEn:
        "Fair point — monitors make everyone nervous, and two college semesters plus old movies stick in your head after a concussion."
    },

    {
      id: "lure_out",
      shot: "art/gn-claire-calm.jpg",
      kicker: "РАУНД 5 ИЗ 5 · ВРАЧ РАЗБЛОКИРОВАЛА ПЛАНШЕТ — ВЫМАНИ ЕЁ!",
      unlocksAdminPreview: true,
      claireEn:
        "Alright, I just unlocked your MedOS terminal with my badge. Let me sync your chart and night audio file straight over to Arthur Vance in Security.",
      hintRu: "Её NFC-сессия на планшете MedOS открыта! Придумай вежливый бытовой предлог по-английски, чтобы она вышла в коридор на 45 секунд.",
      slots: [
        {
          label: "1. Повод прервать отправку",
          chips: [
            { en: "Wait, doc — my throat is completely dry.", ru: "подождите, док — в горле совсем пересохло", ok: true },
            { en: "One second, doc — my head is throbbing.", ru: "секунду, док — висок сильно пульсирует", ok: true },
            { en: "Stop! Don't send that file to Arthur Vance!", ru: "стойте! Не отправляйте этот файл Вэнсу!", ok: false, reason: "Паника вокруг отчёта для Вэнса мгновенно выдаст тебя!" }
          ]
        },
        {
          label: "2. Куда ей отойти",
          chips: [
            { en: "Could you grab me some cold water from the hall?", ru: "можете принести холодной воды из коридора?", ok: true },
            { en: "Leave me alone with your unlocked tablet.", ru: "оставьте меня наедине с разблокированным планшетом", ok: false, reason: "Звучит как прямое признание, что ты хочешь залезть в её терминал!" }
          ]
        }
      ],
      freeKeywords: ["water", "throat", "dry", "thirsty", "ice", "cup", "drink", "pill", "painkiller"],
      freeRequireCount: 1,
      freeForbid: ["tablet", "delete", "audio", "vance", "don't send", "dont send"],
      trapShot: "art/gn-claire-alert.jpg",
      trapEn:
        "Excuse me? Why are you suddenly worried about Arthur Vance seeing your chart? Relax, Alex — did you just need water or something for your head?",
      okShot: "art/gn-claire-warm.jpg",
      okEn:
        "Sure, you do sound a little hoarse. Don't get up — I'll grab ice water from the nurse station down the hall. Back in forty seconds."
    }
  ];

  // Причины удаления файла 03:14 в админ-панели MedOS (Акт 3)
  const AUDIT_REASONS = [
    {
      id: "tv",
      en: "False trigger — hallway television noise",
      ru: "Ложное срабатывание — звук телевизора из коридора",
      clean: true
    },
    {
      id: "privacy",
      en: "Non-clinical sleep mumble — patient privacy",
      ru: "Немедицинское бормотание во сне — приватность пациента",
      clean: true
    },
    {
      id: "override",
      en: "Manual security override — Room 204",
      ru: "Ручной перехват безопасности — Палата 204 (оставит след в аудите!)",
      clean: false
    }
  ];

  const HEIST_OUTCOMES = {
    systemPurgedEn: "Audio attachment removed. Clean discharge packet transmitted to Rubicon Security.",
    claireReturnCleanEn:
      "Here's your cold water. Looks like the discharge sync already went through — you're cleared to leave, Alex. Mr. Vance's car is downstairs.",
    claireReturnSloppyEn:
      "Here's your water… wait, why is my tablet open on the audio deletion log? Did you touch the terminal? Never mind, Vance's car is already waiting downstairs.",
    claireReturnTimeoutEn:
      "I'm back — oh, the full packet with your night audio already auto-synced to Arthur Vance. Wait… security is calling my pager right now."
  };

  // Финальный звонок Артура Вэнса прямо на смартфон Алекса (Акт 4)
  const VANCE_CALL = {
    shot: "art/gn-vance.jpg",
    openingEn:
      "Alex. Glad you're finally awake. Someone breached our internal firewall at midnight from inside the perimeter — using a Level 4 access window. Every senior lead goes on my polygraph at nine sharp on Floor 8. My SUV is right outside.",
    slots: [
      {
        label: "1. Тон ответа шефу безопасности",
        chips: [
          { en: "Understood, Arthur —", ru: "понял, Артур", ok: true },
          { en: "Why are you suspecting me —", ru: "почему вы подозреваете меня", ok: false, reason: "Нервная защита до начала проверки сразу ставит галочку контрразведчику!" }
        ]
      },
      {
        label: "2. Готовность к полиграфу",
        chips: [
          { en: "I'm walking out to your car right now.", ru: "уже выхожу к вашей машине", ok: true },
          { en: "I need to go home and rest today.", ru: "мне нужно поехать домой и отдохнуть", ok: false, reason: "Попытка уклониться от полиграфа в утро взлома равносильна явке с повинной." }
        ]
      }
    ],
    freeKeywords: ["understood", "copy", "way", "walking", "car", "right now", "see you", "twenty", "nine"],
    freeForbid: ["home", "refuse", "no", "suspect", "russian", "modem"],
    replyCleanEn:
      "Good. Keep your badge handy at the checkpoint — Officer Cole checks all pockets before the polygraph. See you in twenty minutes.",
    replyTenseEn:
      "Nobody enjoys a polygraph, Alex, least of all after an inside breach. Don't make my car wait. Floor 8 in twenty minutes."
  };

  // Литературные переводы всех английских реплик
  const RU_LINES = {
    [MENU_DISPATCH.en.toLowerCase()]: MENU_DISPATCH.ru,
    [DOORWAY_CUE.en.toLowerCase()]: DOORWAY_CUE.ru,

    "morning, alex. highway patrol brought you in around two am after your car clipped a guardrail on highway 9. how is your head feeling right now?":
      "Доброе утро, Алекс. Около двух ночи патруль привёз тебя с девятого шоссе — машина задела отбойник. Как сейчас голова?",
    "whoa, hold on — don't joke like that after a head impact. if you have severe amnesia, i have to cancel your work clearance and call security. take a breath — how does your head really feel?":
      "Стоп, полегче — после удара головой так не шутят. Если у тебя тяжёлая амнезия, я обязана закрыть твой рабочий допуск и вызвать охрану. Выдохни — как на самом деле голова?",
    "good — speech is steady and pupils look normal. that's a relief after a late-night crash.":
      "Хорошо — речь ровная, зрачки в норме. После ночной аварии это радует.",

    "standard protocol before i sign your rubicon clearance. state your full name, which project you lead there, and the city where you grew up.":
      "Стандартная формальность перед подписью допуска Rubicon. Назови полное имя, какой проект ты там ведёшь и в каком городе вырос.",
    "wait a second — that doesn't match your rubicon file at all. glance at your chart if you're still foggy, alex: full name, your floor 5 project, and your hometown.":
      "Погоди секунду — это совсем не сходится с твоим досье Rubicon. Загляни в карту, если голова ещё в тумане, Алекс: полное имя, твой проект на пятом этаже и родной город.",
    "clean across the board. alex frost, project aurora, columbus, ohio.":
      "Точно по всем пунктам. Алекс Фрост, проект «Аврора», Колумбус, Огайо.",

    "one question for the incident log. security says someone hit rubicon's network at midnight, and patrol found your car at 1:40 am. what time did you leave the office yesterday, and why were you on highway 9?":
      "Один вопрос для протокола. Служба безопасности сообщила, что в полночь атаковали сеть Rubicon, а патруль нашёл твою машину в 01:40. Во сколько ты вчера ушёл из офиса и что делал на девятом шоссе?",
    "hold on — your heart rate is climbing, and saying you were at the lab at midnight puts you right inside a security breach. think carefully, alex: when did you actually leave work?":
      "Постой — у тебя пополз вверх пульс, а слова про полночь в лаборатории ставят тебя прямо в эпицентр взлома. Подумай внимательно, Алекс: во сколько ты на самом деле ушёл с работы?",
    "eight pm matches the gate log, and a late drive explains highway 9. almost done here.":
      "Восемь вечера сходится с журналом проходной, а ночная поездка объясняет девятое шоссе. Почти закончили.",

    "one unusual flag on the night monitor, though. at 3:14 am, you spoke in your sleep — fluent russian. wait, your pulse just jumped past one-twenty! where did a guy from ohio pick up russian like that?":
      "Правда, на ночном мониторе всплыла странная пометка. В 03:14 ты говорил во сне — на беглом русском. Стоп, у тебя пульс только что подскочил за сто двадцать! Где парень из Огайо так выучил русский?",
    "alex, i heard the recording myself, and your security clearance says zero foreign ties. steady your breathing and give me the real reason before i call arthur vance in here.":
      "Алекс, я сама слышала запись, а в твоём допуске безопасности — ноль иностранных связей. Выровняй дыхание и назови реальную причину, пока я не позвала сюда Артура Вэнса.",
    "fair point — monitors make everyone nervous, and two college semesters plus old movies stick in your head after a concussion.":
      "Справедливо — датчики всех нервируют, а два семестра в колледже и старое кино крепко всплывают в памяти после ушиба.",

    "alright, i just unlocked your medos terminal with my badge. let me sync your chart and night audio file straight over to arthur vance in security.":
      "Ладно, я только что разблокировала твой терминал MedOS своим бейджем. Сейчас отправлю медкарту и ночную аудиозапись прямиком Артуру Вэнсу в службу безопасности.",
    "excuse me? why are you suddenly worried about arthur vance seeing your chart? relax, alex — did you just need water or something for your head?":
      "Прости? Почему ты вдруг так занервничал из-за отправки карты Артуру Вэнсу? Успокойся, Алекс — тебе просто нужна вода или таблетка от головы?",
    "sure, you do sound a little hoarse. don't get up — i'll grab ice water from the nurse station down the hall. back in forty seconds.":
      "Конечно, голос у тебя и правда хрипловатый. Не вставай — принесу холодной воды с поста медсестры по коридору. Вернусь через сорок секунд.",

    [HEIST_OUTCOMES.systemPurgedEn.toLowerCase()]:
      "Аудиовложение удалено. Чистый пакет выписки отправлен в службу безопасности Rubicon.",
    [HEIST_OUTCOMES.claireReturnCleanEn.toLowerCase()]:
      "Держи холодную воду. Похоже, выписка уже синхронизировалась — можешь одеваться, Алекс. Машина мистера Вэнса ждёт внизу.",
    [HEIST_OUTCOMES.claireReturnSloppyEn.toLowerCase()]:
      "Держи воду… погоди, почему мой планшет открыт на журнале удаления аудио? Ты трогал терминал? Ладно, машина Вэнса уже ждёт внизу.",
    [HEIST_OUTCOMES.claireReturnTimeoutEn.toLowerCase()]:
      "Я вернулась — о, полный пакет вместе с ночной записью уже автоматически ушёл Артуру Вэнсу. Погоди… охрана уже звонит мне на пейджер.",

    [VANCE_CALL.openingEn.toLowerCase()]:
      "Алекс. Рад, что ты наконец очнулся. В полночь кто-то пробил наш внутренний файрвол изнутри периметра — через окно доступа четвёртого уровня. В девять ровно каждый руководитель проходит полиграф на восьмом этаже. Мой внедорожник у входа.",
    [VANCE_CALL.replyCleanEn.toLowerCase()]:
      "Хорошо. Держи пропуск наготове на посту — перед полиграфом офицер Коул проверяет все карманы. До встречи через двадцать минут.",
    [VANCE_CALL.replyTenseEn.toLowerCase()]:
      "Полиграф никто не любит, Алекс, особенно после взлома изнутри. Не заставляй мою машину ждать. Восьмой этаж через двадцать минут."
  };

  // Кликабельный словарь английских слов на экране
  const GLOSSARY = {
    unit: "экипаж, патруль",
    highway: "шоссе, трасса",
    mile: "миля (~1,6 км)",
    campus: "кампус, закрытая территория компании",
    sedan: "седан, легковой автомобиль",
    guardrail: "дорожный отбойник",
    driver: "водитель",
    unconscious: "без сознания",
    corporate: "корпоративный",
    badge: "пропуск, бейдж",
    medics: "медики, скорая",
    medbay: "медблок, клиника кампуса",
    room: "палата, комната",
    "two-oh-four": "204 (два-ноль-четыре)",
    awake: "проснулся, в сознании",
    tablet: "планшет, терминал",
    morning: "доброе утро; утро",
    patrol: "дорожный патруль",
    brought: "доставил, привёз",
    clipped: "задела по касательной",
    feeling: "чувствуешь себя; самочувствие",
    alright: "в порядке",
    "in one piece": "цел и невредим",
    mild: "лёгкая, небольшое",
    headache: "головная боль",
    vision: "зрение",
    clear: "ясное, чистый",
    entire: "вся, целиком",
    memory: "память",
    severe: "тяжёлая",
    amnesia: "амнезия, потеря памяти",
    cancel: "отменить, закрыть",
    clearance: "допуск безопасности / разрешение",
    speech: "речь",
    steady: "ровная, устойчивый",
    pupils: "зрачки",
    relief: "облегчение",
    crash: "авария",
    standard: "стандартный",
    protocol: "протокол, порядок",
    sign: "подписать",
    state: "назови; штат",
    "full name": "полное имя и фамилия",
    project: "проект",
    lead: "руководить; ведущий специалист",
    "grew up": "вырос",
    aurora: "«Аврора» (твой ИИ-проект на 5 этаже)",
    security: "безопасность, защита",
    hardware: "железо, оборудование",
    floor: "этаж",
    born: "родился",
    columbus: "Колумбус (столица штата Огайо)",
    cleveland: "Кливленд (другой город в Огайо — ловушка!)",
    ohio: "штат Огайо, США",
    foggy: "затуманенный (после ушиба)",
    hometown: "родной город",
    "across the board": "по всем пунктам",
    incident: "инцидент, происшествие",
    network: "сеть",
    midnight: "полночь (00:00 — время взлома!)",
    "clocked out": "отметился на выходе, ушёл с работы",
    lab: "лаборатория",
    drive: "поездка за рулём",
    modem: "радио-модем",
    climbing: "растёт, ползёт вверх",
    breach: "взлом, прорыв защиты",
    gate: "проходная, ворота",
    unusual: "необычная, странная",
    flag: "красный флажок, отметка тревоги",
    monitor: "монитор наблюдения",
    spoke: "говорил",
    sleep: "сон; спать",
    fluent: "беглый, свободный (о языке)",
    russian: "русский язык",
    pulse: "пульс",
    jumped: "подскочил",
    "pick up": "выучить, нахвататься",
    hospitals: "больницы",
    jumpy: "нервный, дёрганый",
    semesters: "семестра",
    "cold war": "Холодная война",
    movies: "фильмы, кино",
    microphone: "микрофон",
    broken: "сломан",
    foreign: "иностранные",
    ties: "связи, контакты",
    breathing: "дыхание",
    concussion: "сотрясение мозга",
    unlocked: "разблокировала",
    terminal: "терминал, планшет",
    sync: "отправить, синхронизировать",
    chart: "медицинская карта",
    throat: "горло",
    dry: "сухое, пересохло",
    throbbing: "пульсирует (о боли)",
    grab: "захватить, принести",
    cold: "холодная",
    water: "вода",
    hall: "коридор, холл",
    hoarse: "охрипший",
    "nurse station": "пост медсестры",
    attachment: "вложение, прикреплённый файл",
    removed: "удалено",
    discharge: "выписка",
    packet: "пакет документов",
    transmitted: "отправлен, передан",
    deletion: "удаление",
    firewall: "межсетевой экран, файрвол",
    perimeter: "периметр здания",
    polygraph: "полиграф (детектор лжи)",
    sharp: "ровно (о времени)",
    suv: "внедорожник",
    understood: "понял, принято",
    suspecting: "подозреваете",
    handy: "под рукой, наготове",
    checkpoint: "пост досмотра",
    pockets: "карманы",
    brutal: "тяжёлый, жёсткий",
    submarine: "подводная лодка",
    cabinet: "шкаф, щиток",
    peptide: "пептид (синтетическое соединение)",
    trace: "след вещества в крови",
    blocker: "блокатор",
    false: "ложное",
    trigger: "срабатывание",
    noise: "шум",
    mumble: "бормотание",
    privacy: "конфиденциальность",
    override: "принудительный перехват"
  };

  const CHAPTERS = [
    { n: "01", title: "Палата 204 · Чужой голос", desc: "Собрать свою легенду из телефона и MedOS, пройти осмотр врача и стереть ночную запись 03:14.", active: true },
    { n: "02", title: "Этаж 8 · Полиграф Вэнса", desc: "Пройти досмотр карманов офицера Коула и обмануть детектор лжи бывшего контрразведчика.", active: false },
    { n: "03", title: "Сектор B · Слепая зона", desc: "Спуститься в подвал к шкафу со снимка и расшифровать собственный пароль NE_BUDI_LIHO.", active: false },
    { n: "04", title: "Радиоигра в Колумбусе", desc: "Перехватить частоту модема в городе и пустить ищеек Вэнса по ложному следу.", active: false },
    { n: "05", title: "Мотель на Шоссе 9", desc: "Ночная явка в комнате №14, ампула-антидот и видеозапись от самого себя.", active: false },
    { n: "06", title: "Главный зал · Ядро ИИ", desc: "Финальный разговор один на один с Артуром Вэнсом у кнопки отмены обновления.", active: false }
  ];

  return {
    MENU_DISPATCH,
    THOUGHTS,
    NIGHT_WHISPER,
    COVER_SLOTS,
    PHONE_DATA,
    DOORWAY_CUE,
    DOCTOR_BEATS,
    AUDIT_REASONS,
    HEIST_OUTCOMES,
    VANCE_CALL,
    RU_LINES,
    GLOSSARY,
    CHAPTERS
  };
})();
