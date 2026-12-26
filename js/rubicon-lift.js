// Глава 1 «Чужой голос», сцена 4: лифт с Кевином — «школа пульса».
// Кевин только что провалил полиграф и за шесть этажей учит тебя его проходить. Про вчерашний вечер здесь не спрашивают:
//   1) «тест на сотрясение»: три факта о тебе, один выдуман — его надо поймать;
//   2) история со степлером: машина ловит не ложь, а страх;
//   3) часы Кевина на твоём запястье: врёшь по его просьбе и видишь скачок, потом сбиваешь пульс выдохом;
//   4) на собственном имени пульс прыгает сильнее, чем на вранье, — это крючок к полиграфу;
//   5) ты за Вэнса: вопросы Кевину и его пульс;
//   6) главное правило: никогда не говорить Вэнсу «I don't remember».
// Всё, что Кевин рассказал о тебе, потом проверяет Вэнс (js/rubicon-poly.js): кофе, город, вопрос с «…, do you?».
// Отсчётов времени нет. Прежний лифт («собери факты вчерашнего вечера») остался в js/rubicon.js: адрес ?lift=old.
// Подключается после js/rubicon-ch1.js. Звука здесь нет: только готовые Sound.sfx и точки RubCue (story/05-zvuk-glava1-tz.txt).

