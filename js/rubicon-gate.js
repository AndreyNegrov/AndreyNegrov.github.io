// Глава 1 «Чужой голос», сцена 5: пост охраны — «кроссворд Коула».
// Подключается после js/rubicon-ch1.js и заменяет прежний RubiconPlay.pocket.
// Что делает игрок:
//   1) подсказывает Коулу слово из его кроссворда (буквы-плитки или вслух) — и видит: пока Коул печатает, он не смотрит;
//   2) достаёт вещи из карманов на слух: Коул называет карман по-английски;
//   3) во внутреннем кармане находит чек и пустой блистер: в лоток (Коул запишет для Вэнса) или в кулак;
//   4) слово RECEIPT даёт одно движение до урны, слово MEMORY (две попытки) — второе;
//   5) перед дверью Коул проверяет руки и говорит, куда посмотрит: вещь надо убрать оттуда;
//   6) слово ALIBI и совет в спину.
// Отсчётов времени нет. Звука здесь нет: только готовые Sound.sfx и точки RubCue (story/05-zvuk-glava1-tz.txt).

(() => {
  if (typeof RubiconPlay === "undefined" || !window.RubStage) return;
  const { K, ART, V, cue, E, P, M, wait, speak, thinkAloud, preload, stageHTML, shots, voicePick, npcHTML, optHTML, toTop } = RubStage;

  Object.assign(K.glossary, {
    letters: "буквы", "five letters": "пять букв", "six letters": "шесть букв", "seven letters": "семь букв", inside: "внутри", "with nothing inside": "внутри ничего нет",
    empty: "пустой, пусто", "it's empty": "там пусто", "help me": "помогите мне", "but first": "но сначала", "this morning": "сегодня утром",
    "don't tell": "не говорите", "i play at work": "я играю на работе", "left pocket": "левый карман", "right one": "правый", "the right one": "правый",
    "back pocket": "задний карман", "inside pocket": "внутренний карман", "your other left": "другой левый (то есть вы перепутали)", "not that one": "не этот",
    "nice photo": "хорошее фото", alive: "живой", "you look alive": "вы выглядите живым", "doesn't know you": "не узнаёт вас", "car keys": "ключи от машины",
    crash: "авария", "i heard about": "я слышал про", "anything in there": "там что-нибудь есть", "all right": "хорошо, ладно", "one more word": "ещё одно слово",
    paper: "бумага, бумажка", shows: "показывает", "what you paid": "сколько ты заплатил", "who puts": "кто ставит", "where were we": "на чём мы остановились",
    lose: "терять", "you lose it": "её теряешь", forget: "забывать", "forget things": "забывать (всё подряд)", memory: "память", "i always forget": "я вечно забываю",
    "never mind": "неважно, ладно", tomorrow: "завтра", "one at a time": "по одной", "right hand": "правая рука", "left hand": "левая рука",
    sleeves: "рукава", sleeve: "рукав", "shake them out": "встряхните их", "both hands": "обе руки", palms: "ладони", "palms up": "ладонями вверх",
    clean: "чисто", rules: "правила", "rules are rules": "правила есть правила", "last word": "последнее слово", proof: "доказательство",
    "somewhere else": "в другом месте", alibi: "алиби", hope: "надеюсь", "in there": "там, внутри", "short answer": "короткий ответ",
    "i'll write that down": "так и запишу", "there is something": "кое-что есть", "you said": "вы сказали", "it was empty": "там было пусто"
  });

  // Слова, отмеченные «(озвучено)», совпадают с прежними репликами дословно: студийная запись уже есть.
  const C = {
    mutter: E("guard", "Five letters. \"With nothing inside.\"", "Пять букв. «Внутри ничего нет».", "бормочет себе под нос, не отрываясь от монитора; медленно, по слову"),
    hello: E("guard", "Morning, Mr. Frost. Pockets out — everything in the tray. I log it, Mr. Vance reads it.", "Доброе утро, мистер Фрост. Всё из карманов — в лоток. Я записываю, мистер Вэнс читает.", "ровно, без угрозы; человек, который повторяет это сотый раз за утро"),
    help: E("guard", "But first — help me. Five letters. \"With nothing inside.\"", "Но сначала — помогите. Пять букв. «Внутри ничего нет».", "заговорщицки, вполголоса; кивает на монитор"),
    empty: E("guard", "Empty! Like my head this morning.", "«Пусто»! Как у меня в голове с утра.", "радостно, хлопнув ладонью по стойке; вторая фраза — с усмешкой над собой"),
    dontTell: E("guard", "Don't tell Mr. Vance I play at work.", "Не говорите мистеру Вэнсу, что я играю на работе.", "печатает одним пальцем и не поднимает глаз; по-свойски, вполголоса"),
    left: E("guard", "Okay. Left pocket first.", "Ладно. Сначала левый карман.", "деловой тон вернулся; смотрит на руки"),
    otherLeft: E("guard", "Your other left, sir.", "Другой левый, сэр.", "сухо, с еле заметной улыбкой"),
    notThat: E("guard", "Not that one, sir.", "Не этот, сэр.", "терпеливо, без раздражения"),
    badge: E("guard", "Badge. Nice photo. You look alive in it.", "Пропуск. Хорошее фото. На нём вы живой.", "сверяет фото с лицом; шутит, не улыбаясь"),
    right: E("guard", "Now the right one.", "Теперь правый.", "коротко"),
    phone: E("guard", "Even your phone doesn't know you today.", "Даже телефон вас сегодня не узнаёт.", "глядя на экран блокировки; с сочувственной усмешкой"),
    back: E("guard", "Back pocket.", "Задний карман.", "коротко, кивком"),
    keys: E("guard", "Car keys. I heard about the crash. Sorry.", "Ключи от машины. Слышал про аварию. Сочувствую.", "тише, по-человечески; «Sorry» — отдельно"),
    busy: E("guard", "Three engineers before you. None of them walked out happy.", "До вас трое инженеров. Довольным не вышел никто.", "сухо, почти с сочувствием; после фразы — пауза"),
    inside: E("guard", "And the inside pocket.", "И внутренний карман.", "буднично, дописывая строку в журнал: на руки в эту секунду не смотрит"),
    anything: E("guard", "Anything in there, Mr. Frost?", "Там что-нибудь есть, мистер Фрост?", "поднимает глаза; ровно, без нажима — и от этого хуже"),
    allRight: E("guard", "All right.", "Хорошо.", "кивает, но взгляд задерживается на секунду дольше, чем нужно"),
    saidEmpty: E("guard", "You said it was empty, sir.", "Вы сказали, что там пусто, сэр.", "очень спокойно; не упрёк — запись в журнал"),
    blister: E("guard", "No label on this one. I'll note it.", "На этом ни одной надписи. Я отмечу.", "медленнее обычного: ему это не нравится"),
    readReceipt: E("guard", "Volt and Brew. Highway 9. One-fifteen in the morning. Two coffees.", "«Вольт энд Брю». Шоссе 9. Час пятнадцать ночи. Два кофе.", "читает с листа, по одному факту, с паузами между ними"),
    longNight: E("guard", "Long night, Mr. Frost?", "Долгая ночь, мистер Фрост?", "поднимает глаза; вопрос звучит как дружелюбный, но это проверка"),
    replyDrive: E("guard", "Two coffees for one driver. Thirsty man.", "Два кофе на одного водителя. Сильная жажда.", "сухая ирония, без улыбки"),
    replyRoad: E("guard", "Sure it was. I just write down what I see, sir.", "Ну конечно. Я просто записываю, что вижу, сэр.", "не верит, но спорить не его работа"),
    replyForgot: E("guard", "Then don't tell Mr. Vance you don't remember. He hates that one.", "Тогда не говорите мистеру Вэнсу, что не помните. Этот ответ он терпеть не может.", "тише, почти по-человечески: единственный раз, когда он на твоей стороне"),
    replyUsual: E("guard", "\"The usual.\" Short answer. I'll write that down.", "«Как обычно». Короткий ответ. Так и запишу.", "хмыкает; придраться не к чему, и он это понимает"),
    stuck: E("guard", "Hang on. One more word. Seven letters.", "Секунду. Ещё одно слово. Семь букв.", "взгляд уходит в монитор, голос становится рассеянным"),
    clue2: E("guard", "\"A paper that shows what you paid.\"", "«Бумажка, где написано, сколько ты заплатил».", "читает с экрана, медленно, по слову"),
    receiptWord: E("guard", "Receipt! Who puts a P in that?", "«Чек»! Кто вообще ставит туда букву P?", "обрадованно; вторая фраза — искреннее возмущение орфографией, уже печатая"),
    there: E("guard", "There. Now, where were we?", "Готово. Так, на чём мы остановились?", "поднимает глаза от монитора, довольный собой"),
    clue3: E("guard", "Last one. Six letters. \"You lose it when you forget things.\"", "Последнее. Шесть букв. «Её теряешь, когда всё забываешь».", "снова в монитор; читает с расстановкой"),
    memoryWord: E("guard", "Memory! I always forget that one.", "«Память»! Вечно я её забываю.", "смеётся собственной шутке и печатает"),
    neverMind: E("guard", "No? Never mind. I'll get it tomorrow.", "Нет? Ладно. Добью завтра.", "машет рукой, закрывает кроссворд"),
    everything: E("guard", "Is that everything, Mr. Frost?", "Это всё, мистер Фрост?", "контрольный вопрос, смотрит на руки"),
    openHands: E("guard", "Open your hands for me, sir.", "Разожмите руки, сэр.", "очень спокойно и очень медленно; самая страшная его реплика"),
    gRight: E("guard", "One at a time. Right hand first.", "По одной. Сначала правая.", "ровно, как по инструкции; смотрит на правую руку"),
    gSleeves: E("guard", "Now your sleeves. Shake them out.", "Теперь рукава. Встряхните.", "тем же ровным тоном"),
    gLeft: E("guard", "Left hand.", "Левая рука.", "два слова, без выражения"),
    gBoth: E("guard", "Both hands. Palms up.", "Обе руки. Ладонями вверх.", "медленно; последняя проверка"),
    whatsThis: E("guard", "And what's this?", "А это что?", "почти шёпотом"),
    clean: E("guard", "Clean. Sorry, Mr. Frost. Rules are rules.", "Чисто. Извините, мистер Фрост. Правила есть правила.", "выдыхает, плечи опускаются; почти виновато"),
    clear: E("guard", "You're clear, Mr. Frost. Go on in.", "Всё чисто, мистер Фрост. Проходите.", "нейтрально, жест на дверь"),
    clue4: E("guard", "Wait. Last word. Five letters. \"Proof you were somewhere else.\"", "Стойте. Последнее слово. Пять букв. «Доказательство, что ты был в другом месте».", "окликает уже в спину; азартно, как о пустяке"),
    alibiWord: E("guard", "Alibi. Hope you don't need one in there.", "«Алиби». Надеюсь, там оно вам не понадобится.", "первое слово — довольно; дальше улыбка гаснет, кивок на дверь Вэнса"),
    advice: E("guard", "One piece of advice. Don't lie to him about the small things. He already knows the small things.", "Один совет. Не врите ему в мелочах. Мелочи он уже знает.", "вполголоса, в спину; пауза перед второй фразой")
  };

  const ME = {
    empty: P("No. It's empty.", "Нет. Там пусто."),
    give: P("Wait. There is something.", "Подождите. Кое-что есть."),
    everything: P("Yes, that's everything.", "Да, это всё."),
    drive: P("I couldn't sleep. I went for a drive.", "Мне не спалось. Я поехал прокатиться."),
    road: P("The second one was for the road.", "Второй был в дорогу."),
    forgot: P("I don't remember. I hit my head last night.", "Я не помню. Я вчера ударился головой."),
    usual: P("The usual.", "Как обычно.")
  };

  const TH = {
    arrive: M("Всё, что ляжет в лоток, прочитает Вэнс. А я даже не знаю, что у меня в карманах.", "сухо, быстро, про себя"),
    typing: M("Пока он печатает слово, глаз не поднимает. Запомним.", "быстро, про себя, с прищуром"),
    badge: M("Пропуск. Лицо на фото — моё. Привыкай.", "с горькой усмешкой"),
    phone: M("Телефон меня не узнаёт. А пароль я не помню. Собственный телефон — и тот чужой.", "устало"),
    keys: M("Ключи от машины, которая сейчас всмятку на Шоссе 9.", "ровно"),
    receipt: M("Час пятнадцать ночи, Шоссе 9. За двадцать пять минут до аварии. Два кофе. Наличными.", "медленно, по одному факту, как будто читает приговор"),
    blister: M("Пустой блистер на одну капсулу. Ни названия, ни аптеки. Что я выпил этой ночью?", "тихо, с холодком"),
    hold: M("Зажал в кулаке. Урна — у кулера, два шага. Надо, чтобы он отвернулся.", "шёпотом, сквозь зубы"),
    binWarn: M("Он смотрит мне прямо на руки. Сначала — отвлечь.", "одёргивает себя, одними губами"),
    irony: M("«Бумажка, где написано, сколько ты заплатил». Она сейчас у меня в кулаке.", "сухо; почти смешно — и от этого страшнее"),
    gone: M("Ушло. Он ничего не видел.", "выдох облегчения"),
    memory: M("«Её теряешь, когда всё забываешь». Спасибо, Коул.", "с горькой усмешкой"),
    logged: M("Записано. Теперь это прочитает Вэнс.", "глухо"),
    sleight: M("Пальцы переложили сами. Быстро, чисто. Где я этому научился?", "медленно, с холодком; последняя фраза — почти шёпотом")
  };

  // Слова кроссворда: given — буквы, которые уже стоят в клетках; остальные игрок ставит плитками.
  const W = {
    empty: { word: "EMPTY", blanks: [1, 2, 3], tiles: ["T", "N", "M", "P"], clue: P("With nothing inside.", "Внутри ничего нет."), ru: "пусто, пустой", hint: "В середине — M, потом P (она почти не слышна), потом T." },
    receipt: { word: "RECEIPT", blanks: [3, 4, 5], tiles: ["I", "P", "A", "E"], clue: P("A paper that shows what you paid.", "Бумажка, где написано, сколько ты заплатил."), ru: "чек", hint: "После C пишут EI, а P перед T не читается: rec-EI-P-t." },
    memory: { word: "MEMORY", blanks: [1, 3, 4], tiles: ["O", "A", "R", "E"], clue: P("You lose it when you forget things.", "Её теряешь, когда всё забываешь."), ru: "память" },
    alibi: { word: "ALIBI", blanks: [1, 2], tiles: ["I", "E", "L", "Y"], clue: P("Proof you were somewhere else.", "Доказательство, что ты был в другом месте."), ru: "алиби", hint: "Почти как по-русски: a-L-I-bi." }
  };

  const ITEMS = {
    badge: { art: "it-badge", en: "Rubicon access badge", lines: ["ALEX FROST", "Lead AI Security · LEVEL 4"], ru: "Пропуск Rubicon", must: true, thought: TH.badge, log: "access badge · A. FROST · L4" },
    phone: { art: "it-phone", en: "Company phone", lines: ["LOCKED", "Face ID failed · Enter passcode"], ru: "Рабочий телефон", must: true, thought: TH.phone, log: "phone · locked" },
    keys: { art: "it-keys", en: "Car key fob", lines: ["Parking tag", "CLINIC LOT · P2"], ru: "Ключ от машины", must: true, thought: TH.keys, log: "car key" },
    receipt: { art: "it-receipt", en: "Wet receipt", paper: true, ru: "Мокрый чек", thought: TH.receipt, log: "receipt · VOLT & BREW · HWY 9 · TUE 01:15 AM · 2 coffees · cash", trayNote: "Коул запишет. Вэнс спросит, кому был второй кофе" },
    blister: { art: "it-blister", en: "Empty blister pack", lines: ["1 capsule · EMPTY", "No label"], ru: "Пустой блистер", thought: TH.blister, log: "blister pack · empty · no label", trayNote: "Коул запишет. Вэнс спросит, что ты принимал" }
  };
  const RECEIPT_LINES = [["VOLT & BREW", "h"], ["EV Charging Lounge", ""], ["Highway 9 · Exit 14", ""], ["TUE 01:15 AM", "b"], ["2 × Flat White ........ $9.80", ""], ["PAID: CASH", "b"], ["Thank you! Drive safe.", "s"]];
  const POCKETS = [
    { id: "left", ru: "Левый карман куртки", item: "badge" },
    { id: "right", ru: "Правый карман куртки", item: "phone" },
    { id: "inner", ru: "Внутренний карман", item: "receipt" },
    { id: "back", ru: "Задний карман джинсов", item: "keys" }
  ];
  const SLOTS = [["left", "LEFT HAND", "левая рука"], ["sleeve", "SLEEVE", "рукав"], ["right", "RIGHT HAND", "правая рука"]];

  K.PHRASES.push({ id: "empty", en: "No. It's empty.", ru: "Нет. Там пусто.", use: "Сказать, что внутри ничего нет.", any: ["its empty", "it is empty"] });
  K.CLUES.receiptTrashed = { ru: "Чек с Шоссе 9 ушёл в урну у кулера, пока офицер Коул печатал слово в своём кроссворде. В журнал досмотра он не попал." };
  K.CLUES.receiptKept = { ru: "Чек с Шоссе 9 я пронёс мимо досмотра: Коул проверил обе руки и рукава и ничего не нашёл. Чек всё ещё у меня." };
  K.CLUES.sleight = { ru: "На досмотре мои пальцы сами перекладывали вещь из руки в рукав и обратно — быстро и чисто. Инженеров по безопасности ИИ такому не учат." };
  if (typeof SCENES !== "undefined" && SCENES["r1-pocket"]) {
    SCENES["r1-pocket"].goal = "Пройти досмотр. Всё, что ляжет в лоток, Коул запишет для Вэнса";
    SCENES["r1-pocket"].boot = () => { Phrases.unlock("pockets"); Phrases.unlock("usual"); };
  }

  RubiconPlay.pocket = function (sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const st = {
        npcText: "", speaking: false, tr: false, optTr: false,
        npcNext: null, npcReady: false, npcNextLbl: "",
        eye: "", mode: "idle", plate: "", goal: "", thought: "",
        where: { badge: "pocket", phone: "pocket", keys: "pocket", receipt: "pocket", blister: "pocket" },
        found: new Set(), show: "", card: null, cardRes: null,
        word: null, pocket: null, lock: false, quipped: false,
        opts: null, pick: null, winRes: null, finRes: null, hands: null,
        lied: false, story: "", said: "", solved: 0
      };
      let vp = null, finished = false;
      preload(["gate-cole-watch", "gate-cole-monitor", "gate-cole-sus", "gate-cole-ok", "it-badge", "it-keys", "it-phone", "it-receipt", "it-blister"]);

      host.innerHTML = stageHTML("rc-gate rg-gate", "gate-cole-monitor", `
        <div class="rc-eye"></div>
        <div class="rc-lower">
          <div class="rc-npc"></div>
          <div class="rc-me"></div>
        </div>
        <div class="rc-over"></div>`);
      const shot = shots(host, "gate-cole-monitor");
      const dead = () => tok.dead || finished;
      const ru = (t) => K.ruLine(t) || "";
      const inHand = () => Object.keys(st.where).filter((id) => st.where[id] === "hand");
      const inTray = () => Object.keys(st.where).filter((id) => st.where[id] === "tray");
      const hot = () => inHand().length > 0;

      const cleanup = () => {
        if (st.npcNext) { const fn = st.npcNext; st.npcNext = null; fn(); }
        if (vp) vp.stop();
        window.removeEventListener("keydown", onKey);
        host.onclick = null;
      };
      const fail = () => {
        if (finished) return;
        finished = true;
        cleanup();
        resolve({ fail: "Засветка 100. Офицер Коул вызвал Артура Вэнса прямо к посту: на полиграф тебя ведут уже под конвоем." });
      };
      Game.onLeave(() => { cleanup(); Voice.stop(); });

      // ── отрисовка ──
      const renderEye = () => {
        const el = $(".rc-eye", host);
        if (!el) return;
        if (!st.eye) { el.innerHTML = ""; el.className = "rc-eye"; return; }
        const a = st.eye === "away";
        el.className = "rc-eye " + (a ? "is-away" : "is-watch");
        el.innerHTML = a
          ? `<span class="rc-eye-ico"></span><b>Коул в кроссворде</b><em class="rc-eye-note">на тебя не смотрит</em>`
          : `<span class="rc-eye-ico"></span><b>Коул смотрит на руки</b>`;
      };

      const logHTML = () => {
        const tray = inTray();
        return `<div class="rg-log ${st.mode === "out" ? "is-sent" : ""}">
            <div class="rg-log-h"><span>Screening log · Level 8</span><em>${st.mode === "out" ? "sent to A. Vance" : "→ A. Vance"}</em></div>
            ${tray.length ? tray.map((id) => `<p class="${ITEMS[id].must ? "" : "is-hot"}"><i></i><span class="english">${esc(ITEMS[id].log)}</span>${st.found.has(id) ? `<u>hidden in hand</u>` : ""}</p>`).join("") : `<p class="is-none"><i></i><span>FROST, A. — пока пусто</span></p>`}
            ${st.said ? `<p class="is-hot"><i></i><span class="english">said: “${esc(st.said)}”</span></p>` : ""}
            ${st.lied && st.found.size ? `<p class="is-hot"><i></i><span class="english">said the pocket was empty</span></p>` : ""}
          </div>`;
      };
      const renderNpc = () => {
        const el = $(".rc-npc", host);
        if (!el) return;
        el.innerHTML = npcHTML({ name: "Officer Cole", tag: "Пост охраны · 8 этаж", text: st.npcText, speaking: st.speaking, tr: st.tr, next: !!st.npcNext, ready: st.npcReady, nextLabel: st.npcNextLbl || "Дальше →" }) + logHTML();
      };

      const micHTML = (label) => (vp && vp.ok
        ? `<button type="button" class="rc-ghost ${vp.live ? "is-live" : ""}" data-act="mic">${vp.live ? "Слушаю… нажми ещё раз" : (label || "Сказать вслух")}</button>` : "<span></span>");
      const plateHTML = (tag, ok) => `<div class="rc-plate rc-plate-me ${ok ? "is-ok" : ""}"><b>Alex</b><em>${esc(tag || "")}</em><i class="rc-line"></i></div>`;
      const thoughtHTML = () => (st.thought ? `<p class="rc-thought">${esc(st.thought)}</p>` : "");
      const goalHTML = (cls) => (st.goal ? `<p class="rc-goal ${cls || ""}">${st.goal}</p>` : "");
      const heldHTML = (open) => {
        const h = inHand();
        if (!h.length) return "";
        return `<div class="rc-hand rg-held"><span class="rc-sub">В кулаке · Коул не видел</span>
          ${h.map((id) => `<div class="rc-held"><img src="${ART}${ITEMS[id].art}.jpg${V}" alt=""><b>${esc(ITEMS[id].ru)}</b>
            ${open ? `<button type="button" class="is-safe" data-bin="${id}">В урну — сейчас</button>` : `<button type="button" class="is-risk" data-binlock="1">Урна · он смотрит</button>`}</div>`).join("")}
        </div>`;
      };
      const showHTML = () => {
        const it = ITEMS[st.show];
        if (!it) return "";
        return `<div class="rg-item"><img src="${ART}${it.art}.jpg${V}" alt="">
            <div><b class="english">${enHTML(it.en)}</b>${(it.lines || []).map((l) => `<span class="english">${enHTML(l)}</span>`).join("")}</div>
            <em>в лотке</em></div>`;
      };
      const wordHTML = () => {
        const w = st.word;
        if (!w) return "";
        const d = w.def;
        const cells = d.word.split("").map((ch, i) => {
          const bi = d.blanks.indexOf(i);
          if (bi < 0) return `<span class="rg-cell is-given">${ch}</span>`;
          const t = w.fill[bi];
          return `<button type="button" class="rg-cell is-blank ${t != null ? "is-full" : ""} ${w.locked[bi] ? "is-lock" : ""}" data-cell="${bi}" ${t == null || w.locked[bi] || w.solved ? "disabled" : ""}>${t != null ? d.tiles[t] : ""}</button>`;
        }).join("");
        const tiles = d.tiles.map((ch, i) => `<button type="button" class="rg-tile" data-tile="${i}" ${w.fill.includes(i) || w.solved ? "disabled" : ""}>${ch}</button>`).join("");
        return `<div class="rg-mini ${w.solved ? "is-solved" : ""} ${w.bad ? "is-bad" : ""}">
            <div class="rg-mini-h"><b>The Daily Mini</b><span>кроссворд Коула · ${d.word.length} букв</span></div>
            <p class="rg-clue english">${enHTML(d.clue)}</p>
            ${st.optTr ? `<p class="rg-clue-ru">${esc(ru(d.clue))}</p>` : ""}
            <div class="rg-cells">${cells}</div>
            ${w.solved ? `<p class="rg-solved"><b class="english">${d.word.toLowerCase()}</b> — ${esc(d.ru)}</p>` : `<div class="rg-tiles">${tiles}</div>`}
            ${w.note && !w.solved ? `<p class="rg-note">${esc(w.note)}</p>` : ""}
          </div>
          ${w.solved ? "" : `<div class="rc-foot">${micHTML("Сказать слово вслух")}<span class="rc-tip">Буква — в клетку. Клетка — убрать букву.</span><button type="button" class="rc-ghost ${st.optTr ? "on" : ""}" data-act="optTr">RU перевод</button></div>`}`;
      };
      const pocketsHTML = () => `<div class="rc-pockets ${st.pocket && !st.lock ? "" : "is-locked"}">
          ${POCKETS.map((p) => {
            const left = st.where[p.item] === "pocket";
            const pk = st.pocket;
            return `<button type="button" class="rc-pocket ${left ? "" : "is-empty"} ${pk && pk.miss >= 2 && pk.want === p.id ? "is-hint" : ""} ${pk && pk.bad === p.id ? "is-bad" : ""}" data-pocket="${p.id}" ${left ? "" : "disabled"}>
              <span>${esc(p.ru)}</span><em>${left ? "?" : "пусто"}</em></button>`;
          }).join("")}
        </div>`;
      const handsHTML = () => {
        const h = st.hands;
        const it = inHand();
        return `<div class="rg-slots ${h.open ? "" : "is-locked"}">
            ${SLOTS.map(([id, en, r]) => `<button type="button" class="rg-slot ${h.at === id ? "is-at" : ""} ${h.look.includes(id) ? (h.at === id ? "is-hit" : "is-clear") : ""}" data-slot="${id}">
              <b class="english">${en}</b><small>${r}</small>
              <span class="rg-slot-in">${h.at === id ? it.map((x) => `<img src="${ART}${ITEMS[x].art}.jpg${V}" alt="">`).join("") : ""}</span>
              ${h.look.includes(id) ? `<em>${h.at === id ? "нашёл" : "чисто"}</em>` : ""}</button>`).join("")}
          </div>
          <p class="rc-muted">Проверка ${h.n} из ${h.total}. Нажми, где должна лежать вещь, когда он посмотрит. Можно оставить, где лежит.</p>`;
      };

      const renderMe = () => {
        const el = $(".rc-me", host);
        if (!el) return;
        if (st.mode === "out") {
          el.innerHTML = `${plateHTML("Досмотр пройден", true)}${thoughtHTML()}
            <button type="button" class="rc-cta" data-act="enter">Войти в кабинет Вэнса</button>`;
          return;
        }
        if (st.mode === "word") {
          const stakes = hot() && st.word && !st.word.solved;
          el.innerHTML = `${plateHTML(st.word && st.word.solved ? "Слово подошло" : "Подскажи Коулу слово", st.word && st.word.solved)}${thoughtHTML()}
            ${stakes ? `<div class="rc-steps"><span class="is-now"><i>1</i>Подскажи слово — Коул уткнётся в монитор</span><span><i>2</i>Пока он печатает — до урны и обратно</span></div>` : ""}
            ${goalHTML()}${wordHTML()}${heldHTML(false)}`;
          return;
        }
        if (st.mode === "pockets") {
          el.innerHTML = `${plateHTML("Твои карманы")}${thoughtHTML()}${showHTML()}
            <p class="rc-goal">${st.pocket ? "Коул назвал карман по-английски. <b>Открой именно его.</b>" : "Коул записывает."}</p>${pocketsHTML()}`;
          return;
        }
        if (st.mode === "window") {
          el.innerHTML = `${plateHTML("Он не смотрит", true)}${thoughtHTML()}
            <p class="rc-goal is-go"><b>Сейчас.</b> Коул печатает слово. До урны два шага — успеешь отнести только одно.</p>
            ${heldHTML(true)}
            <button type="button" class="rc-ghost rc-waitback" data-act="waitBack">Ничего не трогать</button>`;
          return;
        }
        if (st.mode === "choose" && st.opts) {
          el.innerHTML = `${plateHTML(st.plate || "Твой ответ")}${thoughtHTML()}${goalHTML("is-warn")}
            <div class="rc-opts">${st.opts.map((o, i) => optHTML(o, i, { tr: st.optTr, extra: o.tag ? `<span class="rc-meta"><span class="rc-tag ${o.cls || ""}">${esc(o.tag)}</span><span class="rc-peak ${o.warn ? "is-warn" : ""}">${esc(o.note || "")}</span></span>` : "" })).join("")}</div>
            <div class="rc-foot">${micHTML()}<span class="rc-tip">Слово — перевод. Стрелка — сказать.</span><button type="button" class="rc-ghost ${st.optTr ? "on" : ""}" data-act="optTr">RU перевод</button></div>
            ${heldHTML(false)}`;
          return;
        }
        if (st.mode === "final") {
          const h = hot();
          el.innerHTML = `${plateHTML("Твой ответ")}${thoughtHTML()}
            ${h ? `<p class="rc-goal is-warn">В кулаке ещё спрятано. Скажешь «это всё» — Коул проверит руки: <b>он называет, куда посмотрит, а ты убираешь вещь оттуда</b>.</p>` : ""}
            <button type="button" class="rc-cta" data-act="yes"><span class="english">${esc(ME.everything)}</span><small>${esc(ru(ME.everything))}${h ? " · рискнуть и пройти проверку рук" : ""}</small></button>
            ${h ? `<button type="button" class="rc-ghost rc-waitback" data-act="giveUp">Выложить из кулака в лоток — Коул запишет${st.lied ? " и отметит, что карман был «пуст» (засветка ↑)" : ""}</button>` : ""}
            <div class="rc-foot">${micHTML()}<span></span><span></span></div>
            ${heldHTML(false)}`;
          return;
        }
        if (st.mode === "hands" && st.hands) {
          el.innerHTML = `${plateHTML("Проверка рук")}${thoughtHTML()}
            <p class="rc-goal is-warn">Коул говорит, <b>куда посмотрит</b>. Убери вещь оттуда раньше, чем он посмотрит.</p>
            ${handsHTML()}`;
          return;
        }
        el.innerHTML = `${plateHTML(hot() ? "Спрятано в кулаке" : "У поста охраны")}${thoughtHTML()}${showHTML()}${st.word && st.word.solved ? wordHTML() : ""}${heldHTML(false)}`;
      };

      const renderCard = () => {
        const el = $(".rc-over", host);
        if (!el) return;
        if (!st.card) { el.innerHTML = ""; el.classList.remove("is-on"); return; }
        const it = ITEMS[st.card];
        el.classList.add("is-on");
        el.innerHTML = `<article class="rc-card ${it.paper ? "is-paper" : ""}">
            <div class="rc-card-art"><img src="${ART}${it.art}.jpg${V}" alt=""></div>
            <div class="rc-card-body">
              <p class="rc-card-kicker">Внутренний карман · ты смотришь, пока Коул дописывает строку</p>
              <h3 class="english">${enHTML(it.en)}</h3>
              ${it.paper
                ? `<div class="rc-paper english">${RECEIPT_LINES.map(([t, c]) => `<p class="${c ? "is-" + c : ""}">${enHTML(t)}</p>`).join("")}</div>`
                : (it.lines || []).map((l) => `<p class="rc-card-line english">${enHTML(l)}</p>`).join("")}
              <p class="rc-thought">${esc(it.thought)}</p>
              <div class="rc-card-acts">
                <button type="button" class="rc-btn" data-card="tray">В лоток<small>${esc(it.trayNote)}</small></button>
                <button type="button" class="rc-btn is-alt" data-card="hand">Зажать в кулаке<small>Коул не увидит. Урна у кулера — нужен момент, когда он не смотрит</small></button>
              </div>
            </div>
          </article>`;
      };
      const render = () => { renderEye(); renderNpc(); renderMe(); renderCard(); };

      // ── реплики и мысли ──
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
      const cole = async (text, o = {}) => {
        if (o.shot) shot(o.shot);
        st.npcText = text;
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
        const sp = speak(tok, "guard", text, o);
        const ok = o.pause ? await Promise.race([sp, nextPromise.then(() => !dead())]) : await sp;
        st.speaking = false;
        if (!ok || dead()) { st.npcNext = null; return false; }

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
      const ponder = async (text, ms = 2000) => {
        st.thought = text;
        renderMe();
        await Promise.all([thinkAloud(text), wait(tok, ms)]);
        return !dead();
      };
      const penalty = (n, why) => { Heat.add(n, why); if (Heat.over()) { fail(); return true; } return false; };
      const toTray = (id) => {
        st.where[id] = "tray";
        cue("gate.tray", { item: id });
        Sound.sfx("pop");
      };

      // ── кроссворд ──
      const word = (def, o = {}) => new Promise((res) => {
        st.word = { def, fill: def.blanks.map(() => null), locked: def.blanks.map(() => false), misses: 0, note: "", solved: false, bad: false, tries: o.tries || 0, res };
        st.mode = "word";
        st.goal = o.goal || "";
        cue("gate.word.open", { word: def.word });
        render();
      });
      const solveWord = (viaVoice) => {
        const w = st.word;
        if (!w || w.solved || !w.res) return;
        const d = w.def, used = [];
        w.fill = d.blanks.map((pos) => { const ti = d.tiles.findIndex((ch, i) => ch === d.word[pos] && !used.includes(i)); used.push(ti); return ti; });
        w.solved = true;
        w.bad = false;
        st.goal = "";
        st.solved += 1;
        Sound.sfx("ok");
        cue("gate.word.solved", { word: d.word, voice: !!viaVoice });
        const r = w.res;
        w.res = null;
        renderMe();
        Juice.xp(viaVoice ? 10 : 6, $(".rg-mini", host) || host, viaVoice ? "сказано вслух" : "слово");
        r({ solved: true, viaVoice: !!viaVoice, misses: w.misses });
      };
      const checkWord = async () => {
        const w = st.word, d = w.def;
        if (d.blanks.every((pos, bi) => d.tiles[w.fill[bi]] === d.word[pos])) { solveWord(false); return; }
        w.misses += 1;
        w.bad = true;
        Sound.sfx("wrong");
        cue("gate.word.miss", { word: d.word });
        renderMe();
        await wait(tok, 750);
        if (dead() || st.word !== w || w.solved) return;
        w.bad = false;
        if (w.tries && w.misses >= w.tries) {
          const r = w.res;
          w.res = null;
          st.word = null;
          st.mode = "idle";
          st.goal = "";
          renderMe();
          if (r) r({ solved: false });
          return;
        }
        w.fill = w.fill.map((t, bi) => (w.locked[bi] ? t : null));
        if (!w.tries && w.misses >= 2) {
          // Коул «вспоминает» одну букву: слово не может застрять.
          const bi = w.locked.indexOf(false);
          if (bi >= 0) {
            w.fill[bi] = d.tiles.findIndex((ch, i) => ch === d.word[d.blanks[bi]] && !w.fill.includes(i));
            w.locked[bi] = true;
          }
          w.note = d.hint || "Одну букву Коул нашёл сам. Остальное — за тобой.";
        } else {
          w.note = w.tries ? "Не подходит. Осталась одна попытка." : "Не подходит. Попробуй в другом порядке.";
        }
        renderMe();
        if (!w.fill.includes(null)) checkWord();
      };
      const pickTile = (i) => {
        const w = st.word;
        if (!w || w.solved || w.bad || !w.res || st.mode !== "word") return;
        if (i < 0 || i >= w.def.tiles.length || w.fill.includes(i)) return;
        const at = w.fill.indexOf(null);
        if (at < 0) return;
        w.fill[at] = i;
        cue("gate.word.tile", { letter: w.def.tiles[i] });
        renderMe();
        if (!w.fill.includes(null)) checkWord();
      };
      const clearCell = (bi) => {
        const w = st.word;
        if (!w || w.solved || w.bad || w.locked[bi] || w.fill[bi] == null) return;
        w.fill[bi] = null;
        Sound.sfx("click");
        renderMe();
      };

      // ── карманы на слух ──
      const pocket = (want) => new Promise((res) => {
        st.pocket = { want, miss: 0, bad: "", res };
        st.mode = "pockets";
        render();
      });
      const tapPocket = async (id) => {
        const p = st.pocket;
        if (!p || st.lock || st.mode !== "pockets") return;
        if (id !== p.want) {
          p.miss += 1;
          p.bad = id;
          Sound.sfx("wrong");
          cue("gate.pocket.miss", { want: p.want, got: id });
          renderMe();
          if (!st.quipped) {
            st.quipped = true;
            st.lock = true;
            const back = st.npcText;
            await cole(p.want === "left" ? C.otherLeft : C.notThat);
            if (dead()) return;
            st.npcText = back;
            st.lock = false;
            renderNpc();
          } else {
            await wait(tok, 420);
            if (dead()) return;
          }
          p.bad = "";
          renderMe();
          return;
        }
        st.pocket = null;
        Sound.sfx("drawer");
        p.res();
      };

      // ── карточка вещи из внутреннего кармана ──
      const card = (id) => new Promise((res) => {
        st.card = id;
        st.cardRes = res;
        cue("gate.pocket", { item: id });
        thinkAloud(ITEMS[id].thought);
        renderCard();
      });

      // ── выбор реплики ──
      const choose = (opts, o = {}) => new Promise((res) => {
        st.mode = "choose";
        st.opts = opts;
        st.plate = o.plate || "";
        st.goal = o.goal || "";
        st.pick = res;
        cue("gate.options");
        render();
      });
      const pickOpt = (i, viaVoice) => {
        if (st.mode !== "choose" || !st.opts || !st.pick) return;
        const o = st.opts[i];
        if (!o) return;
        const r = st.pick;
        st.pick = null;
        st.opts = null;
        st.mode = "idle";
        st.goal = "";
        st.plate = "";
        Voice.stop();
        Sound.sfx("click");
        cue("gate.say", { id: o.id });
        Phrases.detect(o.en);
        if (viaVoice) Juice.xp(8, $(".rc-me", host), "сказано вслух");
        renderMe();
        r({ o, i, viaVoice: !!viaVoice });
      };

      // Коул читает чек вслух и задаёт один вопрос. Ответ потом сверит Вэнс.
      const receiptTalk = async () => {
        cue("gate.receipt.read");
        if (!(await cole(C.readReceipt, { shot: "gate-cole-monitor", hold: 1.2, pause: true }))) return false;
        cue("gate.silence");
        shot("gate-cole-watch");
        if (!(await wait(tok, 400))) return false;
        if (!(await cole(C.longNight))) return false;
        st.thought = "";
        const r = await choose([
          { id: "drive", en: ME.drive, ru: ru(ME.drive), tag: "выдуманная деталь", cls: "k-half", note: "Вэнс её проверит · засветка ↑", heat: 4, reply: C.replyDrive },
          { id: "road", en: ME.road, ru: ru(ME.road), tag: "выдуманная деталь", cls: "k-half", note: "Вэнс её проверит · засветка ↑", heat: 2, reply: C.replyRoad },
          { id: "forgot", en: ME.forgot, ru: ru(ME.forgot), tag: "не помню", cls: "k-forgot", note: "Кевин: так говорить нельзя · засветка ↑↑", warn: true, heat: 6, reply: C.replyForgot },
          { id: "usual", en: ME.usual, ru: ru(ME.usual), tag: "без деталей", cls: "k-truth", note: "коротко и скучно, как учил Кевин", heat: 0, reply: C.replyUsual }
        ], { goal: "Коул запишет твой ответ слово в слово. Вэнс сверит его со своим вопросом." });
        if (dead()) return false;
        st.story = r.o.id === "usual" ? "" : r.o.id;
        st.said = r.o.en;
        if (r.o.heat && penalty(r.o.heat, "чек с Шоссе 9 записан в журнал")) return false;
        if (!(await cole(r.o.reply, { pause: true, afterThought: TH.logged }))) return false;
        return !dead();
      };
      // Всё из кулака — в лоток, на глазах у Коула.
      const surrender = async () => {
        const h = inHand();
        h.forEach(toTray);
        st.mode = "idle";
        render();
        if (st.lied) {
          if (!(await cole(C.saidEmpty, { shot: "gate-cole-sus", pause: true }))) return false;
          if (penalty(6, "достал вещь из «пустого» кармана")) return false;
          shot("gate-cole-watch");
        }
        if (h.includes("blister") && !(await cole(C.blister, { pause: true }))) return false;
        if (h.includes("receipt") && !(await receiptTalk())) return false;
        return !dead();
      };

      // Коул печатает слово: одно движение до урны.
      const windowBeat = async () => {
        shot("gate-cole-monitor");
        st.eye = "away";
        st.thought = "";
        cue("gate.away.start");
        const id = await new Promise((res) => { st.mode = "window"; st.winRes = res; render(); });
        if (dead()) return false;
        st.mode = "idle";
        if (id) {
          st.where[id] = "bin";
          cue("gate.bin.ok", { item: id });
          Sound.sfx("drawer");
          render();
          Juice.xp(10, $(".rc-me", host), "улика ушла");
          await ponder(TH.gone, 1500);
        }
        cue("gate.away.end");
        st.thought = "";
        return !dead();
      };

      // Проверка рук: Коул называет место, игрок убирает вещь оттуда.
      const handsGame = async () => {
        const mid = Math.random() < 0.5 ? ["sleeve", "left"] : ["left", "sleeve"];
        const rounds = ["right", ...mid, "both"];
        const LINE = { right: C.gRight, sleeve: C.gSleeves, left: C.gLeft, both: C.gBoth };
        const LOOK = { right: ["right"], left: ["left"], sleeve: ["sleeve"], both: ["left", "right"] };
        st.hands = { at: "right", look: [], open: false, n: 1, total: rounds.length, res: null };
        st.mode = "hands";
        st.thought = "";
        cue("gate.hands.start");
        render();
        for (let i = 0; i < rounds.length; i += 1) {
          const k = rounds[i];
          st.hands.n = i + 1;
          st.hands.look = [];
          renderMe();
          if (!(await cole(LINE[k], { shot: "gate-cole-watch" }))) return false;
          const to = await new Promise((res) => { st.hands.open = true; st.hands.res = res; renderMe(); });
          if (dead()) return false;
          st.hands.open = false;
          st.hands.at = to;
          st.hands.look = LOOK[k];
          const hit = LOOK[k].includes(to);
          cue("gate.hands.look", { where: k, hit });
          Sound.sfx(hit ? "wrong" : "ok");
          renderMe();
          if (!(await wait(tok, 950))) return false;
          if (hit) return false;
        }
        return true;
      };

      const outcome = (id) => (st.where[id] === "bin" || st.where[id] === "kept" ? "ditched" : st.found.has(id) ? "found" : "logged");
      const RES = { bin: "в урне", kept: "пронёс мимо Коула в рукаве" };
      const resText = (id) => RES[st.where[id]] || (st.found.has(id) ? "найден у меня в руке" : "в журнале у Вэнса");
      const finish = () => {
        const f = state.flags;
        const rc = outcome("receipt"), bl = outcome("blister");
        f.rbReceipt = rc;
        f.rbBlister = bl;
        f.rbReceiptStory = st.story || "";
        f.rbReceiptKept = st.where.receipt === "kept";
        f.rbBlisterKept = st.where.blister === "kept";
        f.rbGateLied = !!st.lied;
        f.rbSleight = f.rbReceiptKept || f.rbBlisterKept;
        Clues.add("coffeeReceipt", true);
        Clues.add("blisterEmpty", true);
        Clues.add(f.rbReceiptKept ? "receiptKept" : rc === "ditched" ? "receiptTrashed" : rc === "found" ? "receiptFound" : "receiptLogged");
        if (f.rbSleight) Clues.add("sleight");
        Notes.add({ kind: "item", src: "item", time: sc.time, text: `Пост охраны, 8 этаж. В карманах: пропуск L4, запертый телефон (пароль не помню), ключи, чек VOLT & BREW с Шоссе 9 (вт 01:15, два кофе, наличные) и пустой блистер без надписей. Чек: ${resText("receipt")}. Блистер: ${resText("blister")}. Офицер Коул решает кроссворд на рабочем компьютере: пока печатает слово, по сторонам не смотрит. Слова: empty — пусто, receipt — чек, memory — память, alibi — алиби.` });
        const st1 = Mission.stats(1);
        st1.beats += 1;
        st1.need += 1;
        if (rc === "ditched") { st1.got += 1; st1.first += 1; }
        Store.save();
      };

      // ── сценарий ──
      const main = async () => {
        cue("gate.start");
        if (!(await wait(tok, 700))) return;
        if (!(await cole(C.mutter, { hold: 1.1, pause: true }))) return;
        st.eye = "watch";
        render();
        if (!(await cole(C.hello, { shot: "gate-cole-watch", hold: 1.05, pause: true, afterThought: TH.arrive }))) return;
        if (!(await cole(C.help))) return;
        st.thought = "";
        await word(W.empty, { goal: "Подскажи Коулу слово: ставь буквы по порядку. Слова в подсказке кликаются — будет перевод." });
        if (dead()) return;
        if (!(await cole(C.empty, { shot: "gate-cole-ok", pause: true }))) return;
        st.eye = "away";
        render();
        if (!(await cole(C.dontTell, { shot: "gate-cole-monitor", pause: true, afterThought: TH.typing }))) return;

        // Три обычные вещи: Коул называет карман, игрок открывает его.
        st.eye = "watch";
        st.word = null;
        st.thought = "";
        st.mode = "pockets";
        shot("gate-cole-watch");
        render();
        const steps = [["left", C.left, "badge", C.badge], ["right", C.right, "phone", C.phone], ["back", C.back, "keys", C.keys]];
        for (const [pid, ask, item, quip] of steps) {
          if (!(await cole(ask))) return;
          await pocket(pid);
          if (dead()) return;
          toTray(item);
          st.show = item;
          cue("gate.pocket", { item });
          render();
          if (!(await cole(quip, { pause: true, afterThought: ITEMS[item].thought }))) return;
          st.thought = "";
        }
        st.show = "";
        st.thought = "";
        renderMe();
        if (!(await cole(C.busy, { shot: "gate-cole-monitor", pause: true }))) return;
        if (!(await cole(C.inside))) return;
        await pocket("inner");
        if (dead()) return;
        st.mode = "idle";
        render();
        for (const id of ["receipt", "blister"]) {
          const how = await card(id);
          if (dead()) return;
          Voice.stop();
          if (how === "tray") toTray(id);
          else { st.where[id] = "hand"; cue("gate.hold", { item: id }); }
        }
        shot("gate-cole-watch");
        render();
        if (st.where.blister === "tray" && !(await cole(C.blister, { pause: true }))) return;
        if (st.where.receipt === "tray" && !(await receiptTalk())) return;
        if (hot()) {
          if (!(await ponder(TH.hold, 1800))) return;
          if (!(await cole(C.anything))) return;
          st.thought = "";
          const r = await choose([
            { id: "lie", en: ME.empty, ru: ru(ME.empty), tag: "ложь", cls: "k-lie", note: "Коул поверит на слово. Перед дверью он проверит руки" },
            { id: "give", en: ME.give, ru: ru(ME.give), tag: "правда", cls: "k-truth", note: "всё из кулака ляжет в лоток, Коул запишет" }
          ]);
          if (dead()) return;
          if (r.o.id === "lie") {
            st.lied = true;
            if (!(await cole(C.allRight, { pause: true }))) return;
          } else if (!(await surrender())) return;
        }

        // Слово RECEIPT: пока Коул его печатает, он не смотрит.
        st.thought = "";
        st.mode = "idle";
        render();
        if (!(await cole(C.stuck, { shot: "gate-cole-monitor", pause: true }))) return;
        if (!(await cole(C.clue2, { hold: 1.15 }))) return;
        if (st.where.receipt === "hand") { st.thought = TH.irony; thinkAloud(TH.irony); }
        shot("gate-cole-watch");
        await word(W.receipt, {});
        if (dead()) return;
        st.thought = "";
        if (!(await cole(C.receiptWord, { shot: "gate-cole-ok", pause: true }))) return;
        if (hot()) { if (!(await windowBeat())) return; }
        else { shot("gate-cole-monitor"); if (!(await wait(tok, 700))) return; }
        st.eye = "watch";
        st.word = null;
        st.mode = "idle";
        render();
        if (!(await cole(C.there, { shot: "gate-cole-watch", pause: true }))) return;

        // Слово MEMORY: второй шанс, две попытки.
        if (hot()) {
          if (!(await cole(C.clue3, { shot: "gate-cole-monitor", hold: 1.15 }))) return;
          st.thought = TH.memory;
          thinkAloud(TH.memory);
          shot("gate-cole-watch");
          const r = await word(W.memory, { tries: 2, goal: "Ещё одно слово — ещё один шанс дойти до урны. <b>Попыток две.</b>" });
          if (dead()) return;
          st.thought = "";
          if (r.solved) {
            if (!(await cole(C.memoryWord, { shot: "gate-cole-ok", pause: true }))) return;
            if (!(await windowBeat())) return;
            st.eye = "watch";
            shot("gate-cole-watch");
          } else if (!(await cole(C.neverMind, { pause: true }))) return;
          st.word = null;
          st.mode = "idle";
          render();
        }

        // Контрольный вопрос и проверка рук.
        if (!(await cole(C.everything))) return;
        const fin = await new Promise((res) => { st.mode = "final"; st.finRes = res; render(); });
        if (dead()) return;
        st.mode = "idle";
        if (fin.how === "tray") { if (!(await surrender())) return; }
        else {
          Phrases.detect(ME.everything);
          if (fin.viaVoice) Juice.xp(8, $(".rc-me", host), "сказано вслух");
        }
        st.thought = "";
        render();
        cue("gate.silence");
        if (!(await cole(C.openHands, { shot: "gate-cole-sus", hold: 1.2, pause: true }))) return;
        let caught = false;
        if (hot()) {
          const ok = await handsGame();
          if (dead()) return;
          st.mode = "idle";
          if (!ok) {
            caught = true;
            const hidden = inHand();
            hidden.forEach((id) => { st.where[id] = "tray"; st.found.add(id); });
            st.hands = null;
            cue("gate.found");
            render();
            if (!(await cole(C.whatsThis, { shot: "gate-cole-sus", pause: true }))) return;
            if (penalty(16, "пытался пронести вещь мимо лотка")) return;
            shot("gate-cole-watch");
            if (hidden.includes("blister") && !(await cole(C.blister, { pause: true }))) return;
            if (hidden.includes("receipt") && !(await receiptTalk())) return;
          } else {
            inHand().forEach((id) => { st.where[id] = "kept"; });
            st.hands = null;
            render();
            Juice.xp(15, $(".rc-me", host), "пронёс мимо досмотра");
            if (!(await cole(C.clean, { shot: "gate-cole-watch", pause: true, afterThought: TH.sleight }))) return;
          }
        } else if (!(await cole(C.clean, { shot: "gate-cole-watch", pause: true }))) return;

        // Выход: «проходите», последнее слово и совет в спину.
        st.eye = "";
        st.thought = "";
        st.mode = "idle";
        cue("gate.clear");
        render();
        if (!(await cole(C.clear, { shot: "gate-cole-ok", pause: true }))) return;
        if (!caught) {
          if (!(await cole(C.clue4, { shot: "gate-cole-monitor", hold: 1.1 }))) return;
          await word(W.alibi, {});
          if (dead()) return;
          if (!(await cole(C.alibiWord, { shot: "gate-cole-ok", pause: true }))) return;
          st.word = null;
        }
        cue("gate.silence");
        if (!(await wait(tok, 400))) return;
        shot("gate-cole-watch", { push: "slow" });
        st.mode = "idle";
        renderMe();
        if (!(await cole(C.advice, { hold: 1.2 }))) return;
        finish();
        st.mode = "out";
        render();
      };

      // ── ввод ──
      const curTexts = () => {
        if (st.lock) return [];
        if (st.mode === "word" && st.word && !st.word.solved && st.word.res) return [st.word.def.word.toLowerCase()];
        if (st.mode === "choose" && st.opts) return st.opts.map((o) => o.en);
        if (st.mode === "final") return [ME.everything];
        return [];
      };
      const finalPick = (how, viaVoice) => {
        if (st.mode !== "final" || !st.finRes) return;
        const r = st.finRes;
        st.finRes = null;
        Sound.sfx("click");
        r({ how, viaVoice: !!viaVoice });
      };
      vp = voicePick(tok, host, curTexts, (i, v) => {
        if (st.mode === "word") solveWord(true);
        else if (st.mode === "choose") pickOpt(i, v);
        else if (st.mode === "final") finalPick("yes", true);
      });

      const done = async () => {
        if (finished) return;
        finished = true;
        cleanup();
        Voice.stop();
        Sound.sfx("click");
        if (RubiconPlay.board && !window.RUB_CLASSIC) { await RubiconPlay.board(tok, "gate"); if (tok.dead) return; }
        resolve();
      };

      function onKey(e) {
        if (dead() || Game.paused || !$("#modal").hidden) return;
        const a = document.activeElement;
        if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
        if (st.card) return;
        if (st.npcNext && e.key === "Enter") { e.preventDefault(); nextNpc(); return; }
        if (st.mode === "word" && st.word && !st.word.solved) {
          const w = st.word;
          if (/^[1-4]$/.test(e.key)) { e.preventDefault(); pickTile(Number(e.key) - 1); }
          else if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const i = w.def.tiles.findIndex((ch, k) => ch === e.key.toUpperCase() && !w.fill.includes(k));
            if (i >= 0) { e.preventDefault(); pickTile(i); }
          } else if (e.key === "Backspace") {
            e.preventDefault();
            for (let bi = w.fill.length - 1; bi >= 0; bi -= 1) { if (w.fill[bi] != null && !w.locked[bi]) { clearCell(bi); break; } }
          }
          return;
        }
        if (st.mode === "choose" && /^[1-4]$/.test(e.key)) { e.preventDefault(); pickOpt(Number(e.key) - 1, false); return; }
        if (e.key === "Enter") {
          if (st.mode === "final") { e.preventDefault(); finalPick("yes", false); }
          else if (st.mode === "out") { e.preventDefault(); done(); }
        }
      }
      window.addEventListener("keydown", onKey);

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
          else if (a === "yes") finalPick("yes", false);
          else if (a === "giveUp") finalPick("tray", false);
          else if (a === "waitBack" && st.mode === "window" && st.winRes) { const r = st.winRes; st.winRes = null; r(null); }
          else if (a === "enter") done();
          return;
        }
        const cd = e.target.closest("[data-card]");
        if (cd && st.card && st.cardRes) {
          const r = st.cardRes;
          st.card = null;
          st.cardRes = null;
          renderCard();
          r(cd.dataset.card);
          return;
        }
        const tile = e.target.closest("[data-tile]");
        if (tile) { pickTile(Number(tile.dataset.tile)); return; }
        const cell = e.target.closest("[data-cell]");
        if (cell) { clearCell(Number(cell.dataset.cell)); return; }
        const pk = e.target.closest("[data-pocket]");
        if (pk) { tapPocket(pk.dataset.pocket); return; }
        const bin = e.target.closest("[data-bin]");
        if (bin && st.mode === "window" && st.winRes) { const r = st.winRes; st.winRes = null; r(bin.dataset.bin); return; }
        if (e.target.closest("[data-binlock]")) {
          cue("gate.bin.warn");
          Sound.sfx("wrong");
          st.thought = TH.binWarn;
          thinkAloud(TH.binWarn);
          renderMe();
          return;
        }
        const slot = e.target.closest("[data-slot]");
        if (slot && st.mode === "hands" && st.hands && st.hands.open && st.hands.res) {
          const r = st.hands.res;
          st.hands.res = null;
          Sound.sfx("click");
          r(slot.dataset.slot);
          return;
        }
        const opt = e.target.closest("[data-opt]");
        if (opt) pickOpt(Number(opt.dataset.opt), false);
      };

      render();
      main();
    });
  };

  // Быстрый вход для проверки сцены: адрес с ?go=gate ставит кнопку «Сразу на пост охраны» поверх титула.
  if (/[?&]go=gate\b/.test(location.search)) {
    window.addEventListener("load", () => {
      if (typeof Game === "undefined" || typeof Store === "undefined") return;
      const box = document.createElement("div");
      box.className = "rg-jump";
      box.innerHTML = `<div class="rg-jump-in"><small>Пробная сборка · новый пост охраны</small>
        <button type="button" data-go="gate">Сразу на пост охраны</button>
        <button type="button" class="is-alt" data-go="title">Играть главу с начала</button></div>`;
      document.body.appendChild(box);
      box.addEventListener("click", (e) => {
        const b = e.target.closest("[data-go]");
        if (!b) return;
        box.remove();
        if (b.dataset.go !== "gate") return;
        try { Sound.ensure(); if (Sound.ctx && Sound.ctx.state === "suspended") Sound.ctx.resume().catch(() => {}); } catch { /* звук включится позже */ }
        Store.use(7);
        Store.reset();
        state.season = 3;
        state.started = true;
        state.step = Game.flow().indexOf("r1-pocket");
        Object.assign(state.flags, { rbKevinWarned: true, rbPulseSchool: true, rbNameJump: true, rbAudioDeleted: true });
        Mission.begin(1);
        ["usual", "black", "pockets"].forEach((id) => Phrases.unlock(id));
        document.body.classList.add("s3");
        Store.save();
        Game.run();
      });
    });
  }
})();
