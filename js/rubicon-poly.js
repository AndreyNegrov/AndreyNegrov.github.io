// Глава 1 «Чужой голос», сцена 6: полиграф Артура Вэнса.
// Две шкалы: пульс читает машина, подозрение («Засветка» в шапке) копит Вэнс.
// Ложь поднимает пульс — его сбивают дыханием до ответа. «Не помню» машину не трогает, но Вэнс это считает.
// Отсчётов времени в сцене нет: на любой вопрос игрок отвечает в своём темпе.
// Вэнс проверяет не «во сколько ты ушёл», а знаешь ли ты самого себя — всё, чему учил Кевин в лифте (js/rubicon-lift.js):
//   кофе «как всегда» с ошибкой, вопрос с «…, do you?», собственное имя под кругом дыхания,
//   анкета с чужим городом и фраза по-русски, которую нельзя понять.
// Подключается после js/rubicon-ch1.js. Звука здесь нет: только точки RubCue (см. story/05-zvuk-glava1-tz.txt).

(() => {
  if (typeof RubiconPlay === "undefined" || !window.RubStage) return;
  const { K, cue, E, P, M, wait, speak, thinkAloud, preload, stageHTML, shots, pulseTrace, voicePick, npcHTML, optHTML, toTop } = RubStage;

  Object.assign(K.glossary, {
    sensor: "датчик", "finger on the sensor": "палец на датчик", nervous: "нервничает", "resting pulse": "пульс в покое", baseline: "базовая линия",
    breathe: "дыши", "doesn't care": "всё равно", "quick ones": "быстрые (вопросы)", "did you": "ведь так?", "do you": "ведь так?",
    "is your name": "тебя зовут", "trick questions": "вопросы с подвохом", "trick answers": "ответы с подвохом", jumped: "подскочил",
    "your own name": "твоё собственное имя", interesting: "любопытно", "ask it straight": "спросить прямо", family: "семья",
    "standard question": "стандартный вопрос", alcohol: "алкоголь", drugs: "наркотики", medication: "лекарства", prescribed: "прописанный врачом",
    "nothing at all": "вообще ничего", "blood test": "анализ крови", agrees: "согласен", saline: "физраствор", sedative: "успокоительное",
    mild: "лёгкий", lists: "перечисляет", capsules: "капсулы", "come back to that": "вернёмся к этому", concussion: "сотрясение",
    "tried that": "пробовал это", twice: "дважды", "three times": "трижды", strategy: "стратегия", "memory problem": "проблема с памятью",
    correct: "верно", "left the test session open": "оставил тестовую сессию открытой", "locked the session": "закрыли сессию",
    "agree to": "соглашаться с", exactly: "именно, точно", barrier: "отбойник", "one-forty": "час сорок", "where were you going": "куда ты ехал",
    "couldn't sleep": "не спалось", "went for a drive": "поехал прокатиться", "night drive": "ночная поездка", consistent: "сходится, последовательно",
    "private life": "личная жизнь", "not this week": "не на этой неделе", "walk something past": "пронести что-то мимо", officer: "офицер",
    logged: "записал в журнал", "who was the second one for": "для кого был второй", "both were mine": "оба были мои", "wide awake": "совсем не хотел спать",
    "which is it": "так что из двух", "i'd rather not say": "я бы предпочёл не говорить", "find out": "выяснить", "give mike a call": "позвоним Майку",
    "buying them": "как покупал их", "well enough": "достаточно хорошо", "did you meet anyone": "ты с кем-нибудь встречался", alone: "один",
    "and yet": "и всё же", moved: "дёрнулся", "did someone see me": "меня кто-то видел", "standard form": "стандартная анкета",
    "foreign languages": "иностранные языки", "only english": "только по-английски", noted: "записал", "say something": "скажи что-нибудь",
    "interesting choice": "интересный выбор", accent: "акцент", "no accent at all": "вообще без акцента", "that's all i have": "это всё, что я знаю",
    "about what i expected": "примерно этого я и ждал", "sell secrets": "продают секреты", abroad: "за границу", "the one that matters": "тот, что имеет значение",
    "look at me": "смотри на меня", "broke into": "взломал", "from inside": "изнутри", "was it you": "это был ты", "break in": "взламывать",
    "is that what you think": "ты так думаешь", needle: "стрелка (прибора)", flicker: "дрожание, колебание", "not even a flicker": "даже не дрогнул",
    "lit up": "загорелись", "christmas trees": "новогодние ёлки", trust: "доверять", "my gut": "моё чутьё", "the big one": "главное",
    "core access": "допуск к Ядру", "the only one": "единственный", "find out how they got in": "выясни, как они вошли", "the last one left": "последний, кто остался",
    "supposed to": "должен был", "we're done": "мы закончили", "take that off": "снять это", "talk in your sleep": "разговариваешь во сне",
    recording: "запись", "it's gone": "она исчезла", relax: "расслабься", "doctor's note": "заметка врача", "get some rest": "отдохни",
    forgotten: "забыл", "lock the door": "заприте дверь", "take your time": "не торопись", redline: "красная зона",
    cream: "сливки", sugar: "сахар", "as always": "как всегда", "before we start": "прежде чем начнём", "taken sugar": "брал сахар",
    "my mistake": "моя ошибка", "that's a first": "такое впервые", "of course": "конечно", "an honest answer": "честный ответ", honest: "честный",
    "your file": "твоя анкета (личное дело)", "sign it": "подпиши её", signed: "подписал", "personnel file": "личное дело", born: "родился",
    medical: "медицина", none: "нет, никого", "car crash": "автомобильная авария", "that line": "эта строка", "look again": "посмотри ещё раз",
    "you read before you sign": "ты читаешь, прежде чем подписать", "that's wrong": "это неверно", "brought it down": "сбил его",
    taught: "научил", "taught you to breathe": "научил тебя дышать", receipt: "чек", "two coffees": "два кофе", "for one man": "на одного",
    "i didn't catch that": "я не расслышал", "catch a word": "расслышать хоть слово", caught: "уловил, расслышал", "every one": "каждое",
    "thinking out loud": "мысли вслух", "when you hear it": "когда слышишь его", "good ear": "хороший слух", "the movies again": "опять кино",
    ghost: "призрак", pills: "таблетки", "the only one left": "единственный, что остался", "is that russian": "это по-русски"
  });

  const VN = {
    sit: E("vance", "Sit down, Alex. Finger on the sensor.", "Садись, Алекс. Палец на датчик.", "мягко и буднично, как врач; ни капли угрозы — в этом и угроза"),
    nervous: E("vance", "One-twelve. Everybody's nervous in that chair. Breathe. I need your resting pulse before we start.", "Сто двенадцать. В этом кресле нервничают все. Дыши. Мне нужен твой пульс в покое, прежде чем мы начнём.", "читает цифру с экрана, потом почти заботливо; «Breathe» — отдельным словом, с паузой после"),
    baseline: E("vance", "Better. That's your baseline.", "Уже лучше. Это твоя базовая линия.", "одобрительно, коротко"),
    coffee: E("vance", "Before we start. Coffee? Cream and sugar, as always?", "Прежде чем начнём. Кофе? Со сливками и сахаром, как всегда?", "гостеприимно, почти по-домашнему; «as always» — мимоходом, в этом и крючок"),
    coffeeAgree: E("vance", "Two years, Alex. You have never taken sugar.", "Два года, Алекс. Ты ни разу не брал сахар.", "после паузы, тихо; не упрёк — наблюдение"),
    coffeeFix: E("vance", "Black. Of course. My mistake.", "Чёрный. Конечно. Моя ошибка.", "ровно; «My mistake» — без тени сожаления: он не ошибается"),
    coffeeNone: E("vance", "No coffee? That's a first.", "Без кофе? Такое впервые.", "слегка удивлён, делает пометку"),
    rule: E("vance", "One rule. The machine doesn't care what you say. It cares what your pulse does when you say it.", "Одно правило. Машине всё равно, что ты говоришь. Ей важно, что делает твой пульс, когда ты это говоришь.", "медленно, раздельно; главная фраза сцены, вторая половина тише первой"),
    quick: E("vance", "Quick ones first. Yes or no.", "Сначала быстрые. Да или нет.", "деловито, уже глядя в планшет"),
    qTuesday: E("vance", "Is today Tuesday?", "Сегодня вторник?", "быстро, без интонации, как метроном"),
    qNervous: E("vance", "You're not nervous, are you?", "Ты ведь не нервничаешь?", "тот же метроном, но с тенью улыбки: ответ он видит на экране"),
    qNervousYes: E("vance", "Good. An honest answer.", "Хорошо. Честный ответ.", "коротко, одобрительно"),
    qNervousNo: E("vance", "No? Your pulse says you are.", "Нет? А пульс говорит, что да.", "не поднимая глаз от экрана"),
    qFamily: E("vance", "You don't have any family in Ohio, do you?", "У тебя ведь нет семьи в Огайо?", "метроном"),
    qFamilyWrong: E("vance", "You do? Dr. Miller wrote \"no family\" this morning.", "Есть? Доктор Миллер сегодня утром записал «семьи нет».", "ровно, сверяясь с планшетом"),
    qFamilyStraight: E("vance", "Straight, then. Do you have any family in Ohio?", "Тогда прямо. У тебя есть семья в Огайо?", "терпеливо"),
    qName: E("vance", "Is your name Alex Frost?", "Вас зовут Алекс Фрост?", "первый раз — буднично, как пункт анкеты; он смотрит не на тебя, а на экран"),
    qNameNo: E("vance", "No? Then who exactly is sitting in my chair?", "Нет? Тогда кто именно сидит в моём кресле?", "очень тихо, с настоящим любопытством"),
    nameSpike: E("vance", "Interesting. Your pulse just jumped on your own name.", "Любопытно. У тебя только что подскочил пульс на собственном имени.", "не обвиняет — отмечает; после фразы долгая пауза"),
    nameCalm: E("vance", "It jumped. Then you brought it down. Somebody taught you to breathe.", "Он подскочил. А потом ты его сбил. Кто-то научил тебя дышать.", "медленно, глядя на экран; последняя фраза — почти с уважением, и от этого не легче"),
    timeout: E("vance", "Yes or no, Alex.", "Да или нет, Алекс.", "без раздражения, чуть медленнее"),
    med: E("vance", "So. Any pills last night that a doctor didn't give you?", "Итак. Были прошлой ночью таблетки, которые тебе дал не врач?", "«So» — отдельно, с паузой; вопрос ровный, конец — отчётливо"),
    medBlister: E("vance", "Officer Cole logged an empty blister from your pocket. One capsule. No label.", "Офицер Коул записал пустой блистер из твоего кармана. Одна капсула. Без надписи.", "кладёт факты на стол по одному, с паузами"),
    medNothingBlister: E("vance", "Nothing. Then whose blister was it, Alex?", "Ничего. Тогда чей это был блистер, Алекс?", "тихо; вопрос остаётся висеть без ответа"),
    medClinicBlister: E("vance", "Dr. Miller's chart lists no capsules. But we'll come back to that.", "В карте доктора Миллера капсул нет. Но мы к этому ещё вернёмся.", "спокойно; «we'll come back» — обещание"),
    forgot1: E("vance", "\"I don't remember.\" Three engineers sat in that chair this morning. Not one of them tried that.", "«Я не помню». Сегодня утром в этом кресле сидели трое инженеров. Ни один до этого не додумался.", "повторяет твои слова без издёвки, как цитату для протокола"),
    forgot2: E("vance", "That's twice, Alex.", "Это уже второй раз, Алекс.", "очень коротко, глядя в глаза"),
    forgot3: E("vance", "Three times. That's not a memory problem. That's a strategy.", "Трижды. Это не проблема с памятью. Это стратегия.", "тише всего, что было до этого"),
    file: E("vance", "Your file. Read it. If it's right, sign it.", "Твоя анкета. Прочти. Если всё верно — подпиши.", "буднично, разворачивая планшет к герою"),
    fileFix: E("vance", "Columbus. Good. You read before you sign.", "Колумбус. Хорошо. Ты читаешь, прежде чем подписать.", "удовлетворённо; ловушка не сработала"),
    fileSigned: E("vance", "You just signed \"Cleveland\". You're from Columbus, Alex.", "Ты только что подписал «Кливленд». Ты из Колумбуса, Алекс.", "забирает планшет; тихо, с настоящим интересом"),
    fileName: E("vance", "Your own name is wrong? Look again.", "Твоё собственное имя неверно? Посмотри ещё раз.", "поднимает бровь; очень спокойно"),
    fileOther: E("vance", "That line is correct. Look again.", "Эта строка верная. Посмотри ещё раз.", "терпеливо, как учитель"),
    rcFound: E("vance", "You tried to walk something past my officer. That's the part I don't like.", "Ты пытался пронести кое-что мимо моего офицера. Вот это мне и не нравится.", "ровно, разочарованно"),
    rcAsk: E("vance", "Officer Cole logged your receipt. Two coffees, last night. Who was the second one for?", "Офицер Коул записал твой чек. Два кофе, прошлой ночью. Для кого был второй?", "факты — буднично, последний вопрос — медленно"),
    rcBoth: E("vance", "Two coffees for one man. You must have been wide awake.", "Два кофе на одного. Ты, должно быть, совсем не хотел спать.", "сухая ирония"),
    rcBothContra: E("vance", "Both yours. You told Officer Cole you didn't remember. Which is it?", "Оба твои. А офицеру Коулу ты сказал, что не помнишь. Так что из двух?", "спокойно сводит два ответа вместе"),
    rcFriend: E("vance", "A friend. Name?", "Друг. Имя?", "два коротких удара"),
    rcNoName: E("vance", "Then I'll find out myself.", "Тогда я выясню сам.", "без угрозы, как планы на день"),
    rcMike: E("vance", "Mike from college. Good. We'll give Mike a call.", "Майк из колледжа. Отлично. Мы Майку позвоним.", "записывает; «We'll give Mike a call» — почти весело"),
    rcContra: E("vance", "Ten minutes ago you remembered it well enough for Officer Cole.", "Десять минут назад для офицера Коула ты это прекрасно помнил.", "ровно"),
    meet: E("vance", "Last night, before the crash — did you meet anyone?", "Прошлой ночью, до аварии — ты с кем-нибудь встречался?", "как будто между делом"),
    meetAlone: E("vance", "Alone. All right.", "Один. Хорошо.", "нейтрально"),
    meetAloneSpike: E("vance", "Alone. And yet your pulse just moved.", "Один. И всё же твой пульс только что дёрнулся.", "глядя на экран"),
    meetWhy: E("vance", "I ask. You answer.", "Спрашиваю я. Ты отвечаешь.", "первый раз жёстко, но не громко"),
    lang: E("vance", "Last one from the standard form. Do you speak any foreign languages?", "Последний из стандартной анкеты. Ты говоришь на каких-нибудь иностранных языках?", "подчёркнуто скучно, как формальность; глаза при этом на датчике"),
    langOnly: E("vance", "Only English. Noted.", "Только английский. Записал.", "нейтрально"),
    langOnlySpike: E("vance", "Only English. Then why did your pulse just jump on languages, Alex?", "Только английский. Тогда почему у тебя сейчас подскочил пульс на языках, Алекс?", "очень медленно"),
    langSay: E("vance", "Russian. Interesting choice for a boy from Ohio. Say something.", "Русский. Интересный выбор для парня из Огайо. Скажи что-нибудь.", "«Russian» — отдельным словом, с паузой; «Say something» — как просьба, от которой нельзя отказаться"),
    langMovie: E("vance", "Ha. Movie Russian. Fine.", "Ха. Русский из кино. Ладно.", "короткий сухой смешок"),
    langFluent: E("vance", "No accent at all. Not bad for movies.", "Вообще без акцента. Неплохо для кино.", "после паузы в две секунды; холодно"),
    langPoor: E("vance", "That's about what I expected.", "Примерно этого я и ждал.", "теряет интерес"),
    langWhy: E("vance", "Because people who sell secrets usually sell them abroad. Answer the question.", "Потому что те, кто продаёт секреты, обычно продают их за границу. Отвечай на вопрос.", "ровно, как справка"),
    // Единственная русская реплика Вэнса. Браузерным голосом её не читать: звучит только готовая запись.
    shoelace: E("vance", "У тебя шнурок развязался.", "У тебя шнурок развязался.", "ПО-РУССКИ, с лёгким американским акцентом; тихо и буднично, не поднимая глаз от планшета — как будто вырвалось случайно"),
    reflexCaught: E("vance", "I said that in Russian, Alex.", "Я сказал это по-русски, Алекс.", "очень тихо, после долгой паузы; без торжества"),
    reflexClean: E("vance", "Nothing. Thinking out loud.", "Ничего. Мысли вслух.", "легко, уже снова в планшет"),
    reflexSpike: E("vance", "You didn't catch a word. Your pulse caught every one.", "Ты не расслышал ни слова. А твой пульс расслышал каждое.", "медленно, глядя на экран"),
    reflexHeardDeny: E("vance", "Only English. But you know Russian when you hear it.", "Только английский. Но русский на слух ты узнаёшь.", "ровно, делая пометку"),
    reflexHeardMovie: E("vance", "Good ear. The movies again?", "Хороший слух. Опять кино?", "с сухой усмешкой"),
    mainPre: E("vance", "Now the one that matters. Look at me.", "А теперь тот, что имеет значение. Смотри на меня.", "откладывает планшет; после «Look at me» — тишина"),
    mainAsk: E("vance", "Last night, at midnight, someone broke into our test server from inside this building. Was it you?", "Прошлой ночью, в полночь, кто-то взломал наш тестовый сервер изнутри этого здания. Это был ты?", "без нажима, почти ласково; «Was it you?» — после паузы"),
    mainDontKnow: E("vance", "You don't know whether you broke into my server?", "Ты не знаешь, взламывал ли ты мой сервер?", "впервые в его голосе настоящее удивление"),
    mainThink: E("vance", "What I think doesn't matter. The needle does.", "Что думаю я, неважно. Важна стрелка.", "ровно"),
    flat: E("vance", "Seventy-two. Not even a flicker.", "Семьдесят два. Даже не дрогнул.", "читает цифру, и сам этому не до конца верит; между фразами пауза"),
    clean: E("vance", "Three engineers sat in that chair this morning. All three lit up like Christmas trees. You are the only one I can trust.", "Сегодня утром в этом кресле сидели трое инженеров. Все трое загорелись, как новогодние ёлки. Ты единственный, кому я могу доверять.", "тепло, почти по-отечески; тепло здесь страшнее холода"),
    flagged: E("vance", "The machine says you're clean on the big one. My gut isn't so sure about the small ones.", "Машина говорит, что в главном ты чист. Моё чутьё не так уверено насчёт мелочей.", "задумчиво, не сводя глаз"),
    task1: E("vance", "You keep your Core access. The only one left.", "Допуск к Ядру остаётся у тебя. Единственный.", "деловой темп, как приказ"),
    task2: E("vance", "The cameras saw nothing last night. So I have a ghost in my building.", "Камеры прошлой ночью ничего не видели. Значит, у меня в здании призрак.", "«The cameras saw nothing» — отдельно; на «a ghost» смотрит прямо на героя"),
    task3: E("vance", "Washington is here on Friday. Find out how they got in.", "Вашингтон будет здесь в пятницу. Выясни, как они вошли.", "коротко; вторая фраза — приказ"),
    done: E("vance", "We're done. Oh — one more thing, before you take that off.", "Мы закончили. Да — ещё кое-что, пока ты не снял датчик.", "уже в планшет; «Oh» — как будто только что вспомнил, и это неправда"),
    sting: E("vance", "Dr. Miller says you talk in your sleep. He wanted to send me the recording. It's gone.", "Доктор Миллер говорит, что ты разговариваешь во сне. Он хотел прислать мне запись. Она исчезла.", "три фразы — три ступеньки вниз; «It's gone» — без вопроса, просто кладёт на стол"),
    // То, что игрок не оспорил в пометке врача, доходит до Вэнса словами — даже без самой записи.
    stingFluent: E("vance", "Dr. Miller says you talk in your sleep. In fluent Russian. He wanted to send me the recording. It's gone.", "Доктор Миллер говорит, что ты разговариваешь во сне. На свободном русском. Он хотел прислать мне запись. Она исчезла.", "как основная реплика; «In fluent Russian» — отдельной ступенькой, чуть медленнее, глядя в глаза"),
    stingSomeone: E("vance", "Dr. Miller says you talk in your sleep. To someone. He wanted to send me the recording. It's gone.", "Доктор Миллер говорит, что ты разговариваешь во сне. С кем-то. Он хотел прислать мне запись. Она исчезла.", "как основная реплика; «To someone» — тихо, почти с любопытством"),
    stingBoth: E("vance", "Dr. Miller says you talk in your sleep. In fluent Russian. To someone. He wanted to send me the recording. It's gone.", "Доктор Миллер говорит, что ты разговариваешь во сне. На свободном русском. С кем-то. Он хотел прислать мне запись. Она исчезла.", "четыре ступеньки вниз; каждая короче предыдущей, после «To someone» — пауза в полсекунды"),
    relax: E("vance", "Relax. It's only a doctor's note.", "Расслабься. Это всего лишь заметка врача.", "он увидел скачок на экране и отпускает; улыбка слышна в голосе"),
    rest: E("vance", "Get some rest tonight, Alex. You look like a man who has forgotten something.", "Отдохни сегодня, Алекс. Ты выглядишь как человек, который что-то забыл.", "последняя реплика сцены: мягко, в спину, без единого ударения"),
    fail: E("vance", "Sensor redline. Security — lock the door. Mr. Frost isn't going anywhere today.", "Датчик в красной зоне. Охрана — заприте дверь. Мистер Фрост сегодня никуда не уходит.", "запись уже есть в audio/rubicon; не повышая голоса, самая спокойная его реплика")
  };

  const ME = {
    medNo: P("No. Nothing at all.", "Нет. Вообще ничего."),
    medClinic: P("Only what the clinic gave me.", "Только то, что дали в клинике."),
    medForgot: P("I don't remember. I had a concussion.", "Я не помню. У меня было сотрясение."),
    coffeeYes: P("Yes, please.", "Да, пожалуйста."),
    coffeeBlack: P("Black. No sugar.", "Чёрный. Без сахара."),
    coffeeNo: P("No, thanks.", "Нет, спасибо."),
    fileFix: P("That's wrong. I'm from Columbus.", "Это неверно. Я из Колумбуса."),
    catchIt: P("Sorry? I didn't catch that.", "Простите? Я не расслышал."),
    isRu: P("Is that Russian?", "Это по-русски?"),
    both: P("Both were mine. It was a long night.", "Оба мои. Ночь была долгая."),
    friend: P("For a friend. Nobody from work.", "Для друга. Не с работы."),
    rcForgot: P("I don't remember buying them.", "Я не помню, как их покупал."),
    noName: P("I'd rather not say.", "Я бы предпочёл не говорить."),
    mike: P("Mike. From college.", "Майк. Из колледжа."),
    alone: P("No. I was alone.", "Нет. Я был один."),
    meetForgot: P("I don't remember.", "Я не помню."),
    meetWhy: P("Why? Did someone see me?", "А что? Меня кто-то видел?"),
    onlyEnglish: P("No. Only English.", "Нет. Только по-английски."),
    aLittle: P("A little Russian. From movies, in college.", "Немного по-русски. Из фильмов, в колледже."),
    whyForm: P("Why is that on the form?", "А зачем это в анкете?"),
    toast: P("Na zdorovye!", "«На здоровье!» — тост из кино"),
    poor: P("Spasibo… do svidaniya? That's all I have.", "«Спасибо… до свидания?» Это всё, что я знаю."),
    no: P("No. I did not break in.", "Нет. Я не взламывал."),
    dontKnow: P("I don't know.", "Я не знаю."),
    think: P("Is that what you think, Arthur?", "Ты так думаешь, Артур?")
  };
  // Короткие ответы на быстрые вопросы. Под каждым — что он значит: в вопросе с «not» английское «No» подтверждает отрицание.
  const YN = {
    plain: { yes: [P("Yes.", "Да."), "да"], no: [P("No.", "Нет."), "нет"] },
    nervous: { yes: [P("Yes, I am.", "Да, нервничаю."), "да, нервничаю"], no: [P("No, I'm not.", "Нет, не нервничаю."), "нет, не нервничаю"] },
    family: { yes: [P("Yes, I do.", "Да, есть."), "да, семья есть"], no: [P("No, I don't.", "Нет, никого."), "нет, семьи нет"] },
    name: { yes: [P("Yes, it is.", "Да, это я."), "да, это я"], no: [P("No, it isn't.", "Нет, не я."), "нет, не я"] }
  };
  const FLUENT = "Привет. Как дела?";
  const LOOK_DOWN = "Посмотреть вниз, на шнурок";
  // Анкета на планшете Вэнса: неверна одна строка — город. Остальное игрок знает от врача и от Кевина.
  const FILE_ROWS = [
    { id: "name", k: "Name", v: "Alex Frost", ru: "Имя: Алекс Фрост" },
    { id: "born", k: "Born", v: "Cleveland, Ohio", ru: "Родился: Кливленд, штат Огайо", bad: true, fix: "Columbus, Ohio" },
    { id: "family", k: "Family", v: "None", ru: "Семья: нет" },
    { id: "medical", k: "Medical", v: "Concussion. Car crash.", ru: "Медицина: сотрясение, авария" }
  ];

  const TH = {
    sit: M("Он видит каждый удар моего сердца.", "тихо, сквозь собственный пульс"),
    coffee: M("Это не вежливость. Он проверяет, знаю ли я себя.", "быстро, настороженно"),
    negFam: M("Стоп. «Yes» здесь значит «да, семья есть». Отвечать надо на факт, а не на его «do you».", "быстро, с досадой на себя"),
    file: M("Четыре строки. Он ждёт, подпишу ли я не глядя.", "быстро, про себя"),
    reflex: M("Это было по-русски. И я понял каждое слово.", "холодея; вторая фраза медленнее"),
    reflexCaught: M("Я даже не заметил, что он сменил язык.", "почти без голоса, с ужасом"),
    name: M("Простой вопрос. Почему же так страшно ответить «да»?", "почти шёпотом, на фоне собственного сердца"),
    quiet: M("Он читает и молчит. А пульс ползёт сам.", "шёпотом, не шевелясь"),
    kevin: M("Кевин предупреждал: «не помню» Вэнс не прощает.", "быстро, про себя"),
    lang: M("Языки. Он смотрит не на меня. Он смотрит на датчик.", "холодея"),
    main: M("Вот он. Главный вопрос.", "одно дыхание"),
    flat: M("Ровная линия. Я не вру — я просто не помню. А если бы помнил?", "медленно; на последней фразе голос садится"),
    sting: M("Миллер. Файл я стёр. А врача — нет.", "резко, как удар; сразу после — тишина")
  };

  const TAGS = { truth: "Правда", half: "Полуправда", lie: "Ложь", dodge: "Уход от ответа", agree: "Согласиться", fix: "Поправить", open: "???", forgot: "Не помню", reflex: "Рефлекс" };

  // Разговорник сцены: старое алиби «ушли в восемь» больше не нужно.
  if (typeof SCENES !== "undefined" && SCENES["r1-polygraph"]) {
    SCENES["r1-polygraph"].boot = () => { Phrases.unlock("nocore"); Phrases.unlock("black"); };
  }
  const LIMIT = 110;
  const FLOOR = 74;

  RubiconPlay.polygraph = function (sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const f = state.flags;
      const SLOW = level().sus < 1 ? 1.3 : 1;
      const st = {
        npcText: "", seq: 0, speaking: false, tr: false, optTr: false,
        thought: "", note: "",
        mode: "idle", // idle | action | breathe | rapid | choose | file
        file: null, rapidOver: false, npcTools: true,
        opts: null, locked: false, pick: null,
        action: null, actionRes: null,
        rapid: null,
        bpm: 84, target: 84, monOn: false,
        spikes: 0, forgot: 0,
        holding: false, holdT0: 0, fill: 0, breathMsg: "", good: 0, needGood: 0, breathRes: null,
        quiet: false,
        kevinShown: false
      };
      let finished = false, trace = null, iv = 0, vp = null, lastTick = performance.now();
      preload(["poly-vance-calm", "poly-vance-read", "poly-vance-lean", "poly-vance-cold", "poly-vance-smile", "poly-vance-eyes", "poly-hand"]);

      host.innerHTML = stageHTML("rc-poly", "poly-vance-calm", `
        <div class="rc-mon" hidden>
          <div class="rc-mon-head"><i></i><span>Rubicon Polygraph · Live</span><em class="rc-mon-spk">скачков: 0</em></div>
          <div class="rc-mon-body">
            <canvas class="rc-trace"></canvas>
            <div class="rc-bpm-box"><b class="rc-bpm">84</b><small>BPM</small></div>
          </div>
          <div class="rc-gauge"><u class="rc-gauge-fill"></u><i class="rc-gauge-lim"></i><span>порог ${LIMIT}</span></div>
        </div>
        <div class="rc-lower">
          <div class="rc-npc"></div>
          <div class="rc-breath" hidden>
            <button type="button" class="rc-lung" data-breath aria-label="Удерживай, чтобы вдохнуть">
              <svg viewBox="0 0 80 80" aria-hidden="true">
                <circle class="rc-ring-bg" cx="40" cy="40" r="34"></circle>
                <circle class="rc-ring-zone" cx="40" cy="40" r="34"></circle>
                <circle class="rc-ring-fill" cx="40" cy="40" r="34"></circle>
              </svg>
              <b class="rc-lung-bpm">84</b>
              <span class="rc-lung-txt">Дыши</span>
            </button>
            <div class="rc-breath-txt"><b>Удерживай — вдох</b><span>Отпусти на светлой метке — выдох. Пульс падает.</span></div>
          </div>
          <div class="rc-mecol">
            <div class="rc-me"></div>
          </div>
        </div>
        <div class="rc-flash"></div>`);
      const shot = shots(host, "poly-vance-calm");
      const el = (s) => $(s, host);
      const stage = el(".rc-stage");
      const C = 2 * Math.PI * 34;

      const cleanup = () => {
        clearInterval(iv);
        if (trace) trace.stop();
        if (vp) vp.stop();
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("keyup", onKeyUp);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("pointercancel", onPointerUp);
        host.removeEventListener("pointerdown", onBreathDown);
        host.removeEventListener("contextmenu", onBreathMenu);
        host.onclick = null;
      };
      Game.onLeave(() => { cleanup(); Voice.stop(); });

      // ── отрисовка ──
      const renderNpc = () => {
        const n = el(".rc-npc");
        if (n) n.innerHTML = npcHTML({ name: "Arthur Vance", tag: "Директор безопасности", text: st.npcText, speaking: st.speaking, tr: st.tr, tools: st.npcTools });
      };
      const peakText = (o) => {
        if (o.kind === "open") return { t: "пик ≈ ?", over: false };
        // Действие без слов: машина промолчит, но Вэнс смотрит не только на экран.
        if (o.kind === "reflex") return { t: "пульс ровный · Вэнс увидит, что ты понял", over: false, warn: true };
        // «Не помню» и «не знаю»: машина молчит, а Вэнс считает. Цена видна до ответа и растёт с каждым разом.
        if (o.kind === "forgot") {
          const cost = `Вэнс не поверит · засветка ${"↑".repeat(Math.min(3, st.forgot + 1))}`;
          return st.bpm > LIMIT ? { t: `пульс уже выше порога · ${cost}`, over: true } : { t: `пульс ровный · ${cost}`, over: false, warn: true };
        }
        if (!o.bump) return st.bpm > LIMIT ? { t: "пульс уже выше порога · скачок", over: true } : { t: "пульс не дрогнет", over: false };
        const p = Math.round(st.bpm + o.bump);
        return { t: `пик ≈ ${p}${p > LIMIT ? " · скачок" : ""}`, over: p > LIMIT };
      };
      const ynCost = () => (st.bpm > LIMIT ? "Пульс выше порога. Ответишь сейчас — машина запишет скачок." : "Пульс под порогом. Машина промолчит.");
      const micHTML = () => (vp && vp.ok
        ? `<button type="button" class="rc-ghost ${vp.live ? "is-live" : ""}" data-act="mic">${vp.live ? "Слушаю… нажми ещё раз" : "Сказать вслух"}</button>` : "<span></span>");
      const renderMe = () => {
        const m = el(".rc-me");
        if (!m) return;
        const thought = st.thought ? `<p class="rc-thought">${esc(st.thought)}</p>` : "";
        const note = st.note ? `<p class="rc-hint">${esc(st.note)}</p>` : "";
        if (st.mode === "action" && st.action) {
          m.innerHTML = `${thought}${note}<button type="button" class="rc-cta" data-act="action">${esc(st.action)}</button>`;
        } else if (st.mode === "breathe") {
          m.innerHTML = `<div class="rc-plate rc-plate-me"><b>Alex</b><em>Собери дыхание</em><i class="rc-line"></i></div>${thought}
            <p class="rc-hint">Удерживай круг — вдох. Отпусти, когда кольцо дойдёт до светлой метки — выдох. Нужно ${st.needGood} ровных цикла: <b class="rc-good">${st.good}</b> из ${st.needGood}.${matchMedia("(pointer: fine)").matches ? " Клавиша B работает так же." : ""}</p>`;
        } else if (st.mode === "rapid" && st.rapid) {
          const a = st.rapid.ans;
          m.innerHTML = `<div class="rc-plate rc-plate-me"><b>Alex</b><em>Твой ответ</em><i class="rc-line"></i></div>${thought}
            <div class="rc-yn rc-yn-full">
              <button type="button" class="rc-yn-btn" data-yn="yes"><b class="english">${esc(a.yes[0])}</b><em>${esc(a.yes[1])}</em><small>1 · ←</small></button>
              <button type="button" class="rc-yn-btn" data-yn="no"><b class="english">${esc(a.no[0])}</b><em>${esc(a.no[1])}</em><small>2 · →</small></button>
            </div>${st.rapid.live ? `<p class="rc-hint rc-yn-cost ${st.bpm > LIMIT ? "is-over" : ""}" data-yncost>${ynCost()}</p>` : ""}`;
        } else if (st.mode === "file" && st.file) {
          const fl = st.file;
          const shut = fl.fixed || fl.signed;
          m.innerHTML = `<div class="rc-plate rc-plate-me"><b>Alex</b><em>Анкета на планшете</em><i class="rc-line"></i></div>${thought}
            <p class="rc-hint">Неверная строка — жми «Не так». Всё верно — подпиши. Ошибку в любую сторону Вэнс запомнит.</p>
            <div class="rc-file ${fl.busy ? "is-busy" : ""}">
              <div class="rc-file-head"><span>Rubicon · Personnel file</span><i>A. Frost</i></div>
              ${FILE_ROWS.map((r, i) => {
                const off = fl.off.includes(r.id);
                const fixed = fl.fixed && r.bad;
                return `<div class="rc-file-row ${off ? "is-off" : ""} ${fixed ? "is-fixed" : ""}">
                  <span class="rc-file-k english">${esc(r.k)}</span>
                  <span class="rc-file-v english">${fixed ? `<s>${esc(r.v)}</s> <b>${esc(r.fix)}</b>` : enHTML(r.v)}</span>
                  <button type="button" class="rc-file-no" data-file="${r.id}" ${off || shut ? "disabled" : ""}>${off ? "верно" : fixed ? "исправлено" : "Не так"}${off || shut ? "" : `<small>${i + 1}</small>`}</button>
                  ${st.optTr ? `<em class="rc-file-ru">${esc(r.ru)}</em>` : ""}
                </div>`;
              }).join("")}
              ${fl.said ? `<p class="rc-file-say english">${enHTML(fl.said)}</p>${st.optTr ? `<p class="rc-file-say-ru">${esc(K.ruLine(fl.said))}</p>` : ""}` : ""}
              <div class="rc-file-foot"><button type="button" class="rc-file-sign" data-file="sign" ${shut ? "disabled" : ""}>${fl.signed ? "Подписано · Alex Frost" : "✎ Подписать как есть"}</button></div>
            </div>
            <div class="rc-foot"><span></span><span class="rc-tip">Слово — перевод.</span><button type="button" class="rc-ghost ${st.optTr ? "on" : ""}" data-act="optTr">RU перевод</button></div>`;
        } else if (st.mode === "choose" && st.opts) {
          m.innerHTML = `<div class="rc-plate rc-plate-me"><b>Alex</b><em>Твой ответ</em><i class="rc-line"></i></div>${thought}
            <div class="rc-opts ${st.locked ? "is-locked" : ""}">${st.opts.map((o, i) => {
              const p = peakText(o);
              return optHTML(o, i, { tr: st.optTr, extra: `<span class="rc-meta"><span class="rc-tag k-${o.kind}">${o.tag || TAGS[o.kind] || ""}</span><span class="rc-peak ${p.over ? "is-over" : ""} ${p.warn ? "is-warn" : ""}" data-peak="${i}">${p.t}</span></span>` });
            }).join("")}</div>
            <div class="rc-foot">${micHTML()}<span class="rc-tip">Слово — перевод. Стрелка — сказать.</span><button type="button" class="rc-ghost ${st.optTr ? "on" : ""}" data-act="optTr">RU перевод</button></div>`;
        } else {
          m.innerHTML = `${thought}${note}`;
        }
        const br = el(".rc-breath");
        // На быстрых вопросах круга нет — кроме вопроса об имени: там пульс надо успеть сбить до ответа.
        const noRing = st.mode === "action" || st.mode === "file" || (st.mode === "rapid" && !(st.rapid && st.rapid.live));
        if (br) br.hidden = !(st.monOn && !finished && !noRing);
      };
      const render = () => { renderNpc(); renderMe(); };

      const flash = (kind) => {
        const fl = el(".rc-flash");
        if (!fl) return;
        fl.className = "rc-flash";
        void fl.offsetWidth;
        fl.className = "rc-flash is-" + kind;
      };

      // ── пульс и дыхание: один тик на всё ──
      const tick = () => {
        if (tok.dead || finished) return;
        const now = performance.now();
        const dt = Math.min(250, now - lastTick);
        lastTick = now;
        if (Game.paused) return;
        if (st.quiet) st.target = Math.min(st.target + dt * 0.0032, 128);
        st.bpm += (st.target - st.bpm) * Math.min(1, dt * 0.0026);
        const b = Math.round(st.bpm);
        const bpmEl = el(".rc-bpm");
        if (bpmEl) {
          bpmEl.textContent = String(b);
          bpmEl.classList.toggle("is-amber", b > LIMIT - 10 && b <= LIMIT);
          bpmEl.classList.toggle("is-red", b > LIMIT);
        }
        // тот же пульс — внутри круга дыхания, рядом с репликой Вэнса
        const lb = el(".rc-lung-bpm");
        if (lb) {
          lb.textContent = String(b);
          lb.classList.toggle("is-amber", b > LIMIT - 10 && b <= LIMIT);
          lb.classList.toggle("is-red", b > LIMIT);
        }
        const gf = el(".rc-gauge-fill");
        if (gf) gf.style.width = clamp(((st.bpm - 60) / 80) * 100, 0, 100) + "%";
        if (stage) stage.classList.toggle("is-hot", b > LIMIT);
        // прогноз пика на каждом варианте
        if (st.mode === "choose" && st.opts && !st.locked) {
          st.opts.forEach((o, i) => {
            const pe = el(`[data-peak="${i}"]`);
            if (!pe) return;
            const p = peakText(o);
            if (pe.textContent !== p.t) pe.textContent = p.t;
            pe.classList.toggle("is-over", p.over);
            pe.classList.toggle("is-warn", !!p.warn);
          });
        }
        if (st.mode === "rapid" && st.rapid && st.rapid.live) {
          const yc = el("[data-yncost]");
          if (yc) {
            const t = ynCost();
            if (yc.textContent !== t) yc.textContent = t;
            yc.classList.toggle("is-over", st.bpm > LIMIT);
          }
        }
        // дыхание
        if (st.holding) {
          st.fill = (now - st.holdT0) / (2300 * SLOW);
          if (st.fill >= 1.32) releaseBreath();
        }
        const rf = el(".rc-ring-fill");
        if (rf) rf.style.strokeDashoffset = String(C * (1 - clamp(st.fill, 0, 1)));
        const lung = el(".rc-lung");
        if (lung) {
          lung.classList.toggle("is-hold", st.holding);
          lung.classList.toggle("is-ripe", st.holding && st.fill >= 0.8 && st.fill <= 1.12);
          lung.classList.toggle("is-late", st.holding && st.fill > 1.12);
        }
      };

      const startBreath = () => {
        if (st.holding || finished) return;
        const br = el(".rc-breath");
        if (!br || br.hidden) return;
        st.holding = true;
        st.holdT0 = performance.now();
        st.fill = 0;
        cue("breath.in");
      };
      const breathMsg = (t, cls) => {
        const b = el(".rc-breath-txt b");
        if (b) { b.textContent = t; b.className = cls || ""; }
      };
      function releaseBreath() {
        if (!st.holding) return;
        st.holding = false;
        const fill = st.fill;
        st.fill = 0;
        if (fill >= 0.8 && fill <= 1.12) {
          st.good += 1;
          const from = Math.min(st.target, st.bpm);
          st.target = Math.max(FLOOR, from - (from >= 96 ? 13 : from >= 86 ? 9 : 5));
          cue("breath.out", { good: true });
          breathMsg("Ровный выдох. Пульс падает", "is-ok");
          const g = el(".rc-good");
          if (g) g.textContent = String(st.good);
          if (st.breathRes && st.good >= st.needGood) { const r = st.breathRes; st.breathRes = null; r(); }
        } else if (fill < 0.8) {
          cue("breath.out", { good: false, why: "early" });
          breathMsg("Рано. Дотяни до метки", "is-bad");
        } else {
          st.target = Math.min(140, st.target + 4);
          cue("breath.out", { good: false, why: "late" });
          breathMsg("Передержал. Отпускай на метке", "is-bad");
        }
      }
      const onPointerUp = () => releaseBreath();
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);
      function onBreathDown(e) { if (e.target.closest("[data-breath]")) { e.preventDefault(); startBreath(); } }
      function onBreathMenu(e) { if (e.target.closest("[data-breath]")) e.preventDefault(); }
      host.addEventListener("pointerdown", onBreathDown);
      host.addEventListener("contextmenu", onBreathMenu);

      // ── речь Вэнса и мысли ──
      const vance = async (text, o = {}) => {
        if (o.shot) shot(o.shot, { push: o.push });
        const id = (st.seq += 1);
        st.npcText = text;
        st.npcTools = true;
        st.speaking = true;
        renderNpc();
        toTop(host);
        const ok = await speak(tok, "vance", text, o);
        if (st.seq === id) st.speaking = false;
        if (ok && !finished) renderNpc();
        return ok && !finished;
      };
      // Реплика по-русски: без кнопок перевода и без браузерного голоса — он прочёл бы её по-английски.
      const vanceRu = async (text, o = {}) => {
        if (o.shot) shot(o.shot, { push: o.push });
        const id = (st.seq += 1);
        st.npcText = text;
        st.npcTools = false;
        st.speaking = true;
        renderNpc();
        toTop(host);
        cue("poly.russian", { text });
        const ok = Voice.hasLocal && Voice.hasLocal("vance", text) ? await speak(tok, "vance", text, o) : await wait(tok, 2600);
        if (st.seq === id) st.speaking = false;
        if (ok && !finished) renderNpc();
        return ok && !finished;
      };
      const markSpike = (peak) => {
        st.spikes += 1;
        const sp = el(".rc-mon-spk");
        if (sp) { sp.textContent = "скачков: " + st.spikes; sp.classList.add("is-bad"); }
        flash("bad");
        cue("poly.spike", { peak: Math.round(peak) });
        Sound.sfx("wrong");
      };
      // Мысль: текст сразу, голос (если есть студийная запись) можно дождаться.
      const think = (text) => { st.thought = text; renderMe(); return thinkAloud(text); };
      const bump = (n) => { st.target = clamp(st.target + n, 62, 150); };
      const pen = (n, why) => { Heat.add(n, why); return Heat.over(); };

      const failOut = async () => {
        if (finished) return;
        finished = true;
        st.mode = "idle";
        st.opts = null;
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
      const action = (label, note = "") => new Promise((res) => {
        st.mode = "action";
        st.action = label;
        st.note = note;
        st.actionRes = res;
        renderMe();
      });
      const doAction = () => {
        if (st.mode !== "action" || !st.actionRes) return;
        const r = st.actionRes;
        st.actionRes = null;
        st.action = null;
        st.note = "";
        st.mode = "idle";
        Sound.sfx("click");
        renderMe();
        r();
      };

      // ── дыхательная разминка ──
      const breatheUntil = (n) => new Promise((res) => {
        st.mode = "breathe";
        st.good = 0;
        st.needGood = n;
        st.breathRes = res;
        renderMe();
      });

      // ── быстрый вопрос: короткий ответ из двух, без отсчёта ──
      const rapid = (ans, o = {}) => new Promise((res) => {
        st.mode = "rapid";
        st.rapid = { ans, res, live: !!o.live };
        if (!st.holding) breathMsg("Удерживай — вдох");
        renderMe();
      });
      const answerRapid = (v) => {
        if (st.mode !== "rapid" || !st.rapid || st.speaking) return;
        const r = st.rapid.res;
        releaseBreath();
        st.rapidOver = st.bpm > LIMIT;
        st.rapid = null;
        Sound.sfx("click");
        cue("poly.yn", { answer: v });
        r(v);
      };

      // ── вопрос с вариантами ──
      const choose = (opts, thought = "") => new Promise((res) => {
        st.mode = "choose";
        st.opts = opts;
        st.locked = false;
        // Первый раз, когда среди ответов есть «не помню», герой вспоминает слова Кевина из лифта.
        if (!thought && !st.kevinShown && opts.some((o) => o.kind === "forgot")) { st.kevinShown = true; thought = TH.kevin; }
        st.thought = thought;
        st.pick = res;
        if (thought) thinkAloud(thought);
        cue("poly.options");
        if (!st.holding) breathMsg("Удерживай — вдох");
        renderMe();
      });
      const pickOpt = async (i, viaVoice) => {
        if (st.mode !== "choose" || st.locked || !st.opts) return;
        const o = st.opts[i];
        if (!o) return;
        st.locked = true;
        releaseBreath();
        Voice.stop();
        Sound.sfx("click");
        const peak = o.kind === "open" ? st.bpm : st.bpm + (o.bump || 0);
        st.target = peak;
        st.bpm += (peak - st.bpm) * 0.55;
        renderMe();
        const row = el(`.rc-opt[data-opt="${i}"]`);
        if (row) row.classList.add("is-picked");
        cue("poly.answer", { kind: o.kind, peak: Math.round(peak) });
        if (!isRussian(o.en)) Phrases.detect(o.en);
        await wait(tok, 950);
        if (tok.dead || finished) return;
        const spike = o.kind !== "open" && peak > LIMIT;
        if (spike) markSpike(peak);
        st.target = clamp(peak - 9, 74, 134);
        const r = st.pick;
        st.pick = null;
        st.mode = "idle";
        st.opts = null;
        st.thought = "";
        renderMe();
        if (r) r({ o, i, spike, viaVoice: !!viaVoice });
      };

      const score = (clean, viaVoice) => {
        const s1 = Mission.stats(1);
        s1.beats += 1;
        s1.need += 1;
        if (clean) {
          s1.got += 1;
          s1.first += 1;
          // Без «комбо»-плашек: в кабинете Вэнса награда приходит тихо.
          Juice.xp(viaVoice ? 16 : 10, el(".rc-me") || host, viaVoice ? "голосом" : "");
        }
      };

      // ── анкета: найди неверную строку или подпиши ──
      const fileCheck = () => new Promise((res) => {
        st.mode = "file";
        st.file = { off: [], fixed: false, signed: false, busy: false, missed: false, said: "", res };
        st.thought = TH.file;
        thinkAloud(TH.file);
        renderMe();
      });
      const fileDone = (how) => {
        const fl = st.file;
        st.file = null;
        st.mode = "idle";
        st.thought = "";
        renderMe();
        if (fl) fl.res({ how, missed: fl.missed });
      };
      const fileTap = async (what) => {
        const fl = st.file;
        if (st.mode !== "file" || !fl || fl.busy || st.speaking) return;
        const row = FILE_ROWS.find((x) => x.id === what);
        if (what !== "sign" && (!row || fl.off.includes(what))) return;
        fl.busy = true;
        Voice.stop();
        Sound.sfx("click");
        cue("poly.file.tap", { what });
        if (what === "sign") {
          fl.signed = true;
          renderMe();
          await wait(tok, 700);
          if (tok.dead || finished) return;
          return fileDone("signed");
        }
        if (row.bad) {
          fl.fixed = true;
          fl.said = ME.fileFix;
          renderMe();
          Sound.sfx("ding");
          await wait(tok, 1500);
          if (tok.dead || finished) return;
          return fileDone("fixed");
        }
        fl.off.push(what);
        fl.missed = true;
        renderMe();
        if (!(await vance(what === "name" ? VN.fileName : VN.fileOther, { shot: "poly-vance-lean" }))) return;
        if (pen(what === "name" ? 10 : 5, what === "name" ? "назвал ошибкой собственное имя" : "оспорил верную строку своей анкеты")) return failOut();
        shot("poly-vance-read");
        fl.busy = false;
        renderMe();
      };

      // «Не помню»: правда для машины, и каждый раз дороже для Вэнса.
      const forgot = async () => {
        st.forgot += 1;
        const n = st.forgot;
        if (!(await vance(n === 1 ? VN.forgot1 : n === 2 ? VN.forgot2 : VN.forgot3, { shot: n >= 2 ? "poly-vance-lean" : "poly-vance-cold", hold: 1.15 }))) return true;
        return pen(n === 1 ? 8 : n === 2 ? 12 : 18, "«не помню» под датчиком");
      };
      // Вэнс замолкает: пульс ползёт вверх сам. Можно дышать.
      const quietBeat = async (ms) => {
        st.quiet = true;
        shot("poly-vance-cold", { push: "slow" });
        st.npcText = "";
        renderNpc();
        cue("poly.silence.start");
        await Promise.all([think(TH.quiet), wait(tok, ms * SLOW)]);
        st.quiet = false;
        st.thought = "";
        cue("poly.silence.end");
        renderMe();
        return !tok.dead && !finished;
      };

      // ── сценарий ──
      const main = async () => {
        cue("poly.start");
        await wait(tok, 700);
        if (tok.dead) return;
        if (!(await vance(VN.sit))) return;
        await action("Положить палец на датчик");
        if (tok.dead) return;
        // Кадр после ретуши: в свете лампы одна рука на датчике, Вэнс — силуэт в тени (исходник — poly-sensor.jpg).
        shot("poly-hand");
        cue("poly.sensor");
        Sound.sfx("ding");
        el(".rc-mon").hidden = false;
        st.monOn = true;
        st.bpm = 96;
        st.target = 112;
        trace = pulseTrace(el(".rc-trace"), () => st.bpm, { limit: LIMIT, onBeat: (b) => cue("pulse.beat", { bpm: Math.round(b), scene: "poly" }) });
        await wait(tok, 1700);
        if (tok.dead) return;
        if (!(await vance(VN.nervous, { shot: "poly-vance-calm", hold: 1.1 }))) return;
        think(TH.sit);
        cue("poly.breath.tutorial");
        // После «школы пульса» в лифте хватает одного ровного выдоха.
        await breatheUntil(f.rbPulseSchool ? 1 : 2);
        if (tok.dead) return;
        st.target = Math.min(st.target, 88);
        st.mode = "idle";
        st.thought = "";
        renderMe();
        if (!(await vance(VN.baseline))) return;
        let r = null;

        // Кофе. Вэнс «вспоминает» твой заказ с ошибкой: первая проверка, знаешь ли ты себя.
        cue("poly.coffee");
        if (!(await vance(VN.coffee, { shot: "poly-vance-smile", hold: 1.1 }))) return;
        r = await choose([
          { id: "agree", en: ME.coffeeYes, ru: K.ruLine(ME.coffeeYes), kind: "agree", bump: 4 },
          { id: "fix", en: ME.coffeeBlack, ru: K.ruLine(ME.coffeeBlack), kind: "fix", bump: 4 },
          { id: "none", en: ME.coffeeNo, ru: K.ruLine(ME.coffeeNo), kind: "dodge", tag: "Отказаться", bump: 2 }
        ], TH.coffee);
        if (tok.dead || finished) return;
        f.rbCoffee = r.o.id === "fix" ? "black" : r.o.id === "agree" ? "cream" : "none";
        if (r.o.id === "agree") {
          if (!(await vance(VN.coffeeAgree, { shot: "poly-vance-lean", hold: 1.2 }))) return;
          if (pen(12, "согласился на кофе, который никогда не пил")) return failOut();
          score(false, r.viaVoice);
        } else if (r.o.id === "fix") {
          if (!(await vance(VN.coffeeFix, { shot: "poly-vance-read" }))) return;
          score(true, r.viaVoice);
        } else if (!(await vance(VN.coffeeNone, { shot: "poly-vance-read" }))) return;

        if (!(await vance(VN.rule, { shot: "poly-vance-calm", hold: 1.2 }))) return;

        // Быстрые вопросы: да или нет.
        if (!(await vance(VN.quick, { shot: "poly-vance-read" }))) return;
        const series = [
          { q: VN.qTuesday, right: "yes", ans: YN.plain },
          { q: VN.qNervous, right: "yes", nervous: true, ans: YN.nervous },
          { q: VN.qFamily, right: "no", neg: "family", ans: YN.family },
          { q: VN.qName, right: "yes", name: true, ans: YN.name }
        ];
        let nameOver = false;
        for (const s of series) {
          let line = s.q, done = false, missed = false;
          if (s.name) {
            // На имени пульс подскакивает сам. Круг дыхания открыт: успеешь выдохнуть до ответа — машина промолчит.
            st.target = Math.min(st.target, 90) + 28;
            st.bpm += (st.target - st.bpm) * 0.7;
            cue("poly.name");
          }
          while (!done) {
            if (!(await vance(line, { shot: s.name ? "poly-vance-cold" : "poly-vance-read", push: s.name ? "slow" : undefined }))) return;
            if (s.name) st.thought = TH.name;
            const a = await rapid(s.ans, { live: !!s.name });
            if (tok.dead || finished) return;
            const over = st.rapidOver;
            st.mode = "idle";
            st.thought = "";
            renderMe();
            if (s.nervous) {
              // Здесь правда — «да»: пульс у обоих перед глазами. «Нет» машина слышит как ложь.
              if (a === "yes") {
                if (!(await vance(VN.qNervousYes, { shot: "poly-vance-calm" }))) return;
              } else {
                missed = true;
                bump(10);
                if (!(await vance(VN.qNervousNo, { shot: "poly-vance-lean" }))) return;
                if (pen(5, "сказал «не нервничаю» с пульсом на экране")) return failOut();
              }
              done = true;
              break;
            }
            if (a === s.right) {
              if (s.name) { nameOver = over; if (over) missed = true; }
              done = true;
              break;
            }
            missed = true;
            if (s.neg === "family") {
              if (!(await vance(VN.qFamilyWrong, { shot: "poly-vance-lean" }))) return;
              await think(TH.negFam);
              if (tok.dead) return;
              if (pen(8, "ответил «да» на вопрос с отрицанием")) return failOut();
              line = VN.qFamilyStraight;
            } else if (s.name) {
              if (!(await vance(VN.qNameNo, { shot: "poly-vance-eyes", push: "slow" }))) return;
              if (pen(20, "сказал, что тебя зовут не Алекс Фрост")) return failOut();
              line = s.q;
            } else {
              if (!(await vance(VN.timeout))) return;
              if (pen(6, "ошибся на контрольном вопросе")) return failOut();
              line = s.q;
            }
          }
          score(!missed, false);
        }
        if (nameOver) {
          markSpike(st.bpm);
          if (!(await vance(VN.nameSpike, { shot: "poly-vance-read", hold: 1.2 }))) return;
          if (pen(8, "скачок пульса на собственном имени")) return failOut();
        } else {
          cue("poly.name.calm");
          if (!(await vance(VN.nameCalm, { shot: "poly-vance-eyes", push: "slow", hold: 1.2 }))) return;
        }
        st.target = Math.min(st.target, 96);

        // Лекарства. Вопрос звучит, только если блистер дошёл до Вэнса: без улики спрашивать ему не о чем.
        const blisterKnown = f.rbBlister === "logged" || f.rbBlister === "found";
        if (blisterKnown) {
          if (!(await vance(VN.medBlister, { shot: "poly-vance-read", hold: 1.15 }))) return;
          bump(16);
          if (!(await vance(VN.med, { shot: "poly-vance-calm" }))) return;
          r = await choose([
            { id: "no", en: ME.medNo, ru: K.ruLine(ME.medNo), kind: "half", bump: 9 },
            { id: "clinic", en: ME.medClinic, ru: K.ruLine(ME.medClinic), kind: "half", bump: 6 },
            { id: "forgot", en: ME.medForgot, ru: K.ruLine(ME.medForgot), kind: "forgot", bump: 0 }
          ]);
          if (tok.dead || finished) return;
          if (r.o.id === "forgot") {
            if (await forgot()) return failOut();
            score(false, r.viaVoice);
          } else {
            if (!(await vance(r.o.id === "no" ? VN.medNothingBlister : VN.medClinicBlister, { shot: "poly-vance-lean" }))) return;
            if (pen(r.o.id === "no" ? 10 : 6, "ответ не сошёлся с блистером из кармана")) return failOut();
            if (r.spike && pen(10, "скачок пульса на ответе")) return failOut();
            score(false, r.viaVoice);
          }
        }

        // Анкета на планшете: в одной строке чужой город. Подписать не глядя — значит согласиться с ним.
        if (!(await vance(VN.file, { shot: "poly-vance-read", hold: 1.1 }))) return;
        cue("poly.file", { on: true });
        const fileRes = await fileCheck();
        if (tok.dead || finished) return;
        cue("poly.file", { on: false, result: fileRes.how });
        f.rbFile = fileRes.how;
        if (fileRes.how === "fixed") {
          if (!(await vance(VN.fileFix, { shot: "poly-vance-calm" }))) return;
          score(!fileRes.missed, false);
        } else {
          if (!(await vance(VN.fileSigned, { shot: "poly-vance-lean", hold: 1.2 }))) return;
          if (pen(12, "подписал анкету с чужим городом")) return failOut();
          score(false, false);
        }

        // Он читает подписанное и молчит. Пульс ползёт сам — его можно сбивать.
        if (!(await quietBeat(4200))) return;

        // Чек: что знает Вэнс, зависит от поста охраны.
        const rc = f.rbReceipt || "logged";
        if (rc === "ditched") {
          bump(9);
          if (!(await vance(VN.meet, { shot: "poly-vance-calm" }))) return;
          r = await choose([
            { id: "alone", en: ME.alone, ru: K.ruLine(ME.alone), kind: "lie", bump: 18 },
            { id: "forgot", en: ME.meetForgot, ru: K.ruLine(ME.meetForgot), kind: "forgot", bump: 0 },
            { id: "why", en: ME.meetWhy, ru: K.ruLine(ME.meetWhy), kind: "dodge", bump: 8 }
          ]);
          if (tok.dead || finished) return;
          if (r.o.id === "alone") {
            if (!(await vance(r.spike ? VN.meetAloneSpike : VN.meetAlone, { shot: r.spike ? "poly-vance-read" : "poly-vance-calm" }))) return;
            if (r.spike && pen(12, "скачок пульса на ответе")) return failOut();
            score(!r.spike, r.viaVoice);
          } else if (r.o.id === "forgot") {
            if (await forgot()) return failOut();
            score(false, r.viaVoice);
          } else {
            if (!(await vance(VN.meetWhy, { shot: "poly-vance-cold" }))) return;
            if (pen(6, "ответил вопросом на вопрос")) return failOut();
            score(false, r.viaVoice);
          }
        } else {
          if (rc === "found") {
            if (!(await vance(VN.rcFound, { shot: "poly-vance-cold" }))) return;
            if (pen(6, "вещь, которую ты прятал от охраны")) return failOut();
          }
          bump(10);
          if (!(await vance(VN.rcAsk, { shot: "poly-vance-read", hold: 1.15 }))) return;
          const story = f.rbReceiptStory || "";
          r = await choose([
            { id: "both", en: ME.both, ru: K.ruLine(ME.both), kind: "lie", bump: 18 },
            { id: "friend", en: ME.friend, ru: K.ruLine(ME.friend), kind: "lie", bump: 22 },
            { id: "forgot", en: ME.rcForgot, ru: K.ruLine(ME.rcForgot), kind: "forgot", bump: 0 }
          ]);
          if (tok.dead || finished) return;
          if (r.o.id === "both") {
            const contra = story === "forgot";
            if (!(await vance(contra ? VN.rcBothContra : VN.rcBoth, { shot: contra ? "poly-vance-lean" : "poly-vance-calm" }))) return;
            if (contra && pen(10, "сказал Вэнсу не то, что Коулу")) return failOut();
            if (r.spike && pen(12, "скачок пульса на ответе")) return failOut();
            score(!contra && !r.spike, r.viaVoice);
          } else if (r.o.id === "friend") {
            if (r.spike && pen(12, "скачок пульса на ответе")) return failOut();
            if (!(await vance(VN.rcFriend, { shot: "poly-vance-lean" }))) return;
            const r2 = await choose([
              { id: "noname", en: ME.noName, ru: K.ruLine(ME.noName), kind: "dodge", bump: 6 },
              { id: "mike", en: ME.mike, ru: K.ruLine(ME.mike), kind: "lie", bump: 16 }
            ]);
            if (tok.dead || finished) return;
            if (r2.o.id === "noname") {
              if (!(await vance(VN.rcNoName, { shot: "poly-vance-cold" }))) return;
              if (pen(12, "отказался назвать, с кем пил кофе")) return failOut();
            } else {
              f.rbInventedFriend = true;
              if (!(await vance(VN.rcMike, { shot: "poly-vance-smile" }))) return;
              if (pen(r2.spike ? 14 : 6, "выдуманный друг, которого проверят")) return failOut();
            }
            score(false, r.viaVoice);
          } else {
            if (story && story !== "forgot") {
              if (!(await vance(VN.rcContra, { shot: "poly-vance-lean" }))) return;
              if (pen(8, "сказал Вэнсу не то, что Коулу")) return failOut();
            }
            if (await forgot()) return failOut();
            score(false, r.viaVoice);
          }
        }

        // Языки.
        let langDone = false, askedWhy = false;
        bump(20);
        if (!(await vance(VN.lang, { shot: "poly-vance-calm", push: "slow", hold: 1.1 }))) return;
        while (!langDone) {
          const opts = [
            { id: "deny", en: ME.onlyEnglish, ru: K.ruLine(ME.onlyEnglish), kind: "lie", bump: 24 },
            { id: "little", en: ME.aLittle, ru: K.ruLine(ME.aLittle), kind: "half", bump: 8 }
          ];
          if (!askedWhy) opts.push({ id: "why", en: ME.whyForm, ru: K.ruLine(ME.whyForm), kind: "dodge", bump: 6 });
          r = await choose(opts, askedWhy ? "" : TH.lang);
          if (tok.dead || finished) return;
          if (r.o.id === "why") {
            askedWhy = true;
            if (!(await vance(VN.langWhy, { shot: "poly-vance-cold" }))) return;
            if (pen(8, "ушёл от вопроса о языках")) return failOut();
            continue;
          }
          langDone = true;
          if (r.o.id === "deny") {
            f.rbLang = "deny";
            if (!(await vance(r.spike ? VN.langOnlySpike : VN.langOnly, { shot: r.spike ? "poly-vance-eyes" : "poly-vance-read", push: r.spike ? "slow" : undefined, hold: r.spike ? 1.25 : 1 }))) return;
            if (r.spike && pen(16, "скачок пульса на вопросе о языках")) return failOut();
            score(!r.spike, r.viaVoice);
          } else {
            if (r.spike && pen(10, "скачок пульса на ответе")) return failOut();
            if (!(await vance(VN.langSay, { shot: "poly-vance-eyes", push: "slow", hold: 1.2 }))) return;
            bump(8);
            const r2 = await choose([
              { id: "toast", en: ME.toast, ru: K.ruLine(ME.toast), kind: "half", bump: 6 },
              { id: "fluent", en: FLUENT, ru: "чистый русский, без акцента", kind: "truth", bump: 0 },
              { id: "poor", en: ME.poor, ru: K.ruLine(ME.poor), kind: "half", bump: 4 }
            ]);
            if (tok.dead || finished) return;
            if (r2.o.id === "fluent") {
              f.rbLang = "fluent";
              cue("poly.silence.start");
              await wait(tok, 1800);
              cue("poly.silence.end");
              if (tok.dead) return;
              if (!(await vance(VN.langFluent, { shot: "poly-vance-cold", hold: 1.2 }))) return;
              if (pen(24, "заговорил по-русски без акцента при контрразведчике")) return failOut();
              score(false, r.viaVoice);
            } else {
              f.rbLang = "movies";
              if (!(await vance(r2.o.id === "toast" ? VN.langMovie : VN.langPoor, { shot: "poly-vance-smile" }))) return;
              if (pen(r2.o.id === "toast" ? 4 : 3, "признал русский язык перед Вэнсом")) return failOut();
              score(true, r.viaVoice);
            }
          }
        }

        // Рефлекс. Вэнс вдруг говорит по-русски: понять можно, показать, что понял, — нельзя.
        // Если игрок сам заговорил по-русски без акцента, ловить уже нечего.
        if (f.rbLang !== "fluent") {
          shot("poly-vance-read");
          st.npcText = "";
          renderNpc();
          await wait(tok, 1500);
          if (tok.dead || finished) return;
          if (!(await vanceRu(VN.shoelace))) return;
          st.target = Math.min(st.target, 92) + 22;
          st.bpm += (st.target - st.bpm) * 0.6;
          r = await choose([
            { id: "look", en: LOOK_DOWN, ru: "действие, без слов", kind: "reflex", bump: 0 },
            { id: "catch", en: ME.catchIt, ru: K.ruLine(ME.catchIt), kind: "lie", bump: 6 },
            { id: "isru", en: ME.isRu, ru: K.ruLine(ME.isRu), kind: "half", bump: 6 }
          ], TH.reflex);
          if (tok.dead || finished) return;
          if (r.o.id === "look") {
            f.rbReflex = "caught";
            cue("poly.silence.start");
            await wait(tok, 1500);
            cue("poly.silence.end");
            if (tok.dead) return;
            if (!(await vance(VN.reflexCaught, { shot: "poly-vance-eyes", push: "slow", hold: 1.3 }))) return;
            await Promise.all([think(TH.reflexCaught), wait(tok, 1800)]);
            if (tok.dead) return;
            if (pen(24, "понял русскую фразу и показал это")) return failOut();
            score(false, r.viaVoice);
          } else if (r.o.id === "catch") {
            if (r.spike) {
              f.rbReflex = "spike";
              if (!(await vance(VN.reflexSpike, { shot: "poly-vance-eyes", push: "slow", hold: 1.25 }))) return;
              if (pen(12, "пульс выдал, что ты понял русскую фразу")) return failOut();
            } else {
              f.rbReflex = "clean";
              if (!(await vance(VN.reflexClean, { shot: "poly-vance-read" }))) return;
            }
            score(!r.spike, r.viaVoice);
          } else {
            f.rbReflex = "heard";
            const denied = f.rbLang === "deny";
            if (!(await vance(denied ? VN.reflexHeardDeny : VN.reflexHeardMovie, { shot: denied ? "poly-vance-lean" : "poly-vance-smile" }))) return;
            if (denied && pen(8, "узнал русский на слух после «только английский»")) return failOut();
            if (r.spike && pen(10, "скачок пульса на ответе")) return failOut();
            score(!denied && !r.spike, r.viaVoice);
          }
          st.thought = "";
          renderMe();
        }

        // Главный вопрос.
        cue("poly.vacuum.start");
        if (!(await vance(VN.mainPre, { shot: "poly-vance-cold", push: "slow", hold: 1.3 }))) return;
        await wait(tok, 1200);
        if (tok.dead) return;
        if (!(await vance(VN.mainAsk, { shot: "poly-vance-eyes", push: "slow", hold: 1.25 }))) return;
        let mainDone = false;
        const used = new Set();
        while (!mainDone) {
          const opts = [{ id: "no", en: ME.no, ru: K.ruLine(ME.no), kind: "open", bump: 0 }];
          if (!used.has("dontknow")) opts.push({ id: "dontknow", en: ME.dontKnow, ru: K.ruLine(ME.dontKnow), kind: "forgot", tag: "Не знаю", bump: 0 });
          if (!used.has("think")) opts.push({ id: "think", en: ME.think, ru: K.ruLine(ME.think), kind: "dodge", bump: 6 });
          r = await choose(opts, used.size ? "" : TH.main);
          if (tok.dead || finished) return;
          used.add(r.o.id);
          if (r.o.id === "dontknow") {
            if (!(await vance(VN.mainDontKnow, { shot: "poly-vance-lean", hold: 1.2 }))) return;
            if (pen(30, "не знаешь, взламывал ли ты сервер")) return failOut();
          } else if (r.o.id === "think") {
            if (!(await vance(VN.mainThink, { shot: "poly-vance-cold" }))) return;
            if (pen(8, "ушёл от главного вопроса")) return failOut();
          } else mainDone = true;
        }
        // Пульс сам опускается до 72 и стоит.
        st.target = 72;
        shot("poly-vance-read", { push: "slow" });
        st.npcText = "";
        renderNpc();
        cue("poly.flat");
        await wait(tok, 3200);
        if (tok.dead) return;
        st.bpm = 72;
        if (!(await vance(VN.flat, { hold: 1.4 }))) return;
        score(used.size === 1, r.viaVoice);
        await Promise.all([think(TH.flat), wait(tok, 2600)]);
        if (tok.dead) return;
        cue("poly.vacuum.end");

        // Вердикт и задание.
        const flagged = (state.heat || 0) >= 45 || st.spikes >= 2 || st.forgot >= 2;
        f.rbPolyFlagged = flagged;
        st.thought = "";
        renderMe();
        if (!(await vance(flagged ? VN.flagged : VN.clean, { shot: flagged ? "poly-vance-cold" : "poly-vance-smile", hold: 1.15 }))) return;
        if (!(await vance(VN.task1, { shot: "poly-vance-calm" }))) return;
        if (!(await vance(VN.task2, { shot: "poly-vance-eyes", push: "slow", hold: 1.15 }))) return;
        if (!(await vance(VN.task3, { shot: "poly-vance-calm" }))) return;

        // Укол на выходе. Игрок сам тянется снять датчик — и Вэнс его останавливает.
        st.npcText = "";
        renderNpc();
        await action("Снять датчик");
        if (tok.dead || finished) return;
        if (!(await vance(VN.done, { shot: "poly-vance-read" }))) return;
        cue("poly.sting");
        await wait(tok, 520);
        if (tok.dead || finished) return;
        const docNote = (state.flags && state.flags.rbNote) || {};
        const stingLine = docNote.fluent && docNote.someone ? VN.stingBoth : docNote.fluent ? VN.stingFluent : docNote.someone ? VN.stingSomeone : VN.sting;
        if (!(await vance(stingLine, { shot: "poly-vance-calm", push: "slow", hold: 1.3 }))) return;
        st.target = 126;
        st.bpm += 22;
        flash("bad");
        Clues.add("millerWitness", true);
        cue("poly.spike", { peak: 126 });
        shot("poly-vance-read");
        await Promise.all([think(TH.sting), wait(tok, 2200)]);
        if (tok.dead) return;
        if (!(await vance(VN.relax, { shot: "poly-vance-smile", hold: 1.2 }))) return;
        if (!(await vance(VN.rest, { shot: "poly-vance-calm", push: "slow", hold: 1.3 }))) return;

        f.rbPolygraphPassed = true;
        Clues.add("polygraphCleared");
        Dossier.set("vance", "role", "Директор безопасности Rubicon, бывший контрразведчик");
        Dossier.set("vance", "note", flagged ? "Допуск оставил, но моим мелочам не поверил" : "Считает меня единственным чистым; ждёт ответ к пятнице");
        Notes.add({ kind: "heard", src: "talk", time: "09:20", text: "Полиграф у Вэнса. На вопросе о взломе пульс стоял на 72. Допуск к Главному ядру остался только у меня; комиссия из Вашингтона — в пятницу. Вэнс: «камеры ничего не видели», найти, как они вошли. На выходе: доктор Миллер рассказал ему, что я разговариваю во сне, и что запись пропала." });
        Store.save();
        st.thought = "";
        await action("Снять датчик и выйти");
        if (tok.dead || finished) return;
        finished = true;
        cleanup();
        Voice.stop();
        resolve();
      };

      // ── ввод ──
      const curOptTexts = () => (st.mode === "choose" && st.opts && !st.locked ? st.opts.map((o) => o.en) : st.mode === "rapid" && st.rapid ? [st.rapid.ans.yes[0], st.rapid.ans.no[0]] : []);
      vp = voicePick(tok, host, curOptTexts, (i, v) => {
        if (st.mode === "rapid") answerRapid(i === 0 ? "yes" : "no");
        else pickOpt(i, v);
      });

      function onKey(e) {
        if (tok.dead || finished || Game.paused || !$("#modal").hidden) return;
        const a = document.activeElement;
        if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
        if (e.code === "KeyB") { if (!e.repeat) startBreath(); return; }
        if (st.mode === "rapid") {
          if (e.key === "1" || e.key === "ArrowLeft") { e.preventDefault(); answerRapid("yes"); }
          else if (e.key === "2" || e.key === "ArrowRight") { e.preventDefault(); answerRapid("no"); }
          return;
        }
        if (st.mode === "choose" && /^[1-3]$/.test(e.key)) { e.preventDefault(); pickOpt(Number(e.key) - 1, false); return; }
        if (st.mode === "file" && /^[1-4]$/.test(e.key)) { e.preventDefault(); fileTap(FILE_ROWS[Number(e.key) - 1].id); return; }
        if (st.mode === "action" && e.key === "Enter") { e.preventDefault(); doAction(); }
      }
      function onKeyUp(e) { if (e.code === "KeyB") releaseBreath(); }
      window.addEventListener("keydown", onKey);
      window.addEventListener("keyup", onKeyUp);

      host.onclick = (e) => {
        if (tok.dead || finished) return;
        if (e.target.closest(".w")) return;
        if (e.target.closest("[data-breath]")) return;
        const act = e.target.closest("[data-act]");
        if (act) {
          const a = act.dataset.act;
          if (a === "tr") { st.tr = !st.tr; renderNpc(); }
          else if (a === "optTr") { st.optTr = !st.optTr; renderMe(); }
          else if (a === "again" && st.npcText && !st.speaking) Voice.say(st.npcText, { who: "vance" });
          else if (a === "slow" && st.npcText && !st.speaking) Voice.say(st.npcText, { who: "vance", rate: 0.8 });
          else if (a === "mic" && vp) { vp.toggle(); setTimeout(renderMe, 60); }
          else if (a === "action") doAction();
          return;
        }
        const fb = e.target.closest("[data-file]");
        if (fb) { if (!fb.disabled) fileTap(fb.dataset.file); return; }
        const yn = e.target.closest("[data-yn]");
        if (yn) { answerRapid(yn.dataset.yn); return; }
        const opt = e.target.closest("[data-opt]");
        if (opt) pickOpt(Number(opt.dataset.opt), false);
      };

      render();
      iv = setInterval(tick, 80);
      main();
    });
  };
})();
