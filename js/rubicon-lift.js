// Глава 1 «Чужой голос», сцена 4: лифт с Кевином — «Доступ на восьмой».
// Ты вызываешь лифт на 8-й этаж (служба безопасности), в закрывающиеся двери вбегает Кевин с двумя стаканами кофе.
// По дороге в ливень кабину на секунду дёргает — вырывается русское «Чёрт!», но лифт едет дальше до 7-го этажа.
// На 7-м этаже кончается общая зона: чтобы подняться выше, на закрытый 8-й этаж СБ, нужно подтвердить допуск Level 4:
//   1) пропуск (и на экране всплывает утренний обход в клинике под камерой REC);
//   2) дата рождения из анкеты (которую приходится выудить у Кевина и набрать по-американски: месяц первым).
// После проверки Кевин выходит на своём 7-м этаже с коротким советом перед Вэнсом, а ты поднимаешься один на 8-й.
// Отсчётов времени нет. Подключается после js/rubicon-ch1.js.

(() => {
  if (typeof RubiconPlay === "undefined" || !window.RubStage) return;
  const { K, cue, E, P, M, wait, speak, thinkAloud, voicePick } = RubStage;

  // Фразы и улика нужны и следующим сценам.
  K.PHRASES.push(
    { id: "usual", en: "The usual.", ru: "Как обычно.", use: "Короткий ответ вместо «не помню»: подходит почти к любому бытовому вопросу.", any: ["the usual", "as always", "nothing special"] },
    { id: "black", en: "Black. No sugar.", ru: "Чёрный. Без сахара.", use: "Сказать, какой кофе ты пьёшь.", any: ["black no sugar", "no sugar"] },
    { id: "catch", en: "Sorry? I didn't catch that.", ru: "Простите? Я не расслышал.", use: "Переспросить — или сделать вид, что не понял.", any: ["didnt catch that", "did not catch that"] }
  );
  K.CLUES.kevinSchool = { ru: "Лифт с Кевином Бруксом. Вэнс снял с него допуск к Ядру после полиграфа. Совет Кевина: никогда не говорить Вэнсу «я не помню» — он слышит «я это скрываю», а перед ответом медленно выдохнуть, чтобы пульс оставался ровным." };

  if (/[?&]lift=old\b/.test(location.search)) return;

  Object.assign(K.glossary, {
    alive: "живой", "you're alive": "ты живой", "hold the door": "придержи дверь", "pull up": "подъехать, остановиться у входа", pull: "тянуть; подъехать",
    "oat latte": "латте на овсяном молоке", oat: "овсяный", latte: "латте", sugars: "порции сахара", "no sugar": "без сахара",
    sugar: "сахар", "no fun": "никакого веселья", fun: "веселье, радость", "that's mine": "это моё", "since when": "с каких это пор",
    since: "с (каких пор)", hacked: "взломал", "test server": "тестовый сервер", "from inside": "изнутри", testing: "проверяет",
    lead: "ведущий инженер", "every lead": "каждого ведущего", failed: "провалил, не прошёл", "core access": "допуск к Главному ядру",
    "coffee machine": "кофемашина", fix: "починить", asked: "спросил", "small stuff": "мелочи", "went quiet": "замолчал", quiet: "тихий, замолчал",
    "hit one-thirty": "подскочил до ста тридцати", "one-thirty": "сто тридцать (130)", chort: "«чорт» — так Кевин услышал русское слово",
    "short circuit": "короткое замыкание", short: "короткий", circuit: "цепь, контур", russian: "русский", "old movies": "старые фильмы",
    "forget it": "забудь", die: "умереть", word: "слово", elevator: "лифт", general: "общий, для всех сотрудников",
    ends: "заканчивается", restricted: "закрытый, с ограниченным доступом", "access granted": "доступ разрешён",
    clinic: "клиника", "signed myself out": "выписал себя сам", hospitals: "больницы",
    "classic you": "узнаю тебя", classic: "типичный, в твоём духе", "not here": "не здесь", later: "позже", recording: "записывает",
    camera: "камера", deleted: "удалил", birthday: "день рождения", birthdate: "дата рождения", identity: "личность",
    digits: "цифры", "four digits": "четыре цифры", quiz: "викторина, проверка", "april seventh": "седьмое апреля", april: "апрель",
    seventh: "седьмое", mug: "кружка", hometown: "родной город", "hometown boy": "парень из родного города", "how hard": "как сильно",
    "hit your head": "ударился головой", type: "набрать, напечатать", "july fourth": "четвёртое июля (День независимости США)", july: "июль",
    fourth: "четвёртое", "month first": "сначала месяц", "zero-four": "ноль-четыре", "zero-seven": "ноль-семь",
    "zero-seven-zero-four": "ноль-семь-ноль-четыре (0704)", "invalid date": "неверная дата", invalid: "неверный", date: "дата",
    mm: "месяц (MM)", dd: "день (DD)", "my floor": "мой этаж", "go up": "подняться наверх", warning: "предупреждение",
    "i'm hiding it": "я это скрываю", hears: "слышит", "breathe out": "выдохни", breathe: "дышать", slow: "медленно",
    keeps: "держит, сохраняет", flat: "ровный, без скачков", "when's": "когда (when is)",
    "security office": "служба безопасности", "data center": "дата-центр", data: "данные", center: "центр",
    "research labs": "исследовательские лаборатории", research: "исследовательский", legal: "юристы", hr: "отдел кадров",
    cafeteria: "столовая", conference: "переговорные", lobby: "холл", service: "служебный этаж", directory: "справочник этажей",
    "car stopped": "кабина остановлена", stopped: "остановлен", "did you do it": "это сделал ты",
    "level 4 verified": "допуск Level 4 подтверждён", verified: "подтверждено", active: "активен, действует"
  });

  const KV = {
    door: E("kevin", "Hold the door!", "Придержи дверь!", "издалека, на бегу, запыхавшись"),
    hi: E("kevin", "Alex! You're alive!", "Алекс! Живой!", "радостно, на выдохе: он правда волновался"),
    coffee: E("kevin", "Saw Vance's car pull up. Grabbed you a coffee.", "Увидел, как подъехала машина Вэнса. Захватил тебе кофе.", "быстро, с улыбкой, протягивая два стакана"),
    which: E("kevin", "Oat latte, three sugars — that's me. Black, no sugar — that's you.", "Овсяный латте, три сахара — это я. Чёрный, без сахара — это ты.", "чётко, по одному стакану на каждую половину фразы"),
    cupOk: E("kevin", "Black. No sugar. No fun. That's my boss.", "Чёрный. Без сахара. Без радости. Узнаю босса.", "три коротких удара, с улыбкой"),
    cupNo: E("kevin", "Whoa, that's mine! Since when do you take sugar?", "Эй, это мой! С каких пор ты пьёшь с сахаром?", "со смехом, но удивлён всерьёз"),
    hack: E("kevin", "Somebody hacked our test server last night. From inside.", "Ночью кто-то взломал наш тестовый сервер. Изнутри.", "улыбка гаснет; вполголоса, покосившись на камеру в углу"),
    failed: E("kevin", "Vance is testing every lead. My pulse jumped — he pulled my Core access.", "Вэнс проверяет каждого ведущего. У меня прыгнул пульс — он снял с меня допуск к Ядру.", "вполголоса, с горьким смешком на второй фразе"),
    notMe: E("kevin", "Me? I can't even fix the coffee machine.", "Я? Я даже кофемашину починить не могу.", "искренне обижен, комично"),
    howFail: E("kevin", "He asked about small stuff, then went quiet. My pulse hit one-thirty.", "Спрашивал про мелочи, потом просто замолчал. Пульс подскочил до ста тридцати.", "тише, вспоминая; пауза перед «then went quiet»"),
    chort: E("kevin", "Chort? What's \"chort\"?", "«Чорт»? Что такое «чорт»?", "растерянно, повторяя незнакомое слово с американским акцентом"),
    shortOk: E("kevin", "Short circuit. Great. We're going to die in here.", "Короткое замыкание. Отлично. Мы тут умрём.", "паника нарастает с каждой фразой, комично"),
    russian: E("kevin", "Russian? Today? Don't say that word near Vance.", "Русский? Сегодня? Не говори это слово при Вэнсе.", "шёпотом, оглядываясь на камеру"),
    nothing: E("kevin", "That was not nothing, boss.", "Это было не «ничего», босс.", "медленно, настороженно"),
    floor7Check: E("kevin", "My floor. Elevator won't go to eight without a Level 4 check.", "Мой этаж. На восьмой лифт не поедет без проверки Level 4.", "двери открылись на седьмом; кивает на экран панели, придерживая дверь"),
    override: E("kevin", "You used an override today? In the clinic?", "Ты сегодня уже пользовался обходом? В клинике?", "читает с экрана через твоё плечо; брови вверх"),
    classic: E("kevin", "With a Level 4 override. Classic you.", "Обходом четвёртого уровня. Узнаю тебя.", "качает головой, с усмешкой"),
    notHere: E("kevin", "Right. Right. Not here.", "Точно. Точно. Не здесь.", "косится на красный огонёк камеры, шёпотом"),
    recording: E("kevin", "Boss! That camera is recording!", "Босс! Камера же пишет!", "шипит сквозь зубы, в ужасе"),
    dobHint: E("kevin", "Just your birthday, boss. Four digits — standard security check.", "Просто твой день рождения, босс. Четыре цифры — обычная проверка личности.", "спокойно, подбадривая кивком на клавиатуру"),
    bday: E("kevin", "April seventh! I gave you that Columbus mug. Hometown boy.", "Седьмое апреля! Я подарил тебе кружку с Колумбусом. Родной город.", "гордо, как отличник"),
    bdaySus: E("kevin", "You're asking me? April seventh. How hard did you hit your head?", "Ты меня спрашиваешь? Седьмое апреля. Как сильно ты ударился головой?", "после паузы; смотрит внимательно"),
    noType: E("kevin", "It's your clearance check, boss. I'm not touching it.", "Это проверка твоего допуска, босс. Я к ней не притронусь.", "отдёргивает руки с нервной усмешкой"),
    july: E("kevin", "Zero-seven-zero-four? That's July fourth. Month first, boss.", "Ноль-семь-ноль-четыре? Это четвёртое июля. Сначала месяц, босс.", "со смешком; «Month first» — раздельно"),
    monthFirst: E("kevin", "April. Seventh. Month first. Zero-four, zero-seven.", "Апрель. Седьмое. Сначала месяц. Ноль-четыре, ноль-семь.", "медленно, по слову, как ребёнку"),
    dobOk: E("kevin", "Cleared. Glad one of us still has Level 4.", "Пустило. Рад, что хотя бы у одного из нас остался Level 4.", "выдыхает с облегчением и тёплой усмешкой"),
    warn: E("kevin", "One warning before you go up.", "Одно предупреждение, пока ты не поехал выше.", "вполголоса, уже стоя в дверях седьмого этажа; серьёзно"),
    never: E("kevin", "Never tell Vance \"I don't remember.\" He hears \"I'm hiding it.\"", "Никогда не говори Вэнсу «я не помню». Он слышит «я это скрываю».", "медленно, глядя в глаза; фразы в кавычках выделяет голосом"),
    breatheTip: E("kevin", "And before you answer, breathe out slow. Keeps your pulse flat. Good luck, boss.", "И перед ответом медленно выдохни. Пульс останется ровным. Удачи, босс.", "вполголоса, уже из коридора; на «Good luck, boss» — тепло")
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
    youType: P("You type it.", "Набери сам.")
  };

  const TH = {
    lobby: M("Вэнс ждёт к девяти. Знать бы ещё, на каком он этаже.", "сухо, про себя, глядя на панель"),
    f7: M("Седьмой — AI Security. Судя по карте, мой отдел. Но полиграф — у службы безопасности.", "ровно, рассуждает"),
    fB1: M("Служебный этаж. Мне там делать нечего.", "бегло, отмахиваясь"),
    fOther: M("Не туда. Мне нужна служба безопасности.", "бегло"),
    intro: M("Рыжий парень с кофе машет мне, как старому другу. Я вижу его первый раз в жизни.", "настороженно, про себя; вторая фраза суше"),
    slip: M("Чёрт!", "ВСЛУХ, резко, на выдохе: вырвалось само, когда кабину дёрнуло"),
    slipAfter: M("Это вырвалось вслух. По-русски.", "холодея, одними губами"),
    dob: M("Дата рождения. Четыре цифры, которые знает Алекс Фрост. А я — нет.", "сухо, с досадой"),
    date: M("Седьмое апреля. Набирай.", "коротко, сам себе"),
    dateOk: M("Месяц — первым. Здесь пишут так. Рука чуть не набрала наоборот.", "тихо, с удивлением на второй фразе"),
    dateBad: M("День — первым. Так пишут не здесь. Чья это привычка?", "медленно; последний вопрос почти шёпотом"),
    out: M("Пропуск у меня есть. Кофе и день рождения мне подсказал коллега, которого я вижу впервые. Через пару минут это проверит Вэнс.", "ровно, по одному факту; последняя фраза тише")
  };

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
  const STEPS = [["BADGE", "пропуск Level 4"], ["BIRTHDATE", "дата из анкеты"]];

  if (typeof SCENES !== "undefined" && SCENES["r1-lift"]) {
    SCENES["r1-lift"].goal = "Доехать до Вэнса к девяти. Кевин уверен, что ты всё помнишь";
    SCENES["r1-lift"].boot = () => {};
  }

  RubiconPlay.lift = function (sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const st = {
        phase: "lobby", floor: 1, moving: false, hold: false, rec: false,
        kMood: "calm", aMood: "calm", kHere: false, kSpeaking: false,
        kLines: [], lastK: "", trK: false,
        kNext: null, kReady: false, kNextLbl: "",
        mode: "idle", // idle | action | choose | cups
        plate: "", goal: "", thought: "", aLine: "", aLoud: "", know: [],
        opts: null, optTr: false, pick: null,
        action: null, actionRes: null, cupRes: null,
        // панель
        pMode: "floors", pLines: [], pStep: -1, pDone: [false, false], pin: "", pinMsg: "", pinRes: null, floorRes: null, pTr: false
      };
      let finished = false, vp = null;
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
        if (vp) vp.stop();
        if (st.kNext) { const fn = st.kNext; st.kNext = null; fn(); }
        window.removeEventListener("keydown", onKey);
        host.onclick = null;
      };
      Game.onLeave(() => { cleanup(); Voice.stop(); });

      // ── панель лифта ──
      const renderP = () => {
        const lcd = el(".lx-lcd"), ctl = el(".lx-ctl");
        if (!lcd || !ctl) return;
        const pan = el(".lx-panel");
        pan.dataset.mode = st.pMode;
        if (st.pMode === "floors") {
          lcd.innerHTML = `<p class="lx-h english">${enHTML("DIRECTORY")}</p><ul class="lx-dir">${DIR.map(([n, t]) => `<li><b>${n}</b><span class="english">${enHTML(t)}</span>${st.pTr ? `<small>${DIR_RU[n]}</small>` : ""}</li>`).join("")}</ul>`;
          ctl.innerHTML = `<div class="lx-keys lx-floors">${DIR.map(([n]) => `<button type="button" class="lx-key ${st.floorSel === n ? "is-on" : ""}" data-floor="${n}" ${st.floorRes ? "" : "disabled"}>${n}</button>`).join("")}</div>
            <button type="button" class="lx-mini ${st.pTr ? "on" : ""}" data-act="pTr">RU ${st.pTr ? "скрыть" : "перевод"}</button>`;
          return;
        }
        const steps = st.pStep >= 0 ? `<ol class="lx-steps">${STEPS.map(([t, r], i) => `<li class="${st.pDone[i] ? "is-done" : i === st.pStep ? "is-cur" : ""}"><i>${st.pDone[i] ? "✓" : i + 1}</i><b class="english">${enHTML(t)}</b><small>${r}</small></li>`).join("")}</ol>` : "";
        lcd.innerHTML = `<p class="lx-h ${st.pMode === "ok" ? "is-ok" : "is-warn"} english">${enHTML(st.pMode === "ok" ? "ACCESS GRANTED" : "FLOOR 8 · RESTRICTED")}</p>
          ${st.pLines.map((l) => `<p class="lx-line ${l[2] || ""}"><span class="english">${enHTML(l[0])}</span>${st.pTr && l[1] ? `<small>${esc(l[1])}</small>` : ""}</p>`).join("")}${steps}`;
        if (st.pMode === "pin") {
          const dots = [0, 1, 2, 3].map((i) => `<i class="${st.pin[i] ? "is-on" : ""}">${st.pin[i] || ""}</i>`).join("");
          ctl.innerHTML = `<div class="lx-pin ${st.pinMsg ? "is-bad" : ""}"><span>MM/DD</span>${dots}</div>${st.pinMsg ? `<p class="lx-pinmsg">${esc(st.pinMsg)}</p>` : ""}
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
        const body = L.length
          ? `<p class="rbp-kevin-en english">${enHTML(L[0].text)}</p>${st.trK ? `<p class="rbp-lift-ru">${esc(ru(L[0].text))}</p>` : ""}`
          : st.lastK ? "" : `<p class="rbp-kevin-note">На пропуске: KEVIN BROOKS · AI SECURITY · FL 7. Он меня знает. Я его — нет.</p>`;
        const foot = st.kNext
          ? `<div class="lx-kfoot">
              <span class="lx-khint">Нажми на слово — перевод</span>
              <button type="button" class="lx-next ${st.kReady ? "is-ready" : ""}" data-act="next">${esc(st.kNextLbl || "Дальше →")}</button>
            </div>`
          : "";
        p.innerHTML = `<div class="rbp-k-plate">
            <span class="rbp-kevin-spk ${st.kSpeaking ? "is-speaking" : ""}"><span class="rb-eq" aria-hidden="true"><i></i><i></i><i></i></span><b>KEVIN</b></span>
            <span class="rbp-k-line"></span>
            ${L.length ? `<button type="button" class="rbp-ghost-ctl ${st.trK ? "on" : ""}" data-act="trK">RU ${st.trK ? "скрыть" : "перевод"}</button>` : ""}
          </div>${body}${foot}`;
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
        if (num) num.textContent = String(st.floor);
        const lbl = el(".lx-lbl");
        if (lbl) lbl.textContent = st.hold ? "LEVEL 4" : (DIR.find((d) => d[0] === String(st.floor)) || ["", ""])[1];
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
      const nextKev = () => {
        if (!st.kNext) return;
        const fn = st.kNext;
        st.kNext = null;
        st.kReady = false;
        st.kNextLbl = "";
        st.kLines = [];
        UI.hideGloss();
        Sound.sfx("click");
        renderK();
        fn();
      };
      const kev = async (text, o = {}) => {
        if (o.mood) st.kMood = o.mood;
        if (o.alex) st.aMood = o.alex;
        st.kLines = [{ text }];
        st.lastK = text;
        st.kSpeaking = true;
        st.kReady = false;
        st.kNextLbl = o.pause ? (o.nextLabel || "Дальше →") : "";

        let skipped = false;
        let nextPromise = null;
        if (o.pause) {
          nextPromise = new Promise((res) => {
            st.kNext = () => {
              skipped = true;
              Voice.stop();
              res();
            };
          });
        }

        renderK();
        sync();

        const sp = speak(tok, "kevin", text, o);
        const ok = o.pause ? await Promise.race([sp, nextPromise.then(() => !dead())]) : await sp;
        st.kSpeaking = false;
        if (!ok || dead()) { st.kNext = null; return false; }

        const s = el(".rbp-kevin-spk");
        if (s) s.classList.remove("is-speaking");

        if (o.pause) {
          if (o.afterThought) {
            st.thought = o.afterThought;
            renderA();
            if (!skipped) thinkAloud(o.afterThought);
          }
          if (!skipped) {
            st.kReady = true;
            const nb = el("[data-act='next']");
            if (nb) nb.classList.add("is-ready");
            await nextPromise;
            if (dead()) return false;
          }
          const kf = el(".lx-kfoot");
          if (kf) kf.remove();
        }
        return !dead();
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

      // ── этаж, стаканы, дата рождения ──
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
      const enterDob = (msg) => new Promise((res) => {
        st.pin = "";
        st.pinMsg = msg || "";
        st.pinRes = res;
        screen("pin", [["VERIFY IDENTITY · BIRTHDATE", "Подтвердите личность · дата рождения"]], 1);
      });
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
        // 0. Холл: найти этаж Вэнса в списке и вызвать лифт на 8-й.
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

        // 1. Кевин влетает в закрывающиеся двери с двумя стаканами кофе.
        st.kHere = true;
        st.kMood = "happy";
        renderK();
        sync();
        Sound.sfx("ding");
        if (!(await kev(KV.door, { mood: "happy", pause: true }))) return;
        if (!(await kev(KV.hi, { mood: "happy", pause: true, afterThought: TH.intro }))) return;
        glide(2);
        if (!(await kev(KV.coffee, { pause: true }))) return;
        if (!(await kev(KV.which))) return;
        st.thought = "";
        const cup = await pickCup();
        if (dead()) return;
        if (cup === "black") {
          score(true);
          if (!(await kev(KV.cupOk, { mood: "happy", pause: true }))) return;
        } else {
          score(false);
          if (heat(5, "взял чужой кофе: не знаешь, что пьёшь сам")) return failOut();
          if (!(await kev(KV.cupNo, { mood: "sus", pause: true }))) return;
        }
        st.aMood = "calm";
        know("black coffee, no sugar", "чёрный кофе без сахара");

        // 2. Новости: взлом изнутри, Вэнс снял с Кевина допуск к Ядру.
        glide(4);
        if (!(await kev(KV.hack, { mood: "calm", pause: true }))) return;
        if (!(await kev(KV.failed))) return;
        let r = await choose({ opts: [{ id: "how", en: ME.how }, { id: "you", en: ME.didYou }] });
        if (dead()) return;
        if (r.o.id === "you" && !(await kev(KV.notMe, { mood: "happy", pause: true }))) return;
        if (!(await kev(KV.howFail, { mood: "calm", pause: true }))) return;

        // 3. Лёгкий толчок и мигание света в ливень (лифт едет дальше!) — и вслух вырывается русское «Чёрт!».
        glide(6);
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
          if (!(await kev(KV.shortOk, { mood: "sus", pause: true }))) return;
        } else {
          score(false);
          if (heat(r.o.id === "movies" ? 3 : 6, "русское слово вслух при Кевине")) return failOut();
          if (!(await kev(r.o.id === "movies" ? KV.russian : KV.nothing, { mood: "sus", pause: true }))) return;
        }

        // 4. Штатная остановка на 7-м этаже (конец общей зоны): выше, на закрытый 8-й, нужен допуск Level 4.
        st.aMood = "calm";
        st.aLine = "";
        renderA();
        if (!(await glide(7))) return;
        cue("lift.doors", { open: true, floor: 7 });
        Sound.sfx("ding");
        st.hold = true;
        st.rec = true;
        Sound.sfx("msgpush");
        screen("hold", [
          ["General access ends on floor 7", "Общий доступ заканчивается на 7-м этаже"],
          ["Level 4 check required for floor 8", "Для подъёма на 8-й нужна проверка Level 4", "is-warn"]
        ], 0);
        sync();
        if (!(await kev(KV.floor7Check, { mood: "calm" }))) return;
        UI.goal("Подтверди допуск Level 4 на панели, чтобы подняться на 8-й этаж");

        // 5. Проверка 1 из 2: приложить пропуск — всплывает утренний обход в клинике под камерой REC.
        await action("Приложить пропуск к считывателю", { plate: "ALEX · ПРОВЕРКА 1 ИЗ 2", goal: "На 7-м этаже кончается общая зона. Для подъёма на 8-й нужны <b>пропуск Level 4</b> и дата рождения из анкеты." });
        if (dead()) return;
        cue("lift.badge");
        st.pDone[0] = true;
        screen("hold", [
          ["FROST, ALEX · LEVEL 4", "Фрост, Алекс · уровень 4", "is-ok"],
          ["Last override: CLINIC 204 · 08:19", "Последний обход: клиника, палата 204 · 08:19", "is-warn"]
        ], 1);
        if (!(await kev(KV.override, { mood: "sus" }))) return;
        r = await choose({
          goal: "Красный огонёк <b>REC</b>: при проверке допуска в кабине идёт запись.",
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
          if (!(await kev(KV.recording, { mood: "sus", pause: true }))) return;
        } else {
          score(true, r.viaVoice);
          if (!(await kev(r.o.id === "signed" ? KV.classic : KV.notHere, { mood: r.o.id === "signed" ? "happy" : "calm", pause: true }))) return;
        }
        st.aMood = "calm";

        // 6. Проверка 2 из 2: дата рождения из анкеты (MM/DD) — приходится выудить у Кевина.
        st.aLine = "";
        screen("hold", [
          ["VERIFY IDENTITY · BIRTHDATE", "Подтвердите личность · дата рождения"],
          ["Enter 4 digits (MM / DD)", "Введите 4 цифры"]
        ], 1);
        if (!(await kev(KV.dobHint, { mood: "calm" }))) return;
        thinkAloud(TH.dob);
        let asked = false, triedType = false;
        while (!asked) {
          r = await choose({
            plate: "ALEX · ПРОВЕРКА 2 ИЗ 2",
            thought: triedType ? "" : TH.dob,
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
        st.aLine = "";
        st.goal = "";
        think(TH.date);
        let pinTries = 0, wrongOrder = false;
        let pinWait = enterDob();
        for (;;) {
          const v = await pinWait;
          if (dead()) return;
          if (v === "0407") break;
          pinTries += 1;
          flash("bad");
          Sound.sfx("wrong");
          pinWait = enterDob("INVALID DATE");
          if (v === "0704") {
            wrongOrder = true;
            if (heat(4, "набрал дату по-европейски: день первым")) return failOut();
            if (!(await kev(KV.july, { mood: "sus" }))) return;
            think(TH.dateBad);
          } else {
            if (heat(2, "неверная дата рождения")) return failOut();
            if (!(await kev(KV.monthFirst, { mood: "calm" }))) return;
          }
        }
        state.flags.rbLiftPin = wrongOrder ? "dayFirst" : pinTries ? "wrong" : "clean";
        score(pinTries === 0);
        st.pDone[1] = true;
        st.aMood = "calm";
        Sound.sfx("ok");
        screen("ok", [
          ["LEVEL 4 VERIFIED", "Допуск Level 4 подтверждён", "is-ok"],
          ["Floor 8 cleared", "Подъём на 8-й этаж разрешён"]
        ], 1);
        know("birthday: April 7 → 04/07", "день рождения: 7 апреля, по-американски 04/07");
        if (!(await kev(KV.dobOk, { mood: "happy", pause: true, afterThought: wrongOrder ? "" : TH.dateOk }))) return;

        // 7. Доступ открыт. Кевин выходит на 7-м и оставляет короткий совет перед Вэнсом.
        st.hold = false;
        st.rec = false;
        st.thought = "";
        st.aLine = "";
        cue("lift.release");
        renderA();
        sync();
        UI.goal("Доехать до Вэнса к девяти");
        if (!(await kev(KV.warn, { mood: "calm", pause: true }))) return;
        if (!(await kev(KV.never, { hold: 1.2, pause: true }))) return;
        if (!(await kev(KV.breatheTip, { mood: "happy", pause: true }))) return;

        // Кевин выходит. Последний пролёт 7 → 8 — один.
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
        Dossier.set("kevin", "note", "После полиграфа у него сняли допуск к Ядру. Предупредил про Вэнса: не говорить «я не помню» и медленно выдыхать перед ответом");
        Clues.add("kevinSchool");
        Notes.add({ kind: "heard", src: "talk", time: "08:53", text: "Кевин о тебе: чёрный кофе без сахара, день рождения 7 апреля (по-американски 04/07, месяц первым). Ночью изнутри взломали тестовый сервер; после полиграфа у Кевина сняли допуск к Ядру." });
        Notes.add({ kind: "heard", src: "talk", time: "08:56", text: "На 7-м этаже кончается общая зона: для подъёма на 8-й подтвердил допуск Level 4 — пропуск (на экране мелькнул утренний обход в клинике под камерой REC) и дата рождения. Совет Кевина перед Вэнсом: никогда не говорить «I don't remember» и медленно выдыхать перед ответом." });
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
      const curTexts = () => (st.mode === "choose" && st.opts ? st.opts.map((o) => o.en) : []);
      vp = voicePick(tok, host, curTexts, (i, v) => pickOpt(i, v));

      function onKey(e) {
        if (dead() || Game.paused || !$("#modal").hidden) return;
        const a = document.activeElement;
        if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
        if (st.kNext && e.key === "Enter" && !e.repeat) { e.preventDefault(); nextKev(); return; }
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
      }
      window.addEventListener("keydown", onKey);

      host.onclick = (e) => {
        if (dead()) return;
        if (e.target.closest(".w")) return;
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
          else if (a === "next") nextKev();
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
      main();
    });
  };
})();
