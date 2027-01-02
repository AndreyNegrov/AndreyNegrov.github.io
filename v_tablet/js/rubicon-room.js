// Глава 1 «Чужой голос», сцена 3 (r1-tablet), новая версия: «Палата слушается».
// Вместо формы на планшете — умная палата: её ассистент Нора выполняет английские команды «действие + предмет».
// Команду можно собрать кликами (глагол внизу, предмет — прямо в комнате или на планшете) или сказать вслух (пробел).
// Ход сцены: Нора орёт на весь этаж → убавить звук → включить ночную запись (твой русский шёпот) → «удалять может только персонал»
//   → «I am Level 4 security» → удалить → Нора вносит это в журнал на твоё имя → Миллер у двери: спрятать экран → звонок Вэнса в палату.
// Отсчётов времени нет: Миллер подходит ближе только от шума и от шагов сюжета.
// Подключается после js/rubicon-ch1.js. Звука здесь нет: только готовые Sound.sfx / Voice и точки RubCue (story/06-zvuk-palata-tz.txt).

(() => {
  if (typeof RubiconPlay === "undefined" || !window.RubStage) return;
  if (/[?&]tablet=old\b/.test(location.search)) return;
  const { K, cue, E, P, M, wait, speak, thinkAloud, voicePick } = RubStage;

  const NORA_PERSON = {
    name: "Nora", role: "голосовой ассистент палаты 204", gender: "f",
    voice: { g: "f", pitch: 1.06, rate: 1.0, prefer: ["Aria", "Jenny", "Michelle", "Zira", "en-US"], cloud: "shimmer",
      style: "Soft, polite, slightly too cheerful hospital room voice assistant. Clear simple English." }
  };
  PEOPLE.nora = NORA_PERSON;
  if (typeof RUBICON !== "undefined" && RUBICON.people) RUBICON.people.nora = NORA_PERSON;

  Object.assign(K.glossary, {
    "turn on": "включить", "turn off": "выключить", "turn down": "убавить (звук)", "turn up": "прибавить (звук)",
    lamp: "лампа", blinds: "жалюзи", door: "дверь", volume: "громкость", recording: "запись (аудио)", "night recording": "ночная запись",
    report: "отчёт", log: "журнал (записей системы)", logs: "журналы", logged: "записала в журнал", "i logged it": "я записала это в журнал",
    lock: "запереть", unlock: "отпереть", locked: "заперта", unlocked: "отперта", delete: "удалить", deleted: "удалено", send: "отправить",
    call: "позвать, позвонить; звонок", play: "включить, проиграть", playing: "включаю", staff: "персонал", "only staff": "только персонал",
    patient: "пациент", patients: "пациенты", override: "служебный допуск в обход запрета", "voice match": "голос совпал", checking: "проверяю",
    undo: "отменить, вернуть назад", translate: "перевести", translation: "перевод", "red light": "красная лампочка", furniture: "мебель",
    device: "устройство", switch: "выключатель", rule: "правило", rules: "правила", "you wrote": "вы написали", "welcome back": "с возвращением",
    "staff access": "доступ персонала", already: "уже", low: "тихо, низко", loud: "громко", closed: "закрыты", "i can't": "я не могу",
    "what you need": "что вам нужно", "your room": "ваша палата", awake: "проснулся, не спит", "glad you're awake": "рад, что ты очнулся",
    "should know": "стоит знать", "in my sleep": "во сне", "i talk in my sleep": "я разговариваю во сне", "eighth floor": "восьмой этаж",
    "short files": "короткие дела", "hands off": "руки прочь", noise: "шум"
  });

  K.PHRASES.push(
    { id: "turndown", en: "Turn down the volume.", ru: "Убавь громкость.", use: "Попросить сделать тише — человека или умную колонку.", any: ["turn down the volume", "volume down", "turn the volume down"] },
    { id: "lockdoor", en: "Lock the door.", ru: "Запри дверь.", use: "Короткая команда: глагол + предмет.", any: ["lock the door"] }
  );
  const delPhrase = K.PHRASES.find((p) => p.id === "delete");
  if (delPhrase) { delPhrase.en = "Delete the recording."; delPhrase.ru = "Удали запись."; delPhrase.use = "Команда Норе: стереть ночную запись."; delPhrase.any = ["delete the recording", "delete my audio", "delete the audio", "erase the recording"]; }

  // ── реплики ──
  const N = {
    hello: E("nora", "Good morning, Alex! I'm Nora, your room. Tell me what you need!", "Доброе утро, Алекс! Я Нора, ваша палата. Скажите, что вам нужно!", "ОЧЕНЬ громко и радостно, как реклама; динамик на полной громкости"),
    volDown: E("nora", "Volume down. Sorry.", "Убавила. Простите.", "вдвое тише и мягче; «Sorry» — почти шёпотом"),
    volLow: E("nora", "It's already low.", "Уже тихо.", "тихо, ровно"),
    volUp: E("nora", "Volume up!", "Громче!", "снова на полную громкость, бодро"),
    volLoud: E("nora", "It's already loud!", "Уже громко!", "громко, бодро"),
    lampOff: E("nora", "Lamp off.", "Лампа выключена.", "тихо, буднично"),
    lampOn: E("nora", "Lamp on.", "Лампа включена.", "тихо, буднично"),
    blindsClosed: E("nora", "Blinds closed.", "Жалюзи закрыты.", "тихо, буднично"),
    blindsOpen: E("nora", "Blinds open.", "Жалюзи открыты.", "тихо, буднично"),
    already: E("nora", "It's already done.", "Уже сделано.", "ровно, чуть удивлённо"),
    doorLock: E("nora", "Door locked. Staff will see a red light.", "Дверь заперта. Персонал увидит красную лампочку.", "ровно; вторая фраза — как полезная справка"),
    doorUnlock: E("nora", "Door unlocked.", "Дверь отперта.", "ровно"),
    doorOpen: E("nora", "I can't open doors. I only lock them.", "Открывать двери я не умею. Только запирать.", "вежливо, с лёгкой гордостью"),
    doorClosed: E("nora", "The door is closed.", "Дверь закрыта.", "ровно"),
    play: E("nora", "Playing. Night recording. Three fourteen a.m.", "Включаю. Ночная запись. Три четырнадцать ночи.", "тихо, по одному факту, как диктор"),
    playLoud: E("nora", "Playing night recording!", "Включаю ночную запись!", "на полной громкости, радостно — на весь этаж"),
    gone: E("nora", "There is no recording now.", "Записи больше нет.", "ровно"),
    russian: E("nora", "I heard Russian. Translate it for Mr. Vance?", "Я слышала русскую речь. Перевести её для мистера Вэнса?", "услужливо, как будто предлагает чай; пауза перед вопросом"),
    noTr: E("nora", "Okay. No translation.", "Хорошо. Без перевода.", "легко, без обиды"),
    yesTr: E("nora", "Translating. Sending it to Mr. Vance.", "Перевожу. Отправляю мистеру Вэнсу.", "бодро, деловито"),
    delNo: E("nora", "I can't. Only staff can delete files.", "Не могу. Удалять файлы может только персонал.", "вежливо и твёрдо; «Only staff» выделить"),
    delAsk: E("nora", "Delete the night recording? I can't undo it.", "Удалить ночную запись? Вернуть её я не смогу.", "чуть медленнее обычного: это серьёзный вопрос"),
    deleted: E("nora", "Deleted.", "Удалено.", "одно слово, очень спокойно"),
    logged: E("nora", "I logged it. Level 4 override. Alex Frost.", "Я записала это в журнал. Допуск четвёртого уровня. Алекс Фрост.", "тем же услужливым тоном; три коротких факта, каждый — как гвоздь"),
    keep: E("nora", "Okay. I keep it.", "Хорошо. Оставляю.", "легко"),
    delReport: E("nora", "I can't. The report belongs to Dr. Miller.", "Не могу. Отчёт принадлежит доктору Миллеру.", "вежливо"),
    delLog: E("nora", "I can't. Logs go to Mr. Vance. You wrote that rule.", "Не могу. Журналы уходят мистеру Вэнсу. Это правило написали вы.", "вежливо; последняя фраза — с тёплой улыбкой в голосе"),
    sendAsk: E("nora", "Send it to Mr. Vance now?", "Отправить мистеру Вэнсу прямо сейчас?", "услужливо, с готовностью"),
    sendNo: E("nora", "Okay. I wait for Dr. Miller.", "Хорошо. Жду доктора Миллера.", "легко"),
    sendYes: E("nora", "Sending.", "Отправляю.", "бодро"),
    callAsk: E("nora", "Call Dr. Miller to your room?", "Позвать доктора Миллера в палату?", "услужливо"),
    callNo: E("nora", "Okay. No call.", "Хорошо. Не зову.", "легко"),
    callYes: E("nora", "Calling Dr. Miller.", "Зову доктора Миллера.", "бодро"),
    repOpen: E("nora", "Report for Arthur Vance. Security.", "Отчёт для Артура Вэнса. Служба безопасности.", "ровно, как читает заголовок"),
    repClosed: E("nora", "Report closed.", "Отчёт закрыт.", "ровно"),
    iamPatient: E("nora", "Yes. Patients can't delete files.", "Да. Пациенты не могут удалять файлы.", "приветливо и бесполезно"),
    iamAlex: E("nora", "I know. Alex Frost. Patient, Room 204.", "Я знаю. Алекс Фрост. Пациент, палата 204.", "приветливо; по одному факту"),
    iamMiller: E("nora", "No. Your voice is Alex Frost. I logged that.", "Нет. Ваш голос — Алекс Фрост. Я это записала.", "так же вежливо, но без улыбки"),
    iamNo: E("nora", "No, you are not.", "Нет, это не вы.", "серьёзно, после короткой паузы"),
    checking: E("nora", "Checking your voice.", "Проверяю ваш голос.", "ровно; после фразы — пауза в две секунды"),
    match: E("nora", "Voice match. Alex Frost. Security, Level 4.", "Голос совпал. Алекс Фрост. Безопасность, четвёртый уровень.", "по одному факту; тон меняется на почтительный"),
    welcome: E("nora", "Staff access is on. You wrote my rules, Mr. Frost.", "Доступ персонала открыт. Мои правила писали вы, мистер Фрост.", "почтительно и тепло, как старому знакомому"),
    staffOn: E("nora", "Staff access is already on.", "Доступ персонала уже открыт.", "ровно"),
    cant: E("nora", "I can't do that.", "Этого я не умею.", "вежливо"),
    onlyDoor: E("nora", "I can only lock the door.", "Запирать я умею только дверь.", "вежливо"),
    onlyVol: E("nora", "Up and down is only for the volume.", "Прибавить и убавить можно только громкость.", "терпеливо"),
    noSwitch: E("nora", "It has no switch.", "У этого нет выключателя.", "ровно"),
    noPlay: E("nora", "I can't play that.", "Это я включить не могу.", "ровно"),
    furniture: E("nora", "I can't delete furniture.", "Мебель я удалять не умею.", "совершенно серьёзно"),
    people: E("nora", "I can only call people.", "Звать я умею только людей.", "ровно"),
    notDevice: E("nora", "Dr. Miller is not a device.", "Доктор Миллер — не устройство.", "совершенно серьёзно"),
    call: E("nora", "Call for Room 204. Arthur Vance. Security.", "Звонок в палату 204. Артур Вэнс. Служба безопасности.", "ровно, по одному факту; она не знает, что это страшно"),
    callAgain: E("nora", "Mr. Vance is calling again.", "Мистер Вэнс звонит снова.", "тем же ровным тоном"),
    russianIn: E("nora", "That was Russian. I logged it.", "Это был русский. Я записала.", "вежливо, без улыбки")
  };
  const DOC = {
    phone: E("miller", "Yes, Mr. Vance. I'm sending it in a minute.", "Да, мистер Вэнс. Отправлю через минуту.", "глухо, из коридора, на ходу, в телефон; деловито"),
    noise: E("miller", "Alex? Everything okay in there?", "Алекс? У вас там всё в порядке?", "из коридора, громче; настороженно"),
    locked: E("miller", "Alex? Why is the door locked?", "Алекс? Почему дверь заперта?", "через дверь, дёргая ручку; удивлён, ещё не зол"),
    tablet: E("miller", "Hey. That's my tablet, Alex.", "Эй. Это мой планшет, Алекс.", "с порога; полушутя, но взгляд задерживается на экране"),
    signed: E("miller", "All signed, Alex! Good luck today!", "Всё подписано, Алекс! Удачи сегодня!", "бодро, уже на ходу")
  };
  const VN = {
    hello: E("vance", "Alex, glad you're awake. Every senior engineer goes through the polygraph at nine. Don't be late.", "Алекс, рад, что ты очнулся. Все ведущие инженеры в девять проходят полиграф. Не опаздывай.", "ровно, вежливо, без нажима"),
    file: E("vance", "One more thing. Dr. Miller just sent me your file. Anything in it I should know?", "И ещё. Доктор Миллер только что прислал мне твоё дело. Там есть что-то, о чём мне стоит знать?", "тем же ровным тоном; вопрос — как бы между делом, и после него тишина"),
    aNothing: E("vance", "Good. I like short files.", "Хорошо. Люблю короткие дела.", "спокойно; непонятно, поверил ли"),
    aSleep: E("vance", "Do you. I'll ask him what you said.", "Вот как. Я спрошу у него, что именно ты говорил.", "«Do you» — без вопроса, ровно; вторая фраза медленнее"),
    aWhy: E("vance", "Nothing yet. Should he?", "Пока ничего. А должен был?", "тихо, с интересом; пауза перед «Should he?»"),
    bye: E("vance", "Nine o'clock. Eighth floor.", "Девять ноль-ноль. Восьмой этаж.", "коротко; связь обрывается сразу после фразы")
  };
  const ME = {
    noTr: P("No. Don't translate it.", "Нет. Не переводи."),
    yesTr: P("Yes. Translate it.", "Да. Переведи."),
    yesDel: P("Yes. Delete it.", "Да. Удали."),
    noDel: P("No. Wait.", "Нет. Подожди."),
    yes: P("Yes.", "Да."),
    no: P("No. Cancel.", "Нет. Отмена."),
    aNothing: P("No. Just a concussion.", "Нет. Просто сотрясение."),
    aSleep: P("He says I talk in my sleep.", "Он говорит, я разговариваю во сне."),
    aWhy: P("Why? What did he tell you?", "А что? Что он вам сказал?")
  };
  const TH = {
    start: M("Она орёт на весь этаж. Сначала — тише.", "морщась, одними губами"),
    obeys: M("Слушается. Значит, сотрёт и запись — если правильно попросить.", "быстро, с холодным интересом"),
    loudWarn: M("Нет. На такой громкости запись услышит весь коридор. Сначала — звук.", "одёргивает себя"),
    needHear: M("Сначала услышать. Я должен знать, что наговорил.", "глухо, упрямо"),
    heard: M("Это мой голос. «Сменщик»… Кому я это говорил — себе?", "медленно, холодея; последняя фраза почти шёпотом"),
    soon: M("Поставит печать — и запись уйдёт Вэнсу.", "сухо, быстро"),
    staff: M("Только персонал. Но я здесь не только пациент.", "щурясь на строчку в карточке"),
    name: M("Имя она знает. Ей нужно не имя — ей нужен допуск.", "нетерпеливо"),
    granted: M("Она меня помнит. Я её — нет.", "тихо, с кривой усмешкой"),
    logged: M("Стёр запись — и расписался под этим.", "глухо, после паузы"),
    logRule: M("Спасибо, прошлый я.", "сквозь зубы"),
    hide: M("Миллер у двери. На экране — журнал с моим именем. Закрыть отчёт.", "шёпотом, очень быстро"),
    call: M("Вэнс. Уже знает?", "одно слово — и провал в живот"),
    end: M("Полиграф в девять. А я только что оставил ему автограф.", "ровно, глядя на погасший экран")
  };
  const WHISPER = ["…три четырнадцать… всё, имена уже поплыли…", "…главное — не дёргайся утром…", "…ищи слепую зону…", "…давай, удачи тебе там, сменщик…"];

  const VERBS = [
    ["on", "Turn on", "включить"], ["off", "Turn off", "выключить"], ["down", "Turn down", "убавить"], ["up", "Turn up", "прибавить"],
    ["open", "Open", "открыть"], ["close", "Close", "закрыть"], ["lock", "Lock", "запереть"], ["unlock", "Unlock", "отпереть"],
    ["play", "Play", "включить запись"], ["delete", "Delete", "удалить"], ["send", "Send", "отправить"], ["call", "Call", "позвать"],
    ["iam", "I am", "я —"]
  ];
  const NOUNS = {
    lamp: ["the lamp", "лампу", "лампа"], blinds: ["the blinds", "жалюзи", "жалюзи"], door: ["the door", "дверь", "дверь"],
    volume: ["the volume", "громкость", "громкость"], recording: ["the recording", "запись", "запись"], report: ["the report", "отчёт", "отчёт"],
    log: ["the log", "журнал", "журнал"], miller: ["Dr. Miller", "доктора Миллера", "доктор Миллер"],
    alex: ["Alex Frost", "Алекс Фрост", "Алекс Фрост"], patient: ["a patient", "пациент", "пациент"], l4: ["Level 4 security", "безопасность, 4-й уровень", "безопасность, 4-й уровень"]
  };
  const vOf = (id) => VERBS.find((v) => v[0] === id);
  const sentence = (v, n) => `${vOf(v)[1]} ${NOUNS[n][0]}.`;
  const sentenceRu = (v, n) => (v === "iam" ? `Я — ${NOUNS[n][2]}.` : `${vOf(v)[2][0].toUpperCase()}${vOf(v)[2].slice(1)} ${NOUNS[n][1]}.`);

  if (typeof SCENES !== "undefined" && SCENES["r1-tablet"]) {
    SCENES["r1-tablet"].place = "Палата 204";
    SCENES["r1-tablet"].goal = "Стереть ночную запись, пока Миллер не поставил печать";
  }

  RubiconPlay.tablet = function (sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const st = {
        loud: true, lamp: true, blinds: false, locked: false, repOpen: true,
        heard: false, staff: false, deleted: false, needStaff: false, warnedLoud: false, askedTr: false,
        alert: 0, lockSaved: false, phase: "play", // play | hide | busy | call | reply | done
        verb: "", noun: "", busy: true, nora: "", noraLoud: true, noraTr: false, speaking: false,
        said: "", saidRu: "", thought: "", confirm: null, wLines: [], playing: false,
        hint: "", seen: {}, hideMoves: 0, hidden: false, doc: "", docLine: "", docTr: false, sent: false,
        callState: "", vLine: "", vTr: false, vOpts: null, vMood: "calm", optTr: false
      };
      let finished = false, vp = null;
      const dead = () => tok.dead || finished;
      const el = (s) => $(s, host);
      const ru = (t) => K.ruLine(t) || "";

      host.innerHTML = `
        <section class="rm-stage is-loud">
          <div class="rm-art">
            <img src="art/rubicon/bg-clinic.jpg" alt="">
            <i class="rm-fx rm-fx-lamp"></i>
            <i class="rm-fx rm-fx-dark"></i>
            <i class="rm-fx rm-fx-blinds b1"></i><i class="rm-fx rm-fx-blinds b2"></i>
            <div class="rm-glass g1"><i class="rm-shadow"></i></div><div class="rm-glass g2"><i class="rm-shadow"></i></div>
            <i class="rm-led"></i>
            <i class="rm-ring"></i>
            <button type="button" class="rm-pin" data-noun="lamp" style="left:7%;top:41%"><b>the lamp</b><small>лампа</small></button>
            <button type="button" class="rm-pin" data-noun="blinds" style="left:31%;top:50%"><b>the blinds</b><small>жалюзи</small></button>
            <button type="button" class="rm-pin" data-noun="door" style="left:74%;top:25%"><b>the door</b><small>дверь</small></button>
            <button type="button" class="rm-pin rm-pin-doc" data-noun="miller" style="left:74%;top:40%"><b>Dr. Miller</b><small class="rm-doc-where">у стойки</small></button>
          </div>
          <div class="rm-shade"></div>
          <div class="rm-top"><div class="rm-plate"></div><div class="rm-docbox"></div></div>
          <div class="rm-dock">
            <div class="rm-verbs"></div>
            <div class="rm-mid"></div>
            <div class="rm-tab"></div>
          </div>
        </section>`;
      const root = el(".rm-stage");

      const cleanup = () => {
        if (vp) vp.stop();
        window.removeEventListener("keydown", onKey);
        host.onclick = null;
      };
      Game.onLeave(() => { cleanup(); Voice.stop(); });
      const finish = (res) => { if (finished) return; finished = true; cleanup(); Voice.stop(); resolve(res); };

      // ── отрисовка ──
      const DOC_WHERE = ["у стойки", "в коридоре", "у двери"];
      const renderArt = () => {
        root.classList.toggle("is-loud", st.loud);
        root.classList.toggle("lamp-off", !st.lamp);
        root.classList.toggle("blinds-on", st.blinds);
        root.classList.toggle("is-locked", st.locked);
        root.classList.toggle("has-verb", !!st.verb && !st.busy);
        root.dataset.alert = String(st.alert);
        root.classList.toggle("nora-on", st.speaking);
        const w = el(".rm-doc-where");
        if (w) w.textContent = st.doc === "in" ? "в палате" : st.doc === "gone" ? "ушёл" : DOC_WHERE[st.alert];
        host.querySelectorAll(".rm-pin").forEach((p) => p.classList.toggle("is-picked", p.dataset.noun === st.noun));
      };
      const renderPlate = () => {
        const p = el(".rm-plate");
        if (!p) return;
        if (!st.nora) { p.innerHTML = ""; return; }
        p.innerHTML = `<div class="rm-plate-head"><span class="rm-eq ${st.speaking ? "on" : ""}"><i></i><i></i><i></i><i></i></span><b>NORA</b><em>палата 204 · ${st.noraLoud ? "громкость на максимуме" : "тихо"}</em>
            <span class="rm-tools"><button type="button" data-act="again">Повтор</button><button type="button" data-act="slow">0.8×</button><button type="button" data-act="trN" class="${st.noraTr ? "on" : ""}">RU</button></span></div>
          <p class="rm-en english ${st.noraLoud ? "is-loud" : ""}">${enHTML(st.nora)}</p>
          ${st.noraTr ? `<p class="rm-ru">${esc(ru(st.nora))}</p>` : ""}`;
      };
      const renderDoc = () => {
        const b = el(".rm-docbox");
        if (!b) return;
        if (!st.docLine) { b.innerHTML = ""; return; }
        b.innerHTML = `<div class="rm-doccard ${st.doc === "in" ? "is-in" : ""}">
            ${st.doc === "in" ? `<img src="art/rubicon/p-miller-happy.jpg?v=20" alt="Dr. Miller">` : ""}
            <div><small>DR. MILLER · ${st.doc === "in" ? "в дверях" : "из коридора"} <button type="button" data-act="trD" class="${st.docTr ? "on" : ""}">RU</button></small>
            <p class="english">${enHTML(st.docLine)}</p>${st.docTr ? `<em>${esc(ru(st.docLine))}</em>` : ""}</div></div>`;
      };
      const renderVerbs = () => {
        const b = el(".rm-verbs");
        if (!b) return;
        const off = st.busy || st.confirm || st.phase === "call" || st.phase === "reply" || st.phase === "done";
        b.classList.toggle("is-off", !!off);
        b.innerHTML = `<p class="rm-cap">Действие</p><div class="rm-vgrid">${VERBS.map(([id, en, r]) =>
          `<button type="button" class="rm-verb ${st.verb === id ? "is-on" : ""} ${st.hint === id || (id === "iam" && st.needStaff && !st.staff) ? "is-hint" : ""}" data-verb="${id}"><b>${en}</b><small>${r}</small></button>`).join("")}</div>`;
      };
      const micHTML = () => (vp && vp.ok ? `<button type="button" class="rm-mic ${vp.live ? "is-live" : ""}" data-act="mic">${vp.live ? "Слушаю… нажми ещё раз" : "Сказать вслух · пробел"}</button>` : "");
      const renderMid = () => {
        const b = el(".rm-mid");
        if (!b) return;
        const thought = st.thought ? `<p class="rm-thought">${esc(st.thought)}</p>` : "";
        if (st.phase === "done") {
          b.innerHTML = `${thought}<button type="button" class="btn primary rm-go" data-act="done">К лифту →</button>`;
          return;
        }
        if (st.phase === "reply" && st.vOpts) {
          b.innerHTML = `${thought}<p class="rm-cap">Твой ответ Вэнсу <button type="button" class="rm-link ${st.optTr ? "on" : ""}" data-act="optTr">RU перевод</button></p>
            <div class="rm-opts">${st.vOpts.map((o, i) => `<button type="button" class="rm-opt" data-opt="${i}"><i>0${i + 1}</i><span><b class="english">${esc(o.en)}</b>${st.optTr ? `<em>${esc(o.ru)}</em>` : ""}<small>${esc(o.cost)}</small></span></button>`).join("")}</div>${micHTML()}`;
          return;
        }
        if (st.confirm) {
          const c = st.confirm;
          b.innerHTML = `${thought}<p class="rm-cap">Твой ответ Норе</p>
            <div class="rm-yn">
              <button type="button" class="rm-ynb" data-yn="yes"><b class="english">${esc(c.yes[0])}</b><em>${esc(c.yes[1])}</em><small class="${c.bad === "yes" ? "is-bad" : ""}">${esc(c.yes[2])}</small></button>
              <button type="button" class="rm-ynb" data-yn="no"><b class="english">${esc(c.no[0])}</b><em>${esc(c.no[1])}</em><small class="${c.bad === "no" ? "is-bad" : ""}">${esc(c.no[2])}</small></button>
            </div>${micHTML()}`;
          return;
        }
        if (st.phase === "call") { b.innerHTML = thought; return; }
        const v = st.verb ? vOf(st.verb) : null;
        const line = st.busy && st.said
          ? `<div class="rm-sent is-said"><span class="rm-sent-who">ALEX</span><b class="english">${esc(st.said)}</b><em>${esc(st.saidRu)}</em></div>`
          : `<div class="rm-sent"><span class="rm-sent-who">Команда</span><b class="english">${v ? esc(v[1]) : "<i>действие</i>"} ${st.noun ? esc(NOUNS[st.noun][0]) : "<i>+ предмет</i>"}</b>
              <em>${v && !st.noun ? "теперь нажми на предмет — в комнате или на планшете" : st.noun && !v ? "теперь выбери действие слева" : "собери команду для Норы: действие + предмет. Или скажи её вслух."}</em></div>`;
        b.innerHTML = `${thought}${line}${st.busy ? "" : micHTML()}`;
      };
      const bars = [18, 26, 20, 32, 24, 38, 82, 98, 86, 94, 72, 54, 28, 22, 30, 18, 24, 16, 40, 66, 52, 30, 20, 14];
      const renderTab = () => {
        const b = el(".rm-tab");
        if (!b) return;
        const idOn = st.verb === "iam" && !st.busy;
        if (st.phase === "call" || st.phase === "reply" || (st.phase === "done" && st.callState)) {
          const live = st.callState === "live" || st.callState === "ended";
          b.innerHTML = `<div class="rm-tabin rm-callscr ${st.vMood === "sus" ? "is-sus" : ""}">
              <div class="rm-call-top"><span>ROOM 204 · ${st.callState === "ended" ? "ЗВОНОК ЗАВЕРШЁН" : live ? "НА СВЯЗИ" : "ВХОДЯЩИЙ ЗВОНОК"}</span></div>
              <div class="rm-call-who"><img src="art/rubicon/p-vance-${st.vMood === "sus" ? "sus" : "calm"}.jpg?v=20" alt="Arthur Vance"><div><b>Arthur Vance</b><small>Director of Security · Rubicon</small></div></div>
              ${live && st.vLine ? `<p class="rm-call-line english">${enHTML(st.vLine)}</p>${st.vTr ? `<p class="rm-call-ru">${esc(ru(st.vLine))}</p>` : ""}
                <div class="rm-tools"><button type="button" data-act="againV">Повтор</button><button type="button" data-act="trV" class="${st.vTr ? "on" : ""}">RU</button></div>` : ""}
              ${st.callState === "ring" || st.callState === "ring2" ? `<div class="rm-call-btns">
                <button type="button" class="rm-call-yes" data-act="answer"><b>Answer</b><small>ответить</small></button>
                ${st.callState === "ring" ? `<button type="button" class="rm-call-no" data-act="decline"><b>Decline</b><small>сбросить · он это запомнит</small></button>` : ""}</div>` : ""}
            </div>`;
          return;
        }
        if (!st.repOpen) {
          b.innerHTML = `<div class="rm-tabin rm-lockscr"><span>MEDBAY · Room 204</span><b>08:19</b>
            <button type="button" class="rm-noun" data-noun="report"><b>the report</b><small>отчёт · закрыт</small></button></div>`;
          return;
        }
        b.innerHTML = `<div class="rm-tabin">
            <div class="rm-tab-top"><span>✚ MEDBAY · Room 204</span>
              <button type="button" class="rm-noun rm-vol ${st.loud ? "is-loud" : ""} ${st.hint === "down" ? "is-hint" : ""}" data-noun="volume"><b>the volume</b><small>${st.loud ? "LOUD · слышно в коридоре" : "LOW · тихо"}</small></button></div>
            <button type="button" class="rm-noun rm-rep" data-noun="report"><b>the report</b><small>${st.sent ? "SENT → Arthur Vance · 1 file" : "→ Arthur Vance · Security · ждёт печать врача"}</small></button>
            ${st.deleted ? `<div class="rm-rec is-gone"><b>Night recording</b><small>DELETED</small></div>
              <button type="button" class="rm-noun rm-log" data-noun="log"><b>the log</b><small>Level 4 override · A. Frost · 08:19</small></button>`
              : `<button type="button" class="rm-noun rm-rec ${st.playing ? "is-playing" : ""}" data-noun="recording"><b>the recording</b><small>03:14 AM · flag: Russian speech</small>
                <span class="rm-wave">${bars.map((h, i) => `<i class="${i >= 6 && i <= 11 ? "sp" : ""}" style="height:${h}%"></i>`).join("")}</span></button>`}
            ${st.wLines.length ? `<div class="rm-whisper"><small>запись 03:14 · твой голос</small>${st.wLines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>` : ""}
            <div class="rm-idcard ${idOn ? "is-on" : ""}">
              <img src="art/rubicon/p-alex-clinic.jpg?v=20" alt="">
              <div class="rm-ids">
                <button type="button" class="rm-noun rm-id" data-noun="alex"><b>Alex Frost</b></button>
                <button type="button" class="rm-noun rm-id" data-noun="patient"><b>a patient</b><small>Room 204</small></button>
                <button type="button" class="rm-noun rm-id ${st.needStaff && !st.staff ? "is-hint" : ""}" data-noun="l4"><b>Level 4 security</b><small>Rubicon · Lead AI Security${st.staff ? " · STAFF ✓" : ""}</small></button>
              </div>
            </div>
          </div>`;
        b.querySelectorAll(".rm-noun").forEach((p) => p.classList.toggle("is-picked", p.dataset.noun === st.noun));
      };
      const render = () => { if (dead()) return; renderArt(); renderPlate(); renderDoc(); renderVerbs(); renderMid(); renderTab(); };

      // ── речь ──
      const nora = async (text, loud = st.loud) => {
        st.nora = text; st.noraLoud = loud; st.speaking = true;
        render();
        await speak(tok, "nora", text, { hold: 0.9 });
        st.speaking = false;
        if (!dead()) { renderArt(); renderPlate(); }
        return !dead();
      };
      const think = (t) => { st.thought = t; renderMid(); return thinkAloud(t); };
      const doctor = async (text, mode) => {
        st.docLine = text; st.docTr = false;
        if (mode) st.doc = mode;
        render();
        await speak(tok, "miller", text, { hold: 0.9 });
        return !dead();
      };
      const fail = (text) => finish({ fail: text });
      const once = (key, xp, label) => {
        if (st.seen[key]) return;
        st.seen[key] = true;
        Juice.xp(xp, el(".rm-plate") || host, label);
      };

      // Шум: Миллер на шаг ближе. За дверью — заходит (или упирается в замок: один раз).
      const noise = async (why) => {
        cue("room.noise", { alert: st.alert + 1 });
        Heat.add(8, why);
        if (Heat.over()) return fail("Засветка 100. Доктор Миллер вызвал охрану Rubicon прямо в палату.");
        if (st.alert < 2) {
          st.alert += 1;
          await doctor(DOC.noise);
          return !dead();
        }
        if (st.locked && !st.lockSaved) {
          st.lockSaved = true;
          Heat.add(6, "дверь заперта изнутри");
          await doctor(DOC.locked);
          return !dead();
        }
        await doctor(DOC.tablet, "in");
        if (!dead()) fail("Доктор Миллер вошёл на шум и забрал планшет. Запись ушла Артуру Вэнсу вместе с отчётом.");
        return false;
      };

      const ask = (c) => new Promise((r) => { st.confirm = { ...c, done: r }; st.busy = false; render(); });

      const playRecording = async () => {
        if (st.deleted) return nora(N.gone);
        if (st.loud) {
          if (!st.warnedLoud) { st.warnedLoud = true; st.hint = "down"; await think(TH.loudWarn); return; }
          if (!(await nora(N.playLoud))) return;
          return noise("русская запись на весь коридор");
        }
        if (!(await nora(N.play))) return;
        st.playing = true; st.wLines = [];
        cue("tablet.whisper");
        Sound.sfx("note");
        const done = Voice.sayAsync(K.NIGHT_WHISPER_LINE, { who: "alex_ru", rate: 1, volume: 0.95 });
        for (const l of WHISPER) {
          st.wLines.push(l);
          renderTab();
          if (!(await wait(tok, 2300))) return;
        }
        await Promise.race([done, wait(tok, 5000)]);
        if (dead()) return;
        cue("tablet.whisper.end");
        st.playing = false;
        const first = !st.heard;
        st.heard = true;
        renderTab();
        if (!first) return;
        Clues.add("nightWhisper");
        await think(TH.heard);
        if (!(await wait(tok, 900))) return;
        if (!(await nora(N.russian))) return;
        st.askedTr = true;
        const a = await ask({ yes: [ME.yesTr, "да, переведи", "Вэнс получит перевод"], no: [ME.noTr, "нет, не переводи", "запись уйдёт как есть"], bad: "yes" });
        if (dead()) return;
        if (a === "yes") { await nora(N.yesTr); return fail("Нора перевела твой ночной шёпот и отправила его Артуру Вэнсу. По твоей же просьбе."); }
        if (!(await nora(N.noTr))) return;
        st.alert = Math.max(st.alert, 1);
        cue("room.doctor", { where: "corridor" });
        await doctor(DOC.phone);
        if (dead()) return;
        UI.goal("Стереть запись: скажи Норе, что с ней сделать");
        await think(TH.soon);
      };

      const doctorReturns = async () => {
        st.phase = "busy"; st.busy = true; st.thought = ""; st.hint = "";
        render();
        cue("room.doctor", { where: "in", locked: st.locked, hidden: st.hidden });
        if (st.locked) {
          Heat.add(6, "дверь заперта изнутри");
          await doctor(DOC.locked);
          if (dead()) return;
          st.locked = false;
          Sound.sfx("click");
        }
        st.doc = "in";
        if (!st.hidden) {
          Heat.add(8, "Миллер увидел журнал на экране");
          if (Heat.over()) return fail("Засветка 100. Доктор Миллер увидел журнал удаления и вызвал охрану Rubicon.");
          await doctor(DOC.tablet, "in");
          if (dead()) return;
        }
        Sound.sfx("stamp");
        st.sent = true; st.repOpen = true;
        await doctor(DOC.signed, "in");
        if (dead()) return;
        await wait(tok, 700);
        st.doc = "gone"; st.docLine = ""; st.alert = 0;
        render();
        await vanceCall();
      };

      const vanceCall = async () => {
        if (dead()) return;
        st.phase = "call"; st.callState = "ring"; st.busy = true;
        UI.setTime("08:20");
        UI.goal("Звонок в палату: Артур Вэнс");
        Sound.sfx("msgpush");
        cue("room.call", { who: "vance" });
        render();
        await nora(N.call);
        if (dead()) return;
        await think(TH.call);
      };
      const answerCall = async () => {
        if (st.callState !== "ring" && st.callState !== "ring2") return;
        st.callState = "live"; st.thought = "";
        Sound.sfx("click");
        cue("room.call.answer");
        const vsay = async (t) => { st.vLine = t; st.vTr = false; render(); cue("vo", { who: "vance", text: t, scene: "r1-tablet" }); await speak(tok, "vance", t); return !dead(); };
        st.vsay = vsay;
        if (!(await vsay(VN.hello))) return;
        Dossier.set("vance", "role", "Директор службы безопасности Rubicon", true);
        Dossier.set("vance", "note", "Вызвал всех ведущих инженеров на полиграф в 09:00 (Главный корпус, 8 этаж)", true);
        Clues.add("vancePolygraph");
        if (!(await vsay(VN.file))) return;
        st.phase = "reply";
        st.vOpts = [
          { id: "nothing", en: ME.aNothing, ru: ru(ME.aNothing), cost: "ложь · спокойно · он может проверить у врача" },
          { id: "sleep", en: ME.aSleep, ru: ru(ME.aSleep), cost: "полуправда · он спросит Миллера, о чём" },
          { id: "why", en: ME.aWhy, ru: ru(ME.aWhy), cost: "вопрос на вопрос · звучит нервно · засветка ↑" }
        ];
        UI.goal("Ответить Вэнсу");
        render();
      };
      const pickReply = async (i) => {
        const o = st.vOpts && st.vOpts[i];
        if (!o || st.phase !== "reply") return;
        st.phase = "call"; st.vOpts = null;
        Sound.sfx("pop");
        st.thought = "";
        state.flags.rbVanceFile = o.id;
        if (o.id === "why") { st.vMood = "sus"; Heat.add(10, "вопрос на вопрос Вэнсу"); if (Heat.over()) return fail("Засветка 100. Вэнс услышал панику ещё до полиграфа и заблокировал твой пропуск."); }
        if (o.id === "sleep") st.vMood = "sus";
        render();
        if (!(await st.vsay(o.id === "nothing" ? VN.aNothing : o.id === "sleep" ? VN.aSleep : VN.aWhy))) return;
        if (!(await st.vsay(VN.bye))) return;
        st.callState = "ended";
        cue("room.call.end");
        Sound.sfx("click");
        Juice.hit(el(".rm-tab") || host, { first: o.id !== "why", base: o.id === "why" ? 5 : 10 });
        st.phase = "done";
        Store.save();
        render();
        think(TH.end);
      };

      // ── команды ──
      const act = async (v, n) => {
        const key = v + ":" + n;
        const sens = st.loud && ["delete:recording", "iam:l4", "iam:miller", "send:recording", "send:report"].includes(key);
        if (sens) { await nora(v === "delete" ? N.delNo : N.cant, true); if (dead()) return; if (!(await noise("Нора на всю громкость повторила твою команду"))) return; st.hint = "down"; return; }
        switch (key) {
          case "down:volume":
            if (!st.loud) return nora(N.volLow);
            st.loud = false; st.hint = ""; cue("room.volume", { loud: false });
            await nora(N.volDown, false);
            if (!st.seen.vol) { once("vol", 5, "комната слушается"); UI.goal("Узнать, что на ночной записи"); await think(TH.obeys); }
            return;
          case "up:volume":
            if (st.loud) return nora(N.volLoud);
            st.loud = true; cue("room.volume", { loud: true });
            return nora(N.volUp, true);
          case "off:volume": case "on:volume": return nora(N.onlyVol);
          case "off:lamp": if (!st.lamp) return nora(N.already); st.lamp = false; cue("room.lamp", { on: false }); Sound.sfx("click"); once("lamp", 3, "комната слушается"); return nora(N.lampOff);
          case "on:lamp": if (st.lamp) return nora(N.already); st.lamp = true; cue("room.lamp", { on: true }); Sound.sfx("click"); return nora(N.lampOn);
          case "close:blinds": if (st.blinds) return nora(N.already); st.blinds = true; cue("room.blinds", { closed: true }); once("blinds", 3, "комната слушается"); return nora(N.blindsClosed);
          case "open:blinds": if (!st.blinds) return nora(N.already); st.blinds = false; cue("room.blinds", { closed: false }); return nora(N.blindsOpen);
          case "lock:door": if (st.locked) return nora(N.already); st.locked = true; cue("room.lock", { on: true }); Sound.sfx("click"); once("lock", 3, "комната слушается"); return nora(N.doorLock);
          case "unlock:door": if (!st.locked) return nora(N.already); st.locked = false; cue("room.lock", { on: false }); Sound.sfx("click"); return nora(N.doorUnlock);
          case "open:door": return nora(N.doorOpen);
          case "close:door": return nora(N.doorClosed);
          case "play:recording": case "on:recording": case "open:recording": return playRecording();
          case "delete:recording": {
            if (st.deleted) return nora(N.gone);
            if (!st.heard) return think(TH.needHear);
            if (!st.staff) { await nora(N.delNo); if (dead()) return; st.needStaff = true; UI.goal("Доказать Норе, что ты из персонала"); return think(TH.staff); }
            if (!(await nora(N.delAsk))) return;
            const a = await ask({ yes: [ME.yesDel, "да, удали", "запись исчезнет навсегда"], no: [ME.noDel, "нет, подожди", "запись останется в отчёте"], bad: "" });
            if (dead()) return;
            if (a !== "yes") return nora(N.keep);
            st.busy = true; render();
            root.classList.add("is-wipe");
            Sound.sfx("win");
            await wait(tok, 900);
            st.deleted = true; st.wLines = [];
            state.flags.rbAudioDeleted = true;
            const ms = Mission.stats(1);
            ms.beats += 1; ms.need += 1; ms.got += 1; ms.first += 1;
            Clues.add("audioWiped");
            cue("tablet.wiped", { pct: 0 });
            Store.save();
            if (!(await nora(N.deleted))) return;
            if (!(await nora(N.logged))) return;
            await think(TH.logged);
            if (!(await wait(tok, 1100))) return;
            st.alert = 2; st.phase = "hide";
            cue("room.doctor", { where: "door" });
            Sound.sfx("tick");
            UI.goal("Миллер у двери: убери журнал с экрана");
            st.hint = "close";
            return think(TH.hide);
          }
          case "delete:report": return nora(N.delReport);
          case "delete:log": await nora(N.delLog); if (dead()) return; once("log", 5, "собственное правило"); return think(TH.logRule);
          case "send:recording": case "send:report": case "send:log": {
            if (st.sent) return nora(N.cant);
            if (!(await nora(N.sendAsk))) return;
            const a = await ask({ yes: [ME.yes, "да, отправь", st.deleted ? "отчёт уйдёт Вэнсу сейчас" : "запись уйдёт Вэнсу сейчас"], no: [ME.no, "нет, отмена", "ничего не уйдёт"], bad: "yes" });
            if (dead()) return;
            if (a !== "yes") return nora(N.sendNo);
            await nora(N.sendYes);
            if (st.deleted) { st.hidden = true; return doctorReturns(); }
            return fail("Ты сам отправил отчёт Артуру Вэнсу — вместе с ночной записью.");
          }
          case "call:miller": {
            if (!(await nora(N.callAsk))) return;
            const a = await ask({ yes: [ME.yes, "да, позови", st.deleted ? "Миллер войдёт сейчас" : "Миллер войдёт — запись ещё в отчёте"], no: [ME.no, "нет, отмена", "он останется в коридоре"], bad: "yes" });
            if (dead()) return;
            if (a !== "yes") return nora(N.callNo);
            await nora(N.callYes);
            if (st.deleted) return doctorReturns();
            return fail("Ты сам позвал доктора Миллера. Он поставил печать, и запись ушла Артуру Вэнсу.");
          }
          case "open:report": if (st.repOpen) return nora(N.repOpen); st.repOpen = true; if (st.phase === "hide") st.hidden = false; return nora(N.repOpen);
          case "close:report": case "off:report": st.repOpen = false; if (st.phase === "hide") st.hidden = true; return nora(N.repClosed);
          case "iam:patient": return nora(N.iamPatient);
          case "iam:alex": await nora(N.iamAlex); if (dead()) return; return st.staff ? null : think(TH.name);
          case "iam:miller": Heat.add(8, "выдал себя за врача"); if (Heat.over()) return fail("Засветка 100. Нора подняла охрану: пациент назвался врачом."); return nora(N.iamMiller);
          case "iam:l4": {
            if (st.staff) return nora(N.staffOn);
            if (!(await nora(N.checking))) return;
            if (!(await wait(tok, 900))) return;
            if (!(await nora(N.match))) return;
            st.staff = true; st.needStaff = false;
            cue("tablet.granted");
            Sound.sfx("ok");
            Juice.xp(10, el(".rm-tab") || host, "доступ персонала");
            UI.goal("Стереть ночную запись");
            if (!(await nora(N.welcome))) return;
            return think(TH.granted);
          }
          default: break;
        }
        if (v === "iam") return nora(N.iamNo);
        if (n === "miller") return nora(v === "call" ? N.cant : N.notDevice);
        if (v === "lock" || v === "unlock") return nora(N.onlyDoor);
        if (v === "up" || v === "down") return nora(N.onlyVol);
        if (v === "on" || v === "off") return nora(N.noSwitch);
        if (v === "play") return nora(N.noPlay);
        if (v === "delete") return nora(["lamp", "blinds", "door"].includes(n) ? N.furniture : N.cant);
        if (v === "call") return nora(N.people);
        return nora(N.cant);
      };

      const run = async (v, n, byVoice) => {
        if (dead() || st.busy || st.confirm || !["play", "hide"].includes(st.phase)) return;
        const wasHide = st.phase === "hide";
        st.busy = true; st.verb = ""; st.noun = ""; st.thought = "";
        st.said = sentence(v, n); st.saidRu = sentenceRu(v, n);
        Sound.sfx("pop");
        cue("room.cmd", { verb: v, noun: n, voice: !!byVoice });
        Phrases.detect(st.said);
        if (byVoice) Juice.xp(2, el(".rm-mid") || host, "голосом");
        render();
        await wait(tok, 350);
        await act(v, n);
        if (dead()) return;
        if (st.phase === "busy" || st.phase === "call" || st.phase === "reply" || st.phase === "done") return;
        if (wasHide && st.phase === "hide") {
          const free = v === "delete" && n === "log" && !st.freeLog;
          if (free) st.freeLog = true;
          else return doctorReturns();
        }
        st.busy = false; st.said = "";
        render();
      };
      const pick = (kind, id) => {
        if (dead() || st.busy || st.confirm || !["play", "hide"].includes(st.phase)) return;
        Sound.sfx("click");
        if (kind === "verb") st.verb = st.verb === id ? "" : id;
        else st.noun = st.noun === id ? "" : id;
        if (st.verb && st.noun) return run(st.verb, st.noun);
        render();
      };
      const answer = (yn) => {
        const c = st.confirm;
        if (!c || dead()) return;
        st.confirm = null; st.busy = true;
        st.said = yn === "yes" ? c.yes[0] : c.no[0]; st.saidRu = yn === "yes" ? c.yes[1] : c.no[1];
        Sound.sfx("pop");
        render();
        c.done(yn);
      };

      // Голос: фраза сравнивается со всеми командами, которые сейчас можно сказать.
      const voiceOpts = () => {
        if (st.phase === "reply" && st.vOpts) return st.vOpts.map((o) => ({ t: o.en, go: (i) => pickReply(i) }));
        if (st.confirm) return [{ t: st.confirm.yes[0], go: () => answer("yes") }, { t: st.confirm.no[0], go: () => answer("no") }];
        if (st.busy || !["play", "hide"].includes(st.phase)) return [];
        const list = [];
        VERBS.forEach(([v]) => Object.keys(NOUNS).forEach((n) => {
          if (n === "log" && !st.deleted) return;
          list.push({ t: sentence(v, n), go: () => run(v, n, true) });
        }));
        return list;
      };
      let lastOpts = [];
      vp = voicePick(tok, host, () => { lastOpts = voiceOpts(); return lastOpts.map((o) => o.t); }, (i) => { const o = lastOpts[i]; if (o) o.go(i); });

      const onKey = (e) => {
        if (dead() || Game.paused || !$("#modal").hidden) return;
        const a = document.activeElement;
        if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
        if (st.confirm && (e.key === "1" || e.key === "ArrowLeft")) { e.preventDefault(); answer("yes"); }
        else if (st.confirm && (e.key === "2" || e.key === "ArrowRight")) { e.preventDefault(); answer("no"); }
        else if (st.phase === "reply" && /^[1-3]$/.test(e.key)) { e.preventDefault(); pickReply(Number(e.key) - 1); }
        else if ((st.callState === "ring" || st.callState === "ring2") && e.key === "Enter") { e.preventDefault(); answerCall(); }
      };
      window.addEventListener("keydown", onKey);

      host.onclick = (e) => {
        if (dead() || e.target.closest(".w")) return;
        const vb = e.target.closest("[data-verb]");
        if (vb) return pick("verb", vb.dataset.verb);
        const nb = e.target.closest("[data-noun]");
        if (nb) return pick("noun", nb.dataset.noun);
        const yn = e.target.closest("[data-yn]");
        if (yn) return answer(yn.dataset.yn);
        const op = e.target.closest("[data-opt]");
        if (op) return pickReply(Number(op.dataset.opt));
        const b = e.target.closest("[data-act]");
        if (!b) return;
        const a = b.dataset.act;
        if (a === "trN") { st.noraTr = !st.noraTr; renderPlate(); }
        else if (a === "trD") { st.docTr = !st.docTr; renderDoc(); }
        else if (a === "trV") { st.vTr = !st.vTr; renderTab(); }
        else if (a === "optTr") { st.optTr = !st.optTr; renderMid(); }
        else if (a === "again" && st.nora) Voice.say(st.nora, { who: "nora" });
        else if (a === "slow" && st.nora) Voice.say(st.nora, { who: "nora", rate: 0.8 });
        else if (a === "againV" && st.vLine) Voice.say(st.vLine, { who: "vance" });
        else if (a === "mic" && vp) { vp.toggle(); setTimeout(renderMid, 30); }
        else if (a === "answer") answerCall();
        else if (a === "decline" && st.callState === "ring") {
          st.callState = "ring2";
          Heat.add(6, "сбросил звонок шефа безопасности");
          if (Heat.over()) return fail("Засветка 100. Сброшенный звонок стал для Вэнса последней каплей.");
          nora(N.callAgain);
        } else if (a === "done") finish();
      };

      // ── начало ──
      (async () => {
        cue("tablet.start");
        render();
        if (!(await wait(tok, 500))) return;
        if (!(await nora(N.hello, true))) return;
        st.hint = "down";
        st.busy = false;
        UI.goal("Нора орёт на весь этаж: убавь громкость");
        render();
        think(TH.start);
      })();
    });
  };
  // Быстрый вход для проверки сцены: адрес с ?room=1 открывает её сразу, минуя начало главы (прогресс этой сборки начинается заново).
  if (/[?&]room=1\b/.test(location.search)) {
    window.addEventListener("load", () => setTimeout(() => {
      const box = document.createElement("div");
      box.className = "rm-jump";
      box.innerHTML = `<div><small>Глава 1 · новая сцена</small><b>Палата слушается</b><button type="button" class="btn primary">Открыть сцену →</button><button type="button" class="rm-jump-skip">в главное меню</button></div>`;
      document.body.appendChild(box);
      box.onclick = (e) => {
        if (e.target.closest(".rm-jump-skip")) { box.remove(); return; }
        if (!e.target.closest(".btn")) return;
        box.remove();
        Sound.ensure();
        if (Sound.ctx && Sound.ctx.state === "suspended") Sound.ctx.resume().catch(() => {});
        Store.use(7); Store.reset();
        state.season = 3; state.started = true; state.step = FLOW3.indexOf("r1-tablet"); Store.save();
        document.body.classList.add("s3");
        Game.run();
      };
    }, 900));
  }
})();
