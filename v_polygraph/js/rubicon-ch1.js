// Глава 1 «Чужой голос»: общий набор для сцен-кадров, холодное открытие, пост охраны, выход и тизер главы 2.
// Подключается после js/rubicon.js и до js/packs.js. Полиграф — в js/rubicon-poly.js.
//
// Звук: в этом файле нет ни одного нового звука. Все места, где звук должен вступить, отмечены
// событием window «rub:cue» (RubCue(name, data)) — список точек и их смысл в story/05-zvuk-glava1-tz.txt.

const RubStage = (() => {
  const K = window.RubKit;
  const ART = "art/rubicon/";
  const V = "?v=1";

  const cue = (name, data = {}) => {
    try { window.dispatchEvent(new CustomEvent("rub:cue", { detail: { name, ...data } })); } catch { /* старый браузер */ }
  };

  // Реестр реплик: перевод для кнопки RU и список для озвучки (window.RubVO).
  const VO = [];
  const seen = new Set();
  const lineKey = (t) => String(t || "").replace(/\s+/g, " ").trim().toLowerCase();
  const reg = (who, text, ru, note) => {
    const k = who + "|" + text;
    if (seen.has(k)) return;
    seen.add(k);
    VO.push({ who, text, ru: ru || "", note: note || "" });
  };
  // Реплика персонажа: who — ключ голоса (vance, guard, kevin, miller).
  const E = (who, en, ru, note) => { K.RU_LINES[lineKey(en)] = ru; reg(who, en, ru, note); return en; };
  // Реплика игрока: только перевод, голоса нет.
  const P = (en, ru) => { K.RU_LINES[lineKey(en)] = ru; return en; };
  // Мысль героя по-русски.
  const M = (ru, note) => { reg("mind", ru, "", note); return ru; };

  // window.RUB_FAST = 8 ускоряет паузы в автопроверке; в игре всегда 1.
  const fast = () => Math.max(1, Number(window.RUB_FAST) || 1);
  const wait = (tok, ms) => new Promise((r) => setTimeout(() => r(!tok.dead), ms / fast()));
  const readMs = (t) => clamp(String(t || "").length * 44, 1100, 5200);

  // Произнести реплику и дождаться конца. Если голос не сыграл, держим паузу на чтение.
  async function speak(tok, who, text, o = {}) {
    cue("vo", { who, text });
    const t0 = performance.now();
    let h = null;
    try { h = Voice.say(text, { who, rate: o.rate || 1 }); } catch { h = null; }
    if (h && h.done) await Promise.race([h.done, new Promise((r) => setTimeout(r, 24000))]);
    const spent = performance.now() - t0;
    const need = (readMs(text) * (o.hold || 1)) / fast();
    if (!tok.dead && spent < need * 0.55) await wait(tok, need - spent);
    return !tok.dead;
  }

  // Мысль звучит только готовым студийным голосом: браузерный русский голос ломает тон сцены.
  // Возвращает обещание: его можно дождаться, чтобы следующая реплика не оборвала мысль.
  function thinkAloud(text) {
    cue("thought", { text });
    if (Voice.hasLocal && Voice.hasLocal("mind", text)) {
      try {
        const h = Voice.say(text, { who: "mind" });
        return Promise.race([h.done, new Promise((r) => setTimeout(r, 14000))]);
      } catch { /* звук недоступен */ }
    }
    return Promise.resolve(false);
  }

  function preload(names) {
    names.forEach((n) => { const im = new Image(); im.src = `${ART}${n}.jpg${V}`; });
  }

  const cine = (on) => document.body.classList.toggle("rc-cine", !!on);

  function stageHTML(cls, first, inner = "") {
    return `<section class="rc-stage ${cls}">
      <div class="rc-frame">
        <img class="rc-shot is-on" data-l="a" data-shot="${first}" src="${ART}${first}.jpg${V}" alt="">
        <img class="rc-shot" data-l="b" alt="">
      </div>
      <div class="rc-shade"></div>
      ${inner}
    </section>`;
  }

  // Смена кадра «склейкой»: два слоя, быстрый переход, медленный наезд начинается заново.
  function shots(host, first) {
    let layer = "a";
    let name = first;
    return (n, o = {}) => {
      if (n === name && !o.force) return;
      name = n;
      const next = layer === "a" ? "b" : "a";
      const on = $(`.rc-shot[data-l="${next}"]`, host);
      const off = $(`.rc-shot[data-l="${layer}"]`, host);
      if (!on) return;
      on.src = `${ART}${n}.jpg${V}`;
      on.dataset.shot = n;
      on.classList.remove("rc-push", "rc-push-slow", "rc-snap");
      void on.offsetWidth;
      on.classList.add("is-on", o.push === "slow" ? "rc-push-slow" : o.push === false ? "rc-snap" : "rc-push");
      if (off) off.classList.remove("is-on");
      layer = next;
      cue("cut", { shot: n });
    };
  }

  // Живая лента пульса. getBpm() читается каждый кадр; onBeat вызывается на каждый удар сердца.
  function pulseTrace(canvas, getBpm, o = {}) {
    const ctx = canvas.getContext("2d");
    const limit = o.limit || 110;
    let raf = 0, dead = false, last = performance.now(), phase = 0, acc = 0;
    let w = 0, h = 0, dpr = 1, pts = [];
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(60, canvas.clientWidth);
      h = Math.max(30, canvas.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      pts = new Array(Math.ceil(w / 2)).fill(0);
    };
    const wave = (p) => {
      if (p < 0.1) return 0.1 * Math.sin((p / 0.1) * Math.PI);
      if (p < 0.16) return 0;
      if (p < 0.19) return -0.18 * ((p - 0.16) / 0.03);
      if (p < 0.23) return -0.18 + 1.18 * ((p - 0.19) / 0.04);
      if (p < 0.27) return 1 - 1.38 * ((p - 0.23) / 0.04);
      if (p < 0.31) return -0.38 + 0.38 * ((p - 0.27) / 0.04);
      if (p < 0.42) return 0;
      if (p < 0.6) return 0.2 * Math.sin(((p - 0.42) / 0.18) * Math.PI);
      return 0;
    };
    const color = (bpm) => (bpm > limit ? "#ff5d6c" : bpm > limit - 10 ? "#f8ce7c" : "#3fcf97");
    const frame = (now) => {
      if (dead) return;
      if (!canvas.isConnected) { dead = true; return; }
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      const bpm = getBpm();
      if (o.flat && o.flat()) {
        acc += dt * 60;
        while (acc >= 1) { acc -= 1; pts.push(0); pts.shift(); }
      } else {
        const before = phase;
        phase += (dt * bpm) / 60;
        if (Math.floor(phase) > Math.floor(before)) { if (o.onBeat) o.onBeat(bpm); }
        acc += dt * 60;
        const jit = bpm > limit ? 0.07 : bpm > limit - 12 ? 0.035 : 0.012;
        while (acc >= 1) {
          acc -= 1;
          pts.push(wave(phase % 1) + (Math.random() - 0.5) * jit);
          pts.shift();
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const mid = h * 0.62, amp = h * 0.5;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.strokeStyle = color(bpm);
      ctx.shadowColor = color(bpm);
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 1) {
        const x = (i / (pts.length - 1)) * w;
        const y = mid - pts[i] * amp;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(frame);
    };
    size();
    window.addEventListener("resize", size);
    raf = requestAnimationFrame(frame);
    return {
      stop() { dead = true; cancelAnimationFrame(raf); window.removeEventListener("resize", size); }
    };
  }

  // Ответ голосом: пробел или кнопка, совпадение по словам с одним из вариантов на экране.
  function voicePick(tok, host, getOpts, onPick) {
    const ok = typeof Mic !== "undefined" && Mic.supported();
    let live = false;
    const h = {
      start() {
        if (live || tok.dead || !getOpts().length) return;
        live = true;
        Voice.stop();
        Sound.sfx("ptt-on");
        Mic.start();
        host.classList.add("rc-mic-on");
      },
      async end() {
        if (!live) return;
        live = false;
        host.classList.remove("rc-mic-on");
        Sound.sfx("ptt-off");
        const said = norm(await Mic.stop());
        if (!said || tok.dead) return;
        const opts = getOpts();
        if (!opts.length) return;
        if (isRussian(said)) { UI.toast("Вслух — только по-английски.", "info", 2400); return; }
        const sw = new Set(said.split(" "));
        let best = -1, score = 0;
        opts.forEach((text, i) => {
          const ws = norm(text).split(" ").filter(Boolean);
          const s = ws.length ? ws.filter((x) => sw.has(x)).length / ws.length : 0;
          if (s > score) { score = s; best = i; }
        });
        if (best >= 0 && score >= 0.5) onPick(best, true);
        else UI.toast("Не расслышал фразу целиком. Повтори чётче или выбери ответ на экране.", "info", 2800);
      }
    };
    if (ok) PTT.bind(h);
    return {
      ok,
      get live() { return live; },
      toggle() { if (live) h.end(); else h.start(); },
      stop() { if (ok) PTT.unbind(h); if (live) { live = false; try { Mic.stop(); } catch { /* уже остановлен */ } host.classList.remove("rc-mic-on"); } }
    };
  }

  // Плашка говорящего и его реплика.
  // На телефоне нижняя панель прокручивается: новая реплика всегда возвращает её к началу.
  function toTop(host) {
    const lo = $(".rc-lower", host);
    if (lo && lo.scrollTop > 4) lo.scrollTo({ top: 0, behavior: "smooth" });
  }

  function npcHTML({ name, tag, text, speaking, tr, tools = true }) {
    const ru = tr && text ? K.ruLine(text) : "";
    return `<div class="rc-plate rc-plate-npc">
        <span class="rc-eq ${speaking ? "on" : ""}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <b>${esc(name)}</b><em>${esc(tag || "")}</em><i class="rc-line"></i>
        ${tools && text ? `<span class="rc-tools">
          <button type="button" data-act="again" title="Повторить реплику">Повтор</button>
          <button type="button" data-act="slow" title="Повторить медленнее">0.8×</button>
          <button type="button" data-act="tr" class="${tr ? "on" : ""}" title="Перевод реплики">RU</button>
        </span>` : ""}
      </div>
      <p class="rc-en english">${text ? enHTML(text) : ""}</p>
      ${ru ? `<p class="rc-ru">${esc(ru)}</p>` : ""}`;
  }

  // Строка варианта ответа: слова кликаются для перевода, выбор — по номеру, стрелке или полю строки.
  function optHTML(o, i, { tr = false, extra = "" } = {}) {
    return `<div class="rc-opt ${o.cls || ""}" data-opt="${i}" role="button" tabindex="0">
        <span class="rc-opt-n">0${i + 1}</span>
        <span class="rc-opt-b">
          <span class="rc-opt-en english">${enHTML(o.en)}</span>
          ${tr && o.ru ? `<span class="rc-opt-ru">${esc(o.ru)}</span>` : ""}
          ${extra}
        </span>
        <span class="rc-opt-go" title="Сказать эту фразу">▶</span>
      </div>`;
  }

  return { K, ART, V, cue, VO, E, P, M, wait, readMs, speak, thinkAloud, preload, cine, stageHTML, shots, pulseTrace, voicePick, npcHTML, optHTML, toTop };
})();
window.RubStage = RubStage;
window.RubCue = RubStage.cue;
window.RubVO = RubStage.VO;

(() => {
  if (typeof RubiconPlay === "undefined" || !window.RubKit) return;
  const { K, ART, V, cue, E, P, M, wait, speak, thinkAloud, preload, cine, stageHTML, shots, pulseTrace, voicePick, npcHTML, optHTML, toTop } = RubStage;

  // Слова новых сцен для перевода кликом.
  Object.assign(K.glossary, {
    "pockets out": "выверните карманы", tray: "лоток", log: "записывать в журнал", "i log it": "я это записываю", receipt: "чек",
    "flat white": "флэт уайт (кофе с молоком)", cash: "наличные", paid: "оплачено", lounge: "зал ожидания", charging: "зарядка (электромобиля)",
    "drive safe": "аккуратнее за рулём", exit: "съезд", blister: "блистер (упаковка таблеток)", capsule: "капсула", label: "этикетка, надпись",
    "no label": "без надписи", passcode: "код-пароль", "face id failed": "лицо не распознано", locked: "заблокирован", "key fob": "брелок-ключ",
    "parking tag": "парковочный жетон", lot: "парковка", badge: "пропуск", "access badge": "пропуск доступа", water: "вода",
    "my head is killing me": "голова раскалывается", "hang on": "подождите", "let me check": "сейчас проверю", "busy morning": "тяжёлое утро",
    "walked out": "вышел", "none of them": "никто из них", "long night": "долгая ночь", thirsty: "хочет пить", "for the road": "в дорогу",
    "i hit my head": "я ударился головой", "hold it": "стоять", "hand it over": "отдайте это", "open your hands": "разожмите руки",
    "you're clear": "вы чисты, можно идти", "go on in": "проходите", advice: "совет", "piece of advice": "совет", "small things": "мелочи",
    "that's everything": "это всё", everything: "всё", finishing: "заканчивает", "one-fifteen": "час пятнадцать", coffees: "кофе (несколько)",
    prescription: "рецепт", "i'll note it": "я это отмечу", note: "отметить, записать", rest: "остальное", "the rest": "остальное",
    "do i really have to": "мне правда обязательно", "you really do": "обязательно", "blind spot": "слепая зона", ghost: "призрак",
    cameras: "камеры", "saw nothing": "ничего не видели", "knows it better": "знает его лучше"
  });

  // Обычные слова из реплик главы, которых не было в словаре: перевод по клику работает и без сети.
  Object.assign(K.glossary, {
    ago: "назад (о времени)", alright: "ладно, хорошо", amount: "количество", anywhere: "куда-либо; с отрицанием — никуда", better: "лучше",
    boy: "парень, мальчик", volt: "вольт (здесь — название кофейни)", brew: "варить; здесь — название кофейни", "volt and brew": "«Вольт энд Брю» — кофейня на зарядной станции",
    carefully: "осторожно, внимательно", chair: "кресло, стул", chemical: "химическое вещество", driver: "водитель", drop: "уронить, бросить",
    edge: "край", "on edge": "на взводе, на нервах", either: "тоже (в отрицании); любой из двух", enter: "входить", even: "даже", "not even": "даже не",
    everybody: "все, каждый", "everybody's": "все (everybody is)", fail: "провалить, не пройти", form: "бланк, форма", ha: "ха", happy: "довольный, счастливый",
    hate: "ненавидеть, терпеть не мочь", hates: "ненавидит, терпеть не может", heart: "сердце", "heart rate": "пульс, частота сердцебиения", hmm: "хм",
    including: "включая", least: "наименьший", "at least": "по крайней мере", let: "позволить, дать", "let me": "дай мне, позволь мне", lets: "позволяет",
    lie: "лгать; ложь", mark: "отметка, знак", matter: "иметь значение; дело", "doesn't matter": "не имеет значения", medicine: "лекарство",
    mike: "Майк (имя)", mind: "ум; возражать", never: "никогда", "never mind": "неважно, забудь", normal: "нормально, обычно",
    nowhere: "нигде, ниоткуда", "out of nowhere": "ни с того ни с сего", oh: "о, ах", "one-twelve": "сто двенадцать (112)", other: "другой",
    part: "часть", past: "мимо, выше; прошлое", per: "в, за (каждый)", "beats per minute": "ударов в минуту", question: "вопрос", rate: "частота, скорость",
    ready: "готов", sat: "сидел (от sit)", sell: "продавать", "seventy-three": "семьдесят три (73)", single: "единственный, каждый",
    "every single one": "все до единого", somebody: "кто-то", spell: "произнести по буквам", spin: "кружиться", spinning: "кружится",
    stay: "оставаться", step: "шаг; шагнуть", tiny: "крошечный", true: "правда, верно", tuesday: "вторник",
    "twenty-five": "двадцать пять", "twenty-five minutes": "двадцать пять минут", "twenty-four": "двадцать четыре", "twenty-four hours": "двадцать четыре часа, сутки",
    usually: "обычно", verify: "проверить, подтвердить", "we'll": "мы (we will — будущее время)", whether: "ли (вопрос-сомнение)",
    whoa: "ого, эй, полегче", whose: "чей", wrote: "написал (от write)",
    "na zdorovye": "«на здоровье» — русские слова латиницей", spasibo: "«спасибо» — русское слово латиницей", "do svidaniya": "«до свидания» — русские слова латиницей"
  });

  const COLE = {
    hello: E("guard", "Morning, Mr. Frost. Pockets out — everything in the tray. I log it, Mr. Vance reads it.", "Доброе утро, мистер Фрост. Всё из карманов — в лоток. Я записываю, мистер Вэнс читает.", "ровно, без угрозы; человек, который повторяет это сотый раз за утро"),
    water: E("guard", "Sure. Hang on a second.", "Конечно. Секунду.", "буднично, уже отворачиваясь"),
    waterBack: E("guard", "Here. Now — the rest of your pockets, please.", "Держите. А теперь — остальные карманы, пожалуйста.", "вежливо, но это приказ"),
    check: E("guard", "Let me check.", "Сейчас проверю.", "коротко, глядя в монитор"),
    checkBack: E("guard", "He's finishing with someone. Two minutes.", "Он заканчивает с другим. Две минуты.", "ровно"),
    busy: E("guard", "Three engineers before you. None of them walked out happy.", "До вас трое инженеров. Довольным не вышел никто.", "сухо, почти с сочувствием; после фразы — пауза"),
    argue: E("guard", "Yes, sir. You really do.", "Да, сэр. Обязательно.", "спокойно, не моргая"),
    blister: E("guard", "No label on this one. I'll note it.", "На этом ни одной надписи. Я отмечу.", "медленнее обычного: ему это не нравится"),
    readReceipt: E("guard", "Volt and Brew. Highway 9. One-fifteen in the morning. Two coffees.", "«Вольт энд Брю». Шоссе 9. Час пятнадцать ночи. Два кофе.", "читает с листа, по одному факту, с паузами между ними"),
    longNight: E("guard", "Long night, Mr. Frost?", "Долгая ночь, мистер Фрост?", "поднимает глаза; вопрос звучит как дружелюбный, но это проверка"),
    replyDrive: E("guard", "Two coffees for one driver. Thirsty man.", "Два кофе на одного водителя. Сильная жажда.", "сухая ирония, без улыбки"),
    replyRoad: E("guard", "Sure it was. I just write down what I see, sir.", "Ну конечно. Я просто записываю, что вижу, сэр.", "не верит, но спорить не его работа"),
    replyForgot: E("guard", "Then don't tell Mr. Vance you don't remember. He hates that one.", "Тогда не говорите мистеру Вэнсу, что не помните. Этот ответ он терпеть не может.", "тише, почти по-человечески: единственный раз, когда он на твоей стороне"),
    caught: E("guard", "Hold it. What did you just drop, sir? Hand it over.", "Стоять. Что вы сейчас бросили, сэр? Отдайте.", "резко, первый раз за сцену повышает темп, но не голос"),
    everything: E("guard", "Is that everything, Mr. Frost?", "Это всё, мистер Фрост?", "контрольный вопрос, смотрит на руки"),
    needMust: E("guard", "Badge, phone and keys in the tray, sir. All three.", "Пропуск, телефон и ключи — в лоток, сэр. Все три.", "терпеливо, как ребёнку"),
    openHands: E("guard", "Open your hands for me, sir.", "Разожмите руки, сэр.", "очень спокойно и очень медленно; самая страшная его реплика"),
    whatsThis: E("guard", "And what's this?", "А это что?", "почти шёпотом"),
    clear: E("guard", "You're clear, Mr. Frost. Go on in.", "Всё чисто, мистер Фрост. Проходите.", "нейтрально, жест на дверь"),
    advice: E("guard", "One piece of advice. Don't lie to him about the small things. He already knows the small things.", "Один совет. Не врите ему в мелочах. Мелочи он уже знает.", "вполголоса, в спину; пауза перед второй фразой")
  };

  const ME = {
    water: P("Could I get some water first? My head is killing me.", "Можно сначала воды? Голова раскалывается."),
    vance: P("Is Mr. Vance ready for me?", "Мистер Вэнс готов меня принять?"),
    busy: P("Busy morning?", "Тяжёлое утро?"),
    argue: P("Do I really have to do this?", "Мне правда обязательно это делать?"),
    everything: P("Yes, that's everything.", "Да, это всё."),
    drive: P("I couldn't sleep. I went for a drive.", "Мне не спалось. Я поехал прокатиться."),
    road: P("The second one was for the road.", "Второй был в дорогу."),
    forgot: P("I don't remember. I hit my head last night.", "Я не помню. Я вчера ударился головой.")
  };

  const TH = {
    arrive: M("Всё, что ляжет в лоток, прочитает Вэнс. А я даже не знаю, что у меня в карманах.", "сухо, быстро, про себя"),
    badge: M("Пропуск. Лицо на фото — моё. Привыкай.", "с горькой усмешкой"),
    phone: M("Телефон меня не узнаёт. А пароль я не помню. Собственный телефон — и тот чужой.", "устало"),
    keys: M("Ключи от машины, которая сейчас всмятку на Шоссе 9.", "ровно"),
    receipt: M("Час пятнадцать ночи, Шоссе 9. За двадцать пять минут до аварии. Два кофе. Наличными.", "медленно, по одному факту, как будто читает приговор"),
    blister: M("Пустой блистер на одну капсулу. Ни названия, ни аптеки. Что я выпил этой ночью?", "тихо, с холодком"),
    hold: M("Зажал в кулаке. Урна — у кулера, два шага. Надо, чтобы он отвернулся.", "шёпотом, сквозь зубы"),
    binWarn: M("Он смотрит мне прямо на руки. Сначала — отвлечь.", "одёргивает себя, одними губами"),
    gone: M("Ушло. Он ничего не видел.", "выдох облегчения"),
    logged: M("Записано. Теперь это прочитает Вэнс.", "глухо")
  };

  const ITEMS = {
    badge: {
      art: "it-badge", en: "Rubicon access badge", lines: ["ALEX FROST", "Lead AI Security · LEVEL 4"],
      ru: "Пропуск Rubicon", must: true, thought: TH.badge
    },
    phone: {
      art: "it-phone", en: "Company phone", lines: ["LOCKED", "Face ID failed · Enter passcode"],
      ru: "Рабочий телефон", must: true, thought: TH.phone
    },
    keys: {
      art: "it-keys", en: "Car key fob", lines: ["Parking tag", "CLINIC LOT · P2"],
      ru: "Ключ от машины", must: true, thought: TH.keys
    },
    receipt: {
      art: "it-receipt", en: "Wet receipt", paper: true,
      ru: "Мокрый чек", thought: TH.receipt, trayNote: "Коул запишет. Вэнс спросит, кому был второй кофе"
    },
    blister: {
      art: "it-blister", en: "Empty blister pack", lines: ["1 capsule · EMPTY", "No label"],
      ru: "Пустой блистер", thought: TH.blister, trayNote: "Коул запишет. Вэнс спросит, что ты принимал"
    }
  };

  const RECEIPT_LINES = [
    ["VOLT & BREW", "h"],
    ["EV Charging Lounge", ""],
    ["Highway 9 · Exit 14", ""],
    ["TUE 01:15 AM", "b"],
    ["2 × Flat White ........ $9.80", ""],
    ["PAID: CASH", "b"],
    ["Thank you! Drive safe.", "s"]
  ];

  // ───────── 0. Холодное открытие: кресло полиграфа за час до титра ─────────
  const COLD = {
    ask: E("vance", "Is your name Alex Frost?", "Вас зовут Алекс Фрост?", "первый раз — буднично, как пункт анкеты; он смотрит не на тебя, а на экран"),
    thought: M("Простой вопрос. Почему же так страшно ответить «да»?", "почти шёпотом, на фоне собственного сердца")
  };

  RubiconPlay.cold = function (sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      let bpm = 92, target = 92, done = false, skipping = false, trace = null, iv = 0;
      preload(["poly-hand", "poly-vance-cold", "poly-vance-eyes"]);
      cine(true);
      host.innerHTML = stageHTML("rc-cold", "poly-hand", `
        <div class="rc-cold-black is-on"></div>
        <p class="rc-cold-stamp">Вторник · 09:04 · Rubicon, служба безопасности</p>
        <div class="rc-cold-mon"><canvas class="rc-trace"></canvas><div class="rc-bpm-box"><b class="rc-bpm">92</b><small>BPM</small></div></div>
        <div class="rc-cold-cap"><p class="rc-cold-en english"></p><p class="rc-cold-ru"></p></div>
        <p class="rc-cold-thought"></p>
        <div class="rc-cold-title"><span>Часом ранее</span></div>
        <button type="button" class="rc-skip" data-act="skip">Пропустить</button>`);
      const shot = shots(host, "poly-hand");
      const el = (s) => $(s, host);
      const bpmEl = el(".rc-bpm");
      trace = pulseTrace(el(".rc-trace"), () => bpm, { onBeat: (b) => cue("pulse.beat", { bpm: Math.round(b), scene: "cold" }) });
      iv = setInterval(() => {
        bpm += (target - bpm) * 0.09;
        if (bpmEl) { bpmEl.textContent = String(Math.round(bpm)); bpmEl.classList.toggle("is-red", bpm > 110); }
      }, 90);

      const cleanup = () => {
        clearInterval(iv);
        if (trace) trace.stop();
        window.removeEventListener("keydown", onKey);
        host.onclick = null;
        cine(false);
      };
      const finish = async () => {
        if (done) return;
        done = true;
        Voice.stop();
        cue("cold.cut");
        el(".rc-cold-black").classList.add("is-on");
        el(".rc-stage").classList.add("is-cut");
        await wait(tok, 500);
        if (tok.dead) return;
        el(".rc-cold-title").classList.add("is-on");
        cue("cold.title");
        await wait(tok, skipping ? 1100 : 2300);
        if (tok.dead) return;
        cleanup();
        resolve();
      };
      const skip = () => { if (done) return; skipping = true; finish(); };
      const onKey = (e) => {
        if (tok.dead || Game.paused || !$("#modal").hidden) return;
        if (e.key === "Enter" || e.key === "Escape" || e.code === "Space") { e.preventDefault(); skip(); }
      };
      window.addEventListener("keydown", onKey);
      host.onclick = (e) => { if (e.target.closest("[data-act='skip']")) skip(); };
      Game.onLeave(() => { cleanup(); Voice.stop(); });

      (async () => {
        cue("cold.start");
        const live = () => !tok.dead && !skipping;
        await wait(tok, 500);
        if (!live()) return;
        el(".rc-cold-black").classList.remove("is-on");
        el(".rc-cold-stamp").classList.add("is-on");
        el(".rc-cold-mon").classList.add("is-on");
        target = 101;
        await wait(tok, 2600);
        if (!live()) return;
        shot("poly-vance-cold", { push: "slow" });
        el(".rc-cold-en").innerHTML = enHTML(COLD.ask);
        el(".rc-cold-ru").textContent = K.ruLine(COLD.ask);
        el(".rc-cold-cap").classList.add("is-on");
        target = 118;
        await speak(tok, "vance", COLD.ask, { hold: 1.1 });
        if (!live()) return;
        target = 131;
        cue("cold.spike");
        await wait(tok, 900);
        if (!live()) return;
        shot("poly-vance-eyes", { push: "slow" });
        el(".rc-cold-cap").classList.remove("is-on");
        const th = el(".rc-cold-thought");
        th.textContent = COLD.thought;
        th.classList.add("is-on");
        thinkAloud(COLD.thought);
        await wait(tok, 3600);
        if (!live()) return;
        finish();
      })();
    });
  };

  // ───────── 5. Пост охраны: обыскать самого себя на глазах у Коула ─────────
  RubiconPlay.pocket = function (sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const POCKETS = [
        { id: "left", ru: "Левый карман куртки", items: ["badge"] },
        { id: "right", ru: "Правый карман куртки", items: ["phone"] },
        { id: "inner", ru: "Внутренний карман", items: ["receipt", "blister"] },
        { id: "jeans", ru: "Карман джинсов", items: ["keys"] }
      ];
      // Две просьбы, ради которых Коул отворачивается. На каждой написано, что он сделает.
      const SAY = [
        { id: "water", en: ME.water, does: "он отойдёт к кулеру, спиной к тебе" },
        { id: "vance", en: ME.vance, does: "он повернётся к монитору" }
      ];
      const st = {
        phase: "intro", // intro → search → (talk) → out
        npcText: "", speaking: false, tr: false, optTr: false,
        thought: "", hint: "",
        where: { badge: "pocket", phone: "pocket", keys: "pocket", receipt: "pocket", blister: "pocket" },
        card: null, cardPocket: "",
        awayOn: false, back: null,
        said: new Set(), found: new Set(),
        busy: true, asked: false, talk: null, story: "", heldOnce: false, binWarned: false, queue: [], pendingOut: false
      };
      let vp = null, finished = false;
      preload(["gate-cole-watch", "gate-cole-monitor", "gate-cole-sus", "gate-cole-ok", "gate-cole-cooler", "it-badge", "it-keys", "it-phone", "it-receipt", "it-blister"]);

      host.innerHTML = stageHTML("rc-gate", "gate-cole-watch", `
        <div class="rc-eye"></div>
        <div class="rc-lower">
          <div class="rc-npc"></div>
          <div class="rc-me"></div>
        </div>
        <div class="rc-over"></div>`);
      const shot = shots(host, "gate-cole-watch");
      const inHand = () => Object.keys(st.where).filter((id) => st.where[id] === "hand");
      const inTray = () => Object.keys(st.where).filter((id) => st.where[id] === "tray");
      const hiding = () => inHand().filter((id) => !ITEMS[id].must);
      const binLabel = () => (away() ? "В урну — сейчас" : "В урну · он смотрит");
      const pocketLeft = (p) => p.items.filter((id) => st.where[id] === "pocket");
      const allOpen = () => POCKETS.every((p) => !pocketLeft(p).length) && !st.card;
      const sayLeft = () => SAY.filter((x) => !st.said.has(x.id));
      const away = () => st.awayOn;
      // Что делать прямо сейчас — одной строкой над карманами.
      const goalText = () => {
        if (hiding().length) return sayLeft().length ? "" : "Отвлечь Коула больше нечем. Остаётся положить в лоток — или бросать у него на глазах.";
        if (!allOpen()) return "Проверь карманы. Всё, что ляжет в лоток, Коул запишет, а Вэнс прочитает.";
        return "";
      };

      const fail = () => {
        if (finished) return;
        finished = true;
        cleanup();
        resolve({ fail: "Засветка 100. Офицер Коул вызвал Артура Вэнса прямо к посту: на полиграф тебя ведут уже под конвоем." });
      };
      const cleanup = () => {
        if (vp) vp.stop();
        window.removeEventListener("keydown", onKey);
        host.onclick = null;
      };
      Game.onLeave(() => { cleanup(); Voice.stop(); });

      const renderEye = () => {
        const el = $(".rc-eye", host);
        if (!el) return;
        if (st.phase === "intro" || st.phase === "out") { el.innerHTML = ""; el.className = "rc-eye"; return; }
        const a = away();
        el.className = "rc-eye " + (a ? "is-away" : "is-watch");
        el.innerHTML = a
          ? `<span class="rc-eye-ico"></span><b>Коул отвернулся</b><em class="rc-eye-note">успеешь одно движение</em>`
          : `<span class="rc-eye-ico"></span><b>Коул смотрит на тебя</b>${hiding().length ? `<em class="rc-eye-note">при нём не выбросить</em>` : ""}`;
      };

      const renderNpc = () => {
        const el = $(".rc-npc", host);
        if (!el) return;
        const tray = inTray();
        el.innerHTML = npcHTML({ name: "Officer Cole", tag: "Пост охраны · 8 этаж", text: st.npcText, speaking: st.speaking, tr: st.tr })
          + (st.phase !== "intro" ? `<div class="rc-tray"><span class="rc-sub">Лоток досмотра</span>
              <div class="rc-tray-row">${tray.length ? tray.map((id) => `<span class="rc-chip ${st.found.has(id) ? "is-bad" : ""}"><img src="${ART}${ITEMS[id].art}.jpg${V}" alt="">${esc(ITEMS[id].ru)}</span>`).join("") : `<span class="rc-muted">пока пусто</span>`}</div>
            </div>` : "");
      };

      const micHTML = () => (vp && vp.ok
        ? `<button type="button" class="rc-ghost ${vp.live ? "is-live" : ""}" data-act="mic">${vp.live ? "Слушаю… нажми ещё раз" : "Сказать вслух"}</button>` : "<span></span>");

      const renderMe = () => {
        const el = $(".rc-me", host);
        if (!el) return;
        if (st.phase === "intro") { el.innerHTML = st.thought ? `<p class="rc-thought">${esc(st.thought)}</p>` : ""; return; }
        if (st.phase === "out") {
          el.innerHTML = `<div class="rc-plate rc-plate-me is-ok"><b>Alex</b><em>Досмотр пройден</em><i class="rc-line"></i></div>
            ${st.thought ? `<p class="rc-thought">${esc(st.thought)}</p>` : ""}
            ${st.busy ? "" : `<button type="button" class="rc-cta" data-act="enter">Войти в кабинет Вэнса</button>`}`;
          return;
        }
        if (st.talk) {
          el.innerHTML = `<div class="rc-plate rc-plate-me"><b>Alex</b><em>Твой ответ</em><i class="rc-line"></i></div>
            <div class="rc-opts ${st.busy ? "is-locked" : ""}">${st.talk.map((o, i) => optHTML(o, i, { tr: st.optTr })).join("")}</div>
            <div class="rc-foot">${micHTML()}<span class="rc-tip">Слово — перевод. Стрелка — сказать.</span><button type="button" class="rc-ghost ${st.optTr ? "on" : ""}" data-act="optTr">RU перевод</button></div>`;
          return;
        }
        const hand = inHand();
        const hid = hiding();
        const say = hid.length ? sayLeft() : [];
        const canConfirm = allOpen() && !st.busy && !away();
        const heldHTML = hand.length ? `<div class="rc-hand"><span class="rc-sub">В кулаке</span>
            ${hand.map((id) => `<div class="rc-held"><img src="${ART}${ITEMS[id].art}.jpg${V}" alt=""><b>${esc(ITEMS[id].ru)}</b>
              <button type="button" data-tray="${id}">В лоток</button>
              ${ITEMS[id].must ? "" : `<button type="button" class="${away() ? "is-safe" : "is-risk"}" data-bin="${id}">${binLabel()}</button>`}</div>`).join("")}
          </div>` : "";
        // Коул отвернулся: на экране только то, что можно успеть за одно движение.
        if (away()) {
          el.innerHTML = `<div class="rc-plate rc-plate-me is-ok"><b>Alex</b><em>Он не смотрит</em><i class="rc-line"></i></div>
            ${st.thought ? `<p class="rc-thought">${esc(st.thought)}</p>` : ""}
            <p class="rc-goal is-go"><b>Сейчас.</b> Одно движение — и он обернётся.</p>
            ${heldHTML || `<p class="rc-hint">В кулаке пусто: выбрасывать нечего.</p>`}
            <button type="button" class="rc-ghost rc-waitback ${st.busy ? "is-locked" : ""}" data-act="waitBack">Ничего не трогать — дождаться Коула</button>`;
          return;
        }
        const goal = goalText();
        const pocketsHTML = allOpen() && !st.card ? "" : `<div class="rc-pockets-wrap">${hid.length ? `<span class="rc-sub">Остальные карманы</span>` : ""}
            <div class="rc-pockets ${st.busy ? "is-locked" : ""}">
            ${POCKETS.map((p) => {
              const left = pocketLeft(p).length;
              return `<button type="button" class="rc-pocket ${left ? "" : "is-empty"}" data-pocket="${p.id}" ${left ? "" : "disabled"}>
                <span>${esc(p.ru)}</span><em>${left ? "проверить" : "пусто"}</em></button>`;
            }).join("")}
            </div></div>`;
        const stepsHTML = hid.length && say.length ? `<div class="rc-steps"><span class="is-now"><i>1</i>Отвлеки Коула</span><span><i>2</i>Брось в урну, пока он не смотрит</span></div>` : "";
        const sayHTML = say.length ? `<div class="rc-say is-key"><span class="rc-sub">Отвлечь Коула — скажи ему</span>
            <div class="rc-opts ${st.busy ? "is-locked" : ""}">${say.map((o, i) => optHTML({ en: o.en, ru: K.ruLine(o.en) }, i, { tr: st.optTr, extra: `<span class="rc-does">${esc(o.does)}</span>` })).join("")}</div></div>` : "";
        const hasEnglish = say.length || canConfirm;
        el.innerHTML = `<div class="rc-plate rc-plate-me"><b>Alex</b><em>${hid.length ? "Спрятано в кулаке" : "Твои карманы"}</em><i class="rc-line"></i></div>
          ${st.thought ? `<p class="rc-thought">${esc(st.thought)}</p>` : ""}
          ${stepsHTML}
          ${goal ? `<p class="rc-goal ${hid.length ? "is-warn" : ""}">${esc(goal)}</p>` : ""}
          ${heldHTML}
          ${sayHTML}
          ${pocketsHTML}
          ${canConfirm ? `<button type="button" class="rc-cta" data-act="confirm"><span class="english">${esc(ME.everything)}</span><small>${esc(K.ruLine(ME.everything))}${hid.length ? " · в кулаке ещё спрятано: Коул может попросить разжать руки" : ""}</small></button>` : ""}
          ${hasEnglish ? `<div class="rc-foot">${micHTML()}<span class="rc-tip">Слово — перевод. Стрелка — сказать.</span><button type="button" class="rc-ghost ${st.optTr ? "on" : ""}" data-act="optTr">RU перевод</button></div>` : ""}`;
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
              <p class="rc-card-kicker">${esc(st.cardPocket)}</p>
              <h3 class="english">${enHTML(it.en)}</h3>
              ${it.paper
                ? `<div class="rc-paper english">${RECEIPT_LINES.map(([t, c]) => `<p class="${c ? "is-" + c : ""}">${enHTML(t)}</p>`).join("")}</div>`
                : (it.lines || []).map((l) => `<p class="rc-card-line english">${enHTML(l)}</p>`).join("")}
              <p class="rc-thought">${esc(it.thought)}</p>
              <div class="rc-card-acts">
                <button type="button" class="rc-btn" data-card="tray">В лоток<small>${it.must ? "это сдают все" : esc(it.trayNote || "Коул запишет, Вэнс прочитает")}</small></button>
                ${it.must ? "" : `<button type="button" class="rc-btn is-alt" data-card="hand">Зажать в кулаке<small>спрятать от Коула, потом отвлечь его и бросить в урну</small></button>`}
              </div>
            </div>
          </article>`;
      };

      const render = () => { renderEye(); renderNpc(); renderMe(); renderCard(); };

      const cole = async (text, o = {}) => {
        st.npcText = text;
        st.speaking = true;
        renderNpc();
        toTop(host);
        const ok = await speak(tok, "guard", text, o);
        st.speaking = false;
        if (ok) renderNpc();
        return ok;
      };
      const think = (text) => { st.thought = text; render(); return thinkAloud(text); };
      const penalty = (n, why) => { Heat.add(n, why); if (Heat.over()) { fail(); return true; } return false; };

      // Коул отворачивается без отсчёта: он стоит спиной, пока игрок не сделает одно движение.
      const startAway = (backShot, backLine) => {
        st.awayOn = true;
        st.back = { shot: backShot, line: backLine };
        // Мысль «сначала отвлечь» больше не к месту: он уже отвернулся.
        if (st.thought === TH.binWarn || st.thought === TH.hold) st.thought = "";
        cue("gate.away.start");
        render();
      };
      const endAway = async () => {
        if (!st.awayOn || tok.dead || finished) return;
        const back = st.back;
        st.awayOn = false;
        st.back = null;
        st.busy = true;
        cue("gate.away.end");
        shot(back.shot);
        render();
        if (!(await cole(back.line))) return;
        const q = st.queue.splice(0);
        if (q.includes("blister")) { if (!(await cole(COLE.blister))) return; }
        if (q.includes("receipt")) { await receiptTalk(); return; }
        st.busy = false;
        afterMove();
      };

      // Просьба к Коулу: он отворачивается, и у игрока есть одно движение.
      const sayTo = async (id, viaVoice) => {
        if (st.busy || st.said.has(id) || away()) return;
        st.said.add(id);
        st.busy = true;
        Phrases.detect(SAY.find((x) => x.id === id).en);
        cue("gate.say", { id });
        Juice.xp(viaVoice ? 8 : 4, $(".rc-me", host), viaVoice ? "сказано вслух" : "");
        render();
        if (!(await cole(id === "water" ? COLE.water : COLE.check))) return;
        shot(id === "water" ? "gate-cole-cooler" : "gate-cole-monitor");
        st.busy = false;
        startAway("gate-cole-watch", id === "water" ? COLE.waterBack : COLE.checkBack);
      };

      // Коул читает чек вслух и задаёт один вопрос. Ответ потом сверит Вэнс.
      const receiptTalk = async () => {
        st.busy = true;
        shot("gate-cole-monitor");
        render();
        cue("gate.receipt.read");
        if (!(await cole(COLE.readReceipt, { hold: 1.25 }))) return;
        shot("gate-cole-watch");
        cue("gate.silence");
        await wait(tok, 700);
        if (tok.dead) return;
        if (!(await cole(COLE.longNight))) return;
        st.talk = [
          { id: "drive", en: ME.drive, ru: K.ruLine(ME.drive) },
          { id: "road", en: ME.road, ru: K.ruLine(ME.road) },
          { id: "forgot", en: ME.forgot, ru: K.ruLine(ME.forgot) }
        ];
        st.busy = false;
        render();
      };
      const answerTalk = async (i, viaVoice) => {
        if (st.busy || !st.talk) return;
        const o = st.talk[i];
        if (!o) return;
        st.busy = true;
        st.story = o.id;
        Phrases.detect(o.en);
        if (viaVoice) Juice.xp(8, $(".rc-me", host), "сказано вслух");
        render();
        if (!(await cole(o.id === "drive" ? COLE.replyDrive : o.id === "road" ? COLE.replyRoad : COLE.replyForgot))) return;
        st.talk = null;
        if (penalty(o.id === "forgot" ? 6 : o.id === "drive" ? 4 : 2, "чек с Шоссе 9 записан в журнал")) return;
        await think(TH.logged);
        if (tok.dead || finished) return;
        st.busy = false;
        afterMove();
      };

      const toTray = async (id) => {
        if (st.busy) return;
        st.where[id] = "tray";
        st.card = null;
        cue("gate.tray", { item: id });
        Sound.sfx("pop");
        render();
        // Положил в лоток, пока Коул стоял спиной: он обернётся и запишет.
        if (away()) { if (!ITEMS[id].must) st.queue.push(id); await wait(tok, 500); endAway(); return; }
        if (id === "receipt") { await receiptTalk(); return; }
        if (id === "blister") {
          st.busy = true;
          render();
          if (!(await cole(COLE.blister))) return;
          st.busy = false;
        }
        afterMove();
      };
      const toHand = (id) => {
        if (st.busy) return;
        st.where[id] = "hand";
        st.card = null;
        cue("gate.hold", { item: id });
        Sound.sfx("click");
        if (!st.heldOnce) { st.heldOnce = true; think(TH.hold); }
        afterMove();
      };
      const toBin = async (id) => {
        if (st.busy || st.where[id] !== "hand") return;
        if (away()) {
          st.busy = true;
          st.where[id] = "bin";
          cue("gate.bin.ok", { item: id });
          Sound.sfx("drawer");
          Juice.xp(10, $(".rc-me", host), "улика ушла");
          await Promise.race([think(TH.gone), wait(tok, 2400)]);
          if (tok.dead || finished) return;
          st.thought = "";
          st.busy = false;
          endAway();
          return;
        }
        if (!st.binWarned) {
          st.binWarned = true;
          cue("gate.bin.warn", { item: id });
          Sound.sfx("wrong");
          think(TH.binWarn);
          afterMove();
          return;
        }
        // Бросил на глазах у охранника.
        st.busy = true;
        st.where[id] = "tray";
        st.found.add(id);
        cue("gate.bin.caught", { item: id });
        shot("gate-cole-sus");
        render();
        if (!(await cole(COLE.caught))) return;
        if (penalty(18, "бросил вещь в урну на глазах у охраны")) return;
        shot("gate-cole-watch");
        if (id === "receipt") { await receiptTalk(); return; }
        if (!(await cole(COLE.blister))) return;
        st.busy = false;
        afterMove();
      };

      const openPocket = (pid) => {
        if (st.busy || st.card) return;
        const p = POCKETS.find((x) => x.id === pid);
        const left = p ? pocketLeft(p) : [];
        if (!left.length) return;
        st.card = left[0];
        st.cardPocket = p.ru;
        st.thought = "";
        cue("gate.pocket", { item: st.card });
        Sound.sfx("drawer");
        thinkAloud(ITEMS[st.card].thought);
        render();
      };

      // После каждого хода: подсказка по ситуации и контрольный вопрос Коула, когда карманы пусты.
      const afterMove = async () => {
        if (tok.dead || finished) return;
        render();
        if (allOpen() && !st.asked && !away() && !st.busy) {
          st.asked = true;
          st.busy = true;
          render();
          if (!(await cole(COLE.everything))) return;
          st.busy = false;
          render();
        }
      };

      const confirm = async (viaVoice) => {
        if (st.busy || !allOpen() || away()) return;
        st.busy = true;
        Phrases.detect(ME.everything);
        if (viaVoice) Juice.xp(8, $(".rc-me", host), "сказано вслух");
        st.hint = "";
        render();
        const hand = inHand();
        const must = hand.filter((id) => ITEMS[id].must);
        const hidden = hand.filter((id) => !ITEMS[id].must);
        if (must.length) {
          if (!(await cole(COLE.needMust))) return;
          must.forEach((id) => { st.where[id] = "tray"; });
          render();
        }
        if (hidden.length) {
          shot("gate-cole-sus");
          cue("gate.silence");
          if (!(await cole(COLE.openHands, { hold: 1.3 }))) return;
          hidden.forEach((id) => { st.where[id] = "tray"; st.found.add(id); });
          cue("gate.found");
          render();
          if (!(await cole(COLE.whatsThis))) return;
          if (penalty(16, "пытался пронести вещь мимо лотка")) return;
          shot("gate-cole-watch");
          if (hidden.includes("blister")) { if (!(await cole(COLE.blister))) return; }
          if (hidden.includes("receipt")) { await receiptTalk(); st.pendingOut = true; return; }
        }
        await leave();
      };

      const outcome = (id) => (st.where[id] === "bin" ? "ditched" : st.found.has(id) ? "found" : "logged");

      const leave = async () => {
        st.phase = "out";
        st.busy = true;
        st.talk = null;
        st.thought = "";
        const rc = outcome("receipt"), bl = outcome("blister");
        state.flags.rbReceipt = rc;
        state.flags.rbBlister = bl;
        state.flags.rbReceiptStory = st.story || "";
        Store.save();
        shot("gate-cole-ok");
        cue("gate.clear");
        render();
        if (!(await cole(COLE.clear))) return;
        cue("gate.silence");
        await wait(tok, 500);
        if (tok.dead) return;
        shot("gate-cole-watch", { push: "slow" });
        if (!(await cole(COLE.advice, { hold: 1.2 }))) return;
        Clues.add("coffeeReceipt", true);
        Clues.add("blisterEmpty", true);
        Clues.add(rc === "ditched" ? "receiptTrashed" : rc === "found" ? "receiptFound" : "receiptLogged");
        Notes.add({ kind: "item", src: "item", time: sc.time, text: `Пост охраны, 8 этаж. В карманах: пропуск L4, запертый телефон (пароль не помню), ключи, чек VOLT & BREW с Шоссе 9 (вт 01:15, два кофе, наличные) и пустой блистер без надписей. Чек: ${rc === "ditched" ? "в урне" : rc === "found" ? "найден у меня в руке" : "в журнале у Вэнса"}. Блистер: ${bl === "ditched" ? "в урне" : bl === "found" ? "найден у меня в руке" : "в журнале у Вэнса"}.` });
        const st1 = Mission.stats(1);
        st1.beats += 1; st1.need += 1;
        if (rc === "ditched") { st1.got += 1; st1.first += 1; }
        Store.save();
        st.busy = false;
        render();
      };

      const answerWrap = async (i, v) => {
        await answerTalk(i, v);
        if (st.pendingOut && !st.talk && !finished && !tok.dead) { st.pendingOut = false; await leave(); }
      };

      const curOptTexts = () => {
        if (st.busy) return [];
        if (st.talk) return st.talk.map((o) => o.en);
        if (st.phase !== "search") return [];
        if (away()) return [];
        const list = hiding().length ? sayLeft().map((o) => o.en) : [];
        if (allOpen()) list.push(ME.everything);
        return list;
      };
      const pickIndex = (i, viaVoice) => {
        if (st.talk) return answerWrap(i, viaVoice);
        if (away()) return null;
        const say = hiding().length ? sayLeft() : [];
        if (i < say.length) return sayTo(say[i].id, viaVoice);
        if (allOpen()) return confirm(viaVoice);
        return null;
      };
      vp = voicePick(tok, host, curOptTexts, pickIndex);

      const onKey = (e) => {
        if (tok.dead || finished || Game.paused || !$("#modal").hidden) return;
        const a = document.activeElement;
        if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
        if (/^[1-4]$/.test(e.key) && !st.card) { e.preventDefault(); pickIndex(Number(e.key) - 1, false); }
        else if (e.key === "Enter" && st.phase === "out" && !st.busy) { e.preventDefault(); done(); }
      };
      window.addEventListener("keydown", onKey);

      const done = async () => {
        if (finished) return;
        finished = true;
        cleanup();
        Voice.stop();
        Sound.sfx("click");
        // Доска «Я знаю / Он знает»: что из карманов дошло до Вэнса.
        if (RubiconPlay.board && !window.RUB_CLASSIC) { await RubiconPlay.board(tok, "gate"); if (tok.dead) return; }
        resolve();
      };

      host.onclick = (e) => {
        if (tok.dead || finished) return;
        if (e.target.closest(".w")) return;
        const act = e.target.closest("[data-act]");
        if (act) {
          const a = act.dataset.act;
          if (a === "tr") { st.tr = !st.tr; renderNpc(); }
          else if (a === "optTr") { st.optTr = !st.optTr; renderMe(); }
          else if (a === "again" && st.npcText && !st.speaking) Voice.say(st.npcText, { who: "guard" });
          else if (a === "slow" && st.npcText && !st.speaking) Voice.say(st.npcText, { who: "guard", rate: 0.8 });
          else if (a === "mic" && vp) { vp.toggle(); setTimeout(renderMe, 60); }
          else if (a === "confirm") confirm(false);
          else if (a === "waitBack" && !st.busy) endAway();
          else if (a === "enter") done();
          return;
        }
        const card = e.target.closest("[data-card]");
        if (card && st.card) { if (card.dataset.card === "tray") toTray(st.card); else toHand(st.card); return; }
        const pk = e.target.closest("[data-pocket]");
        if (pk) { openPocket(pk.dataset.pocket); return; }
        const tr = e.target.closest("[data-tray]");
        if (tr) { toTray(tr.dataset.tray); return; }
        const bin = e.target.closest("[data-bin]");
        if (bin) { toBin(bin.dataset.bin); return; }
        const opt = e.target.closest("[data-opt]");
        if (opt) pickIndex(Number(opt.dataset.opt), false);
      };

      render();
      (async () => {
        cue("gate.start");
        await wait(tok, 600);
        if (tok.dead) return;
        if (!(await cole(COLE.hello, { hold: 1.1 }))) return;
        think(TH.arrive);
        st.phase = "search";
        st.busy = false;
        render();
      })();
    });
  };

  // ───────── 7. Выход: коридор, камера и два слова из ночной записи ─────────
  // Игрок сам собирает английское название главы 2 из плиток. «Zone» — ловушка-калька: по-английски это blind spot.
  const SPOT_TILES = ["zone", "blind", "dark", "spot", "side"];
  const EXIT = {
    echo: E("vance", "The cameras saw nothing last night.", "Камеры прошлой ночью ничего не видели.", "эхо в голове героя: тише и суше, чем вживую"),
    t1: M("Семьдесят два удара. Машина мне поверила.", "выдох после кабинета, ещё не веря"),
    t2: M("Камеры ничего не видели. Значит, тот, кто вошёл, знал, куда они не смотрят.", "медленно, складывая в голове"),
    t3: M("Место, куда не смотрит камера. Слепая зона.", "тихо; на слове «слепая зона» — остановка"),
    t4: M("Мой собственный голос на ночной записи: «ищи слепую зону». Я говорил это себе.", "холодеет с каждым словом"),
    t5: M("Вэнс поручил мне найти призрака в его здании. Кажется, я знаю, где этот призрак проснулся сегодня утром.", "ровно, почти без выражения; последняя фраза главы")
  };

  RubiconPlay.exit = function (sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      let step = 0, busy = false, finished = false, solved = false, building = false, misses = 0, vp = null;
      const slots = [null, null];
      preload(["exit-corridor"]);
      cine(true);
      host.innerHTML = stageHTML("rc-exit", "exit-corridor", `
        <div class="rc-exit-lower">
          <p class="rc-exit-echo english" hidden></p>
          <p class="rc-exit-echo-ru" hidden></p>
          <p class="rc-exit-thought"></p>
          <div class="rc-exit-build" hidden></div>
          <p class="rc-exit-word" hidden><b class="english">blind spot</b><span>слепая зона</span></p>
          <button type="button" class="rc-cta rc-exit-next" data-act="next" hidden>Дальше</button>
        </div>
        <div class="rc-slam"><small>Глава 2</small><h1>Слепая зона</h1><em class="english">Blind Spot</em></div>`);
      const stage = $(".rc-stage", host);
      const thoughtEl = $(".rc-exit-thought", host);
      const nextBtn = $(".rc-exit-next", host);
      const buildEl = $(".rc-exit-build", host);
      const setThought = (t) => {
        thoughtEl.classList.remove("is-on", "is-ask");
        void thoughtEl.offsetWidth;
        thoughtEl.textContent = t;
        thoughtEl.classList.add("is-on");
        thinkAloud(t);
      };
      const cleanup = () => { if (vp) vp.stop(); window.removeEventListener("keydown", onKey); host.onclick = null; cine(false); };
      Game.onLeave(() => { cleanup(); Voice.stop(); });

      const slam = async () => {
        finished = true;
        nextBtn.hidden = true;
        Voice.stop();
        cue("exit.silence");
        await wait(tok, 900);
        if (tok.dead) return;
        stage.classList.add("is-slam");
        cue("exit.slam");
        Clues.add("blindSpot", true);
        Store.save();
        await wait(tok, 3400);
        if (tok.dead) return;
        cleanup();
        resolve();
      };

      const advance = async () => {
        if (busy || finished || tok.dead) return;
        busy = true;
        step += 1;
        nextBtn.hidden = true;
        if (step === 1) {
          setThought(EXIT.t1);
        } else if (step === 2) {
          const echo = $(".rc-exit-echo", host), echoRu = $(".rc-exit-echo-ru", host);
          thoughtEl.classList.remove("is-on");
          echo.innerHTML = enHTML(EXIT.echo);
          echoRu.textContent = K.ruLine(EXIT.echo);
          echo.hidden = false; echoRu.hidden = false;
          cue("exit.echo");
          await speak(tok, "vance", EXIT.echo);
          if (tok.dead) return;
          setThought(EXIT.t2);
        } else if (step === 3) {
          // Игрок сам называет это место по-английски: два слова из плиток.
          $(".rc-exit-echo", host).hidden = true;
          $(".rc-exit-echo-ru", host).hidden = true;
          setThought(EXIT.t3);
          building = true;
          buildEl.hidden = false;
          renderBuild();
          stage.classList.add("is-seek");
          cue("exit.seek");
          busy = false;
          return;
        } else if (step === 4) {
          setThought(EXIT.t4);
          cue("exit.whisper");
        } else if (step === 5) {
          setThought(EXIT.t5);
        } else {
          await slam();
          return;
        }
        await wait(tok, 900);
        if (tok.dead) return;
        nextBtn.hidden = false;
        nextBtn.textContent = step === 5 ? "Конец главы" : "Дальше";
        busy = false;
      };

      // ── два слова из плиток ──
      const buildNote = () => {
        if (!misses) return "";
        if (misses === 1) return "Не сходится. «Зона» здесь — не zone: по-английски говорят иначе.";
        return "Слепой — blind. А место, точка, пятно — spot.";
      };
      const renderBuild = (bad = false) => {
        const used = new Set(slots.filter(Boolean));
        buildEl.innerHTML = `<p class="rc-exit-ask">Как это называется по-английски? Собери из двух слов.</p>
          <div class="rc-exit-slots ${bad ? "is-bad" : ""}">${slots.map((w, i) => `<button type="button" class="rc-exit-slot ${w ? "is-full" : ""}" data-slot="${i}" ${w ? "" : "disabled"}>${w ? `<b class="english">${esc(w)}</b>` : "<i></i>"}</button>`).join("")}</div>
          <div class="rc-exit-tiles">${SPOT_TILES.map((w, i) => `<button type="button" class="rc-exit-tile english" data-tile="${i}" ${used.has(w) ? "disabled" : ""}>${esc(w)}</button>`).join("")}</div>
          ${buildNote() ? `<p class="rc-exit-note">${esc(buildNote())}</p>` : ""}
          ${vp && vp.ok ? `<button type="button" class="rc-ghost ${vp.live ? "is-live" : ""}" data-act="mic">${vp.live ? "Слушаю… нажми ещё раз" : "Или скажи вслух"}</button>` : ""}`;
      };
      const solve = async (viaVoice) => {
        if (solved || finished) return;
        solved = true;
        building = false;
        busy = true;
        slots[0] = "blind"; slots[1] = "spot";
        renderBuild();
        buildEl.classList.add("is-done");
        stage.classList.remove("is-seek");
        stage.classList.add("is-zoom");
        cue("exit.camera");
        Sound.sfx("stamp");
        Juice.xp(viaVoice ? 14 : 8, buildEl, viaVoice ? "сказано вслух" : "");
        await wait(tok, 900);
        if (tok.dead) return;
        buildEl.hidden = true;
        $(".rc-exit-word", host).hidden = false;
        await wait(tok, 900);
        if (tok.dead) return;
        nextBtn.hidden = false;
        busy = false;
      };
      const pickTile = async (i) => {
        if (!building || solved || busy) return;
        const w = SPOT_TILES[i];
        if (!w || slots.includes(w)) return;
        const at = slots.indexOf(null);
        if (at < 0) return;
        slots[at] = w;
        Sound.sfx("click");
        cue("exit.tile", { word: w });
        renderBuild();
        if (slots.includes(null)) return;
        if (slots[0] === "blind" && slots[1] === "spot") { solve(false); return; }
        // Не сошлось: показать, подсказать и вернуть плитки. Засветки за это нет.
        busy = true;
        misses += 1;
        Sound.sfx("wrong");
        cue("exit.miss", { words: slots.join(" ") });
        renderBuild(true);
        await wait(tok, 1100);
        if (tok.dead || solved) return;
        slots[0] = slots[1] = null;
        busy = false;
        renderBuild();
      };
      const clearSlot = (i) => {
        if (!building || solved || busy || !slots[i]) return;
        slots[i] = null;
        Sound.sfx("click");
        renderBuild();
      };
      vp = voicePick(tok, host, () => (building && !solved && !busy ? ["blind spot"] : []), () => solve(true));

      const onKey = (e) => {
        if (tok.dead || finished || Game.paused || !$("#modal").hidden) return;
        if (building) { if (/^[1-5]$/.test(e.key)) { e.preventDefault(); pickTile(Number(e.key) - 1); } else if (e.key === "Backspace") { e.preventDefault(); clearSlot(slots[1] ? 1 : 0); } return; }
        if (e.key === "Enter" || e.code === "Space") { e.preventDefault(); if (!nextBtn.hidden) advance(); }
      };
      window.addEventListener("keydown", onKey);
      host.onclick = (e) => {
        if (tok.dead || e.target.closest(".w")) return;
        const tile = e.target.closest("[data-tile]");
        if (tile) { pickTile(Number(tile.dataset.tile)); return; }
        const slot = e.target.closest("[data-slot]");
        if (slot) { clearSlot(Number(slot.dataset.slot)); return; }
        const a = e.target.closest("[data-act]");
        if (!a) return;
        if (a.dataset.act === "mic" && vp) { vp.toggle(); setTimeout(() => { if (building) renderBuild(); }, 60); }
        else if (a.dataset.act === "next") advance();
      };

      (async () => {
        cue("exit.start");
        await wait(tok, 900);
        if (tok.dead) return;
        advance();
      })();
    });
  };

  // ───────── 8. Тизер главы 2 и след игрока в главе 1 ─────────
  const NEXT_THOUGHT = M("Под этими стеклянными этажами есть место, которого нет ни на одной записи. И, кажется, я там уже был.", "тизер следующей главы: спокойно, с обещанием");

  RubiconPlay.next = function () {
    return new Promise(() => {
      const host = $("#scene");
      const f = state.flags || {};
      const row = (label, value, total, tone) => `<li class="${tone || ""}"><span>${esc(label)}</span><b>${esc(value)}</b><em>${total > 1 ? `ещё ${total - 1} ${total - 1 === 1 ? "исход" : "исхода"}` : ""}</em></li>`;
      const receipt = f.rbReceipt === "ditched" ? ["ушёл в урну, Вэнс о нём не знает", "ok"] : f.rbReceipt === "found" ? ["найден у тебя в руке", "bad"] : ["лежит в журнале у Вэнса", "warn"];
      const blister = f.rbBlister === "ditched" ? ["ушёл в урну", "ok"] : f.rbBlister === "found" ? ["найден у тебя в руке", "bad"] : ["записан в журнал", "warn"];
      const coffee = f.rbCoffee === "black" ? ["«чёрный, без сахара» — ты его поправил", "ok"] : f.rbCoffee === "cream" ? ["согласился на сливки и сахар", "bad"] : ["отказался от кофе", "warn"];
      const file = f.rbFile === "fixed" ? ["нашёл чужой город и исправил", "ok"] : ["подписал с чужим городом", "bad"];
      const reflex = f.rbReflex === "clean" ? ["«не расслышал» — и пульс не выдал", "ok"] : f.rbReflex === "spike" ? ["«не расслышал», но пульс выдал", "warn"] : f.rbReflex === "caught" ? ["посмотрел на шнурок", "bad"] : f.rbReflex === "heard" ? ["узнал язык на слух", "warn"] : ["не понадобилась: ты сам заговорил по-русски", "bad"];
      const lang = f.rbLang === "deny" ? ["«только английский» — под датчиком", "warn"] : f.rbLang === "fluent" ? ["заговорил по-русски без акцента", "bad"] : ["«немного русского, из кино»", "warn"];
      const verdict = f.rbPolyFlagged ? ["допуск оставлен, но Вэнс тебе не верит", "bad"] : ["Вэнс считает тебя единственным чистым", "ok"];
      cue("next.start");
      host.innerHTML = stageHTML("rc-next", "teaser-b1", `
        <div class="rc-next-lower">
          <div class="rc-next-head">
            <small>Далее · Глава 2</small>
            <h1>Слепая зона</h1>
            <p>Сервисный уровень B1. Между двумя камерами есть участок коридора, которого нет ни на одной записи.</p>
            <p class="rc-thought">${esc(NEXT_THOUGHT)}</p>
          </div>
          <div class="rc-next-trail">
            <span class="rc-sub">Твой след в главе 1</span>
            <ul>
              ${row("Чек с Шоссе 9", receipt[0], 3, receipt[1])}
              ${row("Пустой блистер", blister[0], 3, blister[1])}
              ${Array.isArray(f.rbPolyTrail) ? f.rbPolyTrail.map((r) => row(r[0], r[1], 0, r[2])).join("") : `
              ${row("Кофе у Вэнса", coffee[0], 3, coffee[1])}
              ${row("Анкета", file[0], 2, file[1])}
              ${row("Языки", lang[0], 3, lang[1])}
              ${row("Фраза по-русски", reflex[0], 4, reflex[1])}`}
              ${row("Итог полиграфа", verdict[0], 2, verdict[1])}
            </ul>
            <div class="rc-next-acts">
              <button type="button" class="rc-cta" data-act="replay">Пройти главу иначе</button>
              <button type="button" class="rc-ghost" data-act="menu">В главное меню</button>
            </div>
            <p class="rc-muted">Глава 2 в работе. Твои решения из первой главы в неё перейдут.</p>
          </div>
        </div>`);
      Game.onLeave(() => Voice.stop());
      thinkAloud(NEXT_THOUGHT);
      host.onclick = (e) => {
        const a = e.target.closest("[data-act]");
        if (!a) return;
        Voice.stop();
        Sound.sfx("click");
        host.onclick = null;
        if (a.dataset.act === "replay") Kit.replayMission(1);
        else Game.title("rubicon");
      };
    });
  };
})();
