// ═══════════════════════════════════════════════════════════════════════════
// ПОЗЫВНОЙ: ИНЕЙ (v5) — 100% FULL-SCREEN GRAPHIC-NOVEL CINEMA (Port 4721)
// Сюжетные сцены, выдвижные карманные вещи (бумажник + смартфон) и словарь
// ═══════════════════════════════════════════════════════════════════════════

window.INEY_V5_DATA = (() => {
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

  const DOORWAY_CUE = {
    en: "Room two-oh-four is awake. Let me grab my tablet and head right in.",
    ru: "Двести четвёртая проснулась. Сейчас возьму планшет и захожу."
  };

  // Смартфон в кармане (PIN 0419 с пропуска Rubicon в бумажнике)
  const PHONE = {
    pin: "0419",
    chats: [
      {
        id: "kevin",
        name: "Kevin Brooks",
        sub: "Project Aurora · Floor 5",
        thoughtKey: "msg_kevin",
        msgs: [
          { them: true, en: "Glad we finally clocked out together at eight PM, boss. Twelve hours on Floor 5 was brutal.", ru: "Хорошо, что мы ушли вместе в 20:00, шеф. 12 часов на 5-м этаже — это жёстко." },
          { them: false, en: "Get some rest, Kevin. Project Aurora demo is Friday.", ru: "Отдыхай, Кевин. Показ проекта «Аврора» в пятницу." }
        ]
      },
      {
        id: "vance",
        name: "Arthur Vance",
        sub: "Security Director · 07:55 AM",
        msgs: [
          { them: true, en: "Alex — someone breached our internal firewall at midnight from inside the building.", ru: "Алекс — в полночь кто-то пробил наш внутренний файрвол прямо изнутри здания." },
          { them: true, en: "Every Floor 5 team lead goes on my polygraph at nine AM sharp on Floor 8. My black SUV is waiting downstairs.", ru: "Все руководители с 5-го этажа проходят полиграф в 09:00 на 8-м этаже. Моя машина ждёт внизу." }
        ]
      },
      {
        id: "bio",
        name: "Campus Bio Note",
        sub: "Шпаргалка легенды",
        thoughtKey: "msg_bio",
        msgs: [
          { them: false, en: "Born in Columbus, Ohio. Computer Science at Ohio State.", ru: "Родился в Колумбусе, Огайо. Учился в Ohio State." },
          { them: false, en: "Small-talk detail: took two semesters of Russian in college and collect old Cold War submarine movies.", ru: "Деталь для коллег: брал два семестра русского в колледже и люблю старые фильмы про Холодную войну." }
        ]
      }
    ],
    basementPhoto: {
      img: "art/v4-basement-photo.jpg",
      title: "Yesterday · 19:48 · Basement Sector B",
      en: "Service cabinet B-12 unlocked in camera blind spot. Black radio modem wired to LAN. Key prefix: NE_BUDI_...",
      ru: "Шкаф B-12 в слепой зоне камер. Чёрный радио-модем в порту сети. Код: NE_BUDI_..."
    }
  };

  // 5 кинематографичных раундов с доктором Клэр Беннетт (правильные реплики перемешаны по местам 1/2/3!)
  const DOCTOR_BEATS = [
    {
      id: "head",
      shot: "art/v5-claire-calm.jpg",
      timerSec: 24,
      claireEn:
        "Morning, Alex. Highway Patrol brought you in around two AM after your car clipped a guardrail on Highway 9. How is your head feeling right now?",
      rays: [
        {
          en: "I'm alright, doc — just a mild headache.",
          ru: "Я в порядке, док — только лёгкая головная боль.",
          ok: true
        },
        {
          en: "I lost my entire memory — who is Alex Frost?",
          ru: "Я полностью потерял память — кто такой Алекс Фрост?",
          ok: false
        },
        {
          en: "Still in one piece — my vision is clear.",
          ru: "Вроде цел — зрение ясное.",
          ok: true
        }
      ],
      voiceGood: ["alright", "fine", "okay", "piece", "headache", "clear", "good"],
      voiceBad: ["lost", "amnesia", "who is alex", "forgot", "russian"],
      trapShot: "art/v5-claire-alert.jpg",
      trapEn:
        "Whoa, hold on — don't joke like that after a head impact. If you have severe amnesia, I have to cancel your work clearance and call security. Take a breath — how does your head really feel?",
      okShot: "art/v5-claire-warm.jpg",
      okEn:
        "Good — speech is steady and pupils look normal. That's a relief after a late-night crash."
    },

    {
      id: "identity",
      shot: "art/v5-claire-probe.jpg",
      timerSec: 26,
      claireEn:
        "Standard protocol before I sign your Rubicon clearance. State your full name, which project you lead there, and the city where you grew up.",
      rays: [
        {
          en: "Alex Frost. Server hardware on Floor 2. Cleveland, Ohio.",
          ru: "Алекс Фрост. Серверное железо на 2-м этаже. Кливленд, Огайо.",
          ok: false
        },
        {
          en: "Alex Frost. I lead Project Aurora in AI security. Born in Columbus, Ohio.",
          ru: "Алекс Фрост. Веду Project Aurora в защите ИИ. Родился в Колумбусе, Огайо.",
          ok: true
        },
        {
          en: "Kevin Brooks. AI security team. Born in Columbus, Ohio.",
          ru: "Кевин Брукс. Команда защиты ИИ. Родился в Колумбусе, Огайо.",
          ok: false
        }
      ],
      voiceGood: ["alex", "frost", "aurora", "columbus"],
      voiceMinHits: 2,
      voiceBad: ["cleveland", "kevin", "hardware", "moscow"],
      trapShot: "art/v5-claire-alert.jpg",
      trapEn:
        "Wait a second — that doesn't match your Rubicon file at all. Glance at your chart if you're still foggy, Alex: full name, your Floor 5 project, and your hometown.",
      okShot: "art/v5-claire-calm.jpg",
      okEn:
        "Clean across the board. Alex Frost, Project Aurora, Columbus, Ohio."
    },

    {
      id: "timeline",
      shot: "art/v5-claire-probe.jpg",
      timerSec: 25,
      claireEn:
        "One question for the incident log. Security says someone hit Rubicon's network at midnight, and patrol found your car at 1:40 AM. What time did you leave the office yesterday, and why were you on Highway 9?",
      rays: [
        {
          en: "I stayed in the lab until midnight testing equipment.",
          ru: "Я оставался в лаборатории до полуночи, проверял оборудование.",
          ok: false
        },
        {
          en: "I was checking a radio signal out on Highway 9.",
          ru: "Я проверял радиосигнал на девятом шоссе.",
          ok: false
        },
        {
          en: "I clocked out at eight PM with Kevin. Couldn't sleep, so I went for a night drive.",
          ru: "Ушёл в восемь вечера с Кевином. Не спалось — поехал проветриться.",
          ok: true
        }
      ],
      voiceGood: ["eight", "kevin", "sleep", "drive"],
      voiceMinHits: 2,
      voiceBad: ["midnight", "radio", "modem"],
      trapShot: "art/v5-claire-alert.jpg",
      trapEn:
        "Hold on — your heart rate is climbing, and saying you were at the lab at midnight puts you right inside a security breach. Think carefully, Alex: when did you actually leave work?",
      okShot: "art/v5-claire-calm.jpg",
      okEn:
        "Eight PM matches the gate log, and a late drive explains Highway 9. Almost done here."
    },

    {
      id: "russian",
      shot: "art/v5-claire-alert.jpg",
      spikeBpm: 124,
      timerSec: 26,
      claireEn:
        "One unusual flag on the night monitor, though. At 3:14 AM, you spoke in your sleep — fluent Russian. Wait, your pulse just jumped past one-twenty! Where did a guy from Ohio pick up Russian like that?",
      rays: [
        {
          en: "Hospitals just make me jumpy — I took two semesters at Ohio State and love old Cold War movies.",
          ru: "Больницы меня нервируют — брал два семестра в Ohio State и люблю старое кино про Холодную войну.",
          ok: true
        },
        {
          en: "Your room microphone is broken — I don't know a word of Russian.",
          ru: "Ваш микрофон в палате сломан — я ни слова не знаю по-русски.",
          ok: false
        },
        {
          en: "My family lived in Moscow before I joined Rubicon.",
          ru: "Моя семья жила в Москве до того, как я устроился в Rubicon.",
          ok: false
        }
      ],
      voiceGood: ["semester", "college", "ohio", "movie", "cold war", "jumpy"],
      voiceMinHits: 1,
      voiceBad: ["moscow", "broken", "russia"],
      trapShot: "art/v5-claire-alert.jpg",
      trapEn:
        "Alex, I heard the recording myself, and your security clearance says zero foreign ties. Steady your breathing and give me the real reason before I call Arthur Vance in here.",
      okShot: "art/v5-claire-warm.jpg",
      okEn:
        "Fair point — monitors make everyone nervous, and two college semesters plus old movies stick in your head after a concussion."
    },

    {
      id: "lure",
      shot: "art/v5-claire-calm.jpg",
      timerSec: 24,
      claireEn:
        "Alright, I just unlocked your MedOS terminal with my badge. Let me sync your chart and night audio file straight over to Arthur Vance in Security.",
      rays: [
        {
          en: "Stop! Don't send that file to Arthur Vance!",
          ru: "Стойте! Не отправляйте этот файл Артуру Вэнсу!",
          ok: false
        },
        {
          en: "Wait, doc — my throat is completely dry. Could you grab me some cold water from the hall?",
          ru: "Подождите, док — в горле пересохло. Можете принести холодной воды из коридора?",
          ok: true
        },
        {
          en: "One second, doc — my head is throbbing. Could you grab me some cold water from the hall?",
          ru: "Секунду, док — висок гудит. Можете принести холодной воды из коридора?",
          ok: true
        }
      ],
      voiceGood: ["water", "throat", "dry", "cold", "hall", "drink"],
      voiceMinHits: 1,
      voiceBad: ["stop", "don't send", "dont send", "vance", "delete"],
      trapShot: "art/v5-claire-alert.jpg",
      trapEn:
        "Excuse me? Why are you suddenly worried about Arthur Vance seeing your chart? Relax, Alex — did you just need water or something for your head?",
      okShot: "art/v5-claire-warm.jpg",
      okEn:
        "Sure, you do sound a little hoarse. Don't get up — I'll grab ice water from the nurse station down the hall. Back in forty seconds."
    }
  ];

  const AUDIT_REASONS = [
    { id: "tv", en: "False trigger — hallway television noise", ru: "Шум телевизора из коридора (чисто)", clean: true },
    { id: "privacy", en: "Non-clinical sleep mumble — patient privacy", ru: "Бормотание во сне — приватность (чисто)", clean: true },
    { id: "override", en: "Manual security override — Room 204", ru: "Ручной перехват безопасности (оставит след!)", clean: false }
  ];

  const HEIST = {
    systemPurgedEn: "Audio attachment removed. Clean discharge packet transmitted to Rubicon Security.",
    claireCleanEn:
      "Here's your cold water. Looks like the discharge sync already went through — you're cleared to leave, Alex. Mr. Vance's car is downstairs.",
    claireSloppyEn:
      "Here's your water… wait, why is my tablet open on the audio deletion log? Did you touch the terminal? Never mind, Vance's car is already waiting downstairs.",
    claireTimeoutEn:
      "I'm back — oh, the full packet with your night audio already auto-synced to Arthur Vance. Wait… security is calling my pager right now."
  };

  const VANCE = {
    shot: "art/gn-vance.jpg",
    openingEn:
      "Alex. Glad you're finally awake. Someone breached our internal firewall at midnight from inside the perimeter — using a Level 4 access window. Every senior lead goes on my polygraph at nine sharp on Floor 8. My SUV is right outside.",
    rays: [
      {
        en: "Understood, Arthur — I'm walking out to your car right now.",
        ru: "Понял, Артур — уже выхожу к вашей машине.",
        ok: true
      },
      {
        en: "Why are you suspecting me? I need to go home and rest today.",
        ru: "Почему вы подозреваете меня? Мне нужно домой отлежаться.",
        ok: false
      }
    ],
    replyCleanEn:
      "Good. Keep your badge handy at the checkpoint — Officer Cole checks all pockets before the polygraph. See you in twenty minutes.",
    replyTenseEn:
      "Nobody enjoys a polygraph, Alex, least of all after an inside breach. Don't make my car wait. Floor 8 in twenty minutes."
  };

  const RU_LINES = {
    [DOORWAY_CUE.en.toLowerCase()]: DOORWAY_CUE.ru,
    "morning, alex. highway patrol brought you in around two am after your car clipped a guardrail on highway 9. how is your head feeling right now?":
      "Доброе утро, Алекс. Около двух ночи патруль привёз тебя с девятого шоссе — машина задела отбойник. Как сейчас голова?",
    "whoa, hold on — don't joke like that after a head impact. if you have severe amnesia, i have to cancel your work clearance and call security. take a breath — how does your head really feel?":
      "Полегче — после удара головой так не шутят. При тяжёлой амнезии я обязана закрыть твой допуск и вызвать охрану. Выдохни — как на самом деле голова?",
    "good — speech is steady and pupils look normal. that's a relief after a late-night crash.":
      "Хорошо — речь ровная, зрачки в норме. После ночной аварии это радует.",
    "standard protocol before i sign your rubicon clearance. state your full name, which project you lead there, and the city where you grew up.":
      "Формальность перед подписью допуска Rubicon. Назови полное имя, какой проект ведёшь и в каком городе вырос.",
    "wait a second — that doesn't match your rubicon file at all. glance at your chart if you're still foggy, alex: full name, your floor 5 project, and your hometown.":
      "Секунду — это совсем не сходится с твоим досье Rubicon. Соберись, Алекс: полное имя, твой проект на пятом этаже и родной город.",
    "clean across the board. alex frost, project aurora, columbus, ohio.":
      "Точно по всем пунктам. Алекс Фрост, проект «Аврора», Колумбус, Огайо.",
    "one question for the incident log. security says someone hit rubicon's network at midnight, and patrol found your car at 1:40 am. what time did you leave the office yesterday, and why were you on highway 9?":
      "Вопрос для протокола. В полночь атаковали сеть Rubicon, а патруль нашёл тебя в 01:40. Во сколько ты вчера ушёл из офиса и что делал на девятом шоссе?",
    "hold on — your heart rate is climbing, and saying you were at the lab at midnight puts you right inside a security breach. think carefully, alex: when did you actually leave work?":
      "Стоп — у тебя растёт пульс, а слова про полночь в лаборатории ставят тебя в эпицентр взлома. Подумай, Алекс: во сколько ты ушёл с работы?",
    "eight pm matches the gate log, and a late drive explains highway 9. almost done here.":
      "Восемь вечера сходится с проходной, а ночная поездка объясняет трассу. Почти закончили.",
    "one unusual flag on the night monitor, though. at 3:14 am, you spoke in your sleep — fluent russian. wait, your pulse just jumped past one-twenty! where did a guy from ohio pick up russian like that?":
      "Правда, в 03:14 ночной монитор записал, как ты говорил во сне на беглом русском. Стоп — пульс за сто двадцать! Где парень из Огайо так выучил русский?",
    "alex, i heard the recording myself, and your security clearance says zero foreign ties. steady your breathing and give me the real reason before i call arthur vance in here.":
      "Алекс, я сама слышала запись, а в твоём допуске — ноль иностранных связей. Выровняй дыхание и назови причину, пока я не позвала Артура Вэнса.",
    "fair point — monitors make everyone nervous, and two college semesters plus old movies stick in your head after a concussion.":
      "Справедливо — датчики всех нервируют, а два семестра в колледже и старое кино всплывают после ушиба.",
    "alright, i just unlocked your medos terminal with my badge. let me sync your chart and night audio file straight over to arthur vance in security.":
      "Я разблокировала терминал своим бейджем. Сейчас отправлю карту и ночную аудиозапись Артуру Вэнсу в службу безопасности.",
    "excuse me? why are you suddenly worried about arthur vance seeing your chart? relax, alex — did you just need water or something for your head?":
      "Прости? Почему ты вдруг занервничал из-за отправки карты Вэнсу? Успокойся — тебе просто нужна вода?",
    "sure, you do sound a little hoarse. don't get up — i'll grab ice water from the nurse station down the hall. back in forty seconds.":
      "Конечно, голос у тебя хрипловатый. Не вставай — принесу холодной воды с поста по коридору. Вернусь через сорок секунд.",
    [HEIST.systemPurgedEn.toLowerCase()]:
      "Аудиовложение удалено. Чистый пакет выписки отправлен в службу безопасности Rubicon.",
    [HEIST.claireCleanEn.toLowerCase()]:
      "Держи воду. Выписка уже ушла — ты свободен, Алекс. Машина мистера Вэнса ждёт внизу.",
    [HEIST.claireSloppyEn.toLowerCase()]:
      "Держи воду… погоди, почему планшет открыт на журнале удаления аудио? Ладно, машина Вэнса уже ждёт внизу.",
    [HEIST.claireTimeoutEn.toLowerCase()]:
      "Я вернулась — полный отчёт вместе с ночной записью уже ушёл Артуру Вэнсу. Охрана звонит мне на пейджер.",
    [VANCE.openingEn.toLowerCase()]:
      "Алекс. Рад, что ты очнулся. В полночь пробили наш внутренний файрвол изнутри периметра. В девять ровно все руководители проходят полиграф на восьмом этаже. Моя машина у входа.",
    [VANCE.replyCleanEn.toLowerCase()]:
      "Хорошо. Держи пропуск наготове — перед полиграфом офицер Коул проверяет все карманы. До встречи через двадцать минут.",
    [VANCE.replyTenseEn.toLowerCase()]:
      "Полиграф никто не любит, Алекс, особенно после взлома изнутри. Не заставляй машину ждать. Восьмой этаж через двадцать минут."
  };

  const GLOSSARY = {
    room: "палата", "two-oh-four": "204", awake: "проснулся", tablet: "планшет",
    morning: "доброе утро", highway: "шоссе", patrol: "дорожный патруль",
    clipped: "задела", guardrail: "отбойник", feeling: "самочувствие",
    alright: "в порядке", mild: "лёгкая", headache: "головная боль",
    vision: "зрение", clear: "ясное", memory: "память", amnesia: "амнезия",
    clearance: "допуск безопасности", speech: "речь", steady: "ровная",
    pupils: "зрачки", relief: "облегчение", crash: "авария",
    protocol: "протокол", project: "проект", lead: "руководить",
    aurora: "проект «Аврора»", security: "безопасность", columbus: "Колумбус (Огайо)",
    cleveland: "Кливленд (ловушка!)", ohio: "штат Огайо", hometown: "родной город",
    network: "сеть", midnight: "полночь (время взлома!)", "clocked out": "ушёл с работы",
    drive: "поездка", breach: "взлом", monitor: "монитор", fluent: "беглый",
    russian: "русский язык", pulse: "пульс", jumpy: "нервный",
    semesters: "семестра", "cold war": "Холодная война", movies: "фильмы",
    concussion: "сотрясение", unlocked: "разблокировала", badge: "бейдж, пропуск",
    throat: "горло", dry: "пересохло", throbbing: "пульсирует",
    cold: "холодная", water: "вода", hall: "коридор", hoarse: "охрипший",
    discharge: "выписка", firewall: "файрвол", perimeter: "периметр",
    polygraph: "полиграф (детектор лжи)", pockets: "карманы", checkpoint: "пост досмотра"
  };

  const CHAPTERS = [
    { n: "01", title: "Палата 204 · Чужой голос", desc: "Дождливое утро в клинике Rubicon: собрать легенду из карманов и стереть ночную запись 03:14.", active: true },
    { n: "02", title: "Этаж 8 · Полиграф Вэнса", desc: "Пройти досмотр карманов и детектор лжи бывшего контрразведчика.", active: false },
    { n: "03", title: "Сектор B · Слепая зона", desc: "Открыть шкаф B-12 со снимка и узнать свой собственный пароль NE_BUDI_LIHO.", active: false },
    { n: "04", title: "Радиоигра", desc: "Перехватить частоту в городе и увести группы Вэнса по ложному следу.", active: false },
    { n: "05", title: "Мотель на Шоссе 9", desc: "Комната №14, ампула-антидот и видеозапись от самого себя.", active: false },
    { n: "06", title: "Главный зал", desc: "Финальный разговор один на один с Артуром Вэнсом у ядра ИИ.", active: false }
  ];

  return {
    THOUGHTS,
    NIGHT_WHISPER,
    DOORWAY_CUE,
    PHONE,
    DOCTOR_BEATS,
    AUDIT_REASONS,
    HEIST,
    VANCE,
    RU_LINES,
    GLOSSARY,
    CHAPTERS
  };
})();
