// Сезон «Слепая зона» (корпорация Rubicon, Огайо).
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
    wav: "аудиофайл WAV"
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
    wristband: "A wristband is the plastic hospital tag on your arm with your name and room number."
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

  // Шесть глав сезона «Слепая зона» на дорожке главного меню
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

  // Визуальная карточка пациента рядом с видеозвонком врача
  function chartHTML(alertOn = false, focus = "") {
    return `<div class="rb-chart">
      <div class="rb-chart-top">
        <b>Rubicon MedBay · Patient Chart #204</b>
        <span>${enHTML("Discharge check")}</span>
      </div>
      <div class="rb-chart-grid">
        <div class="rb-chart-item ${focus === "id" ? "hi" : ""}">
          <small>Patient Name</small>
          <b>${enHTML("Alex Frost")}</b>
        </div>
        <div class="rb-chart-item ${focus === "id" ? "hi" : ""}">
          <small>Employer & Role</small>
          <b>${enHTML("Rubicon · Lead Security")}</b>
        </div>
        <div class="rb-chart-item ${focus === "ohio" ? "hi" : ""}">
          <small>Birthplace</small>
          <b>${enHTML("Columbus, Ohio, USA")}</b>
        </div>
        <div class="rb-chart-item">
          <small>Admission</small>
          <b>${enHTML("Mild concussion · Road barrier")}</b>
        </div>
      </div>
      ${alertOn ? `<div class="rb-chart-alert">⚠️ <span>${enHTML("Night audio file attached: Patient spoke Russian in sleep (03:14)")}</span></div>` : ""}
    </div>`;
  }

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
      goal: "Ответить на вызов дежурного врача",
      boot(s) {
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
      goal: "Пройти осмотр врача и не выдать себя",
      forbid: FORBID_COVER,
      stageExtra: () => chartHTML(false, ""),
      situation: "Alex Frost just woke up in Room 204 of Rubicon's corporate clinic after a minor rain car accident into a road barrier last night. Dr. Miller is doing a quick video discharge check before sending his medical report to Security Director Arthur Vance.",
      failSay: "Hold on, Alex. Something is really off here — I'm calling Arthur Vance's team to your room right now.",
      failText: "Засветка 100. Врач вызвал службу безопасности Rubicon прямо в палату — легенда рухнула.",
      beats: [
        {
          lines: [
            { who: "mind", text: "Камера на прикроватном экране мигает зелёным. Главное — говорить спокойно и по-английски, будто всё в порядке." }
          ],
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
    // 1. Кинематографичное пробуждение в палате перед видеозвонком врача
    wake(sc, tok) {
      return new Promise((resolve) => {
        $("#scene").innerHTML = `
          <section class="rb-wake-wrap">
            <article class="rb-wake-card">
              <div class="rb-ecg">
                <div class="rb-ecg-left"><i class="rb-dot"></i><span>RUBICON MEDBAY · MONITOR 204</span></div>
                <svg class="rb-ecg-wave" viewBox="0 0 220 28" aria-hidden="true">
                  <path d="M0 15 H48 L56 6 L64 24 L73 3 L82 25 L90 15 H145 L153 8 L160 22 L168 15 H220"/>
                </svg>
                <div class="rb-ecg-bpm">74<small>BPM</small></div>
              </div>
              <p class="kicker">Вторник · 08:12 утра · Штат Огайо</p>
              <h2 style="margin:4px 0 8px;font-size:clamp(26px,3.6vw,36px);font-weight:900">Палата №204</h2>
              <div class="rb-thoughts">
                <p class="rb-thought-p">💭 За окном хлещет дождь. Левый висок стянут пластырем, во рту привкус лекарств. Пытаюсь вспомнить вчерашний день — кто я, где живу, чьё лицо сейчас увижу в зеркале… Пусто. Будто пленку обрезали.</p>
                <p class="rb-thought-p">💭 Одно я чувствую точно: <b>я думаю по-русски</b>. Это мой родной язык. Но пластиковый браслет на моём запястье написан по-английски.</p>
              </div>
              <div class="rb-wrist-preview">
                <div>
                  <span>Hospital Wristband · Браслет на руке</span>
                  <b class="english">${enHTML("ALEX FROST · ROOM 204 · RUBICON SECURITY")}</b>
                </div>
                <span style="color:#1e3a7a;font-weight:900">BORN: OHIO, USA</span>
              </div>
              <div class="rb-incoming">
                <div class="rb-inc-who">
                  <img src="art/rubicon/p-miller-calm.jpg?v=4" alt="">
                  <div>
                    <b>Dr. David Miller</b>
                    <span>Входящий видеоосмотр перед выпиской…</span>
                  </div>
                </div>
                <button class="btn mint" data-act="go">📞 Ответить врачу</button>
              </div>
            </article>
          </section>`;
        Sound.sfx("note");
        $(".rb-wake-card").addEventListener("click", (e) => {
          if (e.target.closest(".w")) return;
          if (!e.target.closest('[data-act="go"]')) return;
          if (tok.dead) return;
          Sound.sfx("click");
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
