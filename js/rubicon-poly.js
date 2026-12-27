// Глава 1 «Чужой голос», сцена 6: полиграф Артура Вэнса — «тест на память».
// Вэнс не задаёт вопросов о прошлой ночи. Он называет вещи списком, игрок на всё отвечает «No.» —
// а отвечает за него тело: на знакомом пульс прыгает сам. Игрок правит собственную ленту:
//   «Выдох»  — погасить реакцию на пункт (один на список),
//   «Укус»   — прикусить язык и подделать пик на чужом пункте (один на список).
// Ход сцены: имя (131) → фокус с картой (машина находит карту; потом её можно обмануть) →
//   «для кого второй кофе» (тело знает женщину) → «где устройство» (тело знает подвал, сектор B) →
//   фраза по-русски → главный вопрос (72, ровно) → вердикт → укол про доктора Миллера.
// Отсчётов времени нет: лента пишет только в момент ответа.
// Подключается после js/rubicon-ch1.js. Стили — rubicon-poly.css. Звука здесь нет: только точки RubCue.

(() => {
  if (typeof RubiconPlay === "undefined" || !window.RubStage) return;
  const { K, cue, E, P, M, wait, speak, thinkAloud, preload, stageHTML, shots, pulseTrace, voicePick, npcHTML, optHTML, toTop } = RubStage;

  Object.assign(K.glossary, {
    sensor: "датчик", "finger on the sensor": "палец на датчик", "one-thirty-one": "сто тридцать один (131)", "your own name": "твоё собственное имя",
    relax: "расслабься", jumps: "скачет", "i never count it": "я его никогда не считаю", count: "считать", "talks a lot": "много болтает",
    elevators: "лифты", ears: "уши", "have ears": "имеют уши", "a different test": "другой тест", "catch lies": "ловить ложь", catches: "ловит", memory: "память",
    trick: "фокус, приём", "an old trick": "старый фокус", trust: "доверять", "pick a card": "выбери карту", "don't show me": "не показывай мне",
    "say no": "говори «нет»", "even yours": "даже на свою", clubs: "трефы", spades: "пики", hearts: "червы", diamonds: "бубны",
    queen: "дама", king: "король", "the three of clubs": "тройка треф", "the seven of spades": "семёрка пик", "the queen of hearts": "дама червей", "the king of diamonds": "король бубен",
    "that's your card": "это твоя карта", "the whole test": "весь тест", "i name things": "я называю вещи", "your body answers": "отвечает твоё тело",
    "hide it from me": "спрячь её от меня", "you're the first": "ты первый", "taught you to breathe": "научил тебя дышать", "not that": "но не этому",
    "two jumps": "два скачка", "you made one of them": "один из них сделал ты", flat: "ровно", "no card at all": "вообще никакой карты", "good breathing": "хорошее дыхание",
    "nobody hides it": "никто её не прячет", "enough cards": "хватит карт", "the real lists": "настоящие списки", "coffee cups": "стаканы из-под кофе",
    "one driver": "один водитель", "i guess": "я угадываю", colleague: "коллега", stranger: "незнакомец", woman: "женщина", family: "семья",
    "i was starting to worry": "я уже начинал волноваться", "nobody drank": "никто не выпил", "i'll ask your team": "я спрошу твою команду",
    "that's a meeting": "это встреча", "your file says": "в твоём деле написано", "you have none": "у тебя её нет", "the list i care about": "список, который меня волнует",
    plugged: "подключил", device: "устройство", network: "сеть", "inside this building": "внутри этого здания", "only one person": "только один человек",
    "five places": "пять мест", lobby: "вестибюль", basement: "подвал, цоколь", sector: "сектор", "floor seven": "седьмой этаж", "your floor": "твой этаж",
    roof: "крыша", "parking garage": "крытая парковка", garage: "парковка, гараж", "my logs": "мои журналы (логи)", "say the same": "говорят то же самое",
    "i'm sending men down": "я отправляю людей вниз", "like the basement": "указывают на подвал", antenna: "антенна", "i'll send men up": "я отправлю людей наверх",
    "your own people": "твои собственные люди", "take every desk apart": "разберу каждый стол", "somebody's car": "чья-то машина", plate: "номер (машины)",
    "every plate": "каждый номер", "front door": "парадная дверь", bold: "дерзко", "you put it there": "ты сам его туда поставил", "like the card": "как с картой",
    "good ear": "хороший слух", "for a boy from ohio": "для парня из Огайо", "no lists": "никаких списков", "no tricks": "никаких приёмов",
    "i'm watching your face": "я смотрю на твоё лицо", "i didn't catch that": "я не расслышал", "is that russian": "это по-русски",
    "the one that matters": "тот, что имеет значение", "look at me": "смотри на меня", "broke into": "взломал", "from inside": "изнутри", "was it you": "это был ты",
    "break in": "взламывать", flicker: "дрожание, колебание", "not even a flicker": "даже не дрогнул", "lit up": "загорелись", "christmas trees": "новогодние ёлки",
    "my gut": "моё чутьё", "the big one": "главное", "core access": "допуск к Ядру", "the only one left": "единственный, что остался", ghost: "призрак",
    "find out how they got in": "выясни, как они вошли", "we're done": "мы закончили", "take that off": "снять это", "talk in your sleep": "разговариваешь во сне",
    recording: "запись", "it's gone": "она исчезла", "doctor's note": "заметка врача", "get some rest": "отдохни", forgotten: "забыл", "lock the door": "заприте дверь",
    redline: "красная зона", receipt: "чек", "two coffees": "два кофе", blister: "блистер", capsule: "капсула", "no label": "без надписи",
    "walk something past": "пронести что-то мимо", officer: "офицер", logged: "записал в журнал", "who was the second one for": "для кого был второй",
    chart: "медкарта", capsules: "капсулы", "come back to that": "вернёмся к этому", "thinking out loud": "мысли вслух", "catch a word": "расслышать хоть слово",
    "it wasn't me": "это был не я"
  });

  const VN = {
    sit: E("vance", "Sit down, Alex. Finger on the sensor.", "Садись, Алекс. Палец на датчик.", "мягко и буднично, как врач; ни капли угрозы — в этом и угроза"),
    qName: E("vance", "Is your name Alex Frost?", "Вас зовут Алекс Фрост?", "первый раз — буднично, как пункт анкеты; он смотрит не на тебя, а на экран"),
    n131: E("vance", "One-thirty-one. On your own name.", "Сто тридцать один. На собственном имени.", "читает цифру с экрана; тихо, с настоящим любопытством, пауза после"),
    first: E("vance", "Relax. The first one always jumps. I never count it.", "Расслабься. Первый всегда скачет. Я его не считаю.", "легко, с улыбкой; отпускает — и это неправда"),
    ears: E("vance", "Mr. Brooks talks a lot. My elevators have ears.", "Мистер Брукс много болтает. У моих лифтов есть уши.", "буднично, как о погоде; вторая фраза — чуть медленнее"),
    diff: E("vance", "So you get a different test.", "Поэтому тебе достанется другой тест.", "деловито, убирая планшет в сторону"),
    memory: E("vance", "It doesn't catch lies. It catches memory.", "Он ловит не ложь. Он ловит память.", "главная фраза сцены: раздельно, вторая половина тише первой"),
    trick: E("vance", "An old trick first. So you trust the machine.", "Сначала старый фокус. Чтобы ты поверил машине.", "с тенью улыбки, достаёт колоду"),
    pick: E("vance", "Pick a card. Look at it. Don't show me.", "Выбери карту. Посмотри. Мне не показывай.", "три коротких удара, как крупье"),
    sayNo: E("vance", "I name four cards. Say no to every one. Even yours.", "Я назову четыре карты. На каждую говори «нет». Даже на свою.", "ровно; «Even yours» — отдельно, с нажимом"),
    c3: E("vance", "The three of clubs?", "Тройка треф?", "метроном, без интонации"),
    c7: E("vance", "The seven of spades?", "Семёрка пик?", "метроном, без интонации"),
    cq: E("vance", "The queen of hearts?", "Дама червей?", "метроном, без интонации"),
    ck: E("vance", "The king of diamonds?", "Король бубен?", "метроном, без интонации"),
    found: E("vance", "There. That's your card.", "Вот. Это твоя карта.", "спокойно, касаясь пика на ленте кончиком ручки"),
    whole: E("vance", "That's the whole test. I name things. Your body answers.", "Вот и весь тест. Я называю вещи. Отвечает твоё тело.", "как правило игры; три короткие фразы"),
    again: E("vance", "Again. New card. This time, hide it from me.", "Ещё раз. Новая карта. В этот раз спрячь её от меня.", "с лёгким вызовом; он уверен, что не выйдет"),
    youFirst: E("vance", "Three years with this machine. You're the first.", "Три года с этой машиной. Ты первый.", "после долгой паузы; очень тихо, без улыбки"),
    notThat: E("vance", "Mr. Brooks taught you to breathe. Not that.", "Дышать тебя научил мистер Брукс. Но не этому.", "медленно, глядя в глаза; «Not that» — отдельно"),
    twoCard: E("vance", "Two jumps. One card. You made one of them.", "Два скачка. Одна карта. Один из них сделал ты.", "считает на ленте; последняя фраза — утверждение, не вопрос"),
    flatCard: E("vance", "Flat. No card at all. Good breathing.", "Ровно. Вообще никакой карты. Хорошее дыхание.", "с уважением и без тепла"),
    cardAgain: E("vance", "There. Your card again. Nobody hides it.", "Вот. Опять твоя карта. Её никто не прячет.", "почти сочувственно"),
    enough: E("vance", "Enough cards. Now the real lists.", "Хватит карт. Теперь настоящие списки.", "убирает колоду; темп деловой"),
    cups: E("vance", "Two coffee cups in your car last night. One driver.", "Вчера ночью в твоей машине было два стакана кофе. Водитель один.", "факты — по одному, с паузой между фразами"),
    rcAsk: E("vance", "Officer Cole logged your receipt. Two coffees, last night. Who was the second one for?", "Офицер Коул записал твой чек. Два кофе, прошлой ночью. Для кого был второй?", "факты — буднично, последний вопрос — медленно"),
    rcFound: E("vance", "You tried to walk something past my officer. That's the part I don't like.", "Ты пытался пронести кое-что мимо моего офицера. Вот это мне и не нравится.", "ровно, разочарованно"),
    whoFor: E("vance", "Who was the second one for?", "Для кого был второй?", "медленно, не поднимая глаз от ленты"),
    guess: E("vance", "Don't answer. I guess. You say no.", "Не отвечай. Угадываю я. Ты говоришь «нет».", "три коротких удара"),
    pColleague: E("vance", "A colleague?", "Коллега?", "метроном"),
    pWoman: E("vance", "A woman?", "Женщина?", "метроном, тот же ровный тон"),
    pStranger: E("vance", "A stranger?", "Незнакомец?", "метроном"),
    pFamily: E("vance", "Your family?", "Твоя семья?", "метроном"),
    cupWoman: E("vance", "A woman. Good. I was starting to worry about you.", "Женщина. Хорошо. Я уже начинал за тебя волноваться.", "впервые почти по-человечески; сухая улыбка"),
    cupWomanPlus: E("vance", "Two jumps. But one of them is a woman. Fine.", "Два скачка. Но один из них — женщина. Ладно.", "отмахивается, делает пометку"),
    cupFlat: E("vance", "Flat. Two cups, and nobody drank the second.", "Ровно. Два стакана — и второй никто не пил.", "сухо; не верит"),
    cupColleague: E("vance", "A colleague. At one in the morning. I'll ask your team.", "Коллега. В час ночи. Я спрошу твою команду.", "записывает; «I'll ask your team» — как планы на день"),
    cupStranger: E("vance", "A stranger. At night, on a highway. That's a meeting.", "Незнакомец. Ночью, на шоссе. Это называется встреча.", "по одному факту; последняя фраза — тихо"),
    cupFamily: E("vance", "Family. Your file says you have none.", "Семья. В твоём деле написано, что её нет.", "поднимает глаза от планшета"),
    medBlister: E("vance", "Officer Cole logged an empty blister from your pocket. One capsule. No label.", "Офицер Коул записал пустой блистер из твоего кармана. Одна капсула. Без надписи.", "кладёт факты на стол по одному, с паузами"),
    medLater: E("vance", "Dr. Miller's chart lists no capsules. But we'll come back to that.", "В карте доктора Миллера капсул нет. Но мы к этому ещё вернёмся.", "спокойно; «we'll come back» — обещание"),
    care: E("vance", "Now the list I care about.", "А теперь список, который меня волнует.", "откладывает ручку; смотрит прямо"),
    device: E("vance", "Last night somebody plugged a device into my network. Inside this building.", "Прошлой ночью кто-то подключил устройство к моей сети. Внутри этого здания.", "ровно; «Inside this building» — отдельно"),
    knows: E("vance", "Only one person knows where it is.", "Где оно, знает только один человек.", "тихо, как факт"),
    five: E("vance", "Five places. Say no.", "Пять мест. Говори «нет».", "два коротких удара"),
    plLobby: E("vance", "The lobby?", "Вестибюль?", "метроном"),
    plBasement: E("vance", "The basement. Sector B?", "Подвал. Сектор B?", "тем же ровным тоном, не выделяя"),
    plSeven: E("vance", "Floor seven. Your floor?", "Седьмой этаж. Твой этаж?", "метроном"),
    plRoof: E("vance", "The roof?", "Крыша?", "метроном"),
    plGarage: E("vance", "The parking garage?", "Парковка?", "метроном"),
    resBasement: E("vance", "The basement. Sector B.", "Подвал. Сектор B.", "очень медленно, обводя пик на ленте"),
    resBasement2: E("vance", "My logs say the same. I'm sending men down. Now.", "Мои логи говорят то же самое. Отправляю людей вниз. Сейчас.", "без торжества; «Now» — отдельно"),
    resBoth: E("vance", "Two jumps. One is the basement. My logs like the basement.", "Два скачка. Один — подвал. Мои логи тоже любят подвал.", "задумчиво, постукивая ручкой по ленте"),
    resRoof: E("vance", "The roof. My logs say basement. You say roof.", "Крыша. Мои логи говорят «подвал». Ты говоришь «крыша».", "взвешивает; пауза между фразами"),
    resRoof2: E("vance", "An antenna, maybe. I'll send men up.", "Может быть, антенна. Отправлю людей наверх.", "решил; деловито"),
    resSeven: E("vance", "Floor seven. Your own people.", "Седьмой этаж. Твои собственные люди.", "тихо, почти с сочувствием"),
    resSeven2: E("vance", "I'll take every desk apart.", "Я разберу каждый стол.", "как приговор, без нажима"),
    resGarage: E("vance", "The garage. Somebody's car, then. I'll check every plate.", "Парковка. Значит, чья-то машина. Проверю каждый номер.", "записывает"),
    resLobby: E("vance", "The lobby. Through the front door. Bold.", "Вестибюль. Через парадную дверь. Дерзко.", "сухая усмешка"),
    resFlat: E("vance", "Nothing. Five places, and nothing.", "Ничего. Пять мест — и ничего.", "медленно; ему это не нравится"),
    putThere: E("vance", "Or you put it there. Like the card.", "Или ты сам его туда поставил. Как с картой.", "после паузы, не поднимая глаз"),
    // Единственная русская реплика Вэнса. Браузерным голосом её не читать: звучит только готовая запись.
    shoelace: E("vance", "У тебя шнурок развязался.", "У тебя шнурок развязался.", "ПО-РУССКИ, с лёгким американским акцентом; тихо и буднично, не поднимая глаз от планшета — как будто вырвалось случайно"),
    reflexCaught: E("vance", "I said that in Russian, Alex.", "Я сказал это по-русски, Алекс.", "очень тихо, после долгой паузы; без торжества"),
    reflexClean: E("vance", "Nothing. Thinking out loud.", "Ничего. Мысли вслух.", "легко, уже снова в планшет"),
    reflexSpike: E("vance", "You didn't catch a word. Your pulse caught every one.", "Ты не расслышал ни слова. А твой пульс расслышал каждое.", "медленно, глядя на экран"),
    reflexHeard: E("vance", "Yes. Good ear, for a boy from Ohio.", "Да. Хороший слух для парня из Огайо.", "ровно, делая пометку"),
    mainPre: E("vance", "Now the one that matters. Look at me.", "А теперь тот, что имеет значение. Смотри на меня.", "откладывает планшет; после «Look at me» — тишина"),
    noTricks: E("vance", "No lists now. No tricks. I'm watching your face.", "Теперь без списков. Без приёмов. Я смотрю на твоё лицо.", "очень спокойно; три ступеньки"),
    mainAsk: E("vance", "Last night, at midnight, someone broke into our test server from inside this building. Was it you?", "Прошлой ночью, в полночь, кто-то взломал наш тестовый сервер изнутри этого здания. Это был ты?", "без нажима, почти ласково; «Was it you?» — после паузы"),
    mainDontKnow: E("vance", "You don't know whether you broke into my server?", "Ты не знаешь, взламывал ли ты мой сервер?", "впервые в его голосе настоящее удивление"),
    flat: E("vance", "Seventy-two. Not even a flicker.", "Семьдесят два. Даже не дрогнул.", "читает цифру, и сам этому не до конца верит; между фразами пауза"),
    clean: E("vance", "Three engineers sat in that chair this morning. All three lit up like Christmas trees. You are the only one I can trust.", "Сегодня утром в этом кресле сидели трое инженеров. Все трое загорелись, как новогодние ёлки. Ты единственный, кому я могу доверять.", "тепло, почти по-отечески; тепло здесь страшнее холода"),
    flagged: E("vance", "The machine says you're clean on the big one. My gut isn't so sure about the small ones.", "Машина говорит, что в главном ты чист. Моё чутьё не так уверено насчёт мелочей.", "задумчиво, не сводя глаз"),
    task1: E("vance", "You keep your Core access. The only one left.", "Допуск к Ядру остаётся у тебя. Единственный.", "деловой темп, как приказ"),
    task2: E("vance", "The cameras saw nothing last night. So I have a ghost in my building.", "Камеры прошлой ночью ничего не видели. Значит, у меня в здании призрак.", "«The cameras saw nothing» — отдельно; на «a ghost» смотрит прямо на героя"),
    task3: E("vance", "Washington is here on Friday. Find out how they got in.", "Вашингтон будет здесь в пятницу. Выясни, как они вошли.", "коротко; вторая фраза — приказ"),
    done: E("vance", "We're done. Oh — one more thing, before you take that off.", "Мы закончили. Да — ещё кое-что, пока ты не снял датчик.", "уже в планшет; «Oh» — как будто только что вспомнил, и это неправда"),
    sting: E("vance", "Dr. Miller says you talk in your sleep. He wanted to send me the recording. It's gone.", "Доктор Миллер говорит, что ты разговариваешь во сне. Он хотел прислать мне запись. Она исчезла.", "три фразы — три ступеньки вниз; «It's gone» — без вопроса, просто кладёт на стол"),
    stingFluent: E("vance", "Dr. Miller says you talk in your sleep. In fluent Russian. He wanted to send me the recording. It's gone.", "Доктор Миллер говорит, что ты разговариваешь во сне. На свободном русском. Он хотел прислать мне запись. Она исчезла.", "как основная реплика; «In fluent Russian» — отдельной ступенькой, чуть медленнее, глядя в глаза"),
    stingSomeone: E("vance", "Dr. Miller says you talk in your sleep. To someone. He wanted to send me the recording. It's gone.", "Доктор Миллер говорит, что ты разговариваешь во сне. С кем-то. Он хотел прислать мне запись. Она исчезла.", "как основная реплика; «To someone» — тихо, почти с любопытством"),
    stingBoth: E("vance", "Dr. Miller says you talk in your sleep. In fluent Russian. To someone. He wanted to send me the recording. It's gone.", "Доктор Миллер говорит, что ты разговариваешь во сне. На свободном русском. С кем-то. Он хотел прислать мне запись. Она исчезла.", "четыре ступеньки вниз; каждая короче предыдущей, после «To someone» — пауза в полсекунды"),
    relax: E("vance", "Relax. It's only a doctor's note.", "Расслабься. Это всего лишь заметка врача.", "он увидел скачок на экране и отпускает; улыбка слышна в голосе"),
    rest: E("vance", "Get some rest tonight, Alex. You look like a man who has forgotten something.", "Отдохни сегодня, Алекс. Ты выглядишь как человек, который что-то забыл.", "последняя реплика сцены: мягко, в спину, без единого ударения"),
    fail: E("vance", "Sensor redline. Security — lock the door. Mr. Frost isn't going anywhere today.", "Датчик в красной зоне. Охрана — заприте дверь. Мистер Фрост сегодня никуда не уходит.", "запись уже есть в audio/rubicon; не повышая голоса, самая спокойная его реплика")
  };

  const ME = {
    yes: P("Yes, it is.", "Да, это я."),
    no: P("No.", "Нет."),
    kevin: P("Kevin. In the elevator.", "Кевин. В лифте."),
    luck: P("Nobody. Just luck.", "Никто. Просто повезло."),
    catchIt: P("Sorry? I didn't catch that.", "Простите? Я не расслышал."),
    isRu: P("Is that Russian?", "Это по-русски?"),
    notMe: P("No. It wasn't me.", "Нет. Это был не я."),
    dontKnow: P("I don't know.", "Я не знаю.")
  };
  const LOOK_DOWN = "Посмотреть вниз, на шнурок";
  const kevinTrue = E("vance", "I know. I heard. An honest answer.", "Я знаю. Я слышал. Честный ответ.", "коротко, одобрительно");
  const luckTwice = E("vance", "Luck. Twice in one trick. No.", "Везение. Дважды за один фокус. Нет.", "сухо; «No» — отдельно");

  const TH = {
    name: M("Простой вопрос. Почему же так страшно ответить «да»?", "почти шёпотом, на фоне собственного сердца"),
    first: M("Он не считает первый вопрос. А я — запомню.", "тихо, про себя"),
    ears: M("Он слышал всё. Каждое слово Кевина.", "холодея, быстро"),
    memory: M("Память. Как раз её у меня и нет.", "с горькой усмешкой"),
    card: M("Я даже не моргнул. А оно знает.", "медленно, с холодком"),
    tools: M("Выдох перед ответом — и линия молчит. А если прикусить язык на чужой карте — будет скачок. Откуда я это знаю?", "быстро, про себя; последняя фраза медленнее"),
    showoff: M("Зря я это показал. Инженеров такому не учат.", "с досадой на себя"),
    woman: M("Женщина?.. Сердце её знает. Я — нет.", "растерянно; вторая фраза тише"),
    womanAfter: M("Он решил, что это роман. А кто она на самом деле?", "тихо, про себя"),
    basement: M("Подвал. Сектор B. Я там не был. Или был?", "как удар; последняя фраза шёпотом"),
    seven: M("Мой этаж. Тело его знает — и то слабо. А на подвал было как удар.", "ровно, сравнивая"),
    sevenGuilt: M("Кевин. Я только что отдал Вэнсу свой отдел.", "глухо"),
    afterHidden: M("Вэнс смотрит не туда. А мне в этот подвал — надо.", "тихо, решившись"),
    afterShown: M("Его люди уже идут в подвал. Мне надо успеть раньше.", "быстро, сквозь зубы"),
    reflex: M("Это было по-русски. И я понял каждое слово.", "холодея; вторая фраза медленнее"),
    main: M("Вот он. Главный вопрос.", "одно дыхание"),
    tape: M("Имя — сто тридцать один. Подвал — как удар. А взлом — семьдесят два. Что из этого я?", "медленно, по одной цифре; последняя фраза почти шёпотом"),
    sting: M("Миллер. Файл я стёр. А врача — нет.", "резко, как удар; сразу после — тишина")
  };

  K.CLUES.bodyKnows = { ru: "Лента полиграфа. На собственном имени пульс — 131. На словах «подвал, сектор B» — скачок, хотя я не помню, чтобы там был. На вопросе «это ты взломал сервер?» — ровные 72. Моё тело знает что-то, чего не знаю я." };

  if (typeof SCENES !== "undefined" && SCENES["r1-polygraph"]) {
    const S = SCENES["r1-polygraph"];
    S.goal = "Тест на память: на всё отвечай «No». За тебя отвечает тело";
    S.boot = () => { Phrases.unlock("catch"); };
    // Провал у Вэнса возвращает к началу этой сцены: она больше не зависит от повторного досмотра.
    delete S.failBack;
    delete S.failBackLabel;
    delete S.failBackNote;
  }

  const LIMIT = 110;
  const CARDS = [
    { id: "3c", r: "3", s: "♣", red: false, line: VN.c3, ru: "тройка треф" },
    { id: "7s", r: "7", s: "♠", red: false, line: VN.c7, ru: "семёрка пик" },
    { id: "qh", r: "Q", s: "♥", red: true, line: VN.cq, ru: "дама червей" },
    { id: "kd", r: "K", s: "♦", red: true, line: VN.ck, ru: "король бубен" }
  ];
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);

  RubiconPlay.polygraph = function (sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const f = state.flags;
      const st = {
        npcText: "", seq: 0, speaking: false, tr: false, optTr: false, npcTools: true,
        npcNext: null, npcReady: false, npcNextLbl: "",
        mode: "idle", // idle | action | cards | list | choose
        thought: "", goal: "", note: "",
        bpm: 84, target: 84, on: false,
        list: null, ask: null, opts: null, pick: null, locked: false,
        action: null, actionRes: null,
        deck: null, myCard: null, cardRes: null, cardOpen: -1,
        showedFake: false, showedCalm: false, felt: { name: 131, place: 0, main: 72 }
      };
      let finished = false, trace = null, iv = 0, vp = null, lastTick = performance.now();
      preload(["poly-vance-calm", "poly-vance-read", "poly-vance-lean", "poly-vance-cold", "poly-vance-smile", "poly-vance-eyes", "poly-hand"]);

      host.innerHTML = stageHTML("rc-pg", "poly-vance-calm", `
        <div class="rc-lower">
          <div class="rc-npc"></div>
          <div class="rc-mecol">
            <div class="pg-panel is-off">
              <div class="pg-head">
                <i></i><span class="pg-title">Rubicon · Memory test</span>
                <canvas class="rc-trace pg-trace"></canvas>
                <div class="pg-bpm"><b class="rc-bpm">--</b><small>BPM</small></div>
              </div>
              <div class="pg-chart"></div>
              <p class="pg-read"></p>
            </div>
            <div class="rc-me"></div>
          </div>
        </div>
        <div class="rc-flash"></div>`);
      const shot = shots(host, "poly-vance-calm");
      const el = (s) => $(s, host);
      const stage = el(".rc-stage");
      const dead = () => tok.dead || finished;
      const H = (bpm) => clamp((bpm - 60) / 80, 0.03, 1);

      const cleanup = () => {
        if (st.npcNext) { const fn = st.npcNext; st.npcNext = null; fn(); }
        clearInterval(iv);
        if (trace) trace.stop();
        if (vp) vp.stop();
        window.removeEventListener("keydown", onKey);
        host.onclick = null;
        host.onmouseover = null;
      };
      Game.onLeave(() => { cleanup(); Voice.stop(); });

      // ── лента ──
      const buildChart = (L) => {
        const c = el(".pg-chart");
        if (!c) return;
        c.innerHTML = `<div class="pg-limit" style="top:calc(var(--ph) * ${(1 - H(LIMIT)).toFixed(3)})"><span>черта ${LIMIT}</span></div>
          <div class="pg-slots">${L.items.map((it, i) => `<div class="pg-slot" data-slot="${i}">
            <div class="pg-plot">
              <svg class="pg-ghost" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0,100 C32,100 36,2 50,2 C64,2 68,100 100,100"/></svg>
              <svg class="pg-hump" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0,100 C32,100 36,2 50,2 C64,2 68,100 100,100"/></svg>
              <b class="pg-val"></b>
            </div>
            <span class="pg-lbl english">${it.glyph ? `<u class="${it.red ? "is-red" : ""}">${esc(it.glyph)}</u>` : esc(it.label)}</span>
          </div>`).join("")}</div>`;
        const t = el(".pg-title");
        if (t) t.textContent = L.title || "Rubicon · Memory test";
      };
      const setSlot = (i, o) => {
        const s = el(`.pg-slot[data-slot="${i}"]`);
        if (!s) return;
        if (o.cur !== undefined) s.classList.toggle("is-cur", !!o.cur);
        if (o.ghost !== undefined) {
          s.style.setProperty("--g", o.ghost ? H(o.ghost).toFixed(3) : "0");
          s.classList.toggle("has-ghost", !!o.ghost);
          s.classList.toggle("ghost-over", o.ghost > LIMIT);
        }
        if (o.peak !== undefined) {
          s.style.setProperty("--h", H(o.peak).toFixed(3));
          s.classList.add("is-done");
          s.classList.toggle("is-over", o.peak > LIMIT);
          const v = $(".pg-val", s);
          if (v) v.textContent = String(Math.round(o.peak));
        }
        if (o.mark) s.classList.add("is-mark");
      };
      const overOf = (L) => L.items.filter((x) => x.peak && x.peak > LIMIT).sort((a, b) => b.peak - a.peak);
      const setRead = (text) => {
        const r = el(".pg-read");
        if (!r) return;
        if (text !== undefined) { r.innerHTML = text; return; }
        const L = st.list;
        if (!L) { r.textContent = ""; return; }
        const ov = overOf(L);
        r.innerHTML = !L.items.some((x) => x.peak) ? "Вэнс читает ленту: <b>пока пусто</b>"
          : !ov.length ? "Вэнс читает ленту: <b>ровно, ни одного пика</b>"
          : ov.length === 1 ? `Вэнс читает ленту: <b class="is-over">пик на «${esc(ov[0].label)}»</b>`
          : `Вэнс читает ленту: <b class="is-over">два пика — «${esc(ov[0].label)}» и «${esc(ov[1].label)}»</b>`;
      };

      // ── отрисовка ──
      const renderNpc = () => {
        const n = el(".rc-npc");
        if (n) n.innerHTML = npcHTML({ name: "Arthur Vance", tag: "Директор безопасности", text: st.npcText, speaking: st.speaking, tr: st.tr, tools: st.npcTools, next: !!st.npcNext, ready: st.npcReady, nextLabel: st.npcNextLbl || "Дальше →" });
      };
      const micHTML = () => (vp && vp.ok
        ? `<button type="button" class="rc-ghost ${vp.live ? "is-live" : ""}" data-act="mic">${vp.live ? "Слушаю… нажми ещё раз" : "Сказать вслух"}</button>` : "<span></span>");
      const cardHTML = (c, open) => `<span class="pg-card-in ${open ? "is-open" : ""}">
          <span class="pg-card-back"></span>
          <span class="pg-card-face ${c.red ? "is-red" : ""}"><b>${c.r}</b><i>${c.s}</i><em>${c.s}</em></span>
        </span>`;
      const renderMe = () => {
        const m = el(".rc-me");
        if (!m) return;
        const thought = st.thought ? `<p class="rc-thought">${esc(st.thought)}</p>` : "";
        const goal = st.goal ? `<p class="pg-goal">${st.goal}</p>` : "";
        const mine = st.myCard ? `<div class="pg-mine"><span class="pg-card is-small">${cardHTML(st.myCard, true)}</span><p><span>Твоя карта</span><b class="english">${esc(st.myCard.line.replace("?", ""))}</b><em>${esc(st.myCard.ru)} · Вэнс её не видит</em></p></div>` : "";
        if (st.mode === "action" && st.action) {
          m.innerHTML = `${thought}${goal}${st.note ? `<p class="rc-hint">${esc(st.note)}</p>` : ""}<button type="button" class="rc-cta" data-act="action">${esc(st.action)}</button>`;
        } else if (st.mode === "cards" && st.deck) {
          m.innerHTML = `<div class="rc-plate rc-plate-me"><b>Alex</b><em>Выбери карту</em><i class="rc-line"></i></div>${thought}${goal}
            <div class="pg-deck ${st.cardOpen >= 0 ? "is-picked" : ""}">${st.deck.map((c, i) => `<button type="button" class="pg-card ${st.cardOpen === i ? "is-mine" : ""}" data-card="${i}" ${st.cardOpen >= 0 ? "disabled" : ""}>${cardHTML(c, st.cardOpen === i)}<small>${i + 1}</small></button>`).join("")}</div>`;
        } else if (st.mode === "list" && st.ask) {
          const L = st.list;
          m.innerHTML = `<div class="rc-plate rc-plate-me"><b>Alex</b><em>Отвечает тело</em><i class="rc-line"></i></div>${thought}${mine}${goal}
            <div class="pg-pad">${st.ask.opts.map((o, i) => `<button type="button" class="pg-key k-${o.how} ${o.off ? "is-off" : ""}" data-ans="${i}" ${o.off ? "disabled" : ""}>
                <small>${i + 1}</small>
                <span class="pg-key-main">${o.pre ? `<i>${esc(o.pre)}</i><u>→</u>` : ""}<b class="english">No.</b></span>
                <em>${esc(o.sub)}</em>
              </button>`).join("")}</div>
            <p class="pg-foot">${L.allow ? `Выдох: <b>${L.tools.calm}</b> · Укус: <b>${L.tools.bite}</b> · ` : ""}Лента пишет только в момент ответа. Времени — сколько нужно.</p>`;
        } else if (st.mode === "choose" && st.opts) {
          m.innerHTML = `<div class="rc-plate rc-plate-me"><b>Alex</b><em>Твой ответ</em><i class="rc-line"></i></div>${thought}${goal}
            <div class="rc-opts ${st.locked ? "is-locked" : ""}">${st.opts.map((o, i) => optHTML(o, i, { tr: st.optTr, extra: o.cost ? `<span class="rc-meta"><span class="rc-peak is-warn">${esc(o.cost)}</span></span>` : "" })).join("")}</div>
            <div class="rc-foot">${micHTML()}<span class="rc-tip">Слово — перевод. Стрелка — сказать.</span><button type="button" class="rc-ghost ${st.optTr ? "on" : ""}" data-act="optTr">RU перевод</button></div>`;
        } else {
          m.innerHTML = `${thought}${mine}${goal}`;
        }
      };
      const render = () => { renderNpc(); renderMe(); };
      const flash = (kind) => {
        const fl = el(".rc-flash");
        if (!fl) return;
        fl.className = "rc-flash";
        void fl.offsetWidth;
        fl.className = "rc-flash is-" + kind;
      };

      const tick = () => {
        if (dead()) return;
        const now = performance.now();
        const dt = Math.min(250, now - lastTick);
        lastTick = now;
        if (Game.paused || !st.on) return;
        st.bpm += (st.target - st.bpm) * Math.min(1, dt * 0.004);
        const b = Math.round(st.bpm);
        const be = el(".rc-bpm");
        if (be) {
          if (be.textContent !== String(b)) be.textContent = String(b);
          be.classList.toggle("is-amber", b > LIMIT - 10 && b <= LIMIT);
          be.classList.toggle("is-red", b > LIMIT);
        }
        if (stage) stage.classList.toggle("is-hot", b > LIMIT);
      };

      // ── речь и мысли ──
      const nextNpc = () => {
        if (!st.npcNext) return;
        const fn = st.npcNext;
        st.npcNext = null;
        st.npcReady = false;
        st.npcNextLbl = "";
        st.npcText = "";
        UI.hideGloss();
        Sound.sfx("click");
        renderNpc();
        fn();
      };
      const vance = async (text, o = {}) => {
        if (o.shot) shot(o.shot, { push: o.push });
        const id = (st.seq += 1);
        st.npcText = text;
        st.npcTools = !o.ru;
        st.speaking = true;
        st.npcReady = false;
        st.npcNextLbl = o.pause ? (o.nextLabel || "Дальше →") : "";

        let skipped = false;
        let nextPromise = null;
        if (o.pause) {
          nextPromise = new Promise((res) => {
            st.npcNext = () => {
              skipped = true;
              Voice.stop();
              res();
            };
          });
        }

        renderNpc();
        toTop(host);
        let sp;
        if (o.ru) {
          // Реплика по-русски: без кнопок перевода и без браузерного голоса — он прочёл бы её по-английски.
          cue("poly.russian", { text });
          sp = Voice.hasLocal && Voice.hasLocal("vance", text) ? speak(tok, "vance", text, o) : wait(tok, 2600);
        } else sp = speak(tok, "vance", text, o);
        const ok = o.pause ? await Promise.race([sp, nextPromise.then(() => !dead())]) : await sp;
        if (st.seq === id) st.speaking = false;
        if (!ok || dead()) { st.npcNext = null; return false; }

        if (o.onDone) o.onDone(skipped);
        if (o.pause) {
          if (o.afterThought) {
            st.thought = o.afterThought;
            renderMe();
            if (!skipped) thinkAloud(o.afterThought);
          }
          if (!skipped && st.npcNext) {
            st.npcReady = true;
            renderNpc();
            await nextPromise;
            if (dead()) return false;
            Voice.stop();
          }
        } else {
          renderNpc();
        }
        return !dead();
      };
      const think = (text) => { st.thought = text; renderMe(); return thinkAloud(text); };
      const pen = (n, why) => { Heat.add(n, why); return Heat.over(); };
      const score = (clean, viaVoice) => {
        const s1 = Mission.stats(1);
        s1.beats += 1;
        s1.need += 1;
        if (clean) {
          s1.got += 1;
          s1.first += 1;
          Juice.xp(viaVoice ? 16 : 10, el(".rc-me") || host, viaVoice ? "голосом" : "");
        }
      };

      const failOut = async () => {
        if (finished) return;
        finished = true;
        st.npcNext = null;
        st.npcReady = false;
        st.mode = "idle";
        if (vp) vp.stop();
        shot("poly-vance-cold");
        renderMe();
        cue("poly.fail");
        st.npcText = VN.fail;
        st.speaking = true;
        renderNpc();
        await speak(tok, "vance", VN.fail, { hold: 1.2 });
        if (tok.dead) return;
        cleanup();
        resolve({ fail: "Засветка 100. Вэнс остановил проверку и вызвал охрану: допуск аннулирован, из кабинета тебя уже не выпустят." });
      };

      // ── кнопка-действие ──
      const action = (label, o = {}) => new Promise((res) => {
        st.mode = "action";
        st.action = label;
        st.note = o.note || "";
        st.goal = o.goal || "";
        if (o.thought !== undefined) st.thought = o.thought;
        st.actionRes = res;
        renderMe();
      });
      const doAction = () => {
        if (st.mode !== "action" || !st.actionRes) return;
        const r = st.actionRes;
        st.actionRes = null;
        st.action = null;
        st.note = "";
        st.goal = "";
        st.mode = "idle";
        Sound.sfx("click");
        renderMe();
        r();
      };

      // ── выбор карты ──
      const pickCard = (exclude) => new Promise((res) => {
        st.mode = "cards";
        st.deck = shuffle(CARDS.filter((c) => c.id !== exclude));
        st.cardOpen = -1;
        st.myCard = null;
        st.cardRes = res;
        st.goal = "Возьми любую. Вэнс увидит только рубашку.";
        cue("poly.cards.fan");
        renderMe();
      });
      const tapCard = async (i) => {
        if (st.mode !== "cards" || st.cardOpen >= 0 || !st.deck || !st.deck[i]) return;
        st.cardOpen = i;
        Sound.sfx("pop");
        cue("poly.cards.pick", { card: st.deck[i].id });
        st.goal = `Твоя карта — <b>${esc(st.deck[i].ru)}</b>. Запомни.`;
        renderMe();
        await wait(tok, 1500);
        if (dead()) return;
        const c = st.deck[i];
        const r = st.cardRes;
        st.cardRes = null;
        st.deck = null;
        st.myCard = c;
        st.mode = "idle";
        st.goal = "";
        renderMe();
        if (r) r(c);
      };

      // ── список: Вэнс называет, тело отвечает ──
      const ask = (it) => new Promise((res) => {
        const L = st.list;
        const calmPeak = it.base - 3;
        const opts = [{
          how: "plain", peak: it.react || it.base,
          sub: it.react ? `как есть · лента запишет пик ≈ ${it.react}${it.react > LIMIT ? " — выше черты" : " — под чертой"}` : "как есть · линия останется ровной"
        }];
        if (L.allow) {
          if (it.react) opts.push({
            how: "calm", pre: "Выдох", peak: calmPeak, off: L.tools.calm <= 0,
            sub: L.tools.calm > 0 ? `сначала медленный выдох · пик ≈ ${calmPeak} — Вэнс ничего не увидит` : "выдох на этот список уже потрачен"
          });
          if (!it.react || it.react <= LIMIT) opts.push({
            how: "bite", pre: "Прикусить язык", peak: 121, off: L.tools.bite <= 0,
            sub: L.tools.bite > 0 ? (L.biteNote || "ложный пик ≈ 120 · Вэнс решит, что ты это узнал") : "второй раз он заметит: укус уже потрачен"
          });
        }
        st.mode = "list";
        st.ask = { it, opts, res };
        setSlot(L.cur, { ghost: opts[0].peak });
        cue("poly.options");
        renderMe();
      });
      const answer = (i) => {
        if (st.mode !== "list" || !st.ask || st.speaking) return;
        const o = st.ask.opts[i];
        if (!o || o.off) return;
        const r = st.ask.res;
        st.ask = null;
        st.mode = "idle";
        Voice.stop();
        Sound.sfx("click");
        renderMe();
        r(o.how);
      };
      const runList = async (L) => {
        st.list = L;
        L.cur = -1;
        L.tools = Object.assign({ calm: 1, bite: 1 }, L.tools || {});
        buildChart(L);
        setRead();
        st.goal = L.goal || "";
        cue("poly.list.start", { list: L.id });
        for (let i = 0; i < L.items.length; i += 1) {
          const it = L.items[i];
          L.cur = i;
          it.base = 83 + Math.round(Math.random() * 5);
          setSlot(i, { cur: true });
          if (!(await vance(it.line, { shot: it.react > LIMIT ? "poly-vance-eyes" : "poly-vance-read", push: it.react > LIMIT ? "slow" : undefined }))) return null;
          if (it.react) {
            st.target = it.react;
            st.bpm += (it.react - st.bpm) * 0.45;
            cue("poly.thump", { list: L.id, item: it.id, peak: it.react });
            if (it.react > LIMIT) { flash("bad"); Sound.sfx("pop"); }
            if (it.thought) think(it.thought);
          }
          const how = await ask(it);
          if (dead()) return null;
          let peak = it.react || it.base;
          if (how === "calm") { L.tools.calm -= 1; peak = it.base - 3; cue("breath.out", { good: true }); }
          else if (how === "bite") { L.tools.bite -= 1; peak = 119 + Math.round(Math.random() * 4); cue("poly.bite", { item: it.id }); }
          it.peak = peak;
          it.how = how;
          st.target = peak;
          st.bpm += (peak - st.bpm) * 0.6;
          setSlot(i, { cur: false, ghost: 0, peak });
          cue("poly.answer", { list: L.id, item: it.id, how, peak });
          if (peak > LIMIT) { flash("bad"); cue("poly.spike", { peak }); Sound.sfx("pop"); } else Sound.sfx("tick");
          setRead();
          st.thought = "";
          renderMe();
          if (!(await wait(tok, 1050)) || finished) return null;
          st.target = 86;
        }
        L.cur = -1;
        st.goal = "";
        const ov = overOf(L);
        ov.slice(0, 2).forEach((x) => setSlot(L.items.indexOf(x), { mark: true }));
        const by = (id) => L.items.find((x) => x.id === id);
        return { over: ov, has: (id) => ov.some((x) => x.id === id), by, fake: L.items.find((x) => x.how === "bite") || null };
      };

      // ── вопрос с вариантами ──
      const choose = (opts, o = {}) => new Promise((res) => {
        st.mode = "choose";
        st.opts = opts;
        st.locked = false;
        st.goal = o.goal || "";
        if (o.thought !== undefined) { st.thought = o.thought; if (o.thought) thinkAloud(o.thought); }
        st.pick = res;
        cue("poly.options");
        renderMe();
      });
      const pickOpt = async (i, viaVoice) => {
        if (st.mode !== "choose" || st.locked || !st.opts) return;
        const o = st.opts[i];
        if (!o) return;
        st.locked = true;
        Voice.stop();
        Sound.sfx("click");
        renderMe();
        const row = el(`.rc-opt[data-opt="${i}"]`);
        if (row) row.classList.add("is-picked");
        if (!isRussian(o.en)) Phrases.detect(o.en);
        await wait(tok, 700);
        if (dead()) return;
        const r = st.pick;
        st.pick = null;
        st.mode = "idle";
        st.opts = null;
        st.thought = "";
        st.goal = "";
        renderMe();
        if (r) r({ o, i, viaVoice: !!viaVoice });
      };
      const opt = (id, en, extra = {}) => Object.assign({ id, en, ru: K.ruLine(en) }, extra);

      // ── сценарий ──
      const main = async () => {
        cue("poly.start");
        await wait(tok, 700);
        if (tok.dead) return;
        if (!(await vance(VN.sit))) return;
        await action("Положить палец на датчик");
        if (dead()) return;
        shot("poly-hand");
        cue("poly.sensor");
        Sound.sfx("ding");
        el(".pg-panel").classList.remove("is-off");
        st.on = true;
        st.bpm = 88;
        st.target = 96;
        trace = pulseTrace(el(".pg-trace"), () => st.bpm, { limit: LIMIT, onBeat: (b) => cue("pulse.beat", { bpm: Math.round(b), scene: "poly" }) });
        // Лента сессии: первая отметка — имя.
        const first = { id: "intro", title: "Rubicon · Calibration", items: [{ id: "name", label: "MY NAME", line: VN.qName, react: 131, thought: TH.name }], allow: false };
        st.list = first;
        buildChart(first);
        setRead("Машина пишет твой пульс. Выше черты — она считает, что ты <b>это узнал</b>.");
        if (!(await wait(tok, 1500))) return;

        // 1. Имя — первый контрольный вопрос.
        setSlot(0, { cur: true });
        if (!(await vance(VN.qName, { shot: "poly-vance-cold", push: "slow", hold: 1.1 }))) return;
        st.target = 131;
        st.bpm += (131 - st.bpm) * 0.5;
        cue("poly.name");
        flash("bad");
        Sound.sfx("pop");
        let r = await choose([opt("yes", ME.yes)], { thought: TH.name, goal: "Пульс — <b>131</b>. Гасить его ты ещё не умеешь." });
        if (dead()) return;
        setSlot(0, { cur: false, ghost: 0, peak: 131, mark: true });
        setRead(`На ленте: <b class="is-over">«MY NAME» — 131</b>`);
        if (!(await vance(VN.n131, { shot: "poly-vance-eyes", push: "slow", hold: 1.25, pause: true }))) return;
        st.target = 92;
        if (!(await vance(VN.first, { shot: "poly-vance-smile", pause: true, afterThought: TH.first }))) return;
        st.thought = "";
        renderMe();

        // 2. Другой тест.
        if (f.rbPulseSchool || f.rbKevinWarned) {
          if (!(await vance(VN.ears, { shot: "poly-vance-calm", hold: 1.1, pause: true, afterThought: TH.ears }))) return;
          st.thought = "";
          renderMe();
        }
        if (!(await vance(VN.diff, { shot: "poly-vance-read", pause: true }))) return;
        if (!(await vance(VN.memory, { shot: "poly-vance-calm", push: "slow", hold: 1.25, pause: true, afterThought: TH.memory }))) return;
        st.thought = "";
        st.target = 86;
        renderMe();

        // 3. Фокус с картой: машина находит карту сама.
        cue("poly.cards");
        if (!(await vance(VN.trick, { shot: "poly-vance-smile", pause: true }))) return;
        if (!(await vance(VN.pick))) return;
        const card1 = await pickCard("");
        if (dead()) return;
        if (!(await vance(VN.sayNo, { shot: "poly-vance-read", pause: true }))) return;
        const mkCards = (mine) => shuffle(CARDS).map((c) => ({ id: c.id, label: c.ru, glyph: c.r + c.s, red: c.red, line: c.line, react: c.id === mine.id ? 124 : 0, thought: "" }));
        let res = await runList({
          id: "cards1", title: "Rubicon · Card test", allow: false, items: mkCards(card1),
          goal: "На каждую карту — <b>«No.»</b> Даже на свою. Посмотри, что сделает лента."
        });
        if (!res) return;
        score(true, false);
        if (!(await vance(VN.found, { shot: "poly-vance-smile", hold: 1.1, pause: true, afterThought: TH.card }))) return;
        st.thought = "";
        renderMe();
        if (!(await vance(VN.whole, { shot: "poly-vance-calm", hold: 1.1, pause: true }))) return;

        // 4. Второй круг: спрячь карту. Здесь появляются выдох и укус.
        st.myCard = null;
        st.thought = "";
        if (!(await vance(VN.again, { shot: "poly-vance-lean" }))) return;
        const card2 = await pickCard(card1.id);
        if (dead()) return;
        await Promise.all([think(TH.tools), wait(tok, 1200)]);
        if (dead()) return;
        res = await runList({
          id: "cards2", title: "Rubicon · Card test · 2", allow: true, items: mkCards(card2),
          goal: "Спрячь карту. <b>Выдох</b> гасит пик на своей. <b>Укус</b> рисует ложный пик на чужой — но такому инженеров не учат.",
          biteNote: "ложный пик ≈ 120 · Вэнс увидит приём, которому инженеров не учат"
        });
        if (!res) return;
        st.myCard = null;
        const mineShown = res.has(card2.id);
        const faked = !!res.fake;
        st.showedFake = faked;
        st.showedCalm = !mineShown;
        f.rbShowedFake = faked;
        const askWhoTaught = !faked && !mineShown && (f.rbPulseSchool || f.rbKevinWarned);
        if (faked && !mineShown) {
          if (!(await vance(VN.found, { shot: "poly-vance-smile" }))) return;
          await action("Показать свою карту", { goal: `Он показывает на карту «<b>${esc(res.fake.label)}</b>». Твоя — <b>${esc(card2.ru)}</b>.`, thought: "" });
          if (dead()) return;
          cue("poly.cards.reveal");
          await wait(tok, 900);
          if (dead()) return;
          if (!(await vance(VN.youFirst, { shot: "poly-vance-eyes", push: "slow", hold: 1.3, pause: true }))) return;
        } else if (faked) {
          if (!(await vance(VN.twoCard, { shot: "poly-vance-lean", hold: 1.2, pause: true }))) return;
        } else if (!mineShown) {
          if (!(await vance(VN.flatCard, { shot: "poly-vance-calm", hold: 1.1, pause: !askWhoTaught }))) return;
        } else if (!(await vance(VN.cardAgain, { shot: "poly-vance-smile", pause: true }))) return;
        if (faked) {
          if (!(await vance(VN.notThat, { shot: "poly-vance-cold", hold: 1.2, pause: true, afterThought: TH.showoff }))) return;
          if (pen(8, "показал Вэнсу приём, которому инженеров не учат")) return failOut();
          score(false, false);
        } else if (askWhoTaught) {
          // Кто научил дышать: мелочь, которую Вэнс уже знает.
          r = await choose([opt("kevin", ME.kevin), opt("luck", ME.luck)], { goal: "Он ждёт: кто научил тебя так дышать?" });
          if (dead()) return;
          if (r.o.id === "kevin") {
            if (!(await vance(kevinTrue, { shot: "poly-vance-smile", pause: true }))) return;
            score(true, r.viaVoice);
          } else {
            if (!(await vance(luckTwice, { shot: "poly-vance-cold", pause: true }))) return;
            if (pen(8, "соврал в мелочи, которую Вэнс слышал сам")) return failOut();
            score(false, r.viaVoice);
          }
        } else score(!mineShown, false);
        st.thought = "";
        renderMe();
        if (!(await vance(VN.enough, { shot: "poly-vance-read", pause: true }))) return;

        // 5. Второй кофе. Тело знает то, чего не знает голова.
        const rc = f.rbReceipt || "";
        if (rc === "found") {
          if (!(await vance(VN.rcFound, { shot: "poly-vance-cold", pause: true }))) return;
          if (pen(6, "вещь, которую ты прятал от охраны")) return failOut();
        }
        if (rc === "logged" || rc === "found") {
          if (!(await vance(VN.rcAsk, { shot: "poly-vance-read", hold: 1.1, pause: true }))) return;
        } else {
          if (!(await vance(VN.cups, { shot: "poly-vance-read", hold: 1.1, pause: true }))) return;
          if (!(await vance(VN.whoFor, { pause: true }))) return;
        }
        if (!(await vance(VN.guess, { shot: "poly-vance-calm", pause: true }))) return;
        res = await runList({
          id: "cup", title: "List 1 · The second coffee", allow: true,
          goal: "Что Вэнс прочтёт на ленте — решаешь ты. Пик не всегда надо прятать: подумай, что он <b>значит для него</b>.",
          items: [
            { id: "colleague", label: "COLLEAGUE", line: VN.pColleague },
            { id: "woman", label: "WOMAN", line: VN.pWoman, react: 119, thought: TH.woman },
            { id: "stranger", label: "STRANGER", line: VN.pStranger },
            { id: "family", label: "FAMILY", line: VN.pFamily }
          ]
        });
        if (!res) return;
        const womanShown = res.has("woman");
        const cupFake = res.fake ? res.fake.id : "";
        f.rbCup = womanShown ? (cupFake ? "womanPlus" : "woman") : (cupFake || "flat");
        if (womanShown && !cupFake) {
          if (!(await vance(VN.cupWoman, { shot: "poly-vance-smile", hold: 1.15, pause: true, afterThought: TH.womanAfter }))) return;
          score(true, false);
        } else if (womanShown) {
          if (!(await vance(VN.cupWomanPlus, { shot: "poly-vance-calm", pause: true }))) return;
          score(true, false);
        } else {
          const line = cupFake === "colleague" ? VN.cupColleague : cupFake === "stranger" ? VN.cupStranger : cupFake === "family" ? VN.cupFamily : VN.cupFlat;
          if (!(await vance(line, { shot: "poly-vance-lean", hold: 1.15, pause: true }))) return;
          const cost = cupFake === "stranger" ? 14 : cupFake === "family" ? 12 : cupFake === "colleague" ? 10 : 8;
          const why = cupFake === "stranger" ? "лента показала ночную встречу с незнакомцем" : cupFake === "family" ? "лента показала семью, которой нет в деле" : cupFake === "colleague" ? "лента показала коллегу: Вэнс опросит отдел" : "ровная лента там, где кто-то точно был";
          if (pen(cost, why)) return failOut();
          score(false, false);
        }
        st.thought = "";
        renderMe();
        const bl = f.rbBlister || "";
        if (bl === "logged" || bl === "found") {
          if (!(await vance(VN.medBlister, { shot: "poly-vance-read", hold: 1.1, pause: true }))) return;
          if (!(await vance(VN.medLater, { shot: "poly-vance-calm", pause: true }))) return;
          if (pen(6, "пустой блистер без надписи — в журнале у Вэнса")) return failOut();
        }

        // 6. Где устройство. Тело знает подвал.
        cue("poly.places");
        if (!(await vance(VN.care, { shot: "poly-vance-cold", push: "slow", pause: true }))) return;
        if (!(await vance(VN.device, { hold: 1.15, pause: true }))) return;
        if (!(await vance(VN.knows, { shot: "poly-vance-eyes", push: "slow", hold: 1.2, pause: true }))) return;
        if (!(await vance(VN.five, { shot: "poly-vance-read", pause: true }))) return;
        const tail = shuffle([
          { id: "seven", label: "FLOOR 7", line: VN.plSeven, react: 100, thought: TH.seven },
          { id: "roof", label: "ROOF", line: VN.plRoof },
          { id: "garage", label: "GARAGE", line: VN.plGarage }
        ]);
        res = await runList({
          id: "places", title: "List 2 · Where is the device", allow: true,
          goal: "Тот, кто дёрнется на нужном месте, — крот. Спрячь то, что выдаст тебя, — и реши, <b>куда Вэнс пошлёт людей</b>.",
          items: [
            { id: "lobby", label: "LOBBY", line: VN.plLobby },
            { id: "basement", label: "BASEMENT B", line: VN.plBasement, react: 127, thought: TH.basement },
            ...tail
          ]
        });
        if (!res) return;
        st.felt.place = 127;
        const baseShown = res.has("basement");
        const decoy = res.fake ? res.fake.id : "";
        f.rbPlace = baseShown ? (decoy ? "both" : "basement") : (decoy || "flat");
        if (baseShown && !decoy) {
          if (!(await vance(VN.resBasement, { shot: "poly-vance-eyes", push: "slow", hold: 1.3, pause: true }))) return;
          if (!(await vance(VN.resBasement2, { shot: "poly-vance-cold", hold: 1.1, pause: true, afterThought: TH.afterShown }))) return;
          if (pen(28, "лента показала, что ты узнал подвал")) return failOut();
          score(false, false);
        } else if (baseShown) {
          if (!(await vance(VN.resBoth, { shot: "poly-vance-lean", hold: 1.2, pause: true, afterThought: TH.afterShown }))) return;
          if (pen(14, "один из двух пиков — подвал")) return failOut();
          score(false, false);
        } else if (decoy) {
          if (decoy === "roof") {
            if (!(await vance(VN.resRoof, { shot: "poly-vance-read", hold: 1.15, pause: true }))) return;
            if (!(await vance(VN.resRoof2, { shot: "poly-vance-calm", pause: true, afterThought: st.showedFake ? "" : TH.afterHidden }))) return;
          } else if (decoy === "seven") {
            if (!(await vance(VN.resSeven, { shot: "poly-vance-lean", hold: 1.15, pause: true }))) return;
            if (!(await vance(VN.resSeven2, { shot: "poly-vance-cold", pause: true, afterThought: TH.sevenGuilt }))) return;
          } else if (!(await vance(decoy === "garage" ? VN.resGarage : VN.resLobby, { shot: "poly-vance-read", hold: 1.1, pause: true, afterThought: st.showedFake ? "" : TH.afterHidden }))) return;
          if (st.showedFake) {
            if (!(await vance(VN.putThere, { shot: "poly-vance-eyes", push: "slow", hold: 1.25, pause: true, afterThought: TH.afterHidden }))) return;
            if (pen(8, "приём с ложным пиком Вэнс уже видел на карте")) return failOut();
          }
          score(!st.showedFake, false);
        } else {
          if (!(await vance(VN.resFlat, { shot: "poly-vance-lean", hold: 1.2, pause: true, afterThought: TH.afterHidden }))) return;
          if (pen(st.showedCalm || st.showedFake ? 12 : 6, "ровная лента на всех пяти местах")) return failOut();
          score(false, false);
        }
        st.thought = "";
        renderMe();

        // 7. Рефлекс: фраза по-русски, пока он пишет.
        shot("poly-vance-read");
        st.npcText = "";
        renderNpc();
        setRead("Вэнс пишет в планшет. Лента идёт.");
        if (!(await wait(tok, 1200))) return;
        if (!(await vance(VN.shoelace, { ru: true }))) return;
        st.target = 116;
        st.bpm += (116 - st.bpm) * 0.5;
        cue("poly.thump", { list: "reflex", peak: 116 });
        flash("bad");
        let calmed = false;
        for (;;) {
          const hot = !calmed;
          const o3 = [
            { id: "look", en: LOOK_DOWN, ru: "действие, без слов" },
            opt("catch", ME.catchIt, { cost: hot ? "пульс 116 — выше черты: лента запишет скачок" : "пульс ровный" }),
            opt("isru", ME.isRu, { cost: hot ? "пульс 116 — выше черты: лента запишет скачок" : "пульс ровный" })
          ];
          if (hot) o3.unshift({ id: "calm", en: "Сначала выдохнуть", ru: "пульс упадёт под черту; потом ответишь" });
          r = await choose(o3, { thought: TH.reflex, goal: hot ? "Пульс прыгнул сам. Сначала тело — потом слова." : "" });
          if (dead()) return;
          if (r.o.id !== "calm") break;
          calmed = true;
          st.target = 86;
          cue("breath.out", { good: true });
          Sound.sfx("tick");
          if (!(await wait(tok, 900))) return;
        }
        if (r.o.id === "look") {
          f.rbReflex = "caught";
          cue("poly.silence.start");
          await wait(tok, 1400);
          cue("poly.silence.end");
          if (dead()) return;
          if (!(await vance(VN.reflexCaught, { shot: "poly-vance-eyes", push: "slow", hold: 1.3, pause: true }))) return;
          if (pen(22, "понял русскую фразу и показал это")) return failOut();
          score(false, r.viaVoice);
        } else if (r.o.id === "catch") {
          if (!calmed) {
            f.rbReflex = "spike";
            if (!(await vance(VN.reflexSpike, { shot: "poly-vance-eyes", push: "slow", hold: 1.25, pause: true }))) return;
            if (pen(12, "пульс выдал, что ты понял русскую фразу")) return failOut();
          } else {
            f.rbReflex = "clean";
            if (!(await vance(VN.reflexClean, { shot: "poly-vance-read", pause: true }))) return;
          }
          score(calmed, r.viaVoice);
        } else {
          f.rbReflex = "heard";
          if (!(await vance(VN.reflexHeard, { shot: "poly-vance-lean", hold: 1.15, pause: true }))) return;
          if (pen(calmed ? 6 : 12, "узнал русский язык на слух")) return failOut();
          score(false, r.viaVoice);
        }
        st.target = 86;
        st.thought = "";
        renderMe();

        // 8. Главный вопрос: без списков и без приёмов.
        cue("poly.vacuum.start");
        const fin = { id: "final", title: "Rubicon · The one that matters", allow: false, items: [
          { id: "name", label: "MY NAME", line: "" }, { id: "place", label: "BASEMENT B", line: "" }, { id: "main", label: "WAS IT YOU", line: "" }
        ] };
        st.list = fin;
        buildChart(fin);
        setSlot(0, { peak: 131 });
        setSlot(1, { peak: 127 });
        el(".pg-slot[data-slot='1']").classList.add("is-felt");
        setSlot(2, { cur: true });
        setRead("Что почувствовал ты сам: <b class=\"is-over\">имя — 131</b>, <b class=\"is-over\">подвал — 127</b>. Остался один вопрос.");
        if (!(await vance(VN.mainPre, { shot: "poly-vance-cold", push: "slow", hold: 1.3, pause: true }))) return;
        if (!(await vance(VN.noTricks, { shot: "poly-vance-eyes", push: "slow", hold: 1.15, pause: true }))) return;
        await wait(tok, 500);
        if (dead()) return;
        if (!(await vance(VN.mainAsk, { hold: 1.25 }))) return;
        let clean = true;
        const used = new Set();
        for (;;) {
          const o2 = [opt("no", ME.notMe, { cost: "что сделает пульс — ты не знаешь" })];
          if (!used.has("dk")) o2.push(opt("dk", ME.dontKnow, { cost: "Вэнс слышит «я это скрываю» · засветка ↑↑↑" }));
          r = await choose(o2, { thought: used.size ? "" : TH.main, goal: "Выдох и укус под запретом: он смотрит в упор." });
          if (dead()) return;
          if (r.o.id === "no") break;
          used.add("dk");
          clean = false;
          if (!(await vance(VN.mainDontKnow, { shot: "poly-vance-lean", hold: 1.2 }))) return;
          if (pen(30, "не знаешь, взламывал ли ты сервер")) return failOut();
        }
        // Пульс сам опускается до 72 и стоит.
        st.target = 72;
        shot("poly-vance-read", { push: "slow" });
        st.npcText = "";
        renderNpc();
        cue("poly.flat");
        await wait(tok, 2600);
        if (dead()) return;
        st.bpm = 72;
        setSlot(2, { cur: false, peak: 72 });
        setRead("Имя — <b class=\"is-over\">131</b>. Подвал — <b class=\"is-over\">127</b>. Взлом — <b>72</b>.");
        score(clean, r.viaVoice);
        if (!(await vance(VN.flat, { hold: 1.4, pause: true, afterThought: TH.tape }))) return;
        cue("poly.vacuum.end");

        // 9. Вердикт и задание.
        const flagged = (state.heat || 0) >= 45 || baseShown || f.rbReflex === "caught";
        f.rbPolyFlagged = flagged;
        st.thought = "";
        renderMe();
        if (!(await vance(flagged ? VN.flagged : VN.clean, { shot: flagged ? "poly-vance-cold" : "poly-vance-smile", hold: 1.15, pause: true }))) return;
        if (!(await vance(VN.task1, { shot: "poly-vance-calm", pause: true }))) return;
        if (!(await vance(VN.task2, { shot: "poly-vance-eyes", push: "slow", hold: 1.15, pause: true }))) return;
        if (!(await vance(VN.task3, { shot: "poly-vance-calm" }))) return;

        // 10. Укол на выходе. Игрок сам тянется снять датчик — и Вэнс его останавливает.
        await action("Снять датчик");
        if (dead()) return;
        if (!(await vance(VN.done, { shot: "poly-vance-read", pause: true }))) return;
        cue("poly.sting");
        await wait(tok, 450);
        if (dead()) return;
        const docNote = (state.flags && state.flags.rbNote) || {};
        const stingLine = docNote.fluent && docNote.someone ? VN.stingBoth : docNote.fluent ? VN.stingFluent : docNote.someone ? VN.stingSomeone : VN.sting;
        if (!(await vance(stingLine, {
          shot: "poly-vance-calm", push: "slow", hold: 1.3, pause: true, afterThought: TH.sting,
          onDone: () => {
            st.target = 126;
            st.bpm += 22;
            flash("bad");
            Clues.add("millerWitness", true);
            cue("poly.spike", { peak: 126 });
            shot("poly-vance-read");
          }
        }))) return;
        st.thought = "";
        renderMe();
        if (!(await vance(VN.relax, { shot: "poly-vance-smile", hold: 1.2, pause: true }))) return;
        if (!(await vance(VN.rest, { shot: "poly-vance-calm", push: "slow", hold: 1.3 }))) return;

        // След сцены: что увидел Вэнс и что почувствовал ты.
        const placeRow = f.rbPlace === "basement" ? ["Вэнс увидел подвал: его люди идут туда", "bad"]
          : f.rbPlace === "both" ? ["два пика, один — подвал", "warn"]
          : f.rbPlace === "roof" ? ["ты отправил людей Вэнса на крышу", "ok"]
          : f.rbPlace === "seven" ? ["ты подставил собственный отдел", "warn"]
          : f.rbPlace === "garage" ? ["Вэнс ищет на парковке", "ok"]
          : f.rbPlace === "lobby" ? ["Вэнс ищет в вестибюле", "ok"] : ["ровная лента — Вэнс верит своим логам", "warn"];
        const cupRow = f.rbCup === "woman" ? ["лента показала женщину — Вэнс решил, что это роман", "ok"]
          : f.rbCup === "womanPlus" ? ["два пика, один — женщина", "ok"]
          : f.rbCup === "flat" ? ["ровная лента: «второй кофе никто не пил»", "warn"] : ["ложный пик увёл Вэнса не туда", "bad"];
        const reflexRow = f.rbReflex === "clean" ? ["«не расслышал» — и пульс не выдал", "ok"] : f.rbReflex === "spike" ? ["«не расслышал», но пульс выдал", "warn"]
          : f.rbReflex === "caught" ? ["посмотрел на шнурок", "bad"] : ["узнал язык на слух", "warn"];
        f.rbPolyTrail = [
          ["Фокус с картой", st.showedFake ? "показал приём, которому инженеров не учат" : st.showedCalm ? "спрятал карту одним дыханием" : "машина нашла карту оба раза", st.showedFake ? "warn" : "ok"],
          ["Второй кофе", cupRow[0], cupRow[1]],
          ["Где устройство", placeRow[0], placeRow[1]],
          ["Фраза по-русски", reflexRow[0], reflexRow[1]]
        ];
        f.rbPolygraphPassed = true;
        Clues.add("polygraphCleared");
        Clues.add("bodyKnows");
        Dossier.set("vance", "role", "Директор безопасности Rubicon, бывший контрразведчик");
        Dossier.set("vance", "note", flagged ? "Допуск оставил, но моим мелочам не поверил" : "Считает меня единственным чистым; ждёт ответ к пятнице");
        Notes.add({ kind: "heard", src: "talk", time: "09:20", text: "Полиграф у Вэнса — «тест на память»: он называет вещи, тело отвечает само. Моя лента: имя — 131; «подвал, сектор B» — 127, хотя я там не был; «это ты взломал сервер?» — ровные 72. Ещё тело знает какую-то женщину. Допуск к Главному ядру остался только у меня; комиссия из Вашингтона — в пятницу. Вэнс: «камеры ничего не видели», найти, как они вошли. На выходе: доктор Миллер рассказал ему, что я разговариваю во сне, и что запись пропала." });
        Store.save();
        st.thought = "";
        await action("Снять датчик и выйти");
        if (dead()) return;
        finished = true;
        cleanup();
        Voice.stop();
        resolve();
      };

      // ── ввод ──
      const curOptTexts = () => (st.mode === "choose" && st.opts && !st.locked ? st.opts.map((o) => o.en) : st.mode === "list" && st.ask ? [ME.no] : []);
      vp = voicePick(tok, host, curOptTexts, (i, v) => {
        if (st.mode === "list") answer(0);
        else pickOpt(i, v);
      });

      function onKey(e) {
        if (dead() || Game.paused || !$("#modal").hidden) return;
        const a = document.activeElement;
        if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
        if (st.npcNext && e.key === "Enter") { e.preventDefault(); nextNpc(); return; }
        if (st.mode === "list" && /^[1-3]$/.test(e.key)) { e.preventDefault(); answer(Number(e.key) - 1); return; }
        if (st.mode === "list" && e.key === "Enter") { e.preventDefault(); answer(0); return; }
        if (st.mode === "cards" && /^[1-4]$/.test(e.key)) { e.preventDefault(); tapCard(Number(e.key) - 1); return; }
        if (st.mode === "choose" && /^[1-4]$/.test(e.key)) { e.preventDefault(); pickOpt(Number(e.key) - 1, false); return; }
        if (st.mode === "action" && e.key === "Enter") { e.preventDefault(); doAction(); }
      }
      window.addEventListener("keydown", onKey);

      // Наведение на клавишу показывает на ленте, каким выйдет пик.
      host.onmouseover = (e) => {
        if (st.mode !== "list" || !st.ask || !st.list) return;
        const k = e.target.closest("[data-ans]");
        const o = k ? st.ask.opts[Number(k.dataset.ans)] : st.ask.opts[0];
        if (o && !o.off) setSlot(st.list.cur, { ghost: o.peak });
      };
      host.onclick = (e) => {
        if (dead()) return;
        if (e.target.closest(".w")) return;
        const act = e.target.closest("[data-act]");
        if (act) {
          const a = act.dataset.act;
          if (a === "tr") { st.tr = !st.tr; renderNpc(); }
          else if (a === "next") nextNpc();
          else if (a === "optTr") { st.optTr = !st.optTr; renderMe(); }
          else if (a === "mic" && vp) { vp.toggle(); setTimeout(renderMe, 60); }
          else if (a === "action") doAction();
          return;
        }
        const cd = e.target.closest("[data-card]");
        if (cd) { tapCard(Number(cd.dataset.card)); return; }
        const an = e.target.closest("[data-ans]");
        if (an) { if (!an.disabled) answer(Number(an.dataset.ans)); return; }
        const op = e.target.closest("[data-opt]");
        if (op) pickOpt(Number(op.dataset.opt), false);
      };

      render();
      iv = setInterval(tick, 80);
      main();
    });
  };
})();
