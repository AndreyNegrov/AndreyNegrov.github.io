// Глава 1 «Чужой голос», больница (сборка v6). Заменяет прежний осмотр-опрос и планшет:
//   r1-doctor — «Перевод для Вэнса»: врач включает ночную запись твоего русского шёпота, его телефон переводит её криво,
//               и ты помогаешь «поправить» перевод — то есть сам решаешь, что прочтёт начальник безопасности;
//   r1-tablet — «Чужой голос»: пока врач ходит за печатью, запись надо стереть голосовой командой с допуском Level 4.
// Отсчётов времени нет. Ошибка на планшете приближает врача (три ошибки — он вернулся).
// Прежние сцены открываются адресом ?ward=old. Звука здесь нет: только готовые Sound.sfx и точки RubCue.
// Подключается после js/rubicon-ch1a.js.

(() => {
  if (typeof RubiconPlay === "undefined" || !window.RubStage) return;
  if (/[?&]ward=old\b/.test(location.search)) return;
  const { K, cue, E, P, M, wait, speak, thinkAloud, voicePick } = RubStage;

  Object.assign(K.glossary, {
    "you look better than your car": "выглядишь лучше, чем твоя машина", "mild concussion": "лёгкое сотрясение", "nothing broken": "ничего не сломано",
    "night nurse": "ночная медсестра", recorded: "записала", "every word": "каждое слово", fair: "справедливо, верно", "that's fair": "это верно",
    "a few words": "пара слов", "old movies": "старые фильмы", tape: "плёнка, запись", "on tape": "на записи", garbage: "чушь, мусор",
    "fix it": "исправь это", "you tell me": "ты и скажи", swimming: "плывут, плавание", "swimming pool": "бассейн", pool: "бассейн",
    "lucky you": "везёт тебе", paperwork: "бумажная работа", symptom: "симптом", "write it down": "записать это", twitch: "дёргаться",
    "good advice": "хороший совет", honestly: "честно говоря", "blind zone": "«слепая зона» — калька, так по-английски не говорят",
    "blind spot": "слепая зона (у камеры, у зеркала машины)", "blind date": "свидание вслепую", "blind man": "слепой человек",
    "shift worker": "сменный работник", shift: "смена", "her shift was ending": "у неё кончалась смена", "talks to himself": "разговаривает сам с собой",
    stamp: "печать", "audio too": "запись тоже", glitch: "сбой", translation: "перевод", "must be a glitch": "наверное, сбой",
    locked: "заблокировано", "doctor's session": "сессия врача", override: "служебный доступ в обход блокировки", "level 4 only": "только 4-й уровень",
    "voice match": "голос совпал", "audit log": "журнал проверок", "cannot be removed": "нельзя удалить", queued: "в очереди", deleted: "удалено",
    clearance: "допуск", "none on file": "в карте никого нет", "from movies": "из фильмов", "memory problem": "проблема с памятью"
  });

  const ML = {
    hi: E("miller", "Morning, Alex! You look better than your car.", "Доброе утро, Алекс! Выглядишь лучше, чем твоя машина.", "бодро, с улыбкой; врач после ночной смены, но в хорошем настроении"),
    status: E("miller", "Mild concussion. Nothing broken. You go home today.", "Лёгкое сотрясение. Ничего не сломано. Сегодня домой.", "деловито, три коротких факта"),
    family: E("miller", "I wanted to call your family. Your card says none.", "Хотел позвонить твоим родным. В карте — никого.", "тише, по-человечески; небольшая пауза перед второй фразой"),
    funny: E("miller", "Funny thing, though. Last night in your sleep… you spoke Russian. For five minutes.", "Забавная штука. Прошлой ночью во сне… ты говорил по-русски. Пять минут.", "с любопытством, без подозрения"),
    listen: E("miller", "My night nurse recorded it. Listen.", "Ночная медсестра записала. Послушай.", "буднично; тянется к телефону"),
    report: E("miller", "It all goes to Mr. Vance. Security reads every word.", "Всё это уйдёт мистеру Вэнсу. Безопасность читает каждое слово.", "пожимает плечами: таковы правила"),
    fluentAsk: E("miller", "I wrote: \"Patient spoke fluent Russian.\" Fair?", "Я написал: «Пациент свободно говорил по-русски». Верно?", "читает с экрана, потом поднимает глаза"),
    fewOk: E("miller", "Movies. Fine. \"A few Russian words.\"", "Фильмы. Ладно. «Несколько русских слов».", "хмыкает, печатает"),
    fairOk: E("miller", "Fluent it is. Mr. Vance will love that.", "Значит, свободно. Мистеру Вэнсу понравится.", "с сухой иронией"),
    denyNo: E("miller", "Alex. I have five minutes of it on tape.", "Алекс. У меня пять минут записи.", "без улыбки, медленно"),
    phone: E("miller", "I don't speak Russian. But my phone does. Look.", "Я по-русски не говорю. Зато телефон говорит. Смотри.", "оживляясь; показывает экран телефона в камеру"),
    garbage: E("miller", "It's garbage. Help me fix it. You said it, you tell me.", "Выходит чушь. Помоги поправить. Ты это говорил — ты и объясни.", "смеётся; последняя фраза — дружески"),
    l1: E("miller", "\"Three fourteen.\" That's the time on the tape. Easy.", "«Три четырнадцать». Это время на записи. Легко.", "быстро, довольный собой"),
    l2: E("miller", "\"The names are already swimming.\" Swimming where?", "«Имена уже плывут». Куда плывут?", "читает с телефона, искренне озадачен"),
    poolOk: E("miller", "A pool. Lucky you. I dream about paperwork.", "Бассейн. Везёт. Мне снятся бумаги.", "добродушно"),
    namesBad: E("miller", "You can't remember names? That's a symptom. I have to write it down.", "Не можешь вспомнить имена? Это симптом. Я обязан записать.", "улыбка гаснет; врач в нём проснулся"),
    songBad: E("miller", "A song? My phone says \"swimming\".", "Песня? Телефон пишет «плывут».", "с сомнением, глядя в телефон"),
    l3: E("miller", "\"Don't twitch in the morning.\" Honestly? Good advice.", "«Не дёргайся утром». Честно? Хороший совет.", "смешок"),
    l4: E("miller", "\"Look for the blind zone.\" Here. You fix it.", "«Ищи слепую зону». На. Исправь сам.", "протягивает телефон к камере"),
    dateOk: E("miller", "A blind date! At three in the morning. Good for you.", "Свидание вслепую! В три часа ночи. Молодец.", "хохочет"),
    zoneKeep: E("miller", "Blind zone. Sounds like a spy movie. I'll leave it.", "Слепая зона. Звучит как шпионский фильм. Оставлю так.", "пожимает плечами; шутит, не зная, насколько прав"),
    spotBad: E("miller", "Blind spot? Where cameras can't see? Interesting.", "Слепая зона? Куда не достают камеры? Любопытно.", "медленно, приподняв бровь"),
    manOdd: E("miller", "A blind man? In my clinic? Okay. Weird dream.", "Слепой? В моей клинике? Ладно. Странный сон.", "недоумённо, но без подозрения"),
    l5: E("miller", "\"Good luck there, shift worker.\" You were talking to someone. Who?", "«Удачи тебе там, сменщик». Ты с кем-то говорил. С кем?", "первый по-настоящему серьёзный вопрос; смотрит в камеру"),
    nurseOk: E("miller", "To Nora? She'll love that.", "С Норой? Ей понравится.", "смеётся с облегчением"),
    friendBad: E("miller", "A friend? In Russian? At three in the morning?", "С другом? По-русски? В три часа ночи?", "каждый вопрос — тише предыдущего"),
    selfOdd: E("miller", "To yourself. In Russian. I'll write \"talks to himself\".", "Сам с собой. По-русски. Запишу: «разговаривает сам с собой».", "качает головой, печатает"),
    stamp: E("miller", "Good. I need my stamp. Then it all goes to Mr. Vance. Audio too.", "Отлично. Схожу за печатью. Потом всё уйдёт мистеру Вэнсу. Запись тоже.", "встаёт из-за стола; последние два слова — уже на ходу"),
    back1: E("miller", "Got my stamp! Huh. The audio file is gone.", "Печать нашёл! Хм. Аудиофайл пропал.", "входит бодро; на второй фразе замирает у экрана"),
    back2: E("miller", "Must be a glitch. I still have the translation.", "Наверное, сбой. Перевод-то у меня остался.", "машет рукой; ему некогда разбираться"),
    signed: E("miller", "All signed, Alex! Good luck today!", "Всё подписано, Алекс! Удачи сегодня!", "тепло, на прощание"),
    fail: E("miller", "Hold on, Alex. Something is really off here — I'm calling Arthur Vance's team to your room right now.", "Погоди, Алекс. Тут что-то совсем не так — я вызываю людей Артура Вэнса к тебе в палату.", "без улыбки; тянется к телефону")
  };
  const VANCE_MSG = E("vance", "Alex, glad you're awake. Every senior engineer goes through the polygraph at nine. Don't be late.", "Алекс, рад, что ты очнулся. Все ведущие инженеры проходят полиграф в девять. Не опаздывай.", "голосовое сообщение: ровно, вежливо, без единой лишней интонации");

  const ME = {
    few: P("Not fluent. A few words. From old movies.", "Не свободно. Пара слов. Из старых фильмов."),
    fair: P("Yes. That's fair.", "Да. Верно."),
    deny: P("I don't speak Russian.", "Я не говорю по-русски."),
    pool: P("I was dreaming about a swimming pool.", "Мне снился бассейн."),
    names: P("I can't remember names.", "Я не могу вспомнить имена."),
    song: P("It's a line from a song.", "Это строчка из песни."),
    nurse: P("To your night nurse. Her shift was ending.", "С вашей ночной медсестрой. У неё кончалась смена."),
    friend: P("To a friend.", "С другом."),
    self: P("To myself.", "Сам с собой.")
  };

  const TH = {
    knows: M("Он меня знает. Я его — нет. Алекс — это, выходит, я.", "настороженно, про себя; последняя фраза — с недоверием"),
    voice: M("Это мой голос. И я понимаю каждое слово.", "тихо, холодея"),
    rule: M("Правду Вэнсу нельзя. Но врач сверяет с телефоном — врать надо близко к его переводу.", "быстро, собранно: план"),
    self: M("«Сменщик». Вчерашний я знал, что утром проснётся кто-то другой.", "медленно; на слове «сменщик» — пауза"),
    left: M("Перевод я подправил. А запись — нет. Любой, кто знает русский, услышит правду.", "шёпотом, быстро; он один в палате"),
    match: M("Машина узнала мой голос. Значит, я и правда он. Тогда кто шептал ночью?", "после паузы; последняя фраза — почти беззвучно"),
    audit: M("Запись стёрта. А строчка в журнале — нет. Кто-нибудь её однажды прочтёт.", "выдох облегчения, потом суше"),
    poly: M("Полиграф. В девять. А я не знаю даже, кто я.", "глухо, глядя в телефон")
  };

  const FRAGS = [
    { ru: "Три четырнадцать…", en: "Three fourteen…" },
    { ru: "…всё, имена уже поплыли…", en: "…that's it, the names are already swimming…" },
    { ru: "…главное — не дёргайся утром…", en: "…main thing — don't twitch in the morning…" },
    { ru: "…ищи слепую зону…", en: "…look for the blind zone…" },
    { ru: "…давай, удачи тебе там, сменщик…", en: "…come on, good luck there, shift worker…" }
  ];
  const CARD = [["role", "ROLE", "Lead AI Security · Rubicon"], ["lvl", "CLEARANCE", "Level 4"], ["born", "BORN", "Columbus, Ohio"], ["fam", "FAMILY", "None on file"]];
  const MOODS = { calm: "p-miller-calm", happy: "p-miller-happy", sus: "p-miller-sus", worried: "p-miller-worried" };
  const NEAR = ["у стойки с печатью", "идёт по коридору", "у самой двери"];

  // Общая сцена: слева устройство (карта, телефон-переводчик или очередь отправки) и отчёт, в центре звонок, справа реплика и ход игрока.
  function makeStage(tok, o = {}) {
    const host = $("#scene");
    const st = {
      mood: "calm", away: !!o.away, left: o.left || "card", hot: "", frag: -1, fragMax: -1, done: {}, rep: o.rep || [],
      npc: "", npcOn: false, tr: false, last: "", thought: "", said: "",
      mode: "idle", goal: "", opts: null, optTr: false, res: null, dial: null, dialI: 0, tl: null, picked: [], cta: "", sys: null,
      strikes: 0, auth: false, wiped: false, sent: false, vance: false
    };
    let finished = false, vp = null, clockIv = 0;
    const t0 = Date.now();
    Object.values(MOODS).forEach((n) => { const im = new Image(); im.src = `art/rubicon/${n}.jpg?v=20`; });
    host.innerHTML = `
      <section class="rw-stage">
        <div class="rw-left"><div class="rw-dev"></div><div class="rw-rep"></div></div>
        <div class="rw-call">
          <div class="rw-call-top"><i class="rw-rec"></i><b>Rubicon MedBay · Room 204</b><span class="rw-clock">00:00</span></div>
          <div class="rw-tile">
            <img class="rw-doc" src="art/rubicon/p-miller-calm.jpg?v=20" alt="Dr. David Miller">
            <span class="rw-tag">Dr. David Miller</span>
            <div class="rw-self"><img src="art/rubicon/p-alex-clinic.jpg?v=20" alt=""><span>Вы · Alex</span></div>
            <div class="rw-away" hidden><b>Dr. Miller stepped away</b><span></span></div>
            <div class="rw-tape" hidden><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><b>ROOM 204 · NIGHT AUDIO · 03:14 AM</b></div>
          </div>
        </div>
        <div class="rw-side"><div class="rw-npc"></div><div class="rw-mind"></div><div class="rw-act"></div></div>
      </section>`;
    const el = (s) => $(s, host);
    const dead = () => tok.dead || finished;
    const ru = (t) => K.ruLine(t) || "";

    const renderLeft = () => {
      const d = el(".rw-dev");
      if (!d) return;
      if (st.left === "phone") {
        d.innerHTML = `<div class="rw-phone"><div class="rw-ph-top"><b>TRANSLATE</b><span>Russian → English · телефон врача</span></div>
          ${FRAGS.map((f, i) => (i <= st.fragMax ? `<div class="rw-fr ${i === st.frag ? "is-cur" : ""} ${st.done[i] ? "is-" + st.done[i] : ""}"><em>${esc(f.ru)}</em><span class="english">${enHTML(f.en)}</span></div>` : "")).join("")}</div>`;
      } else if (st.left === "outbox") {
        d.innerHTML = `<div class="rw-out"><div class="rw-ph-top"><b>OUTBOX → A. VANCE</b><span>${st.sent ? "отправлено" : "ждёт печать врача"}</span></div>
          <div class="rw-file"><i>PDF</i><div><b>01_discharge_report.pdf</b><span>Mild concussion · cleared</span></div><em class="ok">${st.sent ? "SENT" : "READY"}</em></div>
          <div class="rw-file ${st.wiped ? "is-gone" : "is-danger"}"><i>WAV</i><div><b>02_night_audio_0314.wav</b><span>${st.wiped ? "Deleted · Level 4 override" : "Patient speaks Russian · 5 min"}</span></div><em class="${st.wiped ? "ok" : "bad"}">${st.wiped ? "DELETED" : "QUEUED"}</em></div>
          <div class="rw-file"><i>TXT</i><div><b>03_translation.txt</b><span>Твои строки — ниже, в отчёте</span></div><em class="ok">${st.sent ? "SENT" : "READY"}</em></div>
          ${st.wiped ? `<p class="rw-audit english">${enHTML("AUDIT LOG · Level 4 override · A. Frost · 08:19 · cannot be removed")}</p>` : ""}</div>`;
      }
      if (st.left !== "phone" && st.left !== "outbox" || o.keepCard) {
        const card = `<div class="rw-card"><div class="rw-card-h"><img src="art/rubicon/p-alex-clinic.jpg?v=20" alt=""><div><b>Alex Frost</b><span>Room 204 · Age 32 · карта пациента</span></div></div>
          ${CARD.filter(([id]) => st.left === "card" || id === "role" || id === "lvl").map(([id, k, v]) => `<div class="rw-row ${st.hot === id ? "is-hot" : ""}"><span>${k}</span><b class="english">${enHTML(v)}</b></div>`).join("")}</div>`;
        d.innerHTML = st.left === "card" ? card : d.innerHTML + card;
      }
      const r = el(".rw-rep");
      if (r) r.innerHTML = `<div class="rw-rep-h"><span>ОТЧЁТ → ARTHUR VANCE</span><em>Security</em></div>
        ${st.rep.length ? st.rep.map((x) => `<p class="is-${x.k}"><i></i><span class="english">${enHTML(x.en)}</span></p>`).join("") : `<p class="rw-rep-empty">Пока пусто. Каждый твой ответ станет строкой, которую прочтёт Вэнс.</p>`}`;
    };
    const renderNpc = () => {
      const n = el(".rw-npc");
      if (!n) return;
      n.innerHTML = st.sys
        ? `<div class="rw-npc-h"><b class="rw-sysname">MEDBAY · ПЛАНШЕТ ПАЛАТЫ</b></div><p class="rw-en rw-sys is-${st.sys.k} english">${enHTML(st.sys.en)}</p><p class="rw-ru">${esc(st.sys.ru)}</p>`
        : st.npc ? `<div class="rw-npc-h"><span class="rw-eq ${st.npcOn ? "on" : ""}"><i></i><i></i><i></i></span><b>${st.vance ? "ARTHUR VANCE · ГОЛОСОВОЕ" : "DR. DAVID MILLER"}</b>
            <span class="rw-tools"><button type="button" data-act="again">Повтор</button><button type="button" data-act="slow">0.8×</button><button type="button" data-act="tr" class="${st.tr ? "on" : ""}">RU</button></span></div>
          <p class="rw-en english">${enHTML(st.npc)}</p>${st.tr ? `<p class="rw-ru">${esc(ru(st.npc))}</p>` : ""}` : "";
      const m = el(".rw-mind");
      if (m) m.innerHTML = st.thought ? `<span>В голове</span><p>${esc(st.thought)}</p>` : "";
    };
    const renderAct = () => {
      const a = el(".rw-act");
      if (!a) return;
      const goal = st.goal ? `<p class="rw-goal">${st.goal}</p>` : "";
      if (st.mode === "choose" && st.opts) {
        a.innerHTML = `<div class="rw-plate">ALEX · ТВОЙ ОТВЕТ</div>${goal}
          ${st.opts.map((x, i) => `<div class="rw-opt" data-opt="${i}" role="button" tabindex="0"><i>0${i + 1}</i><span><span class="english">${enHTML(x.en)}</span>${st.optTr ? `<small>${esc(x.ru || ru(x.en))}</small>` : ""}</span><em>▶</em></div>`).join("")}
          <div class="rw-foot">${vp && vp.ok ? `<button type="button" class="rw-ghost" data-act="mic">${vp.live ? "Слушаю… нажми ещё раз" : "Сказать вслух"}</button>` : "<span></span>"}
            <button type="button" class="rw-ghost ${st.optTr ? "on" : ""}" data-act="optTr">RU ${st.optTr ? "скрыть" : "перевод"}</button></div>`;
      } else if (st.mode === "dial" && st.dial) {
        const w = st.dial.words[st.dialI];
        a.innerHTML = `<div class="rw-plate">ALEX · ИСПРАВЬ ОДНО СЛОВО</div>${goal}
          <p class="rw-dial english">${esc(st.dial.prefix)} <b>${esc(w.w)}</b>.</p>
          <p class="rw-dial-ru">по-русски: ${esc(w.ru)}</p>
          <div class="rw-words">${st.dial.words.map((x, i) => `<button type="button" class="${i === st.dialI ? "on" : ""}" data-w="${i}">${esc(x.w)}</button>`).join("")}</div>
          <div class="rw-foot"><span></span><button type="button" class="rw-cta" data-act="dialGo">Сказать врачу так →</button></div>`;
      } else if (st.mode === "tiles" && st.tl) {
        const used = new Set(st.picked);
        a.innerHTML = `<div class="rw-plate">${esc(st.tl.title)}</div>${goal}
          <div class="rw-slot">${st.picked.length ? st.picked.map((i, pos) => `<button type="button" data-un="${pos}">${esc(st.tl.tiles[i].en)} <i>×</i></button>`).join("") : `<span>Нажимай слова по порядку…</span>`}</div>
          <div class="rw-pool">${st.tl.tiles.map((t, i) => `<button type="button" data-t="${i}" ${used.has(i) ? "disabled" : ""}><b class="english">${esc(t.en)}</b><small>${esc(t.ru)}</small></button>`).join("")}</div>
          <div class="rw-foot"><button type="button" class="rw-ghost" data-act="tlClear">Сброс</button><button type="button" class="rw-cta" data-act="tlGo" ${st.picked.length ? "" : "disabled"}>${esc(st.tl.submit)}</button></div>`;
      } else if (st.mode === "action") {
        a.innerHTML = `${goal}<div class="rw-foot"><span></span><button type="button" class="rw-cta btn primary" data-act="action">${esc(st.cta)}</button></div>`;
      } else {
        a.innerHTML = st.said ? `<div class="rw-plate">ALEX</div><p class="rw-said english">${enHTML(st.said)}</p>` : "";
      }
      const aw = el(".rw-away");
      if (aw) {
        aw.hidden = !st.away;
        const s = $("span", aw);
        const h = $("b", aw);
        if (h) h.textContent = st.vance ? "Call ended" : "Dr. Miller stepped away";
        if (s) s.innerHTML = st.vance ? "Отчёт и твой перевод ушли Вэнсу. Запись — нет."
          : st.wiped ? "Запись стёрта. Врач возвращается."
          : `Ошибка на планшете приближает его: <b>${NEAR[Math.min(st.strikes, 2)]}</b> <u>${[0, 1, 2].map((i) => `<i class="${i < st.strikes ? "on" : ""}"></i>`).join("")}</u>`;
      }
    };
    const render = () => {
      const d = el(".rw-doc");
      const src = `art/rubicon/${MOODS[st.mood] || MOODS.calm}.jpg?v=20`;
      if (d && !d.src.endsWith(src)) d.src = src;
      const sc = el(".rw-stage");
      if (sc) { sc.classList.toggle("is-away", st.away); sc.classList.toggle("is-speaking", st.npcOn); }
      renderLeft(); renderNpc(); renderAct();
    };

    const cleanup = () => {
      clearInterval(clockIv);
      if (vp) vp.stop();
      window.removeEventListener("keydown", onKey);
      host.onclick = null;
    };
    Game.onLeave(() => { cleanup(); Voice.stop(); });
    clockIv = setInterval(() => {
      const c = el(".rw-clock");
      if (!c) return;
      const s = Math.floor((Date.now() - t0) / 1000);
      c.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    }, 1000);

    const say = async (text, mood, who = "miller", so = {}) => {
      if (mood) st.mood = mood;
      st.sys = null;
      st.npc = text; st.last = text; st.npcOn = true;
      render();
      const ok = await speak(tok, who, text, so);
      st.npcOn = false;
      if (!ok || finished) return false;
      const sc = el(".rw-stage");
      if (sc) sc.classList.remove("is-speaking");
      const q = el(".rw-eq");
      if (q) q.classList.remove("on");
      return true;
    };
    const think = (text) => { st.thought = text; renderNpc(); return thinkAloud(text); };
    const sys = (en, ruT, k = "info") => { st.sys = { en, ru: ruT, k }; cue("ward.sys", { k, text: en }); renderNpc(); };
    const choose = (c) => new Promise((res) => { st.mode = "choose"; st.opts = c.opts; st.goal = c.goal || ""; st.res = res; st.said = ""; cue("ward.options"); renderAct(); });
    const dial = (c) => new Promise((res) => { st.mode = "dial"; st.dial = c; st.dialI = 0; st.goal = c.goal || ""; st.res = res; st.said = ""; cue("ward.dial"); renderAct(); });
    const tiles = (c) => new Promise((res) => { st.mode = "tiles"; st.tl = c; st.picked = []; st.goal = c.goal || ""; st.res = res; st.said = ""; renderAct(); });
    const action = (label, goal) => new Promise((res) => { st.mode = "action"; st.cta = label; st.goal = goal || ""; st.res = res; renderAct(); });
    const close = (said) => { const r = st.res; st.res = null; st.mode = "idle"; st.opts = null; st.dial = null; st.tl = null; st.goal = ""; st.said = said || ""; renderAct(); return r; };
    const pickOpt = (i, viaVoice) => {
      if (st.mode !== "choose" || !st.opts || !st.res || !st.opts[i]) return;
      const x = st.opts[i];
      Voice.stop(); Sound.sfx("click");
      cue("ward.answer", { id: x.id });
      Phrases.detect(x.en);
      close(x.en)({ o: x, viaVoice: !!viaVoice });
    };
    const addRep = (en, k) => { st.rep.push({ en, k }); cue("ward.report", { k }); Sound.sfx(k === "ok" ? "ok" : "pop"); renderLeft(); };
    const score = (clean, viaVoice) => {
      const s1 = Mission.stats(1);
      s1.beats += 1; s1.need += 1;
      if (clean) { s1.got += 1; s1.first += 1; Juice.hit(el(".rw-act") || host, { first: true, voice: !!viaVoice, base: 10 }); }
    };
    const finish = (result) => { if (finished) return; finished = true; cleanup(); Voice.stop(); o.resolve(result); };

    vp = voicePick(tok, host, () => (st.mode === "choose" && st.opts ? st.opts.map((x) => x.en) : []), (i, v) => pickOpt(i, v));

    function onKey(e) {
      if (dead() || Game.paused || !$("#modal").hidden) return;
      const a = document.activeElement;
      if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
      if (st.mode === "choose" && /^[1-9]$/.test(e.key)) { e.preventDefault(); pickOpt(Number(e.key) - 1); }
      else if (e.key === "Enter" && st.mode === "action") { e.preventDefault(); const r = close(); Sound.sfx("click"); if (r) r(); }
    }
    window.addEventListener("keydown", onKey);
    host.onclick = (e) => {
      if (dead()) return;
      if (e.target.closest(".en-w, .gl")) return;
      const b = e.target.closest("[data-act]");
      const act = b ? b.dataset.act : "";
      if (act === "again" || act === "slow") { if (st.last) { Voice.stop(); Voice.say(st.last, { who: st.vance ? "vance" : "miller", rate: act === "slow" ? 0.8 : 1 }); } return; }
      if (act === "tr") { st.tr = !st.tr; renderNpc(); return; }
      if (act === "optTr") { st.optTr = !st.optTr; renderAct(); return; }
      if (act === "mic") { if (vp) vp.toggle(); setTimeout(renderAct, 60); return; }
      if (act === "action") { const r = close(); Sound.sfx("click"); if (r) r(); return; }
      if (act === "dialGo" && st.dial) { const w = st.dial.words[st.dialI]; const line = `${st.dial.prefix} ${w.w}.`; Sound.sfx("click"); close(line)(w); return; }
      if (act === "tlClear") { st.picked = []; renderAct(); return; }
      if (act === "tlGo" && st.tl && st.picked.length) {
        const s = st.picked.map((i) => st.tl.tiles[i].en).join(" ");
        Sound.sfx("click");
        close(s)(s);
        return;
      }
      const w = e.target.closest("[data-w]");
      if (w && st.dial) { st.dialI = Number(w.dataset.w); Sound.sfx("pop"); renderAct(); return; }
      const t = e.target.closest("[data-t]");
      if (t && st.tl) { st.picked.push(Number(t.dataset.t)); Sound.sfx("pop"); renderAct(); return; }
      const un = e.target.closest("[data-un]");
      if (un && st.tl) { st.picked.splice(Number(un.dataset.un), 1); renderAct(); return; }
      const op = e.target.closest("[data-opt]");
      if (op) pickOpt(Number(op.dataset.opt));
    };
    render();
    return { st, el, dead, render, renderLeft, renderNpc, renderAct, say, think, sys, choose, dial, tiles, action, addRep, score, finish };
  }

  // ───────── 1. Звонок: «Перевод для Вэнса» ─────────
  function call(sc, tok) {
    return new Promise((resolve) => {
      const S = makeStage(tok, { resolve, left: "card" });
      const { st } = S;
      const note = { fluent: true, someone: false };
      const heat = (n, why) => { Heat.add(n, why); if (Heat.over()) { failOut(); return true; } return false; };
      const failOut = async () => {
        await S.say(ML.fail, "sus");
        S.finish({ fail: "Засветка 100. Врач вызвал службу безопасности Rubicon прямо в палату — легенда рухнула." });
      };
      const frag = (i) => { st.left = "phone"; st.frag = i; st.fragMax = Math.max(st.fragMax, i); S.renderLeft(); };
      const main = async () => {
        if (!(await S.say(ML.hi, "happy"))) return;
        if (!(await S.say(ML.status, "calm"))) return;
        st.hot = "fam"; S.renderLeft();
        if (!(await S.say(ML.family, "worried"))) return;
        await Promise.all([S.think(TH.knows), wait(tok, 2400)]);
        if (S.dead()) return;
        st.hot = "";
        if (!(await S.say(ML.funny, "happy"))) return;
        Clues.add("russianSleep", true);
        if (!(await S.say(ML.listen, "calm"))) return;

        // Запись: игрок слышит собственный шёпот и видит слова так, как их понимает герой.
        const tape = S.el(".rw-tape");
        if (tape) tape.hidden = false;
        cue("ward.tape");
        st.thought = "";
        const playing = Voice.sayAsync(K.NIGHT_WHISPER_LINE, { who: "alex_ru", rate: 1, volume: 0.95 });
        const parts = [];
        for (const f of FRAGS) {
          parts.push(f.ru);
          st.thought = parts.join(" ");
          S.renderNpc();
          if (!(await wait(tok, 2100))) return;
        }
        await Promise.race([playing, wait(tok, 6000)]);
        if (S.dead()) return;
        if (tape) tape.hidden = true;
        cue("ward.tape.end");
        Clues.add("nightWhisper", true);
        await Promise.all([S.think(TH.voice), wait(tok, 2200)]);
        if (S.dead()) return;
        if (!(await S.say(ML.report, "calm"))) return;

        // Строка врача: «fluent».
        st.hot = "born"; S.renderLeft();
        if (!(await S.say(ML.fluentAsk, "calm"))) return;
        let r = await S.choose({
          goal: "Что врач оставит в отчёте, то и прочтёт <b>Вэнс</b>. Запись у врача на руках — отрицать её бесполезно.",
          opts: [{ id: "few", en: ME.few }, { id: "fair", en: ME.fair }, { id: "deny", en: ME.deny }]
        });
        if (S.dead()) return;
        st.hot = "";
        if (r.o.id === "few") {
          note.fluent = false; S.score(true, r.viaVoice);
          S.addRep("Spoke a few Russian words in his sleep. From movies.", "ok");
          if (!(await S.say(ML.fewOk, "happy"))) return;
        } else if (r.o.id === "fair") {
          S.score(false);
          S.addRep("Spoke fluent Russian in his sleep.", "bad");
          if (!(await S.say(ML.fairOk, "calm"))) return;
        } else {
          S.score(false);
          S.addRep("Spoke fluent Russian in his sleep. Denies it.", "bad");
          if (heat(10, "отрицал запись, которая у врача на руках")) return;
          if (!(await S.say(ML.denyNo, "sus"))) return;
        }

        // Телефон-переводчик.
        if (!(await S.say(ML.phone, "happy"))) return;
        st.left = "phone"; st.fragMax = 4; S.renderLeft();
        cue("ward.phone");
        if (!(await S.say(ML.garbage, "happy"))) return;
        await Promise.all([S.think(TH.rule), wait(tok, 2600)]);
        if (S.dead()) return;

        frag(0);
        if (!(await S.say(ML.l1, "happy"))) return;
        st.done[0] = "ok"; S.addRep("03:14 AM — said the time.", "ok");

        frag(1);
        if (!(await S.say(ML.l2, "calm"))) return;
        r = await S.choose({
          goal: "Слева перевод телефона. <b>Правда</b> попадёт к Вэнсу. Ложь, <b>непохожую на перевод</b>, врач заметит.",
          opts: [{ id: "names", en: ME.names }, { id: "pool", en: ME.pool }, { id: "song", en: ME.song }]
        });
        if (S.dead()) return;
        if (r.o.id === "pool") {
          st.done[1] = "ok"; S.score(true, r.viaVoice); S.addRep("Dream about a swimming pool.", "ok");
          if (!(await S.say(ML.poolOk, "happy"))) return;
        } else if (r.o.id === "names") {
          st.done[1] = "bad"; S.score(false); S.addRep("Cannot remember names. Memory problem?", "bad");
          if (heat(12, "признался врачу, что не помнит имён")) return;
          if (!(await S.say(ML.namesBad, "worried"))) return;
        } else {
          st.done[1] = "odd"; S.score(false); S.addRep("Says it is a song. The phone disagrees.", "odd");
          if (heat(6, "объяснение не похоже на перевод телефона")) return;
          if (!(await S.say(ML.songBad, "sus"))) return;
        }

        frag(2);
        if (!(await S.say(ML.l3, "happy"))) return;
        st.done[2] = "ok"; S.addRep("\"Don't twitch in the morning.\" Nonsense.", "ok");

        // «Слепая зона»: врач отдаёт телефон — одно слово можно заменить самому.
        frag(3);
        if (!(await S.say(ML.l4, "calm"))) return;
        const w = await S.dial({
          prefix: "Look for the blind",
          goal: "Врач дал поправить <b>одно слово</b>. Под фразой видно, что она значит. Выбери то, что Вэнсу будет неинтересно.",
          words: [
            { id: "zone", w: "zone", ru: "«ищи слепую зону» — как в телефоне. Это правда, она уйдёт Вэнсу" },
            { id: "spot", w: "spot", ru: "«ищи слепую зону» — так говорят про камеры и зеркала. Тоже правда" },
            { id: "date", w: "date", ru: "«ищи свидание вслепую»" },
            { id: "man", w: "man", ru: "«ищи слепого»" }
          ]
        });
        if (S.dead()) return;
        if (w.id === "date") {
          st.done[3] = "ok"; S.score(true); S.addRep("Looking for a blind date.", "ok");
          if (!(await S.say(ML.dateOk, "happy"))) return;
        } else if (w.id === "man") {
          st.done[3] = "odd"; S.score(true); S.addRep("Looking for a blind man. Weird dream.", "odd");
          if (!(await S.say(ML.manOdd, "calm"))) return;
        } else if (w.id === "spot") {
          st.done[3] = "bad"; S.score(false); S.addRep("\"Look for the blind spot.\" Cameras?", "bad");
          if (heat(8, "сам подсказал врачу про слепую зону камер")) return;
          if (!(await S.say(ML.spotBad, "sus"))) return;
        } else {
          st.done[3] = "bad"; S.score(false); S.addRep("\"Look for the blind zone.\" Meaning unclear.", "bad");
          if (!(await S.say(ML.zoneKeep, "calm"))) return;
        }

        frag(4);
        if (!(await S.say(ML.l5, "sus", "miller", { hold: 1.15 }))) return;
        r = await S.choose({
          goal: "В телефоне — <b>shift worker</b>, «сменщик». Кто ночью в клинике работает по сменам?",
          opts: [{ id: "friend", en: ME.friend }, { id: "nurse", en: ME.nurse }, { id: "self", en: ME.self }]
        });
        if (S.dead()) return;
        if (r.o.id === "nurse") {
          st.done[4] = "ok"; S.score(true, r.viaVoice); S.addRep("Talked to the night nurse.", "ok");
          if (!(await S.say(ML.nurseOk, "happy"))) return;
        } else if (r.o.id === "friend") {
          note.someone = true; st.done[4] = "bad"; S.score(false); S.addRep("Talked to a friend. In Russian.", "bad");
          if (heat(10, "ночной разговор с «другом» по-русски")) return;
          if (!(await S.say(ML.friendBad, "sus"))) return;
        } else {
          st.done[4] = "odd"; S.score(true, r.viaVoice); S.addRep("Talks to himself.", "odd");
          if (!(await S.say(ML.selfOdd, "calm"))) return;
        }
        st.frag = -1; S.renderLeft();
        await Promise.all([S.think(TH.self), wait(tok, 3000)]);
        if (S.dead()) return;

        if (!(await S.say(ML.stamp, "happy"))) return;
        const f = state.flags;
        f.rbNote = { fluent: note.fluent, someone: note.someone };
        f.rbRep = st.rep.slice();
        Dossier.set("miller", "role", "Дежурный врач клиники Rubicon", true);
        Dossier.set("miller", "note", "Слышал ночную запись моего русского шёпота и перевёл её телефоном", true);
        const bad = st.rep.filter((x) => x.k === "bad").length;
        Notes.add({ kind: "heard", src: "talk", time: "08:17", text: `По карте я Alex Frost, 32 года: Lead AI Security в Rubicon, допуск Level 4, родом из Колумбуса (Огайо), семьи нет. Ночью в 03:14 я пять минут шептал по-русски: «…имена уже поплыли… не дёргайся утром… ищи слепую зону… удачи тебе там, сменщик». Перевод для Вэнса правил я сам: опасных строк в отчёте — ${bad}.` });
        Store.save();
        st.away = true; st.said = ""; st.npc = ""; st.mood = "calm";
        S.render();
        cue("ward.leave");
        await Promise.all([S.think(TH.left), wait(tok, 2600)]);
        if (S.dead()) return;
        await S.action("Взять планшет палаты →", "Врач ушёл за печатью. Запись ещё в очереди на отправку.");
        if (S.dead()) return;
        S.finish();
      };
      main();
    });
  }

  // ───────── 2. Планшет: стереть запись своим голосом ─────────
  function heist(sc, tok) {
    return new Promise((resolve) => {
      const S = makeStage(tok, { resolve, left: "outbox", away: true, keepCard: true, rep: ((state.flags && state.flags.rbRep) || []).slice() });
      const { st } = S;
      const strike = async (en, ruT) => {
        st.strikes += 1;
        S.sys(en, ruT, "bad");
        Sound.sfx("wrong");
        cue("ward.strike", { n: st.strikes });
        S.renderAct();
        if (st.strikes >= 3) {
          await wait(tok, 1600);
          S.finish({ fail: "Доктор Миллер вернулся и застал тебя с планшетом. Запись ушла Артуру Вэнсу вместе с отчётом." });
          return true;
        }
        await wait(tok, 900);
        return S.dead();
      };
      const main = async () => {
        thinkAloud(TH.left);
        st.thought = TH.left; S.renderNpc();
        await S.action("Удалить 02_night_audio_0314.wav", "Сотри запись, пока врач ходит за печатью. Отсчёта нет — но каждая <b>ошибка</b> приближает его к двери.");
        if (S.dead()) return;
        st.thought = "";
        S.sys("LOCKED · Doctor's session. Security override: Level 4 only. Say your name, role and level.", "Заблокировано сессией врача. Служебный доступ — только с 4-м уровнем. Назови имя, должность и уровень.", "info");
        Sound.sfx("pop");

        // Шаг 1: кто ты такой. Всё нужное — в карте пациента слева.
        for (;;) {
          const s = norm(await S.tiles({
            title: "ШАГ 1 · НАЗОВИСЬ ПЛАНШЕТУ",
            goal: "Собери фразу. Имя, должность и уровень допуска — в <b>карте пациента</b> (слева, на телефоне — ниже).",
            submit: "Сказать планшету →",
            tiles: [
              { en: "Level 2.", ru: "уровень 2" }, { en: "I am", ru: "я —" }, { en: "Dr. Miller,", ru: "доктор Миллер," }, { en: "Lead AI Security,", ru: "ведущий по безопасности ИИ," },
              { en: "Alex Frost,", ru: "Алекс Фрост," }, { en: "a patient,", ru: "пациент," }, { en: "Level 4.", ru: "уровень 4" }
            ]
          }));
          if (S.dead()) return;
          if (/miller/.test(s)) { if (await strike("VOICE DOES NOT MATCH DR. MILLER.", "Голос не совпадает с голосом доктора Миллера.")) return; }
          else if (/patient/.test(s)) { if (await strike("PATIENTS CANNOT DELETE RECORDS.", "Пациент не может удалять записи.")) return; }
          else if (/level 2/.test(s)) { if (await strike("LEVEL 2 CANNOT OVERRIDE.", "Второго уровня недостаточно.")) return; }
          else if (!/alex frost/.test(s) || !/level 4/.test(s) || !/security/.test(s)) { if (await strike("NOT RECOGNIZED. NAME, ROLE, LEVEL.", "Не распознано. Нужны имя, должность и уровень.")) return; }
          else break;
        }
        st.auth = true;
        Phrases.detect("I am Alex Frost");
        S.sys("VOICE MATCH · ALEX FROST · 99.2% · Level 4 override active.", "Голос совпал: Алекс Фрост, 99,2%. Служебный доступ 4-го уровня открыт.", "ok");
        Sound.sfx("ok");
        cue("ward.match");
        S.score(st.strikes === 0);
        await Promise.all([S.think(TH.match), wait(tok, 3200)]);
        if (S.dead()) return;

        // Шаг 2: команда. Одно неверное слово — и файл уйдёт Вэнсу или сотрётся не тот.
        const before = st.strikes;
        for (;;) {
          const s = norm(await S.tiles({
            title: "ШАГ 2 · КОМАНДА",
            goal: "Скажи, <b>что сделать</b>, <b>с каким файлом</b> и <b>из какой палаты</b>. Номер палаты — в шапке звонка.",
            submit: "Отдать команду →",
            tiles: [
              { en: "Send", ru: "отправь" }, { en: "my audio file,", ru: "мой аудиофайл," }, { en: "Room 402.", ru: "палата 402" },
              { en: "Delete", ru: "удали" }, { en: "my scan,", ru: "мой снимок," }, { en: "Room 204.", ru: "палата 204" }
            ]
          }));
          if (S.dead()) return;
          if (/send/.test(s)) { if (await strike("SEND NOW? — Cancelled by user.", "«Отправить сейчас?» — ты успел отменить.")) return; }
          else if (/scan/.test(s)) { if (await strike("THE SCAN IS REQUIRED FOR DISCHARGE.", "Снимок нужен для выписки. Отказано.")) return; }
          else if (/402/.test(s)) { if (await strike("ROOM 402 IS NOT YOUR ROOM.", "Палата 402 — не твоя.")) return; }
          else if (!/delete/.test(s) || !/audio/.test(s) || !/204/.test(s)) { if (await strike("SAY: ACTION, FILE, ROOM.", "Скажи: действие, файл, палата.")) return; }
          else break;
        }
        st.wiped = true;
        Phrases.detect("Delete my audio file, Room 204.");
        state.flags.rbAudioDeleted = true;
        Clues.add("audioWiped");
        S.sys("DELETED · 02_night_audio_0314.wav. Audit log: Level 4 override · A. Frost · 08:19.", "Удалено. В журнале осталась строка: служебный доступ 4-го уровня, А. Фрост, 08:19.", "ok");
        Sound.sfx("win");
        cue("ward.wiped");
        S.score(st.strikes === before);
        S.render();
        await Promise.all([S.think(TH.audit), wait(tok, 3200)]);
        if (S.dead()) return;

        // Врач возвращается: запись пропала, остался только перевод — тот, что правил ты.
        st.away = false; st.thought = "";
        cue("ward.back");
        if (!(await S.say(ML.back1, "worried"))) return;
        if (!(await S.say(ML.back2, "calm"))) return;
        Sound.sfx("stamp");
        st.sent = true; S.renderLeft();
        cue("ward.sent");
        if (!(await S.say(ML.signed, "happy"))) return;
        const hud = $("#hud-time");
        if (hud) hud.textContent = "08:20";
        Sound.sfx("msgpush");
        cue("ward.vance");
        await S.action("▶ Голосовое от Arthur Vance · 0:07", "Телефон в руке вибрирует. Номер подписан: <b>Arthur Vance · Security</b>.");
        if (S.dead()) return;
        st.vance = true; st.away = true; st.strikes = 0;
        UI.goal("Прослушать голосовое от Вэнса");
        S.renderAct();
        if (!(await S.say(VANCE_MSG, "calm", "vance", { hold: 1.1 }))) return;
        Dossier.set("vance", "role", "Директор службы безопасности Rubicon", true);
        Dossier.set("vance", "note", "Вызвал всех ведущих инженеров на полиграф в 09:00 (главный корпус, 8 этаж)", true);
        Clues.add("vancePolygraph");
        Store.save();
        await Promise.all([S.think(TH.poly), wait(tok, 2400)]);
        if (S.dead()) return;
        await S.action("В главный корпус →", "");
        if (S.dead()) return;
        S.finish();
      };
      main();
    });
  }

  RubiconPlay.classicTablet = RubiconPlay.tablet;
  RubiconPlay.doctor = call;
  RubiconPlay.tablet = heist;
  if (typeof SCENES !== "undefined") {
    if (SCENES["r1-doctor"]) {
      SCENES["r1-doctor"].type = "rubDoctor";
      SCENES["r1-doctor"].goal = "Реши, что о твоём ночном шёпоте прочтёт Вэнс";
    }
    if (SCENES["r1-tablet"]) SCENES["r1-tablet"].goal = "Стереть запись, пока врач ходит за печатью";
  }
})();