(() => {
  if (typeof RubiconPlay === "undefined" || !window.RubStage) return;
  const { K, cue, E, P, M, wait, speak, thinkAloud, pulseTrace, voicePick } = RubStage;

  // Фразы и улика нужны и полиграфу, поэтому регистрируются при любом варианте лифта.
  K.PHRASES.push(
    { id: "usual", en: "The usual.", ru: "Как обычно.", use: "Короткий ответ вместо «не помню»: подходит почти к любому бытовому вопросу.", any: ["the usual", "as always", "nothing special"] },
    { id: "black", en: "Black. No sugar.", ru: "Чёрный. Без сахара.", use: "Сказать, какой кофе ты пьёшь.", any: ["black no sugar", "no sugar"] },
    { id: "catch", en: "Sorry? I didn't catch that.", ru: "Простите? Я не расслышал.", use: "Переспросить — или сделать вид, что не понял.", any: ["didnt catch that", "did not catch that"] }
  );
  K.CLUES.kevinSchool = { ru: "Кевин Брукс в лифте: полиграф ловит не ложь, а страх, — перед ответом надо выдохнуть. Вэнсу нельзя говорить «я не помню» и нельзя выдумывать детали. И ещё: на вранье про дождь мой пульс подскочил, а на собственном имени — подскочил сильнее." };

  if (/[?&]lift=old\b/.test(location.search)) return;

  Object.assign(K.glossary, {
    alive: "живой", "you're alive": "ты живой", "hit your head": "ударился головой", "quick test": "быстрый тест", fake: "выдумка, подделка",
    "catch it": "поймай его", lasagna: "лазанья", wife: "жена", "brain works": "голова работает", single: "холост, одинок", "still single": "всё ещё холост",
    dude: "чувак", printed: "напечатан", mug: "кружка", "coffee mug": "кофейная кружка", "every morning": "каждое утро", "you live alone": "ты живёшь один",
    hacked: "взломал", "test server": "тестовый сервер", "from inside": "изнутри", testing: "проверяет", lead: "ведущий инженер", "every lead": "каждого ведущего",
    failed: "провалил, не прошёл", "i just failed": "я только что провалился", "coffee machine": "кофемашина", fix: "починить", "took anything": "что-нибудь брал",
    "hit one-thirty": "подскочил до ста тридцати", "one-thirty": "сто тридцать (130)", stapler: "степлер", "catch lies": "ловить ложь", catches: "ловит", fear: "страх",
    "you're next": "ты следующий", wrist: "запястье", "pulse school": "школа пульса", "you lie": "ты врёшь", "short answers": "короткие ответы",
    raining: "идёт дождь", outside: "на улице", elevator: "лифт", "going down": "едет вниз", holding: "держу", jump: "скачок", "the watch": "часы (наручные)",
    "caught you": "поймали тебя", "one-ten": "сто десять (110)", beeps: "пищит", "terrible liar": "ужасный лжец", proud: "горжусь", "i'm proud of you": "я тобой горжусь",
    trick: "фокус, приём", "breathe in": "вдохни", "breathe out": "выдохни", "under the line": "ниже черты", "beat him": "победить его", "last one": "последний",
    "tell the truth": "скажи правду", huge: "огромный", "your own name": "твоё собственное имя", "must be": "наверное, должно быть", "very funny": "очень смешно",
    flat: "ровный", "it's flat": "линия ровная", "ask me anything": "спрашивай что угодно", swear: "клянусь", "it jumps anyway": "он всё равно скачет",
    anyway: "всё равно", "love him": "обожаю его", "best boss ever": "лучший начальник на свете", broken: "сломан", trap: "ловушка", favorite: "любимый",
    "at the end": "в конце", means: "значит", "my floor": "мой этаж", "last rule": "последнее правило", "the big one": "главное", "i'm hiding it": "я это скрываю",
    hears: "слышит", "try it": "попробуй", lunch: "обед", yesterday: "вчера", bzzt: "бззз (звук зуммера)", "badge gone": "пропуска нет", "try again": "ещё раз",
    pineapple: "ананас", details: "детали", invent: "выдумывать", "don't invent them": "не выдумывай их", perfect: "идеально", boring: "скучный",
    "true for everybody": "верно для кого угодно", "the usual": "как обычно", "as always": "как всегда", "nothing special": "ничего особенного",
    "best friends": "лучшие друзья", "be boring": "будь скучным", pizza: "пицца", "how": "как", "did you do it": "это сделал ты"
  });

  const KV = {
    hi: E("kevin", "Alex! You're alive!", "Алекс! Живой!", "радостно, на выдохе: он правда волновался"),
    test: E("kevin", "They said you hit your head. Quick test, boss.", "Сказали, ты ударился головой. Быстрый тест, босс.", "заботливо и шутливо сразу, быстро"),
    three: E("kevin", "Three things about you. One is fake. Catch it.", "Три факта о тебе. Один — выдумка. Поймай его.", "азартно, как ведущий викторины; три коротких удара"),
    fCity: E("kevin", "You're from Columbus, Ohio.", "Ты из Колумбуса, штат Огайо.", "перечисляет ровно, не выдавая, где выдумка"),
    fCoffee: E("kevin", "You drink your coffee black. No sugar.", "Ты пьёшь чёрный кофе. Без сахара.", "тем же ровным тоном"),
    fWife: E("kevin", "Your wife makes great lasagna.", "Твоя жена готовит отличную лазанью.", "тем же ровным тоном, с честным лицом"),
    fakeOk: E("kevin", "Ha! Brain works. Still single. Still my boss.", "Ха! Голова работает. Всё ещё холост. Всё ещё мой босс.", "смеётся с облегчением; три короткие фразы"),
    fakeNoCity: E("kevin", "Dude. Columbus is printed on your coffee mug.", "Чувак. Колумбус написан у тебя на кружке.", "смех обрывается; медленно, настороженно"),
    fakeNoCoffee: E("kevin", "Boss. Black coffee. Every morning. For two years.", "Босс. Чёрный кофе. Каждое утро. Два года.", "по одному слову, уже без улыбки"),
    fakeTell: E("kevin", "The fake one was the wife. You live alone. You okay?", "Выдумка — это жена. Ты живёшь один. Ты в порядке?", "тише, с тревогой; последний вопрос искренний"),

    hack: E("kevin", "Somebody hacked our test server last night. From inside.", "Ночью кто-то взломал наш тестовый сервер. Изнутри.", "улыбка гаснет; вполголоса, покосившись на камеру в углу лифта"),
    failed: E("kevin", "So Vance is testing every lead. I just failed.", "Теперь Вэнс проверяет каждого ведущего. Я только что провалился.", "«I just failed» — с нервным смешком"),
    notMe: E("kevin", "Me? I can't even fix the coffee machine.", "Я? Я даже кофемашину починить не могу.", "искренне обижен, комично"),
    asked: E("kevin", "He asked if I ever took anything from the building.", "Он спросил, выносил ли я когда-нибудь что-то из здания.", "пересказывает вопрос тихим ровным голосом Вэнса"),
    stapler: E("kevin", "My pulse hit one-thirty. Over one red stapler.", "Пульс подскочил до ста тридцати. Из-за одного красного степлера.", "с комическим отчаянием; пауза перед «Over one red stapler»"),
    fear: E("kevin", "The machine doesn't catch lies. It catches fear.", "Машина ловит не ложь. Она ловит страх.", "серьёзно, раздельно: главная мысль сцены"),
    wrist: E("kevin", "You're next. Give me your wrist.", "Ты следующий. Давай запястье.", "деловито; снимает с руки часы"),

    school: E("kevin", "Pulse school. I ask, you lie. Short answers.", "Школа пульса. Я спрашиваю — ты врёшь. Коротко.", "бодро, тренерским тоном"),
    qRain: E("kevin", "Is it raining outside?", "На улице идёт дождь?", "чётко, как экзаменатор"),
    qDown: E("kevin", "Is this elevator going down?", "Этот лифт едет вниз?", "чётко, с хитрой улыбкой"),
    qCup: E("kevin", "Am I holding a coffee?", "У меня в руке кофе?", "чётко, приподняв стакан"),
    truthSlip: E("kevin", "That's true, boss. I said lie.", "Это правда, босс. А я сказал — ври.", "со смешком, терпеливо"),
    jump1: E("kevin", "See that jump? Over one-ten, Vance's machine beeps.", "Видел скачок? Выше ста десяти — и машина Вэнса пищит.", "торжествующе тычет пальцем в экран часов"),
    jump2: E("kevin", "Again! You're a terrible liar. I'm proud of you.", "Опять! Врать ты не умеешь совсем. Горжусь тобой.", "смеётся; «I'm proud of you» — тепло"),
    trick: E("kevin", "Now the trick. Breathe in slow. Breathe out. Then lie.", "Теперь фокус. Медленный вдох. Выдох. И только потом ври.", "тише и медленнее; сам показывает вдох и выдох"),
    under: E("kevin", "Under the line! That's how you beat him.", "Ниже черты! Вот так его и проходят.", "победно, но шёпотом"),
    lastOne: E("kevin", "Last one. Easy. Tell the truth this time.", "Последний. Лёгкий. В этот раз скажи правду.", "расслабленно, уже почти не глядя на часы"),
    qName: E("kevin", "Is your name Alex Frost?", "Тебя зовут Алекс Фрост?", "буднично, с улыбкой: для него это шутка"),
    flatNo: E("kevin", "Very funny. Wait. No jump? You lied, and it's flat.", "Очень смешно. Стоп. Скачка нет? Ты соврал — а линия ровная.", "сначала хмыкает, потом осекается и смотрит на часы"),
    nowTruth: E("kevin", "Okay. Now the truth.", "Ладно. Теперь правду.", "коротко, не сводя глаз с часов"),
    whoa: E("kevin", "Whoa. That's a huge jump. On your own name?", "Ого. Вот это скачок. На собственном имени?", "смех пропал; искренне озадачен, смотрит то на часы, то на тебя"),
    concussion: E("kevin", "Must be the concussion. Breathe out before Vance asks you that.", "Наверное, сотрясение. Выдохни, прежде чем Вэнс спросит об этом.", "сам себя уговаривает, потом по-деловому"),

    swap: E("kevin", "My watch back. Now you be Vance. Ask me anything.", "Часы — обратно. Теперь ты Вэнс. Спрашивай что хочешь.", "оживляясь: игра продолжается"),
    aHack: E("kevin", "No! I swear!", "Нет! Клянусь!", "слишком быстро и слишком громко"),
    aHack2: E("kevin", "See? I didn't do it. It jumps anyway. That's how I failed.", "Видишь? Я этого не делал. А он всё равно скачет. Так я и провалился.", "тычет в часы; горько и весело сразу"),
    aBoss: E("kevin", "Love him. Best boss ever.", "Обожаю. Лучший начальник на свете.", "с каменным лицом, глядя прямо на тебя"),
    aBoss2: E("kevin", "This watch is broken.", "Эти часы сломаны.", "после паузы, не моргнув"),
    aStapler: E("kevin", "Yes! I mean no! No, I didn't!", "Да! То есть нет! Нет, не брал!", "паника, слова наскакивают друг на друга"),
    aStapler2: E("kevin", "That \"did you\" at the end is his favorite trap. \"No\" means \"I didn't\".", "Это «did you» в конце — его любимая ловушка. «No» значит «не брал».", "выдыхает; объясняет медленно, как правило"),

    floor7: E("kevin", "My floor. Last rule. The big one.", "Мой этаж. Последнее правило. Главное.", "двери открылись; придерживает их рукой, впервые совсем серьёзен"),
    never: E("kevin", "Never tell Vance \"I don't remember.\" He hears \"I'm hiding it.\"", "Никогда не говори Вэнсу «я не помню». Он слышит «я это скрываю».", "медленно, глядя в глаза; фразы в кавычках выделяет голосом"),
    lunch: E("kevin", "Try it. What did you have for lunch yesterday?", "Попробуй. Что ты вчера ел на обед?", "снова тренер; вопрос — быстро, как Вэнс"),
    bzzt: E("kevin", "Bzzt! Badge gone. Try again.", "Бззз! Пропуска нет. Ещё раз.", "изображает зуммер, весело"),
    pineapple: E("kevin", "You hate pineapple. He checks details. Don't invent them.", "Ты ненавидишь ананасы. Он проверяет детали. Не выдумывай их.", "морщится; потом серьёзно, загибая пальцы"),
    usual: E("kevin", "Perfect. Short, boring, and true for everybody.", "Идеально. Коротко, скучно — и подходит кому угодно.", "довольно, щёлкнув пальцами"),
    friends: E("kevin", "\"The usual.\" \"As always.\" \"Nothing special.\" Your new best friends.", "«Как обычно». «Как всегда». «Ничего особенного». Твои новые лучшие друзья.", "перечисляет с расстановкой; последняя фраза — с улыбкой"),
    bye: E("kevin", "Go. Breathe out. And boss — be boring.", "Иди. Выдохни. И, босс, — будь скучным.", "уже из коридора, вполоборота; тепло")
  };

  const ME = {
    dCity: P("I'm not from Columbus.", "Я не из Колумбуса."),
    dCoffee: P("I don't drink black coffee.", "Я не пью чёрный кофе."),
    dWife: P("I don't have a wife, Kevin.", "У меня нет жены, Кевин."),
    cover: P("Just a headache. Keep going.", "Просто голова болит. Продолжай."),
    how: P("You failed? How?", "Ты провалился? Как?"),
    didYou: P("Did you do it?", "Это сделал ты?"),
    qHack: P("Did you hack the test server?", "Это ты взломал тестовый сервер?"),
    qBoss: P("Do you like your boss?", "Тебе нравится твой начальник?"),
    qStapler: P("You didn't take the stapler, did you?", "Ты ведь не брал степлер?"),
    forgot: P("I don't remember.", "Я не помню."),
    theUsual: P("The usual.", "Как обычно."),
    pizza: P("Pizza. With pineapple.", "Пиццу. С ананасами.")
  };
  // Короткие ответы. Вторая строка — что ответ значит именно в этом вопросе.
  const YN = {
    rain: { yes: ["Yes, it is.", "да, идёт"], no: ["No, it isn't.", "нет, не идёт"] },
    down: { yes: ["Yes, it is.", "да, вниз"], no: ["No, it isn't.", "нет, не вниз"] },
    cup: { yes: ["Yes, you are.", "да, кофе"], no: ["No, you aren't.", "нет, не кофе"] },
    name: { yes: ["Yes, it is.", "да, это я"], no: ["No, it isn't.", "нет, не я"] }
  };

  const TH = {
    intro: M("Рыжий парень с кофе машет мне, как старому другу. Я вижу его первый раз в жизни.", "настороженно, про себя; вторая фраза суше"),
    name: M("Я сказал правду. А сердце решило, что я соврал.", "тихо, холодея; вторая фраза медленнее"),
    out: M("Вру про дождь — пульс скачет. Называю своё имя — скачет сильнее. Так что из этого враньё?", "медленно; последняя фраза почти шёпотом")
  };

  const LIMIT = 110;
  const FRAMES = {
    alexCalm: "art/rubicon/lift-alex-calm.jpg?v=1",
    alexTense: "art/rubicon/lift-alex-tense.jpg?v=1",
    kevinCalm: "art/rubicon/lift-kevin-calm.jpg?v=1",
    kevinHappy: "art/rubicon/lift-kevin-happy.jpg?v=1",
    kevinSus: "art/rubicon/lift-kevin-sus.jpg?v=1",
    rightEmpty: "art/rubicon/lift-right-empty.jpg?v=1"
  };
  const FLOORS = { 1: "ХОЛЛ", 7: "AI SECURITY", 8: "ДОСМОТР" };
  const BEATS = ["Тест на сотрясение", "Степлер", "Школа пульса", "Ты за Вэнса", "Главное правило"];

  if (typeof SCENES !== "undefined" && SCENES["r1-lift"]) {
    SCENES["r1-lift"].goal = "Кевин только что провалил полиграф. Узнай у него, как пройти свой";
    // Старое алиби «ушли в восемь» в разговорник больше не попадает.
    SCENES["r1-lift"].boot = () => {};
  }

  RubiconPlay.lift = function (sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const SLOW = level().sus < 1 ? 1.3 : 1;
      const C = 2 * Math.PI * 34;
      const st = {
        phase: "intro", floor: 1, moving: false, beat: -1,
        kMood: "calm", aMood: "calm", kHere: true, kSpeaking: false,
        kLines: [], kList: false, lastK: "", trK: false,
        mode: "idle", // idle | action | choose | yn | breathe
        plate: "", goal: "", thought: "", aLine: "", know: [],
        opts: null, optTr: false, pick: null, skip: "",
        yn: null, ynRes: null,
        action: null, actionRes: null,
        owner: "", bpm: 84, target: 84, settle: 84, relaxAt: 0,
        holding: false, holdT0: 0, fill: 0, breathGoal: 0, breathRes: null
      };
      let finished = false, trace = null, iv = 0, vp = null, lastTick = performance.now();
      Object.values(FRAMES).forEach((src) => { const im = new Image(); im.src = src; });

      host.innerHTML = `
        <section class="rbp-split-scene rl-scene">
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
          <div class="rl-watch" hidden>
            <i class="rl-strap t"></i>
            <div class="rl-watch-body">
              <div class="rl-watch-head"><i class="rl-dot"></i><span class="rl-watch-who">Твой пульс</span></div>
              <div class="rl-watch-main"><b class="rl-bpm">84</b><small>BPM</small></div>
              <canvas class="rl-trace"></canvas>
              <div class="rl-watch-foot"><span>черта</span><b>${LIMIT}</b></div>
            </div>
            <i class="rl-strap b"></i>
          </div>
          <div class="rbp-alex-pane"></div>
          <div class="rbp-kevin-pane"></div>
          <div class="rl-flash"></div>
        </section>`;
      const el = (s) => $(s, host);
      const dead = () => tok.dead || finished;
      const ru = (t) => K.ruLine(t) || "";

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
      const renderK = () => {
        const p = el(".rbp-kevin-pane");
        if (!p) return;
        if (st.phase === "intro") {
          p.innerHTML = `<div class="rbp-k-plate"><span class="rbp-kevin-spk"><b>KEVIN BROOKS</b></span><span class="rbp-k-line"></span><span class="rbp-k-sub">AI SECURITY · FL 7</span></div>
            <p class="rbp-kevin-note">Так написано у него на пропуске. Седьмой этаж — мой отдел. Он меня знает. Я его — нет.</p>`;
          return;
        }
        if (!st.kHere) {
          p.innerHTML = `<div class="rbp-k-plate"><span class="rbp-kevin-spk"><b>ЭТАЖ 07 ПРОЙДЕН</b></span><span class="rbp-k-line"></span></div>
            <p class="rbp-kevin-note">Кевин вышел на седьмом. Часы забрал, правила оставил.</p>`;
          return;
        }
        const L = st.kLines;
        const body = st.kList
          ? `<ol class="rl-facts">${L.map((l, i) => `<li><i>0${i + 1}</i><span class="rl-fact"><span class="english">${enHTML(l.text)}</span>${st.trK ? `<small>${esc(ru(l.text))}</small>` : ""}</span></li>`).join("")}</ol>`
          : L.length ? `<p class="rbp-kevin-en english">${enHTML(L[0].text)}</p>${st.trK ? `<p class="rbp-lift-ru">${esc(ru(L[0].text))}</p>` : ""}` : "";
        p.innerHTML = `<div class="rbp-k-plate">
            <span class="rbp-kevin-spk ${st.kSpeaking ? "is-speaking" : ""}"><span class="rb-eq" aria-hidden="true"><i></i><i></i><i></i></span><b>KEVIN</b></span>
            <span class="rbp-k-line"></span>
            ${L.length ? `<button type="button" class="rbp-ghost-ctl" data-act="again" title="Повторить реплику">Повтор</button>
            <button type="button" class="rbp-ghost-ctl" data-act="slow" title="Повторить медленнее">0.8×</button>
            <button type="button" class="rbp-ghost-ctl ${st.trK ? "on" : ""}" data-act="trK">RU ${st.trK ? "скрыть" : "перевод"}</button>` : ""}
          </div>${body}`;
      };

      const plateHTML = (name, ok) => `<div class="rbp-a-plate ${ok ? "is-ok" : ""}"><span class="rbp-a-name">${esc(name)}</span><span class="rbp-a-line"></span></div>`;
      const micHTML = () => (vp && vp.ok
        ? `<button type="button" class="rbp-ghost-mic ${vp.live ? "is-live" : ""}" data-act="mic">${vp.live ? "Слушаю… нажми ещё раз" : "Сказать вслух"}</button>` : "<span></span>");
      const renderA = () => {
        const p = el(".rbp-alex-pane");
        if (!p) return;
        const thought = st.thought ? `<p class="rbp-alex-thought rl-thought">${esc(st.thought)}</p>` : "";
        const goal = st.goal ? `<p class="rl-goal">${st.goal}</p>` : "";
        if (st.mode === "action") {
          p.innerHTML = `${plateHTML(st.plate || "ALEX FROST", st.phase === "outro")}${thought}${goal}
            <div class="rbp-a-foot"><button type="button" class="btn primary rbp-split-cta" data-act="action">${esc(st.action)}</button></div>`;
        } else if (st.mode === "choose" && st.opts) {
          p.innerHTML = `${plateHTML(st.plate || "ALEX · ТВОЙ ОТВЕТ")}${thought}${goal}
            <div class="rbp-split-choices">${st.opts.map((o, i) => `
              <div class="rbp-split-opt" data-pick="${i}" role="button" tabindex="0">
                <div class="rbp-split-opt-in">
                  <span class="rbp-opt-num">0${i + 1}</span>
                  <div class="rbp-split-obody"><span class="english">${enHTML(o.en)}</span>${st.optTr && o.ru ? `<small>${esc(o.ru)}</small>` : ""}</div>
                  <span class="rbp-opt-arr" title="Сказать эту фразу">▶</span>
                </div>
              </div>`).join("")}</div>
            <div class="rbp-a-foot">${micHTML()}
              ${st.skip ? `<button type="button" class="btn primary rbp-split-cta" data-act="skip">${esc(st.skip)}</button>` : ""}
              <button type="button" class="rbp-ghost-ctl ${st.optTr ? "on" : ""}" data-act="optTr">RU ${st.optTr ? "скрыть" : "перевод"}</button>
            </div>`;
        } else if (st.mode === "yn" && st.yn) {
          const a = st.yn;
          p.innerHTML = `${plateHTML(st.plate || "ALEX · ТВОЙ ОТВЕТ")}${thought}${goal}
            <div class="rc-yn rc-yn-full">
              <button type="button" class="rc-yn-btn" data-yn="yes"><b class="english">${esc(a.yes[0])}</b><em>${esc(a.yes[1])}</em><small>1 · ←</small></button>
              <button type="button" class="rc-yn-btn" data-yn="no"><b class="english">${esc(a.no[0])}</b><em>${esc(a.no[1])}</em><small>2 · →</small></button>
            </div>
            <div class="rbp-a-foot">${micHTML()}<span></span></div>`;
        } else if (st.mode === "breathe") {
          p.innerHTML = `${plateHTML("ALEX · СБЕЙ ПУЛЬС")}
            <div class="rc-breath rl-breath">
              <button type="button" class="rc-lung" data-breath aria-label="Удерживай, чтобы вдохнуть">
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <circle class="rc-ring-bg" cx="40" cy="40" r="34"></circle>
                  <circle class="rc-ring-zone" cx="40" cy="40" r="34"></circle>
                  <circle class="rc-ring-fill" cx="40" cy="40" r="34"></circle>
                </svg>
                <b class="rc-lung-bpm">${Math.round(st.bpm)}</b>
                <span class="rc-lung-txt">Дыши</span>
              </button>
              <div class="rc-breath-txt"><b>Удерживай — вдох</b><span>Отпусти, когда кольцо дойдёт до светлой метки, — выдох. Сбей пульс до <u>${st.breathGoal}</u>.${matchMedia("(pointer: fine)").matches ? " Клавиша B работает так же." : ""}</span></div>
            </div>`;
        } else {
          const said = st.aLine ? `<p class="rbp-alex-spoken english">${enHTML(st.aLine)}</p>` : "";
          const know = st.know.length ? `<div class="rl-know"><span>Знаю о себе</span>${st.know.map((k) => `<i title="${esc(k[1])}">${esc(k[0])}</i>`).join("")}</div>` : "";
          p.innerHTML = `${plateHTML("ALEX", !!st.aLine)}${said}${thought}${know}`;
        }
      };

      const sync = () => {
        const sce = el(".rbp-split-scene");
        if (!sce) return;
        sce.classList.toggle("is-moving", st.moving);
        sce.classList.toggle("is-empty", !st.kHere);
        sce.classList.toggle("is-tense", st.aMood === "tense");
        const aKey = st.aMood === "tense" ? "alexTense" : "alexCalm";
        const kKey = !st.kHere ? "rightEmpty" : st.kMood === "happy" ? "kevinHappy" : st.kMood === "sus" ? "kevinSus" : "kevinCalm";
        host.querySelectorAll(".rbp-split-img[data-side='left']").forEach((im) => im.classList.toggle("is-on", im.dataset.frame === aKey));
        host.querySelectorAll(".rbp-split-img[data-side='right']").forEach((im) => im.classList.toggle("is-on", im.dataset.frame === kKey));
        const num = el(".rbp-ticker-num");
        if (num) num.textContent = `${String(st.floor).padStart(2, "0")} / 08`;
        const lbl = el(".rbp-ticker-lbl");
        if (lbl) lbl.textContent = FLOORS[st.floor] || "ПОДЪЁМ";
        const dots = el(".rbp-ticker-dots");
        if (dots) dots.innerHTML = BEATS.map((t, i) => `<i class="${i < st.beat ? "is-done" : i === st.beat ? "is-cur" : ""}" title="${esc(t)}"></i>`).join("");
        const w = el(".rl-watch");
        if (w) {
          w.hidden = !st.owner;
          w.classList.toggle("is-alex", st.owner === "alex");
          w.classList.toggle("is-kevin", st.owner === "kevin");
          const who = el(".rl-watch-who");
          if (who) who.textContent = st.owner === "kevin" ? "Пульс Кевина" : "Твой пульс";
        }
      };
      const flash = (kind) => {
        const f = el(".rl-flash");
        if (!f) return;
        f.className = "rl-flash";
        void f.offsetWidth;
        f.className = "rl-flash is-" + kind;
      };

      // ── часы: пульс того, на ком они надеты ──
      const wear = (who, bpm) => {
        st.owner = who;
        st.bpm = bpm;
        st.target = bpm;
        st.settle = bpm;
        st.relaxAt = 0;
        sync();
        cue("lift.watch", { on: who || "off" });
        if (who && !trace) {
          const dot = el(".rl-dot");
          trace = pulseTrace(el(".rl-trace"), () => st.bpm, {
            limit: LIMIT,
            onBeat: (b) => {
              if (dot) { dot.classList.remove("is-beat"); void dot.offsetWidth; dot.classList.add("is-beat"); }
              cue("lift.pulse.beat", { bpm: Math.round(b), who: st.owner });
            }
          });
        }
      };
      const spike = (n, why) => {
        // Скачок считается от спокойного уровня, а не от ещё не осевшего прошлого пика: цифры не зависят от темпа игрока.
        const from = Math.min(st.bpm, st.settle);
        st.target = clamp(from + n, 60, 150);
        st.bpm = Math.max(st.bpm, from + n * 0.4);
        st.settle = clamp(from + 6, 66, 104);
        st.relaxAt = performance.now() + 2600;
        const w = el(".rl-watch");
        if (w) { w.classList.remove("is-buzz"); void w.offsetWidth; w.classList.add("is-buzz"); }
        const over = st.target > LIMIT;
        cue("lift.pulse.spike", { who: st.owner, peak: Math.round(st.target), over, why: why || "" });
        flash(over ? "bad" : "ok");
        Sound.sfx(over ? "pop" : "ok");
      };

      const tick = () => {
        if (dead()) return;
        const now = performance.now();
        const dt = Math.min(250, now - lastTick);
        lastTick = now;
        if (Game.paused) return;
        if (st.owner) {
          if (st.relaxAt && now > st.relaxAt && !st.holding) st.target += (st.settle - st.target) * Math.min(1, dt * 0.0014);
          st.bpm += (st.target - st.bpm) * Math.min(1, dt * 0.0032);
          const b = Math.round(st.bpm);
          const be = el(".rl-bpm");
          if (be && be.textContent !== String(b)) be.textContent = String(b);
          const w = el(".rl-watch");
          if (w) {
            w.classList.toggle("is-hot", b > LIMIT);
            w.classList.toggle("is-warm", b > LIMIT - 10 && b <= LIMIT);
          }
          const lb = el(".rc-lung-bpm");
          if (lb) {
            lb.textContent = String(b);
            lb.classList.toggle("is-amber", b > LIMIT - 10 && b <= LIMIT);
            lb.classList.toggle("is-red", b > LIMIT);
          }
        }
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

      // ── дыхание: то же управление, что потом на полиграфе ──
      const startBreath = () => {
        if (st.holding || st.mode !== "breathe" || dead()) return;
        st.holding = true;
        st.holdT0 = performance.now();
        st.fill = 0;
        cue("breath.in");
      };
      const breathMsg = (t, cls) => {
        const b = el(".rc-breath-txt > b");
        if (b) { b.textContent = t; b.className = cls || ""; }
      };
      function releaseBreath() {
        if (!st.holding) return;
        st.holding = false;
        const fill = st.fill;
        st.fill = 0;
        if (fill >= 0.8 && fill <= 1.12) {
          const from = Math.min(st.target, st.bpm);
          st.target = Math.max(64, from - 9);
          st.settle = st.target;
          st.relaxAt = 0;
          cue("breath.out", { good: true });
          breathMsg("Ровный выдох. Пульс падает", "is-ok");
          if (st.breathRes && st.target <= st.breathGoal) {
            const r = st.breathRes;
            st.breathRes = null;
            wait(tok, 1300).then((ok) => { if (ok && !finished) r(); });
          }
        } else if (fill < 0.8) {
          cue("breath.out", { good: false, why: "early" });
          breathMsg("Рано. Дотяни до метки", "is-bad");
        } else {
          cue("breath.out", { good: false, why: "late" });
          breathMsg("Передержал. Отпускай на метке", "is-bad");
        }
      }
      const onPointerUp = () => releaseBreath();
      function onBreathDown(e) { if (e.target.closest("[data-breath]")) { e.preventDefault(); startBreath(); } }
      function onBreathMenu(e) { if (e.target.closest("[data-breath]")) e.preventDefault(); }
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);
      host.addEventListener("pointerdown", onBreathDown);
      host.addEventListener("contextmenu", onBreathMenu);
      const breathe = (goalBpm) => new Promise((res) => {
        st.mode = "breathe";
        st.breathGoal = goalBpm;
        st.breathRes = res;
        st.aLine = "";
        st.target = Math.min(st.target, st.settle);
        st.relaxAt = 0;
        cue("lift.breath");
        renderA();
      });

      // ── лифт едет, пока вы говорите ──
      let gliding = null, floorTo = 1;
      const glide = (to) => {
        floorTo = Math.max(floorTo, to);
        if (!gliding) {
          gliding = (async () => {
            st.moving = true;
            sync();
            while (st.floor < floorTo) {
              if (!(await wait(tok, 520))) { gliding = null; return false; }
              st.floor += 1;
              Sound.sfx("tick");
              cue("lift.floor", { floor: st.floor });
              sync();
            }
            st.moving = false;
            sync();
            gliding = null;
            return !finished;
          })();
        }
        return gliding;
      };
      const beat = (i, floor) => { st.beat = i; sync(); if (floor) glide(floor); };

      // ── реплики ──
      const kev = async (text, o = {}) => {
        if (o.mood) st.kMood = o.mood;
        if (o.alex) st.aMood = o.alex;
        if (o.append) { st.kList = true; st.kLines.push({ text }); } else { st.kList = false; st.kLines = [{ text }]; }
        st.lastK = text;
        st.kSpeaking = true;
        renderK();
        sync();
        const ok = await speak(tok, "kevin", text, o);
        st.kSpeaking = false;
        if (!ok || finished) return false;
        const s = el(".rbp-kevin-spk");
        if (s) s.classList.remove("is-speaking");
        return true;
      };
      const think = (text) => { st.thought = text; renderA(); return thinkAloud(text); };

      const action = (label, o = {}) => new Promise((res) => {
        st.mode = "action";
        st.action = label;
        st.plate = o.plate || "";
        st.goal = o.goal || "";
        st.thought = o.thought || "";
        st.actionRes = res;
        renderA();
      });
      const doAction = () => {
        if (st.mode !== "action" || !st.actionRes) return;
        const r = st.actionRes;
        st.actionRes = null;
        st.action = null;
        st.mode = "idle";
        st.plate = "";
        st.goal = "";
        st.thought = "";
        Sound.sfx("click");
        renderA();
        r();
      };

      const choose = (o) => new Promise((res) => {
        st.mode = "choose";
        st.opts = o.opts;
        st.plate = o.plate || "";
        st.goal = o.goal || "";
        st.thought = o.thought || "";
        st.skip = o.skip || "";
        st.pick = res;
        cue("lift.options");
        renderA();
      });
      const closeChoice = () => {
        const r = st.pick;
        st.pick = null;
        st.opts = null;
        st.skip = "";
        st.mode = "idle";
        st.plate = "";
        st.goal = "";
        st.thought = "";
        return r;
      };
      const pickOpt = (i, viaVoice) => {
        if (st.mode !== "choose" || !st.opts || !st.pick) return;
        const o = st.opts[i];
        if (!o) return;
        const r = closeChoice();
        st.aLine = o.en;
        Voice.stop();
        Sound.sfx("click");
        cue("lift.answer", { id: o.id });
        Phrases.detect(o.en);
        renderA();
        r({ o, i, viaVoice: !!viaVoice });
      };
      const skipChoice = () => {
        if (st.mode !== "choose" || !st.skip || !st.pick) return;
        const r = closeChoice();
        Sound.sfx("click");
        renderA();
        r({ skip: true });
      };

      const yn = (set, o = {}) => new Promise((res) => {
        st.mode = "yn";
        st.yn = set;
        st.ynRes = res;
        st.plate = o.plate || "";
        st.goal = o.goal || "";
        st.thought = o.thought || "";
        cue("lift.options");
        renderA();
      });
      const answerYn = (v) => {
        if (st.mode !== "yn" || !st.ynRes || !st.yn) return;
        const r = st.ynRes;
        const set = st.yn;
        st.ynRes = null;
        st.yn = null;
        st.mode = "idle";
        st.plate = "";
        st.goal = "";
        st.thought = "";
        st.aLine = set[v][0];
        Voice.stop();
        Sound.sfx("click");
        cue("lift.yn", { answer: v });
        renderA();
        r(v);
      };

      const score = (clean, viaVoice) => {
        const s1 = Mission.stats(1);
        s1.beats += 1;
        s1.need += 1;
        if (clean) {
          s1.got += 1;
          s1.first += 1;
          Juice.hit(el(".rbp-alex-pane") || host, { first: true, voice: !!viaVoice, base: 10 });
        }
      };
      const failOut = () => {
        if (finished) return;
        finished = true;
        cleanup();
        Voice.stop();
        resolve({ fail: "Засветка 100. Кевин понял, что ты не помнишь даже самого себя, и позвонил в службу безопасности." });
      };

      // ── сценарий ──
      const main = async () => {
        thinkAloud(TH.intro);
        await action("▲ Войти в лифт", { thought: TH.intro });
        if (dead()) return;
        st.phase = "ride";
        Sound.sfx("ding");
        cue("lift.start");

        // 1. «Тест на сотрясение»: три факта о тебе, один выдуман.
        beat(0, 2);
        if (!(await kev(KV.hi, { mood: "happy" }))) return;
        if (!(await kev(KV.test))) return;
        if (!(await kev(KV.three))) return;
        const facts = [
          { id: "city", k: KV.fCity, d: ME.dCity },
          { id: "wife", k: KV.fWife, d: ME.dWife },
          { id: "coffee", k: KV.fCoffee, d: ME.dCoffee }
        ].sort(() => Math.random() - 0.5);
        st.kLines = [];
        for (const f of facts) {
          if (!(await kev(f.k, { append: true, mood: "happy" }))) return;
        }
        let r = await choose({
          plate: "ALEX · КАКОЙ ФАКТ — ВЫДУМКА?",
          goal: "Один из трёх фактов Кевин выдумал — отрицай его. Ошибёшься: <b>засветка ↑</b>",
          opts: facts.map((f) => ({ id: f.id, en: f.d, ru: ru(f.d) }))
        });
        if (dead()) return;
        if (r.o.id === "wife") {
          score(true, r.viaVoice);
          if (!(await kev(KV.fakeOk, { mood: "happy" }))) return;
        } else {
          st.aMood = "tense";
          Heat.add(7, "не узнал факт о себе при Кевине");
          if (Heat.over()) return failOut();
          if (!(await kev(r.o.id === "city" ? KV.fakeNoCity : KV.fakeNoCoffee, { mood: "sus" }))) return;
          if (!(await kev(KV.fakeTell))) return;
          st.aLine = ME.cover;
          st.aMood = "calm";
          renderA();
          sync();
          score(false);
          if (!(await wait(tok, 1100))) return;
        }
        st.know = [["from Columbus, Ohio", "родом из Колумбуса, штат Огайо"], ["black coffee, no sugar", "чёрный кофе без сахара"], ["no wife, I live alone", "жены нет, живу один"]];
        renderA();
        Notes.add({ kind: "heard", src: "talk", time: "08:53", text: "Кевин о тебе: родом из Колумбуса (Огайо), пьёшь чёрный кофе без сахара, жены нет, живёшь один." });

        // 2. Степлер: зачем полиграф и что он ловит на самом деле.
        beat(1, 3);
        if (!(await kev(KV.hack, { mood: "calm" }))) return;
        if (!(await kev(KV.failed))) return;
        r = await choose({
          opts: [
            { id: "how", en: ME.how, ru: ru(ME.how) },
            { id: "you", en: ME.didYou, ru: ru(ME.didYou) }
          ]
        });
        if (dead()) return;
        if (r.o.id === "you" && !(await kev(KV.notMe, { mood: "happy" }))) return;
        if (!(await kev(KV.asked, { mood: "calm" }))) return;
        if (!(await kev(KV.stapler))) return;
        if (!(await kev(KV.fear, { mood: "calm", hold: 1.2 }))) return;
        if (!(await kev(KV.wrist))) return;
        st.aLine = "";
        await action("Протянуть руку", { plate: "ALEX", goal: "Кевин снимает свои часы. Они показывают пульс." });
        if (dead()) return;
        wear("alex", 84);
        Sound.sfx("pop");

        // 3. Школа пульса: соври — увидишь скачок. Выдохни — и скачок станет меньше.
        beat(2, 5);
        if (!(await kev(KV.school, { mood: "happy" }))) return;
        const lie = async (q, set, lieAns, bump, okLine, o = {}) => {
          let slipped = false;
          for (;;) {
            if (!(await kev(q, { mood: "happy" }))) return false;
            const a = await yn(set, { plate: "ALEX · СОВРИ", goal: o.goal || "Кевин просит <b>соврать</b>. Правду видно на картинке." });
            if (dead()) return false;
            if (a === lieAns) break;
            slipped = true;
            if (!(await kev(KV.truthSlip, { mood: "happy" }))) return false;
          }
          st.aMood = "tense";
          spike(bump, "lie");
          if (!(await kev(okLine, { mood: "happy" }))) return false;
          st.aMood = "calm";
          sync();
          score(!slipped);
          return true;
        };
        if (!(await lie(KV.qRain, YN.rain, "no", 30, KV.jump1))) return;
        if (!(await lie(KV.qDown, YN.down, "yes", 30, KV.jump2))) return;
        if (!(await kev(KV.trick, { mood: "happy", hold: 1.15 }))) return;
        await breathe(80);
        if (dead()) return;
        st.mode = "idle";
        renderA();
        if (!(await lie(KV.qCup, YN.cup, "no", 24, KV.under, { goal: "Пульс сбит. Теперь <b>соври</b> — и посмотри на часы." }))) return;

        // 4. Собственное имя: правда — и скачок выше, чем на вранье.
        if (!(await kev(KV.lastOne, { mood: "happy" }))) return;
        let said = false;
        while (!said) {
          if (!(await kev(KV.qName, { mood: "happy" }))) return;
          const a = await yn(YN.name, { plate: "ALEX · СКАЖИ ПРАВДУ", goal: "Теперь Кевин просит <b>правду</b>." });
          if (dead()) return;
          if (a === "yes") { said = true; break; }
          cue("lift.pulse.flat", { why: "name" });
          if (!(await kev(KV.flatNo, { mood: "sus" }))) return;
          if (!(await kev(KV.nowTruth))) return;
        }
        st.aMood = "tense";
        spike(46, "name");
        cue("lift.name");
        if (!(await wait(tok, 900))) return;
        if (!(await kev(KV.whoa, { mood: "sus", hold: 1.2 }))) return;
        await Promise.all([think(TH.name), wait(tok, 2600)]);
        if (dead()) return;
        if (!(await kev(KV.concussion, { mood: "calm" }))) return;
        st.thought = "";
        st.aMood = "calm";
        state.flags.rbNameJump = true;

        // 5. Ты за Вэнса: вопросы Кевину и его пульс.
        beat(3, 6);
        wear("kevin", 88);
        st.aLine = "";
        renderA();
        if (!(await kev(KV.swap, { mood: "happy" }))) return;
        const QS = [
          { id: "hack", en: ME.qHack, ru: ru(ME.qHack) },
          { id: "boss", en: ME.qBoss, ru: ru(ME.qBoss) },
          { id: "stapler", en: ME.qStapler, ru: ru(ME.qStapler) }
        ];
        const asked = new Set();
        while (asked.size < QS.length) {
          r = await choose({
            plate: "ALEX · ТЫ ЗА ВЭНСА",
            goal: asked.size ? "Можно спросить ещё — или ехать дальше." : "Задай вопрос и следи за <b>его</b> пульсом на часах.",
            opts: QS.filter((q) => !asked.has(q.id)),
            skip: asked.size ? "▲ Хватит, едем дальше" : ""
          });
          if (dead()) return;
          if (r.skip) break;
          asked.add(r.o.id);
          if (r.o.id === "hack") {
            spike(40, "kevin-hack");
            if (!(await kev(KV.aHack, { mood: "calm" }))) return;
            if (!(await kev(KV.aHack2, { mood: "happy" }))) return;
          } else if (r.o.id === "boss") {
            spike(30, "kevin-boss");
            if (!(await kev(KV.aBoss, { mood: "happy" }))) return;
            if (!(await wait(tok, 700))) return;
            if (!(await kev(KV.aBoss2, { mood: "sus" }))) return;
          } else {
            spike(44, "kevin-stapler");
            if (!(await kev(KV.aStapler, { mood: "calm" }))) return;
            if (!(await kev(KV.aStapler2, { mood: "happy", hold: 1.15 }))) return;
          }
        }
        score(true, r && r.viaVoice);

        // 6. Седьмой этаж: главное правило.
        st.beat = 4;
        st.aLine = "";
        renderA();
        sync();
        if (!(await glide(7))) return;
        wear("", 84);
        cue("lift.doors", { open: true, floor: 7 });
        Sound.sfx("ding");
        if (!(await kev(KV.floor7, { mood: "calm" }))) return;
        if (!(await kev(KV.never, { hold: 1.2 }))) return;
        const tried = new Set();
        for (;;) {
          if (!(await kev(KV.lunch, { mood: "happy" }))) return;
          r = await choose({
            goal: tried.size ? "" : "Что ты ел вчера, ты не знаешь. Кевин — знает.",
            opts: [
              { id: "forgot", en: ME.forgot, ru: ru(ME.forgot) },
              { id: "usual", en: ME.theUsual, ru: ru(ME.theUsual) },
              { id: "pizza", en: ME.pizza, ru: ru(ME.pizza) }
            ].filter((o) => !tried.has(o.id))
          });
          if (dead()) return;
          if (r.o.id === "usual") break;
          tried.add(r.o.id);
          if (!(await kev(r.o.id === "forgot" ? KV.bzzt : KV.pineapple, { mood: r.o.id === "forgot" ? "happy" : "sus" }))) return;
        }
        score(tried.size === 0, r.viaVoice);
        if (!(await kev(KV.usual, { mood: "happy" }))) return;
        if (!(await kev(KV.friends, { hold: 1.15 }))) return;
        if (!(await kev(KV.bye, { mood: "happy" }))) return;

        // Кевин выходит. Последний пролёт — один.
        cue("lift.doors", { open: false, floor: 7 });
        Sound.sfx("ding");
        st.kHere = false;
        st.kLines = [];
        st.aLine = "";
        st.beat = BEATS.length;
        renderK();
        renderA();
        sync();
        if (!(await wait(tok, 600))) return;
        if (!(await glide(8))) return;
        Sound.sfx("ding");

        const f = state.flags;
        f.rbKevinWarned = true;
        f.rbPulseSchool = true;
        Dossier.set("kevin", "role", "Ведущий инженер моего отдела (AI Security, 7 этаж)");
        Dossier.set("kevin", "note", "Провалил полиграф из-за красного степлера и лишился допуска к Ядру; научил меня сбивать пульс выдохом");
        Clues.add("kevinSchool");
        Notes.add({ kind: "heard", src: "talk", time: "08:55", text: "Школа пульса от Кевина. Ночью изнутри взломали тестовый сервер, Вэнс гоняет всех ведущих через полиграф. Машина ловит не ложь, а страх: сначала выдох, потом ответ. Вопрос с «…, did you?» — ловушка: «No» значит «нет, не делал». Никогда не говорить Вэнсу «I don't remember»: лучше «The usual», «As always», «Nothing special». Деталей не выдумывать — он их проверяет. На моём собственном имени пульс подскочил сильнее, чем на вранье." });
        Phrases.unlock("usual");
        Phrases.unlock("black");
        Store.save();

        st.phase = "outro";
        thinkAloud(TH.out);
        await action("Выйти к посту досмотра →", { plate: "ЭТАЖ 08 · ДОСМОТР", thought: TH.out });
        if (dead()) return;
        finished = true;
        cleanup();
        Voice.stop();
        resolve();
      };

      // ── ввод ──
      const curTexts = () => (st.mode === "choose" && st.opts ? st.opts.map((o) => o.en) : st.mode === "yn" && st.yn ? [st.yn.yes[0], st.yn.no[0]] : []);
      vp = voicePick(tok, host, curTexts, (i, v) => {
        if (st.mode === "yn") answerYn(i === 0 ? "yes" : "no");
        else pickOpt(i, v);
      });

      function onKey(e) {
        if (dead() || Game.paused || !$("#modal").hidden) return;
        const a = document.activeElement;
        if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
        if (e.code === "KeyB") { if (!e.repeat) startBreath(); return; }
        if (st.mode === "yn") {
          if (e.key === "1" || e.key === "ArrowLeft") { e.preventDefault(); answerYn("yes"); }
          else if (e.key === "2" || e.key === "ArrowRight") { e.preventDefault(); answerYn("no"); }
          return;
        }
        if (st.mode === "choose") {
          if (/^[1-3]$/.test(e.key)) { e.preventDefault(); pickOpt(Number(e.key) - 1, false); }
          else if (e.key === "Enter" && st.skip) { e.preventDefault(); skipChoice(); }
          return;
        }
        if (st.mode === "action" && e.key === "Enter") { e.preventDefault(); doAction(); }
      }
      function onKeyUp(e) { if (e.code === "KeyB") releaseBreath(); }
      window.addEventListener("keydown", onKey);
      window.addEventListener("keyup", onKeyUp);

      host.onclick = (e) => {
        if (dead()) return;
        if (e.target.closest(".w")) return;
        if (e.target.closest("[data-breath]")) return;
        const act = e.target.closest("[data-act]");
        if (act) {
          const a = act.dataset.act;
          if (a === "action") doAction();
          else if (a === "skip") skipChoice();
          else if (a === "trK") { st.trK = !st.trK; Sound.sfx("click"); renderK(); }
          else if (a === "optTr") { st.optTr = !st.optTr; Sound.sfx("click"); renderA(); }
          else if (a === "again" && st.lastK && !st.kSpeaking) Voice.say(st.lastK, { who: "kevin" });
          else if (a === "slow" && st.lastK && !st.kSpeaking) Voice.say(st.lastK, { who: "kevin", rate: 0.8 });
          else if (a === "mic" && vp) { vp.toggle(); setTimeout(renderA, 60); }
          return;
        }
        const y = e.target.closest("[data-yn]");
        if (y) { answerYn(y.dataset.yn); return; }
        const p = e.target.closest("[data-pick]");
        if (p) pickOpt(Number(p.dataset.pick), false);
      };

      renderK();
      renderA();
      sync();
      iv = setInterval(tick, 80);
      main();
    });
  };
})();
