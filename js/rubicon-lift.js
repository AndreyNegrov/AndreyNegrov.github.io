// Глава 1 «Чужой голос», сцена 4: лифт с Кевином — «Стоп-кадр».
// Лифт встаёт между этажами: у Кевина после проваленного полиграфа отозвали пропуск. Снять блокировку может только
// сотрудник с допуском Level 4 — ты. Но свой допуск ты не помнишь:
//   1) что у тебя ЕСТЬ — пропуск (и в нём след утреннего удаления файла);
//   2) что ты ЗНАЕШЬ — ПИН, свой день рождения, который приходится выудить у Кевина (и набрать по-американски: месяц первым);
//   3) кто ты ЕСТЬ — пульс и голос: на собственном имени линия уходит за черту, её сбивают выдохом.
// До остановки: выбрать этаж, взять свой кофе, услышать про взлом. После: правило Кевина про «I don't remember».
// Отсчётов времени нет. Подключается после js/rubicon-ch1.js. Звука здесь нет: готовые Sound.sfx и точки RubCue.

(() => {
  if (typeof RubiconPlay === "undefined" || !window.RubStage) return;
  const { K, cue, E, P, M, wait, speak, thinkAloud, pulseTrace, voicePick } = RubStage;

  // Фразы и улика нужны и полиграфу.
  K.PHRASES.push(
    { id: "usual", en: "The usual.", ru: "Как обычно.", use: "Короткий ответ вместо «не помню»: подходит почти к любому бытовому вопросу.", any: ["the usual", "as always", "nothing special"] },
    { id: "black", en: "Black. No sugar.", ru: "Чёрный. Без сахара.", use: "Сказать, какой кофе ты пьёшь.", any: ["black no sugar", "no sugar"] },
    { id: "catch", en: "Sorry? I didn't catch that.", ru: "Простите? Я не расслышал.", use: "Переспросить — или сделать вид, что не понял.", any: ["didnt catch that", "did not catch that"] }
  );
  K.CLUES.kevinSchool = { ru: "Лифт с Кевином Бруксом. Машина проверяет не слова, а пульс: перед ответом надо выдохнуть. На собственном имени мой пульс ушёл за черту. Вэнсу нельзя говорить «я не помню» и нельзя выдумывать детали." };

  if (/[?&]lift=old\b/.test(location.search)) return;

  Object.assign(K.glossary, {
    alive: "живой", "you're alive": "ты живой", "hold the door": "придержи дверь", "oat latte": "латте на овсяном молоке", oat: "овсяный", latte: "латте",
    sugars: "порции сахара", "no sugar": "без сахара", "no fun": "никакого веселья", "that's mine": "это моё", "since when": "с каких это пор",
    hacked: "взломал", "test server": "тестовый сервер", "from inside": "изнутри", testing: "проверяет", lead: "ведущий инженер", "every lead": "каждого ведущего",
    failed: "провалил, не прошёл", "i just failed": "я только что провалился", "coffee machine": "кофемашина", fix: "починить",
    "hit one-thirty": "подскочил до ста тридцати", "one-thirty": "сто тридцать (130)", stapler: "степлер", chort: "«чорт» — так Кевин услышал русское слово",
    "short circuit": "короткое замыкание", short: "короткий", circuit: "цепь, контур", russian: "русский", "old movies": "старые фильмы",
    "forget it": "забудь", revoked: "отозван, аннулирован", "we'll talk later": "поговорим позже", "twenty minutes": "двадцать минут",
    late: "опоздавший", "you're late": "ты опоздал", "you ran": "ты сбежал", ran: "сбежал (от run)", escort: "сопровождение", override: "служебный обход блокировки",
    "escort override": "снять блокировку под свою ответственность", vouch: "поручиться", "vouch for me": "поручись за меня", "i vouch for": "я ручаюсь за",
    "pulls me out": "вытащит меня", "i'm done": "мне конец", clinic: "клиника", "signed myself out": "выписал себя сам", hospitals: "больницы",
    "classic you": "узнаю тебя", "not here": "не здесь", recording: "записывает", deleted: "удалил", pin: "ПИН-код", birthday: "день рождения",
    "everybody on seven": "все на седьмом этаже", quiz: "викторина, проверка", "april seventh": "седьмое апреля", mug: "кружка", hometown: "родной город",
    "hometown boy": "парень из родного города", "how hard": "как сильно", "hit your head": "ударился головой", "my access is dead": "мой доступ аннулирован",
    "july fourth": "четвёртое июля (День независимости США)", "month first": "сначала месяц", "zero-four": "ноль-четыре", "zero-seven": "ноль-семь",
    "worst pin": "худший ПИН", "one-twenty-eight": "сто двадцать восемь (128)", "your own name": "твоё собственное имя", "breathe out": "выдохни",
    slow: "медленно", "still red": "всё ещё красный", "one-oh-eight": "сто восемь (108)", "we'd live here": "мы бы тут поселились",
    vouched: "поручился", "on the record": "под запись, официально", "i owe you": "я твой должник", owe: "быть должным", "my floor": "мой этаж",
    payback: "ответная услуга", "payback time": "пора отдавать долг", rule: "правило", "i'm hiding it": "я это скрываю", hears: "слышит",
    "try it": "попробуй", lunch: "обед", yesterday: "вчера", bzzt: "бззз (звук зуммера)", "badge gone": "пропуска нет", "try again": "ещё раз",
    pineapple: "ананас", details: "детали", invent: "выдумывать", "don't invent them": "не выдумывай их", perfect: "идеально", boring: "скучный",
    "true for everybody": "верно для кого угодно", "the usual": "как обычно", "be boring": "будь скучным", pizza: "пицца", "did you do it": "это сделал ты",
    "security office": "служба безопасности", "data center": "дата-центр", "research labs": "исследовательские лаборатории", legal: "юристы",
    cafeteria: "столовая", conference: "переговорные", lobby: "холл", service: "служебный этаж", "security hold": "блокировка службой безопасности",
    "on board": "в кабине", notified: "уведомлена", "limit": "черта, предел", rejected: "отклонено", accepted: "принято", verified: "подтверждено"
  });

  const KV = {
    door: E("kevin", "Hold the door!", "Придержи дверь!", "издалека, на бегу, запыхавшись"),
    hi: E("kevin", "Alex! You're alive!", "Алекс! Живой!", "радостно, на выдохе: он правда волновался"),
    coffee: E("kevin", "I got coffee. One of these is yours.", "Я взял кофе. Один из них твой.", "быстро, протягивая два стакана"),
    which: E("kevin", "Oat latte, three sugars — that's me. Black, no sugar — that's you.", "Овсяный латте, три сахара — это я. Чёрный, без сахара — это ты.", "чётко, по одному стакану на каждую половину фразы"),
    cupOk: E("kevin", "Black. No sugar. No fun. That's my boss.", "Чёрный. Без сахара. Без радости. Узнаю босса.", "три коротких удара, с улыбкой"),
    cupNo: E("kevin", "Whoa, that's mine! Since when do you take sugar?", "Эй, это мой! С каких пор ты пьёшь с сахаром?", "со смехом, но удивлён всерьёз"),
    hack: E("kevin", "Somebody hacked our test server last night. From inside.", "Ночью кто-то взломал наш тестовый сервер. Изнутри.", "улыбка гаснет; вполголоса, покосившись на камеру в углу"),
    failed: E("kevin", "So Vance is testing every lead. I just failed.", "Теперь Вэнс проверяет каждого ведущего. Я только что провалился.", "«I just failed» — с нервным смешком"),
    notMe: E("kevin", "Me? I can't even fix the coffee machine.", "Я? Я даже кофемашину починить не могу.", "искренне обижен, комично"),
    stapler: E("kevin", "My pulse hit one-thirty. Over one red stapler.", "Пульс подскочил до ста тридцати. Из-за одного красного степлера.", "с комическим отчаянием; пауза перед «Over one red stapler»"),
    chort: E("kevin", "Chort? What's \"chort\"?", "«Чорт»? Что такое «чорт»?", "растерянно, повторяя незнакомое слово с американским акцентом"),
    shortOk: E("kevin", "Short circuit. Great. We're going to die in here.", "Короткое замыкание. Отлично. Мы тут умрём.", "паника нарастает с каждой фразой, комично"),
    russian: E("kevin", "Russian? Today? Don't say that word near Vance.", "Русский? Сегодня? Не говори это слово при Вэнсе.", "шёпотом, оглядываясь на камеру"),
    nothing: E("kevin", "That was not nothing, boss.", "Это было не «ничего», босс.", "медленно, настороженно"),
    revoked: E("kevin", "Revoked? He said \"we'll talk later\"!", "Отозван? Он же сказал «поговорим позже»!", "читает экран и не верит; голос срывается"),
    late: E("kevin", "Twenty minutes! Your polygraph is at nine.", "Двадцать минут! У тебя полиграф в девять.", "быстро, в панике за тебя"),
    ran: E("kevin", "If you're late, Vance will think you ran.", "Опоздаешь — Вэнс решит, что ты сбежал.", "тише и серьёзно: это главная ставка сцены"),
    escort: E("kevin", "Wait. Escort override. You're Level 4! Vouch for me!", "Стоп. Обход под сопровождение. У тебя Level 4! Поручись за меня!", "осенило; тычет пальцем в экран"),
    please: E("kevin", "Please, boss. If Security pulls me out of here, I'm done.", "Пожалуйста, босс. Если охрана вытащит меня отсюда — мне конец.", "тихо, без шуток: первый раз просит всерьёз"),
    override: E("kevin", "You used an override today? In the clinic?", "Ты сегодня уже пользовался обходом? В клинике?", "читает с экрана через твоё плечо; брови вверх"),
    classic: E("kevin", "With a Level 4 override. Classic you.", "Обходом четвёртого уровня. Узнаю тебя.", "качает головой, с усмешкой"),
    notHere: E("kevin", "Right. Right. Not here.", "Точно. Точно. Не здесь.", "косится на красный огонёк камеры, шёпотом"),
    recording: E("kevin", "Boss! That camera is recording!", "Босс! Камера же пишет!", "шипит сквозь зубы, в ужасе"),
    pin: E("kevin", "Relax. Your PIN is your birthday. Everybody on seven knows.", "Расслабься. Твой ПИН — твой день рождения. На седьмом это знают все.", "шёпотом, с ухмылкой"),
    bday: E("kevin", "April seventh! I gave you that Columbus mug. Hometown boy.", "Седьмое апреля! Я подарил тебе кружку с Колумбусом. Родной город.", "гордо, как отличник"),
    bdaySus: E("kevin", "You're asking me? April seventh. How hard did you hit your head?", "Ты меня спрашиваешь? Седьмое апреля. Как сильно ты ударился головой?", "после паузы; смотрит внимательно"),
    noType: E("kevin", "Me? My access is dead. I'm not touching that.", "Я? Мой доступ мёртв. Я к этому не притронусь.", "отдёргивает руки, как от горячего"),
    july: E("kevin", "Zero-seven-zero-four? That's July fourth. Month first, boss.", "Ноль-семь-ноль-четыре? Это четвёртое июля. Сначала месяц, босс.", "со смешком; «Month first» — раздельно"),
    monthFirst: E("kevin", "April. Seventh. Month first. Zero-four, zero-seven.", "Апрель. Седьмое. Сначала месяц. Ноль-четыре, ноль-семь.", "медленно, по слову, как ребёнку"),
    pinOk: E("kevin", "Still the worst PIN in the building.", "Всё ещё худший ПИН в здании.", "выдыхает с облегчением, шутит"),
    whoa: E("kevin", "Whoa. One-twenty-eight. On your own name?", "Ого. Сто двадцать восемь. На собственном имени?", "смех пропал; смотрит то на экран, то на тебя"),
    breathe: E("kevin", "Breathe out. Slow. Then say it.", "Выдохни. Медленно. Потом говори.", "шёпотом, сам показывает выдох"),
    again: E("kevin", "Still red. Breathe first, boss.", "Опять красный. Сначала выдох, босс.", "терпеливо, но уже тревожно"),
    passed: E("kevin", "One-oh-eight. Two more and we'd live here.", "Сто восемь. Ещё два — и мы бы тут поселились.", "выдыхает; нервный смешок"),
    vouched: E("kevin", "You vouched for me. On the record. I owe you.", "Ты за меня поручился. Под запись. Я твой должник.", "тихо и серьёзно; последняя фраза — глядя в глаза"),
    floor7: E("kevin", "My floor. Payback time. One rule for Vance.", "Мой этаж. Отдаю долг. Одно правило для Вэнса.", "двери открылись; придерживает их рукой"),
    never: E("kevin", "Never tell Vance \"I don't remember.\" He hears \"I'm hiding it.\"", "Никогда не говори Вэнсу «я не помню». Он слышит «я это скрываю».", "медленно, глядя в глаза; фразы в кавычках выделяет голосом"),
    lunch: E("kevin", "Try it. What did you have for lunch yesterday?", "Попробуй. Что ты вчера ел на обед?", "снова тренер; вопрос — быстро, как Вэнс"),
    bzzt: E("kevin", "Bzzt! Badge gone. Try again.", "Бззз! Пропуска нет. Ещё раз.", "изображает зуммер, весело"),
    pineapple: E("kevin", "You hate pineapple. He checks details. Don't invent them.", "Ты ненавидишь ананасы. Он проверяет детали. Не выдумывай их.", "морщится; потом серьёзно"),
    usual: E("kevin", "Perfect. Short, boring, and true for everybody.", "Идеально. Коротко, скучно — и подходит кому угодно.", "довольно, щёлкнув пальцами"),
    bye: E("kevin", "Go. Breathe out first. And boss — be boring.", "Иди. Сначала выдох. И, босс, — будь скучным.", "уже из коридора, вполоборота; тепло")
  };

  const ME = {
    how: P("You failed? How?", "Ты провалился? Как?"),
    didYou: P("Did you do it?", "Это сделал ты?"),
    short: P("I said \"short\". Short circuit.", "Я сказал «short». Короткое замыкание."),
    movies: P("It's Russian. From old movies.", "Это по-русски. Из старых фильмов."),
    forget: P("Nothing. Forget it.", "Ничего. Забудь."),
    signed: P("I signed myself out. I hate hospitals.", "Выписал себя сам. Ненавижу больницы."),
    later: P("Later, Kevin. Not here.", "Потом, Кевин. Не здесь."),
    deleted: P("I deleted a file.", "Я удалил один файл."),
    quiz: P("Okay, quiz. When's my birthday?", "Так, проверка. Когда у меня день рождения?"),
    straight: P("When is my birthday, Kevin?", "Кевин, когда у меня день рождения?"),
    youType: P("You type it.", "Набери сам."),
    name: P("I am Alex Frost.", "Я — Алекс Фрост."),
    vouch: P("I vouch for Kevin Brooks.", "Я ручаюсь за Кевина Брукса."),
    forgot: P("I don't remember.", "Я не помню."),
    theUsual: P("The usual.", "Как обычно."),
    pizza: P("Pizza. With pineapple.", "Пиццу. С ананасами.")
  };

  const TH = {
    lobby: M("Вэнс ждёт к девяти. Знать бы ещё, на каком он этаже.", "сухо, про себя, глядя на панель"),
    f7: M("Седьмой — AI Security. Судя по карте, мой отдел. Но полиграф — у службы безопасности.", "ровно, рассуждает"),
    fB1: M("Служебный этаж. Мне там делать нечего.", "бегло, отмахиваясь"),
    fOther: M("Не туда. Мне нужна служба безопасности.", "бегло"),
    intro: M("Рыжий парень с кофе машет мне, как старому другу. Я вижу его первый раз в жизни.", "настороженно, про себя; вторая фраза суше"),
    slip: M("Чёрт!", "ВСЛУХ, резко, на выдохе: вырвалось само, когда кабину дёрнуло"),
    slipAfter: M("Это вырвалось вслух. По-русски.", "холодея, одними губами"),
    pin: M("ПИН. Четыре цифры, которые знает Алекс Фрост. А я — нет.", "сухо, с досадой"),
    date: M("Седьмое апреля. Набирай.", "коротко, сам себе"),
    dateOk: M("Месяц — первым. Здесь пишут так. Рука чуть не набрала наоборот.", "тихо, с удивлением на второй фразе"),
    dateBad: M("День — первым. Так пишут не здесь. Чья это привычка?", "медленно; последний вопрос почти шёпотом"),
    name: M("Я сказал правду. А сердце решило, что я соврал.", "тихо, холодея; вторая фраза медленнее"),
    vouch: M("За чужого человека поручился — линия ровная. Назвал своё имя — машина не верит.", "медленно, складывая два факта"),
    out: M("Пропуск у меня есть. День рождения мне подсказали. А на собственном имени машина сказала: врёшь. Через пять минут это спросит Вэнс.", "ровно, по одному факту; последняя фраза тише")
  };

  const LIMIT = 110;
  const FRAMES = {
    alexCalm: "art/rubicon/lift-alex-calm.jpg?v=2",
    alexTense: "art/rubicon/lift-alex-tense.jpg?v=2",
    kevinCalm: "art/rubicon/lift-kevin-calm.jpg?v=2",
    kevinHappy: "art/rubicon/lift-kevin-happy.jpg?v=2",
    kevinSus: "art/rubicon/lift-kevin-sus.jpg?v=2",
    rightEmpty: "art/rubicon/lift-right-empty.jpg?v=1"
  };
  const DIR = [
    ["8", "SECURITY OFFICE"], ["7", "AI SECURITY"], ["6", "DATA CENTER"], ["5", "RESEARCH LABS"], ["4", "LEGAL · HR"],
    ["3", "CAFETERIA"], ["2", "CONFERENCE"], ["1", "LOBBY"], ["B1", "SERVICE"]
  ];
  const DIR_RU = { 8: "служба безопасности", 7: "безопасность ИИ", 6: "дата-центр", 5: "лаборатории", 4: "юристы и кадры", 3: "столовая", 2: "переговорные", 1: "холл", B1: "служебный" };
  const STEPS = [["BADGE", "что у тебя есть"], ["PIN", "что ты знаешь"], ["PULSE + VOICE", "кто ты есть"]];

  if (typeof SCENES !== "undefined" && SCENES["r1-lift"]) {
    SCENES["r1-lift"].goal = "Доехать до Вэнса к девяти. Кевин уверен, что ты всё помнишь";
    SCENES["r1-lift"].boot = () => {};
  }

  RubiconPlay.lift = function (sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const SLOW = level().sus < 1 ? 1.3 : 1;
      const C = 2 * Math.PI * 34;
      const st = {
        phase: "lobby", floor: 1, moving: false, hold: false, rec: false,
        kMood: "calm", aMood: "calm", kHere: false, kSpeaking: false,
        kLines: [], lastK: "", trK: false,
        mode: "idle", // idle | action | choose | cups | bio
        plate: "", goal: "", thought: "", aLine: "", aLoud: "", know: [],
        opts: null, optTr: false, pick: null,
        action: null, actionRes: null, cupRes: null, bioRes: null, bioLine: "",
        // панель
        pMode: "floors", pLines: [], pStep: -1, pDone: [false, false, false], pin: "", pinMsg: "", pinRes: null, floorRes: null, pTr: false,
        sensor: false, bpm: 84, target: 84, settle: 84, relaxAt: 0,
        holding: false, holdT0: 0, fill: 0
      };
      let finished = false, trace = null, iv = 0, vp = null, lastTick = performance.now();
      Object.values(FRAMES).forEach((src) => { const im = new Image(); im.src = src; });

      host.innerHTML = `
        <section class="rbp-split-scene rl-scene lx-scene is-empty">
          <div class="rbp-split-left">
            <div class="rbp-split-art-left">
              <img class="rbp-split-img is-on" data-side="left" data-frame="alexCalm" src="${FRAMES.alexCalm}" alt="Alex Frost">
              <img class="rbp-split-img" data-side="left" data-frame="alexTense" src="${FRAMES.alexTense}" alt="">
            </div>
          </div>
          <div class="rbp-split-right">
            <div class="rbp-split-art-right">
              <img class="rbp-split-img" data-side="right" data-frame="kevinCalm" src="${FRAMES.kevinCalm}" alt="Kevin Brooks">
              <img class="rbp-split-img" data-side="right" data-frame="kevinHappy" src="${FRAMES.kevinHappy}" alt="">
              <img class="rbp-split-img" data-side="right" data-frame="kevinSus" src="${FRAMES.kevinSus}" alt="">
              <img class="rbp-split-img is-on" data-side="right" data-frame="rightEmpty" src="${FRAMES.rightEmpty}" alt="">
            </div>
          </div>
          <div class="rbp-lift-shaft" aria-hidden="true"><i></i><i></i></div>
          <div class="lx-red" aria-hidden="true"></div>
          <div class="lx-panel" role="group" aria-label="Панель лифта">
            <div class="lx-top"><span class="lx-brand">RUBICON · CAR 2</span><span class="lx-rec"><i></i>REC</span></div>
            <div class="lx-led"><em class="lx-arr">▲</em><b class="lx-num">1</b><span class="lx-lbl">LOBBY</span></div>
            <div class="lx-lcd"></div>
            <div class="lx-pulse" hidden>
              <div class="lx-pulse-row"><b class="lx-bpm">84</b><small>BPM</small><span>LIMIT <u>${LIMIT}</u></span></div>
              <canvas class="lx-trace"></canvas>
            </div>
            <div class="lx-ctl"></div>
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

      // ── панель лифта ──
      const renderP = () => {
        const lcd = el(".lx-lcd"), ctl = el(".lx-ctl");
        if (!lcd || !ctl) return;
        const pan = el(".lx-panel");
        pan.dataset.mode = st.pMode;
        el(".lx-pulse").hidden = !st.sensor;
        if (st.pMode === "floors") {
          lcd.innerHTML = `<p class="lx-h">DIRECTORY</p><ul class="lx-dir">${DIR.map(([n, t]) => `<li><b>${n}</b><span class="english">${esc(t)}</span>${st.pTr ? `<small>${DIR_RU[n]}</small>` : ""}</li>`).join("")}</ul>`;
          ctl.innerHTML = `<div class="lx-keys lx-floors">${DIR.map(([n]) => `<button type="button" class="lx-key ${st.floorSel === n ? "is-on" : ""}" data-floor="${n}" ${st.floorRes ? "" : "disabled"}>${n}</button>`).join("")}</div>
            <button type="button" class="lx-mini ${st.pTr ? "on" : ""}" data-act="pTr">RU ${st.pTr ? "скрыть" : "перевод"}</button>`;
          return;
        }
        const steps = st.pStep >= 0 ? `<ol class="lx-steps">${STEPS.map(([t, r], i) => `<li class="${st.pDone[i] ? "is-done" : i === st.pStep ? "is-cur" : ""}"><i>${st.pDone[i] ? "✓" : i + 1}</i><b>${t}</b><small>${r}</small></li>`).join("")}</ol>` : "";
        lcd.innerHTML = `<p class="lx-h ${st.pMode === "ok" ? "is-ok" : "is-bad"}">${st.pMode === "ok" ? "HOLD LIFTED" : "SECURITY HOLD"}</p>
          ${st.pLines.map((l) => `<p class="lx-line ${l[2] || ""}"><span class="english">${esc(l[0])}</span>${st.pTr && l[1] ? `<small>${esc(l[1])}</small>` : ""}</p>`).join("")}${steps}`;
        if (st.pMode === "pin") {
          const dots = [0, 1, 2, 3].map((i) => `<i class="${st.pin[i] ? "is-on" : ""}">${st.pin[i] || ""}</i>`).join("");
          ctl.innerHTML = `<div class="lx-pin ${st.pinMsg ? "is-bad" : ""}"><span>PIN</span>${dots}</div>${st.pinMsg ? `<p class="lx-pinmsg">${esc(st.pinMsg)}</p>` : ""}
            <div class="lx-keys lx-num">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "OK"].map((k) => `<button type="button" class="lx-key" data-key="${k}">${k}</button>`).join("")}</div>`;
        } else {
          ctl.innerHTML = `<button type="button" class="lx-mini ${st.pTr ? "on" : ""}" data-act="pTr">RU ${st.pTr ? "скрыть" : "перевод"}</button>`;
        }
      };
      const screen = (mode, lines, step) => {
        st.pMode = mode;
        st.pLines = lines || [];
        if (typeof step === "number") st.pStep = step;
        renderP();
      };

      // ── отрисовка ──
      const renderK = () => {
        const p = el(".rbp-kevin-pane");
        if (!p) return;
        if (!st.kHere) {
          p.innerHTML = st.phase === "lobby" ? "" : `<div class="rbp-k-plate"><span class="rbp-kevin-spk"><b>ЭТАЖ 07 ПРОЙДЕН</b></span><span class="rbp-k-line"></span></div>
            <p class="rbp-kevin-note">Кевин вышел на седьмом. Дальше — один.</p>`;
          return;
        }
        const L = st.kLines;
        const body = L.length ? `<p class="rbp-kevin-en english">${enHTML(L[0].text)}</p>${st.trK ? `<p class="rbp-lift-ru">${esc(ru(L[0].text))}</p>` : ""}` : `<p class="rbp-kevin-note">На пропуске: KEVIN BROOKS · AI SECURITY · FL 7. Он меня знает. Я его — нет.</p>`;
        p.innerHTML = `<div class="rbp-k-plate">
            <span class="rbp-kevin-spk ${st.kSpeaking ? "is-speaking" : ""}"><span class="rb-eq" aria-hidden="true"><i></i><i></i><i></i></span><b>KEVIN</b></span>
            <span class="rbp-k-line"></span>
            ${L.length ? `<button type="button" class="rbp-ghost-ctl ${st.trK ? "on" : ""}" data-act="trK">RU ${st.trK ? "скрыть" : "перевод"}</button>` : ""}
          </div>${body}`;
      };

      const plateHTML = (name, ok) => `<div class="rbp-a-plate ${ok ? "is-ok" : ""}"><span class="rbp-a-name">${esc(name)}</span><span class="rbp-a-line"></span></div>`;
      const micHTML = () => (vp && vp.ok
        ? `<button type="button" class="rbp-ghost-mic ${vp.live ? "is-live" : ""}" data-act="mic">${vp.live ? "Слушаю… нажми ещё раз" : "Сказать вслух"}</button>` : "<span></span>");
      const knowHTML = () => (st.know.length ? `<div class="rl-know"><span>Знаю о себе</span>${st.know.map((k) => `<i title="${esc(k[1])}">${esc(k[0])}</i>`).join("")}</div>` : "");
      const renderA = () => {
        const p = el(".rbp-alex-pane");
        if (!p) return;
        const thought = st.thought ? `<p class="rbp-alex-thought rl-thought">${esc(st.thought)}</p>` : "";
        const goal = st.goal ? `<p class="rl-goal">${st.goal}</p>` : "";
        const cupSVG = (c, idx) => {
          const id = c.id;
          const isBlack = id === "black";
          const tilt = idx % 2 === 0 ? -1.8 : 1.6;
          const bodyStops = isBlack
            ? [
                ["0%", "#2b2725"],
                ["22%", "#47413d"],
                ["56%", "#342f2c"],
                ["86%", "#211d1b"],
                ["100%", "#171412"]
              ]
            : [
                ["0%", "#e7decb"],
                ["22%", "#fdf8ef"],
                ["56%", "#efe5d2"],
                ["86%", "#cbbca2"],
                ["100%", "#b3a286"]
              ];
          const sleeveStops = isBlack
            ? [
                ["0%", "#8e6842"],
                ["24%", "#c2996b"],
                ["58%", "#a67d51"],
                ["88%", "#785534"],
                ["100%", "#604226"]
              ]
            : [
                ["0%", "#5b7054"],
                ["24%", "#859f7a"],
                ["58%", "#6d8663"],
                ["88%", "#4c6045"],
                ["100%", "#3b4c36"]
              ];
          const lidStops = isBlack
            ? [
                ["0%", "#2a2624"],
                ["24%", "#4d4743"],
                ["60%", "#35302d"],
                ["88%", "#221e1c"],
                ["100%", "#181513"]
              ]
            : [
                ["0%", "#ddd6c8"],
                ["24%", "#ffffff"],
                ["60%", "#f2ece0"],
                ["88%", "#cfc7b8"],
                ["100%", "#b8afa0"]
              ];
          const lidTop0 = isBlack ? "#24201e" : "#dcd5c7";
          const lidTop1 = isBlack ? "#3e3936" : "#f7f2e8";
          const holeFill = isBlack ? "#0d0b0a" : "#231a13";
          const l1Size = isBlack ? "15.5" : "13.2";
          const l2Color = isBlack ? "#8a291f" : "#7c4c12";
          const stopsHTML = (arr) => arr.map(([o, col]) => `<stop offset="${o}" stop-color="${col}"/>`).join("");
          return `<svg class="lx-cup-svg" viewBox="0 0 160 206" aria-hidden="true">
            <defs>
              <linearGradient id="lx-body-${id}" x1="0" y1="0" x2="1" y2="0">${stopsHTML(bodyStops)}</linearGradient>
              <linearGradient id="lx-sleeve-${id}" x1="0" y1="0" x2="1" y2="0">${stopsHTML(sleeveStops)}</linearGradient>
              <linearGradient id="lx-lid-${id}" x1="0" y1="0" x2="1" y2="0">${stopsHTML(lidStops)}</linearGradient>
              <linearGradient id="lx-lidtop-${id}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${lidTop0}"/>
                <stop offset="100%" stop-color="${lidTop1}"/>
              </linearGradient>
              <linearGradient id="lx-sticker-${id}" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fffdf8"/>
                <stop offset="100%" stop-color="#efe8d9"/>
              </linearGradient>
              <clipPath id="lx-sclip-${id}">
                <path d="M31 85 Q80 94 129 85 L121 151 Q80 159 39 151 Z"/>
              </clipPath>
            </defs>

            <!-- Пар от горячего кофе -->
            <g class="lx-cup-steam" fill="none" stroke="rgba(245, 236, 222, 0.58)" stroke-linecap="round">
              <path class="s1" d="M98 24 C95 17, 103 13, 99 6" stroke-width="2.2"/>
              <path class="s2" d="M108 26 C112 19, 105 15, 110 9" stroke-width="1.8" opacity="0.72"/>
            </g>

            <!-- Тень под донышком -->
            <ellipse class="lx-cup-shadow" cx="80" cy="195" rx="42" ry="7" fill="rgba(0, 0, 0, 0.48)" stroke="none"/>

            <!-- Конусный бумажный стакан -->
            <path d="M30 56 L130 56 L114 188 Q80 197 46 188 Z" fill="url(#lx-body-${id})" stroke="#191410" stroke-width="2.5" stroke-linejoin="round"/>
            <!-- Блик слева и тень под крышкой -->
            <path d="M44 63 L55 186 L65 187 L56 64 Z" fill="${isBlack ? "rgba(255, 255, 255, 0.11)" : "rgba(255, 255, 255, 0.30)"}" stroke="none"/>
            <path d="M31 56 Q80 65 129 56 L128 65 Q80 74 32 65 Z" fill="rgba(16, 11, 8, 0.24)" stroke="none"/>
            <!-- Тень под картонным капхолдером -->
            <path d="M40 151 Q80 159 120 151 L119 158 Q80 166 41 158 Z" fill="rgba(16, 11, 8, 0.20)" stroke="none"/>
            <!-- Кантик дна -->
            <path d="M47 183 Q80 191 113 183" fill="none" stroke="${isBlack ? "rgba(255, 255, 255, 0.14)" : "rgba(34, 25, 18, 0.26)"}" stroke-width="1.4"/>

            <!-- Крафтовая манжета (капхолдер) -->
            <path d="M31 85 Q80 94 129 85 L121 151 Q80 159 39 151 Z" fill="url(#lx-sleeve-${id})" stroke="#191410" stroke-width="2.3" stroke-linejoin="round"/>
            <!-- Рифление крафт-картона -->
            <g clip-path="url(#lx-sclip-${id})" stroke="rgba(26, 18, 10, 0.16)" stroke-width="1.2">
              <line x1="42" y1="84" x2="48" y2="158"/>
              <line x1="52" y1="85" x2="57" y2="159"/>
              <line x1="62" y1="86" x2="66" y2="160"/>
              <line x1="72" y1="87" x2="75" y2="160"/>
              <line x1="82" y1="87" x2="84" y2="160"/>
              <line x1="92" y1="87" x2="93" y2="160"/>
              <line x1="102" y1="86" x2="102" y2="160"/>
              <line x1="112" y1="85" x2="111" y2="159"/>
              <line x1="122" y1="84" x2="120" y2="158"/>
              <path d="M45 87 L52 156 L62 157 L57 88 Z" fill="rgba(255, 245, 228, 0.16)" stroke="none"/>
            </g>

            <!-- Наклейка заказа из кофейни -->
            <g transform="rotate(${tilt} 80 121)">
              <rect x="37" y="94" width="86" height="53" rx="3.5" fill="rgba(18, 12, 7, 0.28)" stroke="none" transform="translate(1.5, 2.5)"/>
              <rect x="37" y="94" width="86" height="53" rx="3.5" fill="url(#lx-sticker-${id})" stroke="#261c14" stroke-width="1.5"/>
              <line x1="42" y1="105.5" x2="118" y2="105.5" stroke="rgba(42, 32, 23, 0.24)" stroke-width="1" stroke-dasharray="2.5 2"/>
              <text x="80" y="102.5" text-anchor="middle" font-family="'JetBrains Mono','Courier New',monospace" font-size="6.4" font-weight="700" letter-spacing="1.1" fill="#6d5a47" stroke="none">RUBICON CAFE</text>
              <text x="80" y="123.5" text-anchor="middle" font-family="'JetBrains Mono','Courier New',monospace" font-size="${l1Size}" font-weight="800" letter-spacing="0.3" fill="#140f0a" stroke="none">${esc(c.l1)}</text>
              <text x="80" y="140" text-anchor="middle" font-family="'JetBrains Mono','Courier New',monospace" font-size="11.2" font-weight="800" letter-spacing="0.5" fill="${l2Color}" stroke="none">${esc(c.l2)}</text>
            </g>

            <!-- Пластиковая крышка с выступающим ободком и ступенькой -->
            <path d="M21 47 Q21 44 25 44 L135 44 Q139 44 139 47 L139 55 Q80 64 21 55 Z" fill="url(#lx-lid-${id})" stroke="#191410" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M26 44 L31 35 Q80 31 129 35 L134 44 Q80 51 26 44 Z" fill="url(#lx-lid-${id})" stroke="#191410" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M32 35 L36 28 Q80 23 124 28 L128 35 Q80 41 32 35 Z" fill="url(#lx-lid-${id})" stroke="#191410" stroke-width="2.2" stroke-linejoin="round"/>
            <ellipse cx="80" cy="29.5" rx="39" ry="4.4" fill="url(#lx-lidtop-${id})" stroke="${isBlack ? "rgba(255, 255, 255, 0.16)" : "rgba(34, 25, 18, 0.38)"}" stroke-width="1.2"/>
            <ellipse cx="104" cy="31.3" rx="6.8" ry="2.2" fill="${holeFill}" stroke="none"/>
            <circle cx="56" cy="29.5" r="1.4" fill="${isBlack ? "#0f0d0c" : "#463a30"}" stroke="none"/>
            <path d="M29 48.5 Q52 51.5 76 51.5" fill="none" stroke="${isBlack ? "rgba(255, 255, 255, 0.24)" : "rgba(255, 255, 255, 0.72)"}" stroke-width="1.8" stroke-linecap="round"/>
          </svg>`;
        };

        if (st.mode === "action") {
          p.innerHTML = `${plateHTML(st.plate || "ALEX FROST", st.phase === "outro")}${thought}${goal}
            <div class="rbp-a-foot"><button type="button" class="btn primary rbp-split-cta" data-act="action">${esc(st.action)}</button></div>`;
        } else if (st.mode === "choose" && st.opts) {
          p.innerHTML = `${plateHTML(st.plate || "ALEX · ТВОЙ ОТВЕТ")}${thought}${goal}
            <div class="rbp-split-choices">${st.opts.map((o, i) => `
              <div class="rbp-split-opt" data-pick="${i}" role="button" tabindex="0">
                <div class="rbp-split-opt-in">
                  <span class="rbp-opt-num">0${i + 1}</span>
                  <div class="rbp-split-obody"><span class="english">${enHTML(o.en)}</span>${st.optTr && o.ru ? `<small>${esc(o.ru)}</small>` : ""}${o.note ? `<em class="lx-cost ${o.bad ? "is-bad" : ""}">${esc(o.note)}</em>` : ""}</div>
                  <span class="rbp-opt-arr" title="Сказать эту фразу">▶</span>
                </div>
              </div>`).join("")}</div>
            <div class="rbp-a-foot">${micHTML()}
              <button type="button" class="rbp-ghost-ctl ${st.optTr ? "on" : ""}" data-act="optTr">RU ${st.optTr ? "скрыть" : "перевод"}</button>
            </div>`;
        } else if (st.mode === "cups") {
          p.innerHTML = `${plateHTML("ALEX · КОТОРЫЙ ТВОЙ?")}${goal}
            <div class="lx-cups">
              ${st.cups.map((c, idx) => `<button type="button" class="lx-cup" data-cup="${c.id}" aria-label="${esc(c.l1 + " " + c.l2)}">${cupSVG(c, idx)}</button>`).join("")}
            </div>`;
        } else if (st.mode === "bio") {
          const now = Math.round(Math.min(st.bpm, st.target));
          const peak = now + st.bioAdd;
          const okk = peak <= LIMIT;
          p.innerHTML = `${plateHTML("ALEX · ГОЛОС И ПУЛЬС")}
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
              <div class="rc-breath-txt"><b>${st.bioHint ? "Удерживай — вдох" : "Скажи фразу с экрана"}</b><span>${st.bioHint ? `Отпусти, когда кольцо дойдёт до светлой метки, — выдох. Пульс упадёт.${matchMedia("(pointer: fine)").matches ? " Клавиша B работает так же." : ""}` : "Палец на датчике. Машина смотрит на пульс, пока ты говоришь."}</span></div>
            </div>
            <div class="rbp-a-foot lx-bio-foot">
              <button type="button" class="btn primary rbp-split-cta" data-act="bio"><span class="english">Сказать: «${esc(st.bioLine)}»</span></button>
              ${st.bioHint ? `<span class="lx-forecast ${okk ? "is-ok" : "is-bad"}">после фразы ≈ <b>${peak}</b> ${okk ? "· под чертой ✓" : `· выше ${LIMIT} ✗ засветка ↑`}</span>` : ""}
            </div>`;
        } else {
          const loud = st.aLoud ? `<p class="lx-loud"><i>вслух</i>${esc(st.aLoud)}</p>` : "";
          const said = st.aLine ? `<p class="rbp-alex-spoken english">${enHTML(st.aLine)}</p>` : "";
          p.innerHTML = `${plateHTML("ALEX", !!st.aLine)}${loud}${said}${thought}${goal}${knowHTML()}`;
        }
      };

      const sync = () => {
        const sce = el(".rbp-split-scene");
        if (!sce) return;
        sce.classList.toggle("is-moving", st.moving);
        sce.classList.toggle("is-empty", !st.kHere);
        sce.classList.toggle("is-tense", st.aMood === "tense");
        sce.classList.toggle("is-hold", st.hold);
        sce.classList.toggle("is-rec", st.rec);
        const aKey = st.aMood === "tense" ? "alexTense" : "alexCalm";
        const kKey = !st.kHere ? "rightEmpty" : st.kMood === "happy" ? "kevinHappy" : st.kMood === "sus" ? "kevinSus" : "kevinCalm";
        host.querySelectorAll(".rbp-split-img[data-side='left']").forEach((im) => im.classList.toggle("is-on", im.dataset.frame === aKey));
        host.querySelectorAll(".rbp-split-img[data-side='right']").forEach((im) => im.classList.toggle("is-on", im.dataset.frame === kKey));
        const num = el(".lx-num");
        if (num) num.textContent = st.hold ? "3–4" : String(st.floor);
        const lbl = el(".lx-lbl");
        if (lbl) lbl.textContent = st.hold ? "HOLD" : (DIR.find((d) => d[0] === String(st.floor)) || ["", ""])[1];
      };
      const flash = (kind) => {
        const f = el(".rl-flash");
        if (!f) return;
        f.className = "rl-flash";
        void f.offsetWidth;
        f.className = "rl-flash is-" + kind;
      };
      const shake = () => {
        const s = el(".lx-scene");
        if (!s) return;
        s.classList.remove("is-jolt");
        void s.offsetWidth;
        s.classList.add("is-jolt");
      };

      // ── датчик пульса на панели ──
      const sensorOn = (bpm) => {
        st.sensor = true;
        st.bpm = bpm; st.target = bpm; st.settle = bpm; st.relaxAt = 0;
        renderP();
        cue("lift.sensor", { on: true });
        if (!trace) {
          trace = pulseTrace(el(".lx-trace"), () => st.bpm, {
            limit: LIMIT,
            onBeat: (b) => cue("pulse.beat", { bpm: Math.round(b), scene: "lift" })
          });
        }
      };
      const sensorOff = () => {
        st.sensor = false;
        if (trace) { trace.stop(); trace = null; }
        renderP();
        cue("lift.sensor", { on: false });
      };
      const spike = (n, why) => {
        const from = Math.min(st.bpm, st.target);
        st.target = clamp(from + n, 60, 150);
        st.bpm = Math.max(st.bpm, from + n * 0.45);
        st.settle = clamp(from + 4, 70, 100);
        st.relaxAt = performance.now() + 3200;
        const over = st.target > LIMIT;
        cue("lift.pulse.spike", { peak: Math.round(st.target), over, why: why || "" });
        flash(over ? "bad" : "ok");
        Sound.sfx(over ? "pop" : "ok");
        return over;
      };

      const tick = () => {
        if (dead()) return;
        const now = performance.now();
        const dt = Math.min(250, now - lastTick);
        lastTick = now;
        if (Game.paused) return;
        if (st.sensor) {
          if (st.relaxAt && now > st.relaxAt && !st.holding) st.target += (st.settle - st.target) * Math.min(1, dt * 0.0014);
          st.bpm += (st.target - st.bpm) * Math.min(1, dt * 0.0036);
          const b = Math.round(st.bpm);
          const be = el(".lx-bpm");
          if (be && be.textContent !== String(b)) be.textContent = String(b);
          const pu = el(".lx-pulse");
          if (pu) { pu.classList.toggle("is-hot", b > LIMIT); pu.classList.toggle("is-warm", b > LIMIT - 10 && b <= LIMIT); }
          const lb = el(".rc-lung-bpm");
          if (lb) {
            lb.textContent = String(b);
            lb.classList.toggle("is-amber", b > LIMIT - 10 && b <= LIMIT);
            lb.classList.toggle("is-red", b > LIMIT);
          }
          if (st.mode === "bio" && st.bioHint) {
            const fc = el(".lx-forecast");
            const peak = Math.round(Math.min(st.bpm, st.target)) + st.bioAdd;
            if (fc) {
              const okk = peak <= LIMIT;
              fc.className = "lx-forecast " + (okk ? "is-ok" : "is-bad");
              fc.innerHTML = `после фразы ≈ <b>${peak}</b> ${okk ? "· под чертой ✓" : `· выше ${LIMIT} ✗ засветка ↑`}`;
            }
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
        if (st.holding || st.mode !== "bio" || !st.bioHint || dead()) return;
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
          st.target = Math.max(66, from - 10);
          st.settle = st.target;
          st.relaxAt = 0;
          cue("breath.out", { good: true });
          breathMsg("Ровный выдох. Пульс падает", "is-ok");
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

      // Фраза под датчиком: add — на сколько она поднимет пульс; hint — показывать ли дыхание и прогноз.
      const bio = (line, add, hint) => new Promise((res) => {
        st.mode = "bio";
        st.bioLine = line;
        st.bioAdd = add;
        st.bioHint = !!hint;
        st.bioRes = res;
        st.aLine = "";
        st.aLoud = "";
        st.thought = "";
        if (hint) { st.target = Math.min(st.target, st.settle); st.relaxAt = 0; }
        renderA();
      });
      const sayBio = () => {
        if (st.mode !== "bio" || !st.bioRes || st.holding) return;
        const r = st.bioRes;
        st.bioRes = null;
        st.mode = "idle";
        st.aLine = st.bioLine;
        Sound.sfx("click");
        renderA();
        r();
      };

      // ── лифт едет ──
      let gliding = null, floorTo = 1;
      const glide = (to) => {
        floorTo = Math.max(floorTo, to);
        if (!gliding) {
          gliding = (async () => {
            st.moving = true;
            sync();
            while (st.floor < floorTo) {
              if (!(await wait(tok, 620))) { gliding = null; return false; }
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

      // ── реплики ──
      const kev = async (text, o = {}) => {
        if (o.mood) st.kMood = o.mood;
        if (o.alex) st.aMood = o.alex;
        st.kLines = [{ text }];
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
      const know = (en, r) => { st.know.push([en, r]); renderA(); };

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
        st.plate = ""; st.goal = ""; st.thought = "";
        Sound.sfx("click");
        renderA();
        r();
      };

      const choose = (o) => new Promise((res) => {
        st.mode = "choose";
        st.opts = o.opts.map((x) => ({ ...x, ru: x.ru || ru(x.en) }));
        st.plate = o.plate || "";
        st.goal = o.goal || "";
        st.thought = o.thought || "";
        st.aLoud = "";
        st.pick = res;
        cue("lift.options");
        renderA();
      });
      const pickOpt = (i, viaVoice) => {
        if (st.mode !== "choose" || !st.opts || !st.pick) return;
        const o = st.opts[i];
        if (!o) return;
        const r = st.pick;
        st.pick = null; st.opts = null; st.mode = "idle";
        st.plate = ""; st.goal = ""; st.thought = "";
        st.aLine = o.en;
        Voice.stop();
        cue("lift.answer", { id: o.id });
        Phrases.detect(o.en);
        renderA();
        r({ o, i, viaVoice: !!viaVoice });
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
      const heat = (n, why) => { st.aMood = "tense"; sync(); Heat.add(n, why); return Heat.over(); };
      const failOut = () => {
        if (finished) return;
        finished = true;
        cleanup();
        Voice.stop();
        resolve({ fail: "Засветка 100. Кевин понял, что ты не помнишь даже самого себя, и позвонил в службу безопасности." });
      };

      // ── этаж, стаканы, ПИН ──
      const pickFloor = () => new Promise((res) => { st.floorRes = res; renderP(); });
      const onFloor = (n) => {
        if (!st.floorRes) return;
        Sound.sfx("click");
        if (n !== "8") {
          think(n === "7" ? TH.f7 : n === "B1" ? TH.fB1 : TH.fOther);
          return;
        }
        const r = st.floorRes;
        st.floorRes = null;
        st.floorSel = "8";
        renderP();
        r();
      };
      const pickCup = () => new Promise((res) => {
        st.mode = "cups";
        st.cups = [{ id: "latte", l1: "OAT LATTE", l2: "3 SUGARS" }, { id: "black", l1: "BLACK", l2: "NO SUGAR" }].sort(() => Math.random() - 0.5);
        st.goal = "Кевин сказал, какой кофе твой. Возьмёшь чужой — он удивится: <b>засветка ↑</b>";
        st.cupRes = res;
        renderA();
      });
      const onCup = (id) => {
        if (st.mode !== "cups" || !st.cupRes) return;
        const r = st.cupRes;
        st.cupRes = null;
        st.mode = "idle";
        st.goal = "";
        Sound.sfx("pop");
        renderA();
        r(id);
      };
      const enterPin = (msg) => new Promise((res) => { st.pin = ""; st.pinMsg = msg || ""; st.pinRes = res; screen("pin", [["LEVEL 4 PIN", "ПИН-код четвёртого уровня"]], 1); });
      const onKeypad = (k) => {
        if (st.pMode !== "pin" || !st.pinRes) return;
        cue("lift.key", { key: k });
        if (k === "⌫") st.pin = st.pin.slice(0, -1);
        else if (k === "OK") {
          if (st.pin.length < 4) return;
          const r = st.pinRes, v = st.pin;
          st.pinRes = null;
          r(v);
          return;
        } else if (st.pin.length < 4) st.pin += k;
        st.pinMsg = "";
        renderP();
        if (st.pin.length === 4 && st.pinRes) { const r = st.pinRes, v = st.pin; st.pinRes = null; setTimeout(() => r(v), 260); }
      };

      // ── сценарий ──
      const main = async () => {
        // 0. Холл: найти этаж Вэнса в списке.
        renderP();
        thinkAloud(TH.lobby);
        st.thought = TH.lobby;
        st.goal = "Найди в списке этаж службы безопасности и нажми его на панели.";
        st.mode = "idle";
        renderA();
        await pickFloor();
        if (dead()) return;
        st.goal = ""; st.thought = "";
        st.phase = "ride";
        cue("lift.start");

        // 1. Кевин влетает в закрывающиеся двери.
        st.kHere = true;
        st.kMood = "happy";
        renderK();
        sync();
        Sound.sfx("ding");
        if (!(await kev(KV.door, { mood: "happy" }))) return;
        think(TH.intro);
        if (!(await kev(KV.hi, { mood: "happy" }))) return;
        glide(2);
        if (!(await kev(KV.coffee))) return;
        if (!(await kev(KV.which))) return;
        st.thought = "";
        const cup = await pickCup();
        if (dead()) return;
        if (cup === "black") {
          score(true);
          if (!(await kev(KV.cupOk, { mood: "happy" }))) return;
        } else {
          score(false);
          if (heat(5, "взял чужой кофе: не знаешь, что пьёшь сам")) return failOut();
          if (!(await kev(KV.cupNo, { mood: "sus" }))) return;
        }
        st.aMood = "calm";
        know("black coffee, no sugar", "чёрный кофе без сахара");

        // 2. Новости: взлом изнутри, Кевин провалил полиграф.
        glide(3);
        if (!(await kev(KV.hack, { mood: "calm" }))) return;
        if (!(await kev(KV.failed))) return;
        let r = await choose({ opts: [{ id: "how", en: ME.how }, { id: "you", en: ME.didYou }] });
        if (dead()) return;
        if (r.o.id === "you" && !(await kev(KV.notMe, { mood: "happy" }))) return;
        if (!(await kev(KV.stapler, { mood: "calm" }))) return;

        // 3. Стоп. Кабину дёргает — и вслух вырывается русское слово.
        st.hold = true;
        st.moving = false;
        st.aMood = "tense";
        st.kMood = "sus";
        st.aLine = "";
        st.aLoud = TH.slip;
        shake();
        flash("bad");
        Sound.sfx("stamp");
        cue("lift.jolt");
        cue("lift.slip");
        thinkAloud(TH.slip);
        screen("hold", [["CAR STOPPED", "кабина остановлена"]], -1);
        renderA();
        renderK();
        sync();
        if (!(await wait(tok, 1500))) return;
        if (!(await kev(KV.chort, { mood: "sus" }))) return;
        r = await choose({
          thought: TH.slipAfter,
          opts: [
            { id: "short", en: ME.short, note: "звучит так же · Кевин поверит" },
            { id: "movies", en: ME.movies, note: "полуправда · сегодня это опасное слово", bad: true },
            { id: "forget", en: ME.forget, note: "он всё слышал · засветка ↑", bad: true }
          ]
        });
        if (dead()) return;
        state.flags.rbLiftSlip = r.o.id;
        if (r.o.id === "short") {
          score(true, r.viaVoice);
          if (!(await kev(KV.shortOk, { mood: "sus" }))) return;
        } else {
          score(false);
          if (heat(r.o.id === "movies" ? 3 : 6, "русское слово вслух при Кевине")) return failOut();
          if (!(await kev(r.o.id === "movies" ? KV.russian : KV.nothing, { mood: "sus" }))) return;
        }

        // 4. Экран: пропуск Кевина отозван. Ждать 20 минут нельзя.
        st.rec = true;
        st.aMood = "calm";
        st.aLine = "";
        Sound.sfx("msgpush");
        cue("lift.hold");
        screen("hold", [
          ["Revoked badge on board: BROOKS, K.", "В кабине отозванный пропуск: Брукс К.", "is-bad"],
          ["Security notified · ETA 20 MIN", "Охрана уведомлена · будет через 20 минут"]
        ], -1);
        renderA();
        sync();
        if (!(await kev(KV.revoked, { mood: "sus" }))) return;
        if (!(await kev(KV.late))) return;
        if (!(await kev(KV.ran, { hold: 1.15 }))) return;
        Sound.sfx("pop");
        screen("hold", [
          ["Revoked badge on board: BROOKS, K.", "В кабине отозванный пропуск: Брукс К.", "is-bad"],
          ["LEVEL 4 ESCORT OVERRIDE available", "Доступен обход: сотрудник Level 4 ручается за пассажира", "is-ok"]
        ], 0);
        if (!(await kev(KV.escort, { mood: "happy" }))) return;
        if (!(await kev(KV.please, { mood: "calm", hold: 1.1 }))) return;
        UI.goal("Лифт стоит из-за пропуска Кевина. Сними блокировку своим допуском Level 4");

        // 5. Проверка первая: что у тебя есть.
        await action("Приложить пропуск к считывателю", { plate: "ALEX · ПРОВЕРКА 1 ИЗ 3", goal: "Три проверки: <b>пропуск</b>, ПИН, пульс и голос. Пропуск висит у тебя на куртке." });
        if (dead()) return;
        cue("lift.badge");
        st.pDone[0] = true;
        screen("hold", [
          ["FROST, ALEX · LEVEL 4", "Фрост, Алекс · уровень 4", "is-ok"],
          ["Override today: CLINIC 204 · 08:19", "Обход сегодня: клиника, палата 204 · 08:19", "is-warn"]
        ], 1);
        if (!(await kev(KV.override, { mood: "sus" }))) return;
        r = await choose({
          goal: "Красный огонёк <b>REC</b>: в кабине идёт запись.",
          opts: [
            { id: "signed", en: ME.signed, note: "бытовая причина · звучит как ты" },
            { id: "later", en: ME.later, note: "напомнить про запись · Кевин замолчит" },
            { id: "deleted", en: ME.deleted, note: "правда под запись · засветка ↑↑", bad: true }
          ]
        });
        if (dead()) return;
        state.flags.rbLiftOverride = r.o.id;
        if (r.o.id === "deleted") {
          score(false);
          if (heat(12, "признался под запись, что удалил файл")) return failOut();
          if (!(await kev(KV.recording, { mood: "sus" }))) return;
        } else {
          score(true, r.viaVoice);
          if (!(await kev(r.o.id === "signed" ? KV.classic : KV.notHere, { mood: r.o.id === "signed" ? "happy" : "calm" }))) return;
        }
        st.aMood = "calm";

        // 6. Проверка вторая: что ты знаешь. ПИН — день рождения, которого ты не помнишь.
        st.aLine = "";
        screen("hold", [["Enter LEVEL 4 PIN", "Введите ПИН четвёртого уровня"]], 1);
        think(TH.pin);
        if (!(await kev(KV.pin, { mood: "happy" }))) return;
        let asked = false, triedType = false;
        while (!asked) {
          r = await choose({
            plate: "ALEX · ПРОВЕРКА 2 ИЗ 3",
            goal: "Свой день рождения ты не помнишь. Кевин — помнит.",
            opts: [
              { id: "quiz", en: ME.quiz, note: "будто проверяешь его · чисто" },
              { id: "straight", en: ME.straight, note: "в лоб · он удивится · засветка ↑", bad: true },
              ...(triedType ? [] : [{ id: "type", en: ME.youType, note: "пусть наберёт сам" }])
            ]
          });
          if (dead()) return;
          if (r.o.id === "type") {
            triedType = true;
            if (!(await kev(KV.noType, { mood: "sus" }))) return;
          } else if (r.o.id === "quiz") {
            asked = true;
            score(true, r.viaVoice);
            if (!(await kev(KV.bday, { mood: "happy" }))) return;
          } else {
            asked = true;
            score(false);
            if (heat(5, "спросил у Кевина собственный день рождения")) return failOut();
            if (!(await kev(KV.bdaySus, { mood: "sus" }))) return;
          }
        }
        st.aMood = "calm";
        know("from Columbus, Ohio", "родом из Колумбуса, штат Огайо");
        st.aLine = "";
        st.goal = "";
        think(TH.date);
        let pinTries = 0, wrongOrder = false;
        let pinWait = enterPin();
        for (;;) {
          const v = await pinWait;
          if (dead()) return;
          if (v === "0407") break;
          pinTries += 1;
          flash("bad");
          Sound.sfx("wrong");
          // Клавиатура снова ждёт ввод сразу: реплику Кевина можно не дослушивать.
          pinWait = enterPin("WRONG PIN");
          if (v === "0704") {
            wrongOrder = true;
            if (heat(4, "набрал дату по-европейски: день первым")) return failOut();
            think(TH.dateBad);
            if (!(await kev(KV.july, { mood: "sus" }))) return;
          } else {
            if (heat(2, "неверный ПИН")) return failOut();
            if (!(await kev(KV.monthFirst, { mood: "calm" }))) return;
          }
        }
        state.flags.rbLiftPin = wrongOrder ? "dayFirst" : pinTries ? "wrong" : "clean";
        score(pinTries === 0);
        st.pDone[1] = true;
        st.aMood = "calm";
        Sound.sfx("ok");
        screen("hold", [["PIN accepted", "ПИН принят", "is-ok"]], 2);
        know("birthday: April 7 → 04/07", "день рождения: 7 апреля, по-американски 04/07");
        if (!wrongOrder) think(TH.dateOk);
        if (!(await kev(KV.pinOk, { mood: "happy" }))) return;

        // 7. Проверка третья: кто ты есть. На собственном имени пульс уходит за черту.
        st.thought = "";
        await action("Положить палец на датчик", { plate: "ALEX · ПРОВЕРКА 3 ИЗ 3", goal: "Последняя: машина слушает голос и смотрит на <b>пульс</b>. Черта — ${LIMIT}.".replace("${LIMIT}", LIMIT) });
        if (dead()) return;
        sensorOn(84);
        screen("hold", [["Thumb on sensor. Read aloud:", "Палец на датчике. Прочтите вслух:"], ["1 · \"I am Alex Frost.\"", "«Я — Алекс Фрост.»", "is-say"], ["2 · \"I vouch for Kevin Brooks.\"", "«Я ручаюсь за Кевина Брукса.»", "is-say"]], 2);
        await bio(ME.name, 44, false);
        if (dead()) return;
        st.aMood = "tense";
        spike(44, "name");
        cue("lift.name");
        screen("hold", [["PULSE 128 · STATEMENT REJECTED", "Пульс 128 · фраза отклонена", "is-bad"], ["1 · \"I am Alex Frost.\"", "«Я — Алекс Фрост.»", "is-say"]], 2);
        sync();
        if (!(await wait(tok, 900))) return;
        if (!(await kev(KV.whoa, { mood: "sus", hold: 1.15 }))) return;
        await Promise.all([think(TH.name), wait(tok, 2400)]);
        if (dead()) return;
        if (!(await kev(KV.breathe, { mood: "calm" }))) return;
        state.flags.rbNameJump = true;
        let nameFails = 0;
        for (;;) {
          await bio(ME.name, 30, true);
          if (dead()) return;
          const from0 = Math.min(st.bpm, st.target);
          const over = from0 + 30 > LIMIT;
          spike(over ? 30 : 108 - from0, "name");
          if (!over) break;
          nameFails += 1;
          screen("hold", [["PULSE " + Math.round(st.target) + " · STATEMENT REJECTED", "Пульс выше черты · фраза отклонена", "is-bad"], ["1 · \"I am Alex Frost.\"", "«Я — Алекс Фрост.»", "is-say"]], 2);
          if (heat(4, "машина не верит твоему имени")) return failOut();
          if (!(await kev(KV.again, { mood: "sus" }))) return;
        }
        state.flags.rbLiftNameFails = nameFails;
        score(nameFails === 0);
        st.aMood = "calm";
        screen("hold", [["PULSE " + Math.round(st.target) + " · ACCEPTED", "Пульс под чертой · принято", "is-ok"], ["2 · \"I vouch for Kevin Brooks.\"", "«Я ручаюсь за Кевина Брукса.»", "is-say"]], 2);
        sync();
        if (!(await kev(KV.passed, { mood: "happy" }))) return;
        await bio(ME.vouch, 3, false);
        if (dead()) return;
        spike(3, "vouch");
        st.pDone[2] = true;
        Sound.sfx("ok");
        screen("ok", [["ESCORT OVERRIDE ACCEPTED", "Обход принят", "is-ok"], ["Logged: A. FROST vouches for K. BROOKS · 08:56", "В журнале: А. Фрост ручается за К. Брукса · 08:56"]], 2);
        await Promise.all([think(TH.vouch), wait(tok, 2600)]);
        if (dead()) return;
        state.flags.rbKevinOwes = true;

        // 8. Блокировка снята. Седьмой этаж: Кевин отдаёт долг одним правилом.
        st.hold = false;
        st.rec = false;
        sensorOff();
        st.thought = "";
        st.aLine = "";
        cue("lift.release");
        renderA();
        sync();
        UI.goal("Доехать до Вэнса к девяти");
        glide(6);
        if (!(await kev(KV.vouched, { mood: "calm", hold: 1.15 }))) return;
        if (!(await glide(7))) return;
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
              { id: "forgot", en: ME.forgot },
              { id: "usual", en: ME.theUsual },
              { id: "pizza", en: ME.pizza }
            ].filter((o) => !tried.has(o.id))
          });
          if (dead()) return;
          if (r.o.id === "usual") break;
          tried.add(r.o.id);
          if (!(await kev(r.o.id === "forgot" ? KV.bzzt : KV.pineapple, { mood: r.o.id === "forgot" ? "happy" : "sus" }))) return;
        }
        score(tried.size === 0, r.viaVoice);
        if (!(await kev(KV.usual, { mood: "happy" }))) return;
        if (!(await kev(KV.bye, { mood: "happy" }))) return;

        // Кевин выходит. Последний пролёт — один.
        cue("lift.doors", { open: false, floor: 7 });
        Sound.sfx("ding");
        st.kHere = false;
        st.kLines = [];
        st.aLine = "";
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
        Dossier.set("kevin", "note", "Провалил полиграф из-за красного степлера, пропуск отозван. Я поручился за него под запись — он мой должник");
        Clues.add("kevinSchool");
        Notes.add({ kind: "heard", src: "talk", time: "08:53", text: "Кевин о тебе: чёрный кофе без сахара, родом из Колумбуса (Огайо), день рождения 7 апреля — по-американски 04/07, месяц первым." });
        Notes.add({ kind: "heard", src: "talk", time: "08:56", text: "Лифт встал: у Кевина отозвали пропуск. Я снял блокировку допуском Level 4 — в журнале теперь второй обход за утро и запись «А. Фрост ручается за К. Брукса». На фразе «I am Alex Frost» пульс ушёл за черту 110; сбил выдохом. Правило Кевина: никогда не говорить Вэнсу «I don't remember», лучше «The usual». Деталей не выдумывать." });
        Phrases.unlock("usual");
        Phrases.unlock("black");
        Store.save();

        st.phase = "outro";
        thinkAloud(TH.out);
        await action("Выйти к посту досмотра →", { plate: "ЭТАЖ 08 · СЛУЖБА БЕЗОПАСНОСТИ", thought: TH.out });
        if (dead()) return;
        finished = true;
        cleanup();
        Voice.stop();
        resolve();
      };

      // ── ввод ──
      const curTexts = () => (st.mode === "choose" && st.opts ? st.opts.map((o) => o.en) : st.mode === "bio" && !st.holding ? [st.bioLine] : []);
      vp = voicePick(tok, host, curTexts, (i, v) => {
        if (st.mode === "bio") sayBio();
        else pickOpt(i, v);
      });

      function onKey(e) {
        if (dead() || Game.paused || !$("#modal").hidden) return;
        const a = document.activeElement;
        if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
        if (e.code === "KeyB") { if (!e.repeat) startBreath(); return; }
        if (st.pMode === "pin" && st.pinRes) {
          if (/^[0-9]$/.test(e.key)) { e.preventDefault(); onKeypad(e.key); return; }
          if (e.key === "Backspace") { e.preventDefault(); onKeypad("⌫"); return; }
        }
        if (st.floorRes && /^[1-8]$/.test(e.key)) { e.preventDefault(); onFloor(e.key); return; }
        if (st.mode === "choose") {
          if (/^[1-3]$/.test(e.key)) { e.preventDefault(); pickOpt(Number(e.key) - 1, false); }
          return;
        }
        if (st.mode === "action" && e.key === "Enter") { e.preventDefault(); doAction(); }
        if (st.mode === "bio" && e.key === "Enter") { e.preventDefault(); sayBio(); }
      }
      function onKeyUp(e) { if (e.code === "KeyB") releaseBreath(); }
      window.addEventListener("keydown", onKey);
      window.addEventListener("keyup", onKeyUp);

      host.onclick = (e) => {
        if (dead()) return;
        if (e.target.closest(".w")) return;
        if (e.target.closest("[data-breath]")) return;
        const fl = e.target.closest("[data-floor]");
        if (fl) { onFloor(fl.dataset.floor); return; }
        const key = e.target.closest("[data-key]");
        if (key) { onKeypad(key.dataset.key); return; }
        const cupEl = e.target.closest("[data-cup]");
        if (cupEl) { onCup(cupEl.dataset.cup); return; }
        const act = e.target.closest("[data-act]");
        if (act) {
          const a = act.dataset.act;
          if (a === "action") doAction();
          else if (a === "bio") sayBio();
          else if (a === "pTr") { st.pTr = !st.pTr; Sound.sfx("click"); renderP(); }
          else if (a === "trK") { st.trK = !st.trK; Sound.sfx("click"); renderK(); }
          else if (a === "optTr") { st.optTr = !st.optTr; Sound.sfx("click"); renderA(); }
          else if (a === "mic" && vp) { vp.toggle(); setTimeout(renderA, 60); }
          return;
        }
        const p = e.target.closest("[data-pick]");
        if (p) pickOpt(Number(p.dataset.pick), false);
      };

      renderK();
      renderA();
      renderP();
      sync();
      iv = setInterval(tick, 80);
      main();
    });
  };
})();
