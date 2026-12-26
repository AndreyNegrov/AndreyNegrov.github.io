// Глава 1 «Чужой голос»: пересобранная первая половина. ВЫКЛЮЧЕНА ПО УМОЛЧАНИЮ.
// Игроку эти версии не понравились (сцены стали хуже прежних, кадры во весь экран выглядят типовыми),
// поэтому в игре идут прежние сцены из js/rubicon.js. Здесь всё оставлено как запас и включается
// только адресом с ?fresh=1:
//   0. холодное открытие, в которое играют (палец на датчик → вопрос → Yes / No);
//   1. палата «Пока звонит» (функция ward) — не подключена даже в этом режиме, идёт прежняя палата;
//   2. врач «Отчёт пишется при тебе»: проверка памяти и пометка, которую можно оспорить;
//   3. планшет «Он уже отправляет»: здесь только его тексты (RubiconPlay.tab), сама сцена — в js/rubicon.js;
//   4. лифт: четыре этажа — четыре разных действия;
//   доска «Я знаю / Он знает» между сценами.
// Подключается после js/rubicon-ch1.js и до js/packs.js.
//
// Звук: новых звуков здесь нет. Все точки для звукорежиссуры отмечены RubCue(name, data),
// их список и смысл — в story/05-zvuk-glava1-tz.txt.

(() => {
  if (typeof RubiconPlay === "undefined" || !window.RubKit || !window.RubStage) return;
  const { K, ART, V, cue, E, P, M, wait, speak, thinkAloud, preload, cine, stageHTML, shots, pulseTrace, voicePick, npcHTML, optHTML, toTop } = RubStage;

  const slow = () => (level().sus < 1 ? 1.3 : 1);
  const fastK = () => Math.max(1, Number(window.RUB_FAST) || 1);
  const glossOpen = () => { const g = $("#gloss"); return !!g && g.hidden === false; };
  const finePointer = () => matchMedia("(pointer: fine)").matches;

  // Слова, которых не было в общем словаре (в том числе с экрана планшета).
  Object.assign(K.glossary, {
    active: "активен, действует", anymore: "больше (не)", audit: "проверка, контроль", "audit log": "журнал проверок", believes: "верит",
    "board's": "доска (board is — «доска…»)", d: "Д. (первая буква имени)", o: "О (первая группа крови)", face: "лицо", few: "несколько, немного",
    "a few": "несколько", full: "полный", "full check": "полная проверка", happens: "случается, происходит", paused: "приостановлено",
    possible: "возможный", possibly: "возможно", smells: "пахнет", suppose: "полагаю, пожалуй", twelve: "двенадцать", wife: "жена",
    words: "слова", wow: "ух ты, ничего себе", sending: "отправляется", queued: "стоит в очереди", network: "сеть", "no network": "нет сети",
    "airplane mode": "авиарежим", nightmare: "кошмар, страшный сон", override: "обход защиты, служебный доступ", recorded: "записано", erased: "стёрто"
  });
  Object.assign(K.glossary, {
    "how's the head": "как голова", "full name": "полное имя", "sign you out": "выписать тебя", "memory check": "проверка памяти",
    "road barrier": "дорожное ограждение", concussion: "сотрясение", "mild concussion": "лёгкое сотрясение", "nothing broken": "ничего не сломано",
    "one-forty": "час сорок (01:40)", "around one-forty": "около часа сорока", "three-fourteen": "три четырнадцать (03:14)",
    medbay: "медблок", "rubicon medbay": "медблок Rubicon", "some hospital": "какая-то больница", "columbus general": "Центральная больница Колумбуса",
    tuesday: "вторник", monday: "понедельник", wednesday: "среда", "today": "сегодня", discharge: "выписка", diet: "диета, питание", regular: "обычный",
    admitted: "поступил (в больницу)", allergies: "аллергии", none: "нет, отсутствуют", "blood type": "группа крови", "quiet please": "просьба соблюдать тишину",
    "push to open": "толкните, чтобы открыть", "emergency contact": "кому звонить в экстренном случае", blank: "пустой, не заполнен",
    "i live alone": "я живу один", "no one": "никто", "call my office": "позвоните мне на работу", "call my wife": "позвоните моей жене",
    "deep breath": "глубокий вдох", "let it out": "выдохни", slowly: "медленно", "a bit fast": "немного частит", trick: "приём, фокус",
    fluent: "свободный, беглый (о языке)", "fluent russian": "свободный русский", "a few": "несколько", "a few russian words": "несколько русских слов",
    "about five minutes": "около пяти минут", "seemed to be": "похоже, что", "seemed to be talking to someone": "похоже, с кем-то разговаривал",
    "talking to someone": "разговаривал с кем-то", nightmare: "кошмар", "possibly had a nightmare": "возможно, приснился кошмар", "bad dream": "плохой сон",
    flag: "пометка; пометить", "night recording": "ночная запись", "on tape": "на записи", stamp: "печать", "front desk": "стойка регистрации",
    "give me a minute": "дайте мне минуту", queue: "очередь", "in the queue": "в очереди", printer: "принтер", "last name first": "сначала фамилия",
    "you're alive": "ты живой", totalled: "разбил вдребезги (машину)", "totalled the car": "разбил машину вдребезги", shirt: "рубашка",
    "earth to alex": "Земля вызывает Алекса (шутка: «ты где витаешь?»)", "hey, man": "привет, чувак", "who are you": "кто ты",
    "no joke": "не шутка", desk: "рабочий стол", "next to mine": "рядом с моим", "test server": "тестовый сервер", "from inside": "изнутри",
    "break-in": "взлом, проникновение", "one of us": "один из нас", "no way": "да ладно! не может быть", "wait, what": "погоди, что?", right: "ну да; верно",
    "in a ditch": "в кювете", ditch: "кювет, канава", "eight sharp": "ровно в восемь", sharp: "ровно (о времени)", "badges out": "отметили пропуска на выход",
    "standing right next to me": "стоял прямо рядом со мной", "pulled core access": "снял допуск к Ядру", "core access": "допуск к Ядру", leads: "ведущие (инженеры)",
    "me included": "меня в том числе", "clean record": "чистый послужной список", yell: "кричать", "goes quiet": "замолкает", "he just goes quiet": "он просто замолкает",
    shouts: "кричит", "in trouble": "в беде", "fill the silence": "заполнять тишину", "that leaves you": "остаёшься ты", "last lead": "последний ведущий",
    "not here": "не здесь", "how about this rain": "как вам этот дождь", "third day in a row": "третий день подряд", "in a row": "подряд",
    "wet dog": "мокрая псина", "have a good one": "хорошего дня", "my floor": "мой этаж", "one thing": "одно дело; ещё кое-что",
    "going straight home": "едешь сразу домой", "straight home": "сразу домой", "i went for a drive": "я поехал прокатиться", "i hit my head": "я ударился головой",
    "checks everybody twice": "всех проверяет дважды", twice: "дважды", "on the desk": "на посту", "every line": "каждую строчку", upstairs: "наверху",
    "you with me": "ты меня слушаешь?", "zombie mode": "режим зомби", "send a nurse": "отправить медсестру", nurse: "медсестра",
    "that's a new one": "что-то новенькое", "what was that": "что это было", "it hurts a little": "немного болит", "forty miles": "сорок миль (около 65 км)",
    "company clinic": "клиника компании", "you lost a night": "ты потерял одну ночь", "not yet": "ещё нет", "close enough": "почти верно, сойдёт",
    "reading your own wristband": "читаешь собственный браслет", wristband: "браслет на запястье", "won't answer for you": "за тебя не ответит",
    "in case you're wondering": "если тебе интересно", "ninety-six": "девяносто шесть (96)", eighty: "восемьдесят (80)", "lying in bed": "лёжа в постели",
    "your file says": "в твоём деле сказано", "put down": "записать", "old movies": "старые фильмы", "i write what the file says": "я пишу то, что в файле",
    "is there something on it": "на ней что-то есть?", "everything goes to": "всё уходит к", "watch me type": "смотри, как я печатаю", "stop me": "останови меня",
    "if i get it wrong": "если я ошибусь", "fair enough": "справедливо, ладно", "at three in the morning": "в три часа ночи", "i'll leave that in": "это я оставлю",
    "goes up to": "уходит наверх к", "out cold": "без сознания", "no pressure": "никакого давления (ирония)"
  });

  // Отсчёт, который стоит на паузе, пока открыт перевод слова, идёт реплика или игра на паузе.
  function countdown(tok, ms, onTick, hold) {
    const total = Math.max(200, ms / fastK());
    let left = total, last = performance.now(), raf = 0, done = false, res = null;
    const promise = new Promise((r) => { res = r; });
    const step = (now) => {
      if (done) return;
      if (tok.dead) { done = true; res("dead"); return; }
      const dt = Math.min(120, now - last);
      last = now;
      if (!Game.paused && !glossOpen() && !(hold && hold())) left -= dt;
      if (onTick) onTick(Math.max(0, left) / total, Math.max(0, left));
      if (left <= 0) { done = true; res("timeout"); return; }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return {
      promise,
      get done() { return done; },
      stop(v) { if (done) return; done = true; cancelAnimationFrame(raf); res(v || "stop"); }
    };
  }

  // Кольцо «удерживай»: один и тот же жест на датчике, на вдохе и на взгляде украдкой.
  const RING_C = 2 * Math.PI * 34;
  const ringHTML = (attr, txt, zone) => `<button type="button" class="rc-lung" ${attr} aria-label="${esc(txt)}">
      <svg viewBox="0 0 80 80" aria-hidden="true"><circle class="rc-ring-bg" cx="40" cy="40" r="34"></circle>${zone ? `<circle class="rc-ring-zone" cx="40" cy="40" r="34"></circle>` : ""}<circle class="rc-ring-fill" cx="40" cy="40" r="34"></circle></svg>
      <span class="rc-lung-txt">${esc(txt)}</span></button>`;
  const setRing = (root, k) => { const rf = root && $(".rc-ring-fill", root); if (rf) rf.style.strokeDashoffset = String(RING_C * (1 - clamp(k, 0, 1))); };

  // Удержание: мышь, палец или клавиша. Возвращает снятие обработчиков.
  function bindHold(host, sel, keys, onDown, onUp) {
    const down = (e) => { if (e.target.closest(sel)) { e.preventDefault(); onDown(); } };
    const up = () => onUp();
    const menu = (e) => { if (e.target.closest(sel)) e.preventDefault(); };
    const kd = (e) => {
      if (Game.paused || !$("#modal").hidden) return;
      if (keys.includes(e.code)) { e.preventDefault(); if (!e.repeat) onDown(); }
    };
    const ku = (e) => { if (keys.includes(e.code)) { e.preventDefault(); onUp(); } };
    host.addEventListener("pointerdown", down);
    host.addEventListener("contextmenu", menu);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("contextmenu", menu);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }

  // Карточка «Кто я»: что герой успел узнать о себе в палате.
  const WHO = {
    name: { slot: "Имя", q: "Как меня зовут?", val: "Alex Frost", ru: "Алекс Фрост" },
    place: { slot: "Где я", q: "Где я нахожусь?", val: "Rubicon MedBay", ru: "медблок Rubicon" },
    day: { slot: "День", q: "Какой сегодня день?", val: "Tuesday", ru: "вторник" }
  };
  const whoHTML = (facts, fresh, o = {}) => `<div class="rc-who ${o.rows ? "is-chart" : ""}"><span class="rc-sub">${o.title || "Кто я"}</span>
      ${Object.keys(WHO).map((id) => `<p class="${facts[id] ? "is-got" : ""} ${fresh === id ? "is-new" : ""}"><em>${(o.slots && o.slots[id]) || WHO[id].slot}</em>${facts[id] ? `<b class="english">${enHTML(WHO[id].val)}</b>` : `<i>не знаю</i>`}</p>`).join("")}
      ${(o.rows || []).map((r) => `<p class="is-got"><em>${r[0]}</em><b class="english">${enHTML(r[1])}</b></p>`).join("")}
    </div>`;
  // После прежней палаты герой ничего о себе не искал: имя, место и день он читает в карте пациента,
  // которая открыта на экране видеовызова (как в прежней версии осмотра).
  const CHART = { title: "Карта пациента · на экране", slots: { name: "Пациент", place: "Клиника", day: "Сегодня" }, rows: [["Поступил", "Tue 02:05 AM"]] };

  // ───────── 0. Холодное открытие: палец на датчик, один вопрос, один ответ ─────────
  const COLD = {
    ask: E("vance", "Is your name Alex Frost?", "Вас зовут Алекс Фрост?", "первый раз — буднично, как пункт анкеты; он смотрит не на тебя, а на экран")
  };
  const YES = P("Yes.", "Да.");
  const NO = P("No.", "Нет.");

  function cold(sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      let bpm = 92, target = 92, done = false, skipping = false, trace = null, iv = 0, unhold = null, raf = 0;
      let sensorOn = false, holding = false, holdT0 = 0, holdRes = null, ynRes = null, cd = null;
      preload(["poly-hand", "poly-vance-cold", "poly-vance-eyes"]);
      cine(true);
      host.innerHTML = stageHTML("rc-cold", "poly-hand", `
        <div class="rc-cold-black is-on"></div>
        <p class="rc-cold-stamp">Вторник · 09:04 · Rubicon, служба безопасности</p>
        <div class="rc-cold-mon"><canvas class="rc-trace"></canvas><div class="rc-bpm-box"><b class="rc-bpm">--</b><small>BPM</small></div></div>
        <div class="rc-cold-cap"><p class="rc-cold-en english"></p><p class="rc-cold-ru"></p></div>
        <div class="rc-cold-hold">
          ${ringHTML("data-hold", "Датчик")}
          <div class="rc-breath-txt"><b>Положи палец на датчик и держи</b><span>${finePointer() ? "Зажми круг мышью или держи пробел." : "Прижми круг пальцем и не отпускай."}</span></div>
        </div>
        <div class="rc-cold-yn">
          <div class="rc-timer"><i class="rc-timer-fill"></i></div>
          <div class="rc-yn">
            <button type="button" class="rc-yn-btn" data-yn="yes"><b class="english">${esc(YES)}</b><small>1 · да</small></button>
            <button type="button" class="rc-yn-btn" data-yn="no"><b class="english">${esc(NO)}</b><small>2 · нет</small></button>
          </div>
        </div>
        <div class="rc-cold-title"><span>Часом ранее</span></div>
        <button type="button" class="rc-skip" data-act="skip">Пропустить</button>`);
      const shot = shots(host, "poly-hand");
      const el = (s) => $(s, host);
      const bpmEl = el(".rc-bpm");
      trace = pulseTrace(el(".rc-trace"), () => bpm, { flat: () => !sensorOn, onBeat: (b) => { if (!done) cue("pulse.beat", { bpm: Math.round(b), scene: "cold" }); } });
      iv = setInterval(() => {
        bpm += (target - bpm) * (target > 125 ? 0.3 : 0.09);
        if (bpmEl && sensorOn) { bpmEl.textContent = String(Math.round(bpm)); bpmEl.classList.toggle("is-red", bpm > 110); }
      }, 90);

      const cleanup = () => {
        clearInterval(iv);
        cancelAnimationFrame(raf);
        if (trace) trace.stop();
        if (unhold) unhold();
        if (cd) cd.stop();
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
      const skip = () => {
        if (done) return;
        skipping = true;
        if (holdRes) { const r = holdRes; holdRes = null; r(); }
        if (ynRes) { const r = ynRes; ynRes = null; r(""); }
        finish();
      };
      const answer = (a) => { if (ynRes) { const r = ynRes; ynRes = null; r(a); } };
      const onKey = (e) => {
        if (tok.dead || done || Game.paused || !$("#modal").hidden) return;
        if (!ynRes) return;
        const k = e.key.toLowerCase();
        if (k === "1" || k === "y" || k === "н" || e.key === "ArrowLeft") { e.preventDefault(); answer("yes"); }
        else if (k === "2" || k === "n" || k === "т" || e.key === "ArrowRight") { e.preventDefault(); answer("no"); }
      };
      window.addEventListener("keydown", onKey);
      host.onclick = (e) => {
        if (e.target.closest("[data-act='skip']")) { skip(); return; }
        const yn = e.target.closest("[data-yn]");
        if (yn) answer(yn.dataset.yn);
      };
      Game.onLeave(() => { cleanup(); Voice.stop(); });

      // Палец на датчике: кольцо заполняется, пока держишь.
      const HOLD_MS = 950;
      unhold = bindHold(host, "[data-hold]", ["Space", "KeyB"], () => {
        if (!holdRes || holding) return;
        holding = true;
        holdT0 = performance.now();
        cue("cold.hold.start");
      }, () => {
        if (!holding) return;
        holding = false;
        if (holdRes) { setRing(host, 0); cue("cold.hold.drop"); }
      });
      const holdLoop = () => {
        if (done || tok.dead) return;
        const lung = el(".rc-cold-hold .rc-lung");
        if (holding && holdRes) {
          const k = (performance.now() - holdT0) / (HOLD_MS / fastK());
          setRing(host, k);
          if (lung) lung.classList.add("is-hold");
          if (k >= 1) { holding = false; const r = holdRes; holdRes = null; r(); }
        } else if (lung) lung.classList.remove("is-hold");
        raf = requestAnimationFrame(holdLoop);
      };

      (async () => {
        cue("cold.start");
        const live = () => !tok.dead && !skipping && !done;
        await wait(tok, 500);
        if (!live()) return;
        el(".rc-cold-black").classList.remove("is-on");
        el(".rc-cold-stamp").classList.add("is-on");
        el(".rc-cold-mon").classList.add("is-on");
        await wait(tok, 900);
        if (!live()) return;
        el(".rc-cold-hold").classList.add("is-on");
        raf = requestAnimationFrame(holdLoop);
        await new Promise((r) => { holdRes = r; });
        if (!live()) return;
        // Датчик поймал пульс.
        sensorOn = true;
        target = 101;
        cue("cold.sensor");
        Sound.sfx("tick");
        el(".rc-cold-hold").classList.remove("is-on");
        await wait(tok, 1500);
        if (!live()) return;
        shot("poly-vance-cold", { push: "slow" });
        el(".rc-cold-en").innerHTML = enHTML(COLD.ask);
        el(".rc-cold-ru").textContent = K.ruLine(COLD.ask);
        el(".rc-cold-cap").classList.add("is-on");
        target = 114;
        await speak(tok, "vance", COLD.ask, { hold: 1.1 });
        if (!live()) return;
        // Ответ. Пока молчишь, пульс ползёт вверх.
        el(".rc-cold-yn").classList.add("is-on");
        cue("cold.wait");
        target = 124;
        const fill = el(".rc-timer-fill");
        cd = countdown(tok, 6500 * slow(), (k) => { if (fill) fill.style.width = (k * 100) + "%"; });
        cd.promise.then((v) => { if (v === "timeout") answer("silent"); });
        const a = await new Promise((r) => { ynRes = r; });
        if (cd) cd.stop();
        if (!live()) return;
        state.flags.rbColdAnswer = a;
        const btn = a === "silent" ? null : el(`[data-yn="${a}"]`);
        if (btn) btn.classList.add("is-picked");
        el(".rc-cold-yn").classList.add("is-locked");
        cue("cold.answer", { answer: a });
        target = 131;
        cue("cold.spike");
        shot("poly-vance-eyes", { push: "slow" });
        el(".rc-cold-cap").classList.remove("is-on");
        await wait(tok, 1500);
        if (!live()) return;
        finish();
      })();
    });
  }

  // ───────── 1. Палата «Пока звонит» ─────────
  const HELLO = P("Hello?", "Алло?");
  const WARD_T = {
    jacket: M("Куртка мокрая насквозь. Моя?", "вполголоса, самому себе"),
    mon: M("Девяносто шесть. Это моё сердце так колотится.", "ровно, с удивлением")
  };
  const CARDS = {
    band: {
      fact: "name", kind: "band", kicker: "Браслет на правой руке",
      rows: [
        { en: "FROST, ALEX", ok: true },
        { en: "BLOOD TYPE: O+", no: "Это группа крови." },
        { en: "ADMITTED TUE 02:05 AM", no: "Это когда меня сюда привезли: вторник, 02:05 ночи." },
        { en: "ROOM 204", no: "Это номер палаты." }
      ]
    },
    board: {
      fact: "day", kind: "wall", kicker: "Доска на стене",
      rows: [
        { en: "DOCTOR: D. MILLER", no: "Это имя врача." },
        { en: "TODAY: TUESDAY", ok: true },
        { en: "DISCHARGE: 08:30 AM", no: "Это время выписки." },
        { en: "DIET: REGULAR", no: "Это про еду." }
      ]
    },
    door: {
      fact: "place", kind: "glass", kicker: "Табличка на стекле двери. Видна с изнанки", mirror: true,
      rows: [
        { en: "QUIET PLEASE", no: "Это просьба не шуметь." },
        { en: "RUBICON MEDBAY · ROOM 204", ok: true },
        { en: "PUSH TO OPEN", no: "Это про дверь." }
      ]
    }
  };
  const VIEWS = {
    left: { art: "wk-left", name: "слева", spots: [{ id: "board", x: 0.766, y: 0.404, label: "Доска", key: true }, { id: "jacket", x: 0.253, y: 0.7, label: "Куртка" }] },
    center: { art: "wk-center", name: "прямо", spots: [{ id: "call", x: 0.524, y: 0.318, label: "Ответить на вызов", key: true, call: true }, { id: "band", x: 0.765, y: 0.835, label: "Браслет", key: true }] },
    right: { art: "wk-right", name: "справа", spots: [{ id: "door", x: 0.356, y: 0.39, label: "Дверь", key: true }, { id: "mon", x: 0.718, y: 0.49, label: "Монитор", key: true }] }
  };
  const ORDER = ["left", "center", "right"];
  const IMG_W = 1344, IMG_H = 768;
  const RINGS = 5;

  function ward(sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const facts = { name: false, place: false, day: false };
      const st = { view: "center", open: false, card: null, flipped: false, note: "", noteRow: -1, thought: "", answering: false, showHello: false, ring: 1, ringK: 1, seen: new Set(), fresh: "" };
      let finished = false, stopRing = null, cd = null, helloT = 0, swipeX = null;
      preload(["wk-center", "wk-left", "wk-right", "doc-look"]);
      host.innerHTML = stageHTML("rc-ward", "wk-center", `
        <div class="rc-spots"></div>
        <button type="button" class="rc-turn is-l" data-turn="-1" aria-label="Посмотреть налево"><b>‹</b><span>налево</span></button>
        <button type="button" class="rc-turn is-r" data-turn="1" aria-label="Посмотреть направо"><b>›</b><span>направо</span></button>
        <div class="rc-lid is-t"></div><div class="rc-lid is-b"></div>
        <button type="button" class="rc-open" data-act="open"><b>Открыть глаза</b><span>где-то рядом звонит планшет</span></button>
        <div class="rc-wardui">
          <div class="rc-ringbox"></div>
          <div class="rc-whobox"></div>
          <div class="rc-wardbar"></div>
        </div>
        <div class="rc-over"></div>
        <div class="rc-answer"></div>`);
      const img = $(".rc-shot.is-on", host);
      img.classList.add("rc-snap");
      const el = (s) => $(s, host);

      // Картинка заполняет кадр с обрезкой: считаем, где на экране оказались вещи.
      const layout = () => {
        const fr = el(".rc-frame");
        if (!fr) return;
        const W = fr.clientWidth, H = fr.clientHeight;
        const scale = Math.max(W / IMG_W, H / IMG_H);
        const dw = IMG_W * scale, dh = IMG_H * scale;
        const frac = Math.min(1, W / dw);
        const v = VIEWS[st.view];
        let start = 0;
        if (frac < 1) {
          const span = (arr) => [Math.min(...arr) - 0.1, Math.max(...arr) + 0.1];
          let [a, b] = span(v.spots.map((s) => s.x));
          if (b - a > frac) [a, b] = span(v.spots.filter((s) => s.key).map((s) => s.x));
          start = clamp((a + b) / 2 - frac / 2, 0, 1 - frac);
        }
        img.style.objectPosition = `${frac < 1 ? (start / (1 - frac)) * 100 : 50}% 50%`;
        const ox = -start * dw, oy = (H - dh) / 2;
        $$(".rc-spot", host).forEach((b) => {
          const s = v.spots.find((x) => x.id === b.dataset.spot);
          if (!s) return;
          const x = ox + s.x * dw, y = oy + s.y * dh;
          b.style.left = x + "px";
          b.style.top = y + "px";
          b.hidden = x < 26 || x > W - 26 || y < 30 || y > H - 12;
          b.classList.toggle("is-flip", x > W * 0.62);
        });
      };

      const spotDone = (id) => (CARDS[id] ? facts[CARDS[id].fact] : st.seen.has(id));
      const renderSpots = () => {
        const v = VIEWS[st.view];
        el(".rc-spots").innerHTML = st.open ? v.spots.map((s) => `<button type="button" class="rc-spot ${s.call ? "is-call" : ""} ${spotDone(s.id) ? "is-done" : ""}" data-spot="${s.id}"><i></i><span>${esc(s.label)}</span></button>`).join("") : "";
        const i = ORDER.indexOf(st.view);
        el(".rc-turn.is-l").hidden = !st.open || i === 0;
        el(".rc-turn.is-r").hidden = !st.open || i === ORDER.length - 1;
        layout();
      };
      const renderRing = () => {
        el(".rc-ringbox").innerHTML = `<div class="rc-ringcall ${st.ring >= RINGS ? "is-last" : ""}">
            <span class="rc-sub">Входящий видеовызов</span>
            <b class="english">Dr. D. Miller</b>
            <div class="rc-pips">${Array.from({ length: RINGS }, (_, i) => `<i class="${i + 1 < st.ring ? "is-out" : i + 1 === st.ring ? "is-now" : ""}"><u style="width:${i + 1 === st.ring ? Math.round(st.ringK * 100) : i + 1 < st.ring ? 0 : 100}%"></u></i>`).join("")}</div>
            <em>${st.ring >= RINGS ? "последний гудок" : `гудок ${st.ring} из ${RINGS}`}</em>
          </div>`;
      };
      const renderWho = () => { el(".rc-whobox").innerHTML = whoHTML(facts, st.fresh); };
      const renderBar = () => {
        const got = Object.values(facts).filter(Boolean).length;
        el(".rc-wardbar").innerHTML = st.thought
          ? `<p class="rc-thought">${esc(st.thought)}</p>`
          : st.open ? `<p class="rc-hint">${got >= 3
            ? "Имя, место и день — есть. Отвечай на вызов: планшет прямо перед тобой."
            : `Осмотрись: ${finePointer() ? "стрелки ← → или кнопки по краям" : "кнопки по краям или смахни кадр"}. Найди, кто ты, где ты и какой сегодня день — врач спросит.`}</p>` : "";
      };
      const renderCard = () => {
        const o = el(".rc-over");
        if (!st.card) { o.innerHTML = ""; o.classList.remove("is-on"); return; }
        const c = CARDS[st.card];
        const locked = c.mirror && !st.flipped;
        o.classList.add("is-on");
        o.innerHTML = `<article class="rc-card rc-look">
            <div class="rc-card-body">
              <p class="rc-card-kicker">${esc(c.kicker)}</p>
              <h3>${esc(WHO[c.fact].q)}</h3>
              <div class="rc-obj rc-obj-${c.kind} ${locked ? "is-mirror" : ""}">
                ${c.rows.map((r, i) => `<div class="rc-fact ${st.noteRow === i ? "is-no" : ""}" data-fact="${i}" role="button" tabindex="0">
                  <span class="english">${enHTML(r.en)}</span><span class="rc-opt-go" title="Запомнить эту строку">▶</span></div>`).join("")}
              </div>
              ${locked ? `<button type="button" class="rc-btn" data-act="flip">Прочитать с изнанки<small>буквы видны зеркально — переверни в уме</small></button>` : ""}
              ${st.note ? `<p class="rc-hint">${esc(st.note)}</p>` : ""}
              <div class="rc-foot"><span class="rc-tip">${locked ? "" : "Слово — перевод. Стрелка — запомнить строку."}</span><button type="button" class="rc-ghost" data-act="close">Закрыть</button></div>
            </div>
          </article>`;
      };
      const renderAnswer = () => {
        const a = el(".rc-answer");
        if (!st.answering) { a.innerHTML = ""; a.classList.remove("is-on"); return; }
        a.classList.add("is-on");
        a.innerHTML = `<span class="rc-sub">Ответить</span>
          <div class="rc-yn">
            <button type="button" class="rc-yn-btn is-ru" data-hello="ru"><b>Алло?</b><small>1</small></button>
            ${st.showHello ? `<button type="button" class="rc-yn-btn is-in" data-hello="en"><b class="english">${esc(HELLO)}</b><small>2</small></button>` : `<span class="rc-yn-gap"></span>`}
          </div>
          <button type="button" class="rc-ghost" data-act="later">Ещё не отвечать</button>`;
      };
      const render = () => { renderSpots(); renderRing(); renderWho(); renderBar(); renderCard(); renderAnswer(); };

      const cleanup = () => {
        if (cd) cd.stop();
        clearTimeout(helloT);
        if (stopRing) { stopRing(); stopRing = null; }
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", layout);
        host.onclick = null;
        host.onpointerdown = null;
        host.onpointerup = null;
      };
      Game.onLeave(() => { cleanup(); Voice.stop(); });

      const finalize = (how) => {
        if (finished) return;
        finished = true;
        cleanup();
        Voice.stop();
        Sound.sfx("callpick");
        Sound.setAmbience(null);
        const f = state.flags;
        f.rbFacts = { ...facts };
        f.rbAlloSlip = how === "ru";
        f.rbLateAnswer = how === "auto";
        cue("wake.answer", { how });
        if (how === "ru") Heat.add(3, "ответил на звонок по-русски");
        if (how === "en") { Phrases.detect(HELLO); Juice.xp(4, el(".rc-answer"), ""); }
        Notes.add({ kind: "item", src: "item", time: sc.time, text: "Палата 204, клиника Rubicon. Очнулся без памяти. На линии дежурный врач — Dr. David Miller." });
        Store.save();
        resolve();
      };

      const turn = (d) => {
        if (!st.open || st.card || st.answering || finished) return;
        const i = clamp(ORDER.indexOf(st.view) + d, 0, ORDER.length - 1);
        if (ORDER[i] === st.view) return;
        st.view = ORDER[i];
        st.thought = "";
        img.src = `${ART}${VIEWS[st.view].art}.jpg${V}`;
        img.dataset.shot = VIEWS[st.view].art;
        img.classList.remove("rc-pan-l", "rc-pan-r");
        void img.offsetWidth;
        img.classList.add(d < 0 ? "rc-pan-l" : "rc-pan-r");
        cue("wake.look", { view: st.view });
        Sound.sfx("whoosh");
        render();
      };
      const openSpot = (id) => {
        if (!st.open || st.card || st.answering || finished) return;
        if (id === "call") {
          st.answering = true;
          st.showHello = false;
          cue("wake.reach");
          renderAnswer();
          // Русское «алло» срывается с языка первым. Английское приходит на полсекунды позже.
          helloT = setTimeout(() => { if (finished || tok.dead) return; st.showHello = true; cue("wake.hello"); renderAnswer(); }, 650 / fastK());
          return;
        }
        if (CARDS[id]) {
          st.card = id;
          st.flipped = false;
          st.note = "";
          st.noteRow = -1;
          st.thought = "";
          cue("wake.inspect", { id });
          Sound.sfx("drawer");
          renderCard();
          renderBar();
          return;
        }
        st.seen.add(id);
        st.thought = WARD_T[id] || "";
        cue("wake.inspect", { id });
        thinkAloud(st.thought);
        renderSpots();
        renderBar();
      };
      const takeRow = (i) => {
        const c = CARDS[st.card];
        if (!c || (c.mirror && !st.flipped)) return;
        const r = c.rows[i];
        if (!r) return;
        if (r.ok) {
          facts[c.fact] = true;
          st.fresh = c.fact;
          st.card = null;
          cue("wake.fact", { id: c.fact });
          Sound.sfx("ok");
          Juice.xp(5, el(".rc-whobox"), "");
          render();
          return;
        }
        st.note = r.no;
        st.noteRow = i;
        cue("wake.miss", { id: st.card });
        Sound.sfx("wrong");
        renderCard();
      };

      const onKey = (e) => {
        if (tok.dead || finished || Game.paused || !$("#modal").hidden) return;
        if (!st.open) { if (e.key === "Enter" || e.code === "Space") { e.preventDefault(); openEyes(); } return; }
        if (st.answering) {
          if (e.key === "1") { e.preventDefault(); finalize("ru"); }
          else if (e.key === "2" && st.showHello) { e.preventDefault(); finalize("en"); }
          return;
        }
        if (st.card) {
          if (/^[1-4]$/.test(e.key)) { e.preventDefault(); takeRow(Number(e.key) - 1); }
          else if (e.key === "Backspace") { e.preventDefault(); st.card = null; render(); }
          return;
        }
        if (e.key === "ArrowLeft" || e.code === "KeyA") { e.preventDefault(); turn(-1); }
        else if (e.key === "ArrowRight" || e.code === "KeyD") { e.preventDefault(); turn(1); }
      };
      window.addEventListener("keydown", onKey);
      window.addEventListener("resize", layout);

      host.onclick = (e) => {
        if (tok.dead || finished) return;
        if (e.target.closest(".w")) return;
        const act = e.target.closest("[data-act]");
        if (act) {
          const a = act.dataset.act;
          if (a === "open") openEyes();
          else if (a === "close") { st.card = null; render(); }
          else if (a === "flip") { st.flipped = true; cue("wake.flip"); Sound.sfx("pop"); renderCard(); }
          else if (a === "later") { clearTimeout(helloT); st.answering = false; renderAnswer(); }
          return;
        }
        const h = e.target.closest("[data-hello]");
        if (h) { finalize(h.dataset.hello); return; }
        const t = e.target.closest("[data-turn]");
        if (t) { turn(Number(t.dataset.turn)); return; }
        const fr = e.target.closest("[data-fact]");
        if (fr) { takeRow(Number(fr.dataset.fact)); return; }
        const sp = e.target.closest("[data-spot]");
        if (sp) { openSpot(sp.dataset.spot); return; }
        if (st.card && e.target.classList.contains("rc-over")) { st.card = null; render(); }
      };
      // Смахнуть кадр — повернуть голову.
      host.onpointerdown = (e) => { swipeX = e.target.closest(".rc-frame, .rc-spots") ? e.clientX : null; };
      host.onpointerup = (e) => {
        if (swipeX === null) return;
        const dx = e.clientX - swipeX;
        swipeX = null;
        if (Math.abs(dx) > 56) turn(dx > 0 ? -1 : 1);
      };

      // Гудки: пять по пять секунд. Отсчёт не ждёт, пока ты читаешь.
      const ringLoop = async () => {
        for (let n = 1; n <= RINGS; n += 1) {
          if (tok.dead || finished) return;
          st.ring = n;
          st.ringK = 1;
          cue("wake.ring", { n, of: RINGS });
          renderRing();
          cd = countdown(tok, 5200 * slow(), (k) => {
            st.ringK = k;
            const u = $(".rc-pips i.is-now u", host);
            if (u) u.style.width = (k * 100) + "%";
          });
          const v = await cd.promise;
          if (v !== "timeout") return;
        }
        if (tok.dead || finished) return;
        cue("wake.auto");
        finalize("auto");
      };

      function openEyes() {
        if (st.open || finished) return;
        st.open = true;
        el(".rc-stage").classList.add("is-open");
        cue("wake.eyes");
        render();
        ringLoop();
      }

      render();
      cue("wake.start");
      if (Sound.videoRing) stopRing = Sound.videoRing();
    });
  }

  // ───────── общий разговор для сцен-кадров: реплика, варианты, выбор кликом, цифрой или голосом ─────────
  function makeTalk(host, tok, cfg) {
    const st = { text: "", who: cfg.who, name: cfg.name, base: cfg.name, tag: cfg.tag, speaking: false, tr: false, optTr: false, opts: null, locked: true, timed: false, thought: "", hint: "", body: "", after: "", meTag: cfg.meTag || "Твой ответ" };
    const shot = shots(host, cfg.first);
    const el = (s) => $(s, host);
    let res = null, cd = null, dead = false, vp = null;

    const renderNpc = () => {
      const n = el(".rc-npc");
      if (n) n.innerHTML = npcHTML({ name: st.name, tag: st.tag, text: st.text, speaking: st.speaking, tr: st.tr }) + (cfg.npcExtra ? cfg.npcExtra() : "");
    };
    const micHTML = () => (vp && vp.ok
      ? `<button type="button" class="rc-ghost ${vp.live ? "is-live" : ""}" data-act="mic">${vp.live ? "Слушаю… нажми ещё раз" : "Сказать вслух"}</button>` : "<span></span>");
    const renderMe = () => {
      const m = el(".rc-me");
      if (!m) return;
      m.innerHTML = `<div class="rc-plate rc-plate-me"><b>Alex</b><em>${esc(st.meTag)}</em><i class="rc-line"></i></div>
        ${st.thought ? `<p class="rc-thought">${esc(st.thought)}</p>` : ""}
        ${st.hint ? `<p class="rc-hint">${esc(st.hint)}</p>` : ""}
        ${st.body || ""}
        ${st.opts ? `${st.timed ? `<div class="rc-timer"><i class="rc-timer-fill"></i></div>` : ""}
          <div class="rc-opts ${st.locked ? "is-locked" : ""}">${st.opts.map((o, i) => optHTML(o, i, { tr: st.optTr, extra: o.note ? `<span class="rc-opt-note">${esc(o.note)}</span>` : "" })).join("")}</div>
          ${st.after || ""}
          <div class="rc-foot">${micHTML()}<span class="rc-tip">Слово — перевод. Стрелка — сказать.</span><button type="button" class="rc-ghost ${st.optTr ? "on" : ""}" data-act="optTr">RU перевод</button></div>` : (st.after || "")}`;
    };
    const say = async (text, o = {}) => {
      if (o.shot) shot(o.shot, { push: o.push });
      st.text = text;
      st.who = o.who || cfg.who;
      st.name = o.name || st.base;
      st.tag = o.tag || cfg.tag;
      st.speaking = true;
      renderNpc();
      toTop(host);
      const ok = await speak(tok, st.who, text, o);
      st.speaking = false;
      if (ok && !dead) renderNpc();
      return ok && !dead;
    };
    const think = (text) => { st.thought = text; renderMe(); return text ? thinkAloud(text) : Promise.resolve(false); };
    const stopTimer = () => { if (cd) { cd.stop(); cd = null; } };
    // Варианты ответа. С ms — на время: молчание возвращает { timeout: true }.
    const ask = (opts, o = {}) => new Promise((r) => {
      st.opts = opts.map((x) => ({ ...x, cls: x.off ? "is-off" : "" }));
      st.locked = false;
      st.timed = !!o.ms;
      if (o.tag) st.meTag = o.tag;
      st.after = o.after || "";
      res = r;
      renderMe();
      if (o.ms) {
        cue("timer.start", { scene: cfg.scene, ms: Math.round(o.ms * slow()) });
        cd = countdown(tok, o.ms * slow(), (k) => {
          const f = el(".rc-timer-fill");
          if (f) { f.style.width = (k * 100) + "%"; f.classList.toggle("is-low", k < 0.3); }
        }, () => st.speaking || (vp && vp.live));
        cd.promise.then((v) => {
          if (v !== "timeout" || res !== r) return;
          res = null;
          st.locked = true;
          cue("timer.out", { scene: cfg.scene });
          renderMe();
          r({ i: -1, timeout: true, o: {} });
        });
      }
    });
    const pick = (i, viaVoice) => {
      if (st.locked || !st.opts || !res) return;
      const o = st.opts[i];
      if (!o || o.off) return;
      const r = res;
      res = null;
      stopTimer();
      st.locked = true;
      o.cls = "is-picked";
      Phrases.detect(o.en);
      cue("pick", { scene: cfg.scene, text: o.en, voice: !!viaVoice });
      if (viaVoice) Juice.xp(8, el(".rc-me"), "сказано вслух");
      Sound.sfx("click");
      renderMe();
      r({ i, o, voice: !!viaVoice });
    };
    // Действие вне списка ответов (кнопка под вариантами) закрывает текущий вопрос.
    const settle = (v) => {
      if (!res) return false;
      const r = res;
      res = null;
      stopTimer();
      st.locked = true;
      renderMe();
      r({ i: -1, o: {}, ...v });
      return true;
    };
    const clearOpts = () => { st.opts = null; st.timed = false; st.after = ""; renderMe(); };
    const flash = () => {
      const fl = el(".rc-flash");
      if (!fl) return;
      fl.classList.remove("is-bad");
      void fl.offsetWidth;
      fl.classList.add("is-bad");
    };
    const penalty = (n, why) => { Heat.add(n, why); flash(); return Heat.over(); };

    vp = voicePick(tok, host, () => (st.locked || !st.opts ? [] : st.opts.map((o) => (o.off ? "" : o.en))), (i, v) => pick(i, v));

    const onKey = (e) => {
      if (tok.dead || dead || Game.paused || !$("#modal").hidden) return;
      const a = document.activeElement;
      if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
      if (/^[1-4]$/.test(e.key) && st.opts && !st.locked) { e.preventDefault(); pick(Number(e.key) - 1, false); }
      else if (cfg.onKey) cfg.onKey(e);
    };
    window.addEventListener("keydown", onKey);
    host.onclick = (e) => {
      if (tok.dead || dead) return;
      if (e.target.closest(".w")) return;
      const act = e.target.closest("[data-act]");
      if (act) {
        const a = act.dataset.act;
        if (a === "tr") { st.tr = !st.tr; renderNpc(); }
        else if (a === "optTr") { st.optTr = !st.optTr; renderMe(); }
        else if (a === "again" && st.text && !st.speaking) Voice.say(st.text, { who: st.who });
        else if (a === "slow" && st.text && !st.speaking) Voice.say(st.text, { who: st.who, rate: 0.8 });
        else if (a === "mic" && vp) { vp.toggle(); setTimeout(renderMe, 60); }
        else if (cfg.onAct) cfg.onAct(a, act, e);
        return;
      }
      const opt = e.target.closest("[data-opt]");
      if (opt) { pick(Number(opt.dataset.opt), false); return; }
      if (cfg.onClick) cfg.onClick(e);
    };
    const stop = () => {
      dead = true;
      stopTimer();
      if (vp) vp.stop();
      window.removeEventListener("keydown", onKey);
      host.onclick = null;
    };
    return { st, el, shot, say, think, ask, pick, settle, clearOpts, renderNpc, renderMe, penalty, flash, stop };
  }

  // ───────── 2. Врач «Отчёт пишется при тебе» ─────────
  const DOC = {
    hi: E("miller", "Morning, Alex. How's the head?", "Доброе утро, Алекс. Как голова?", "тепло, по-домашнему; врач, который видел всё"),
    hiAllo: E("miller", "Sorry — what was that? …Never mind. Morning, Alex. How's the head?", "Простите — что это было? …Неважно. Доброе утро, Алекс. Как голова?", "первая фраза с лёгким недоумением, потом отмахивается и улыбается"),
    hiLate: E("miller", "There you are. I was about to send a nurse. How's the head?", "А, вот и вы. Я уже собирался отправить медсестру. Как голова?", "с облегчением и лёгким укором"),
    headOk: E("miller", "Good. That's what I like to hear.", "Хорошо. Приятно слышать.", "кивает, уже глядя в карту"),
    headHurts: E("miller", "It will, for a day or two. That's normal.", "Поболит день-другой. Это нормально.", "буднично, успокаивая"),
    headWhere: E("miller", "…Okay. Then we do the full check.", "…Так. Тогда делаем полную проверку.", "пауза перед фразой; улыбка сходит"),
    crash: E("miller", "You hit a road barrier on Highway 9 last night, around one-forty. Mild concussion, nothing broken.", "Ночью ты врезался в ограждение на Шоссе 9, около часа сорока. Лёгкое сотрясение, ничего не сломано.", "читает с экрана, ровно, как сводку"),
    name: E("miller", "Quick memory check before I sign you out. Full name?", "Быстрая проверка памяти перед выпиской. Полное имя?", "деловито; последние два слова — коротко, как галочка в списке"),
    nameOk: E("miller", "Alex Frost. Good.", "Алекс Фрост. Хорошо.", "ставит галочку"),
    namePrinter: E("miller", "Last name first? You sound like my printer. Alex Frost — got it.", "Сначала фамилия? Ты говоришь как мой принтер. Алекс Фрост — записал.", "посмеивается, но бровь приподнята"),
    nameLost: E("miller", "Not sure of your own name? …Let's take this slowly, Alex.", "Не уверен в собственном имени? …Давай-ка помедленнее, Алекс.", "мягко, но это уже тон врача, а не приятеля"),
    peekName: E("miller", "Reading your own wristband, Alex?", "Читаешь собственный браслет, Алекс?", "полушутя; он заметил"),
    where: E("miller", "Do you know where you are right now?", "Ты знаешь, где сейчас находишься?", "нейтрально, следит за глазами"),
    whereOk: E("miller", "Right. Our little clinic.", "Верно. Наша маленькая клиника.", "довольно"),
    whereSome: E("miller", "'Some hospital.' Fair, I suppose. It's the Rubicon MedBay, Alex.", "«Какая-то больница». Ну, в общем, да. Это медблок Rubicon, Алекс.", "с сухой иронией"),
    whereWrong: E("miller", "Columbus? We're forty miles from Columbus. This is the company clinic.", "Колумбус? До Колумбуса сорок миль. Это клиника компании.", "удивлённо; делает пометку"),
    peekPlace: E("miller", "The door won't answer for you.", "Дверь за тебя не ответит.", "спокойно, не отрывая взгляда"),
    day: E("miller", "And what day is it today?", "А какой сегодня день?", "последний пункт, почти скучая"),
    dayOk: E("miller", "Tuesday. Good.", "Вторник. Хорошо.", "ставит галочку"),
    dayMon: E("miller", "Monday was yesterday. You lost a night, that's all.", "Понедельник был вчера. Ты потерял одну ночь, только и всего.", "снисходительно; пишет"),
    dayWed: E("miller", "Not yet. It's Tuesday.", "Ещё нет. Сегодня вторник.", "коротко; пишет"),
    peekDay: E("miller", "The board's right, by the way. In case you're wondering.", "Доска, кстати, не врёт. Если тебе интересно.", "с лёгкой усмешкой; он видит, куда ты смотришь"),
    pulse: E("miller", "Pulse is ninety-six. A bit fast for a man lying in bed. Deep breath in for me… and let it out slowly.", "Пульс девяносто шесть. Многовато для человека, который лежит в постели. Глубокий вдох… и медленно выдохни.", "спокойно, в ритме дыхания: вдох на «in», выдох на «slowly»"),
    pulseOk: E("miller", "Eighty. Better. Remember that trick — it works.", "Восемьдесят. Лучше. Запомни этот приём — он работает.", "одобрительно"),
    pulseMeh: E("miller", "Close enough. Keep breathing like that.", "Сойдёт. Продолжай так дышать.", "ровно"),
    contact: E("miller", "Your emergency contact is blank. Who do I call if something happens to you?", "Графа «кому звонить» у тебя пустая. Кого набирать, если с тобой что-то случится?", "листает карту; вопрос человеческий, не для галочки"),
    contactOk: E("miller", "No family, then. I'll put down Rubicon Security.", "Значит, семьи нет. Запишу службу безопасности Rubicon.", "пишет; чуть тише"),
    contactWife: E("miller", "A wife? Your file says no family, Alex. I'll put down 'no family'.", "Жена? В твоём деле сказано: семьи нет, Алекс. Так и запишу — «семьи нет».", "поднимает глаза от карты; пауза"),
    sleep1: E("miller", "One more thing. Funny, really. You talked in your sleep last night. Three-fourteen in the morning. In Russian.", "И ещё одно. Забавно, честное слово. Ты ночью разговаривал во сне. В три четырнадцать. По-русски.", "легко, как анекдот; «In Russian» — отдельно, с улыбкой"),
    sleep2: E("miller", "I have to flag the recording for Security. Watch me type — stop me if I get it wrong.", "Я обязан пометить запись для службы безопасности. Смотри, как я печатаю, — останови, если ошибусь.", "уже глядя в клавиатуру, между делом"),
    fluentOk: E("miller", "Movies, huh. Fine — 'a few Russian words'.", "Кино, значит. Ладно — «несколько русских слов».", "хмыкает, правит"),
    fluentBad: E("miller", "Alex, I have five minutes of it on tape.", "Алекс, у меня пять минут этого на записи.", "мягко, но твёрдо; смотрит прямо"),
    minsNo: E("miller", "The file is five minutes twelve seconds. I write what the file says.", "В файле пять минут двенадцать секунд. Я пишу то, что в файле.", "пожимает плечами: с цифрами не спорят"),
    someoneOk: E("miller", "Fair enough. 'Possibly had a nightmare.'", "Справедливо. «Возможно, приснился кошмар».", "правит без спора"),
    someoneBad: E("miller", "A friend. At three in the morning, in Russian. I'll leave that in.", "С другом. В три часа ночи, по-русски. Это я оставлю.", "медленно; каждое уточнение — отдельно"),
    vanceBad: E("miller", "Everything goes to Mr. Vance. Why — is there something on it?", "Мистеру Вэнсу уходит всё. А что — на записи что-то есть?", "первый раз за разговор смотрит внимательно"),
    out: E("miller", "Okay. My stamp's at the front desk — give me a minute. Then this goes up to Mr. Vance.", "Ладно. Печать у меня на стойке — дай мне минуту. Потом это уйдёт наверх, мистеру Вэнсу.", "встаёт, уже вполоборота; последняя фраза — через плечо"),
    fail: E("miller", "Hold on, Alex. Something is really off here. I'm calling Mr. Vance's team to your room.", "Погоди, Алекс. Тут что-то совсем не так. Я вызываю людей мистера Вэнса к тебе в палату.", "без улыбки; тянется к телефону")
  };
  const DME = {
    better: P("Better. Thanks.", "Лучше. Спасибо."),
    hurts: P("It hurts a little.", "Немного болит."),
    whereAmI: P("Where am I?", "Где я?"),
    name: P("Alex Frost.", "Алекс Фрост."),
    nameRev: P("Frost Alex.", "Фрост Алекс."),
    notSure: P("I'm not sure.", "Я не уверен."),
    medbay: P("Rubicon MedBay.", "Медблок Rubicon."),
    some: P("Some hospital.", "Какая-то больница."),
    columbus: P("Columbus General.", "Центральная больница Колумбуса."),
    tue: P("Tuesday.", "Вторник."),
    mon: P("Monday.", "Понедельник."),
    wed: P("Wednesday.", "Среда."),
    alone: P("No one. I live alone.", "Никому. Я живу один."),
    office: P("Call my office.", "Позвоните мне на работу."),
    wife: P("Call my wife.", "Позвоните моей жене."),
    fluentOk: P("Fluent? It's a few words from old movies.", "Свободный? Это пара слов из старых фильмов."),
    fluentBad: P("I don't speak Russian.", "Я не говорю по-русски."),
    minsA: P("Five minutes? Write 'a minute or two'.", "Пять минут? Напишите «минуту-две»."),
    minsB: P("Are you sure about the time?", "Вы уверены насчёт времени?"),
    someoneOk: P("People talk in their sleep. It was just a bad dream.", "Люди разговаривают во сне. Это был просто плохой сон."),
    someoneBad: P("I was talking to a friend.", "Я разговаривал с другом."),
    vanceA: P("Does this have to go to Mr. Vance?", "Это обязательно отправлять мистеру Вэнсу?"),
    vanceB: P("Can I hear the recording first?", "Можно мне сначала послушать запись?")
  };
  const DTH = {
    sleep: M("Вслух. Под запись.", "два слова, как два удара; без паники — холодно"),
    out: M("У меня минута.", "коротко, уже действуя")
  };
  // Пометка врача: что в ней мнение, а что — факт с записи.
  const NOTE = [
    { t: "To: " }, { id: "vance", t: "Arthur Vance, Security" }, { br: true },
    { t: "Patient spoke " }, { id: "fluent", t: "fluent Russian", fix: "a few Russian words" }, { t: " in his sleep for " },
    { id: "mins", t: "about five minutes" }, { t: ". He " }, { id: "someone", t: "seemed to be talking to someone", fix: "possibly had a nightmare" }, { t: "." }
  ];
  const TOKN = {
    vance: { ru: "Arthur Vance, Security — Артуру Вэнсу, служба безопасности", opts: [{ en: DME.vanceA, reply: DOC.vanceBad, heat: 10, why: "спросил, зачем запись Вэнсу" }, { en: DME.vanceB, reply: DOC.vanceBad, heat: 10, why: "попросил запись при враче" }] },
    fluent: { ru: "fluent Russian — свободный русский", opts: [{ en: DME.fluentBad, reply: DOC.fluentBad, heat: 10, why: "отрицал русскую речь, которая есть на записи" }, { en: DME.fluentOk, reply: DOC.fluentOk, fix: true }] },
    mins: { ru: "about five minutes — около пяти минут", opts: [{ en: DME.minsA, reply: DOC.minsNo }, { en: DME.minsB, reply: DOC.minsNo }] },
    someone: { ru: "seemed to be talking to someone — похоже, с кем-то разговаривал", opts: [{ en: DME.someoneOk, reply: DOC.someoneOk, fix: true }, { en: DME.someoneBad, reply: DOC.someoneBad, heat: 12, why: "подтвердил, что говорил во сне с кем-то" }] }
  };
  const noteWords = (list) => list.reduce((n, s) => n + (s.t ? s.t.length : 0), 0);

  function doctor(sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const f = state.flags;
      const chart = !f.rbFacts;
      const facts = chart ? { name: true, place: true, day: true } : { name: false, place: false, day: false, ...f.rbFacts };
      const tk = { vance: "open", fluent: "open", mins: "open", someone: "open" };
      const s1 = Mission.stats(1);
      let finished = false, bpm = 96, fresh = "", typed = 0, left = 2, away = false, phase = "talk", unhold = null, raf = 0;
      let holding = false, holdT0 = 0, fill = 0, breathRes = null, tries = 0, noteRes = null, typing = false, cur = "";
      preload(["doc-look", "doc-type", "doc-sus", "doc-smile", "doc-up"]);
      host.innerHTML = stageHTML("rc-doc", "doc-look", `
        <div class="rc-flash"></div>
        <div class="rc-side"></div>
        <div class="rc-lower">
          <div class="rc-npc"></div>
          <div class="rc-mecol"><div class="rc-me"></div></div>
        </div>`);
      const renderSide = () => {
        const s = $(".rc-side", host);
        if (s) s.innerHTML = `<p class="rc-call"><i></i>Видеовызов · Rubicon MedBay${away ? " · врач отошёл" : ""}</p>${whoHTML(facts, fresh, chart ? CHART : {})}<div class="rc-hr"><span>Пульс</span><b>${Math.round(bpm)}</b><small>уд/мин</small></div>`;
      };
      const T = makeTalk(host, tok, {
        who: "miller", name: "Dr. David Miller", tag: "Видеоосмотр · палата 204", first: "doc-look", scene: "doctor",
        onAct(a, btn) {
          if (a === "peek") T.settle({ peek: true });
          else if (a === "tokn") { if (noteRes && !typing) { const r = noteRes; noteRes = null; r(btn.dataset.id); } }
          else if (a === "noteDone") { if (noteRes && !typing) { const r = noteRes; noteRes = null; r(""); } }
          else if (a === "back") T.settle({ back: true });
          else if (a === "tablet") done();
        },
        onKey(e) { if (e.key === "Enter" && phase === "end") { e.preventDefault(); done(); } }
      });

      const cleanup = () => {
        cancelAnimationFrame(raf);
        if (unhold) unhold();
        T.stop();
      };
      Game.onLeave(() => { cleanup(); Voice.stop(); });
      const failOut = async () => {
        if (finished) return;
        finished = true;
        T.clearOpts();
        T.st.body = "";
        T.renderMe();
        await T.say(DOC.fail, { shot: "doc-sus" });
        cleanup();
        if (tok.dead) return;
        resolve({ fail: "Засветка 100. Врач вызвал службу безопасности Rubicon прямо в палату — легенда рухнула." });
      };
      const pen = (n, why) => { if (T.penalty(n, why)) { failOut(); return true; } return false; };
      const live = () => !tok.dead && !finished;

      // Вопрос на память. Незнакомый факт можно подсмотреть — врач это заметит.
      const memory = async (id, line, opts, peekLine, peekLabel) => {
        if (!(await T.say(line, { shot: "doc-look" }))) return false;
        s1.beats += 1;
        s1.need += 1;
        let first = true;
        for (;;) {
          const r = await T.ask(opts, {
            tag: WHO[id].slot,
            after: facts[id] ? "" : `<button type="button" class="rc-peek" data-act="peek">${esc(peekLabel)}<small>врач это заметит</small></button>`
          });
          if (!live()) return false;
          if (r.peek) {
            first = false;
            facts[id] = true;
            fresh = id;
            cue("doc.peek", { id });
            renderSide();
            if (!(await T.say(peekLine, { shot: "doc-sus" }))) return false;
            if (pen(4, "подсматривал ответ при враче")) return false;
            continue;
          }
          const o = r.o;
          if (!(await T.say(o.reply, { shot: o.heat ? "doc-sus" : "doc-look" }))) return false;
          if (o.heat) { if (pen(o.heat, o.why)) return false; }
          else { s1.got += 1; if (first) s1.first += 1; Juice.xp(6, T.el(".rc-me"), ""); }
          if (!facts[id]) { facts[id] = true; fresh = id; renderSide(); }
          T.clearOpts();
          return true;
        }
      };

      // Вдох: держать круг до светлой метки, отпустить — пульс падает.
      const breathLoop = () => {
        if (finished || tok.dead) return;
        const lung = T.el(".rc-doc-breath .rc-lung");
        if (holding) {
          fill = (performance.now() - holdT0) / ((2300 * slow()) / fastK());
          if (fill >= 1.32) release();
        }
        if (lung) {
          setRing(lung, fill);
          lung.classList.toggle("is-hold", holding);
          lung.classList.toggle("is-ripe", holding && fill >= 0.8 && fill <= 1.12);
          lung.classList.toggle("is-late", holding && fill > 1.12);
        }
        if (phase === "breath") raf = requestAnimationFrame(breathLoop);
      };
      const breathMsg = (t, cls) => { const b = T.el(".rc-doc-breath .rc-breath-txt b"); if (b) { b.textContent = t; b.className = cls || ""; } };
      function release() {
        if (!holding) return;
        holding = false;
        const k = fill;
        fill = 0;
        tries += 1;
        const good = k >= 0.8 && k <= 1.12;
        cue("breath.out", { good, scene: "doctor" });
        if (good) { breathMsg("Ровный выдох. Пульс падает", "is-ok"); if (breathRes) { const r = breathRes; breathRes = null; r(true); } }
        else if (tries >= 3) { if (breathRes) { const r = breathRes; breathRes = null; r(false); } }
        else breathMsg(k < 0.8 ? "Рано. Доведи вдох до светлой метки" : "Передержал. Отпускай на метке", "is-bad");
      }
      const breathe = () => new Promise((r) => {
        phase = "breath";
        breathRes = r;
        T.st.meTag = "Дыши";
        T.st.body = `<div class="rc-breath rc-doc-breath">
            ${ringHTML("data-breath", "Вдох", true)}
            <div class="rc-breath-txt"><b>Удерживай — вдох</b><span>Отпусти на светлой метке — выдох.${finePointer() ? " Клавиша B работает так же." : ""}</span></div>
          </div>`;
        T.renderMe();
        unhold = bindHold(host, "[data-breath]", ["KeyB"], () => {
          if (holding || phase !== "breath") return;
          holding = true;
          holdT0 = performance.now();
          fill = 0;
          cue("breath.in", { scene: "doctor" });
        }, release);
        raf = requestAnimationFrame(breathLoop);
      });

      // Пометка к ночной записи: печатается при тебе, спорные места можно тронуть.
      const noteHTML = () => {
        let shown = 0;
        const body = NOTE.map((s) => {
          if (s.br) return "<br>";
          const room = Math.max(0, typed - shown);
          shown += s.t.length;
          if (!room) return "";
          const txt = s.t.slice(0, room);
          if (!s.id) return enHTML(txt);
          const stt = tk[s.id];
          if (stt === "fixed") return `<s>${esc(s.t)}</s> <b class="rc-tokn-fix">${esc(s.fix)}</b>`;
          const full = room >= s.t.length;
          return `<button type="button" class="rc-tokn ${stt === "kept" ? "is-kept" : ""} ${cur === s.id ? "is-cur" : ""}" data-act="tokn" data-id="${s.id}" ${full && stt === "open" && !typing && left > 0 ? "" : "disabled"}>${esc(txt)}</button>`;
        }).join("");
        return `<div class="rc-note ${typing ? "is-typing" : ""}">
            <p class="rc-note-head"><b>FLAG FOR SECURITY</b><span>Night audio · 03:14 AM</span></p>
            <p class="rc-note-body english">${body}${typing ? `<i class="rc-caret"></i>` : ""}</p>
            ${typing ? "" : `<p class="rc-note-foot"><span>Возражений: <b>${left}</b></span>${left > 0 ? "Нажми на слова, с которыми не согласен." : "Больше он править не станет."}</p>`}
          </div>`;
      };
      const noteBody = (withDone) => {
        T.st.body = noteHTML();
        T.st.after = withDone ? `<button type="button" class="rc-cta" data-act="noteDone">${left === 2 ? "Пусть уходит так" : "Больше не спорю"}</button>` : "";
        T.renderMe();
      };
      const typeNote = async () => {
        typing = true;
        typed = 0;
        const total = noteWords(NOTE);
        cue("doc.type.start");
        while (typed < total) {
          if (!live()) return false;
          typed = Math.min(total, typed + 2);
          const body = T.el(".rc-note");
          if (body) body.outerHTML = noteHTML(); else noteBody(false);
          if (typed % 6 === 0) cue("doc.type.key");
          await wait(tok, 46);
        }
        typing = false;
        cue("doc.type.end");
        return live();
      };

      const done = async () => {
        if (finished || phase !== "end") return;
        finished = true;
        cleanup();
        Voice.stop();
        Sound.sfx("click");
        await RubiconPlay.board(tok, "doctor");
        if (tok.dead) return;
        resolve();
      };

      renderSide();
      T.renderNpc();
      T.renderMe();

      (async () => {
        cue("doc.start");
        await wait(tok, 500);
        if (!live()) return;
        // 1. Как голова
        if (!(await T.say(f.rbAlloSlip ? DOC.hiAllo : f.rbLateAnswer ? DOC.hiLate : DOC.hi, { shot: "doc-look" }))) return;
        const r0 = await T.ask([
          { en: DME.hurts, ru: K.ruLine(DME.hurts), reply: DOC.headHurts },
          { en: DME.whereAmI, ru: K.ruLine(DME.whereAmI), reply: DOC.headWhere, heat: 5, why: "спросил врача, где находишься" },
          { en: DME.better, ru: K.ruLine(DME.better), reply: DOC.headOk }
        ], { tag: "Твой ответ" });
        if (!live()) return;
        if (!(await T.say(r0.o.reply, { shot: r0.o.heat ? "doc-sus" : "doc-smile" }))) return;
        if (r0.o.heat && pen(r0.o.heat, r0.o.why)) return;
        T.clearOpts();

        // 2. Имя, место, день
        if (!(await T.say(DOC.crash, { shot: "doc-type", hold: 1.1 }))) return;
        if (!(await memory("name", DOC.name, [
          { en: DME.nameRev, ru: K.ruLine(DME.nameRev), reply: DOC.namePrinter, heat: 3, why: "назвал себя как в анкете: фамилия, потом имя" },
          { en: DME.name, ru: K.ruLine(DME.name), reply: DOC.nameOk },
          { en: DME.notSure, ru: K.ruLine(DME.notSure), reply: DOC.nameLost, heat: 12, why: "не смог назвать собственное имя" }
        ], DOC.peekName, "Скосить глаза на браслет"))) return;
        if (!(await memory("place", DOC.where, [
          { en: DME.some, ru: K.ruLine(DME.some), reply: DOC.whereSome, heat: 3, why: "не назвал клинику" },
          { en: DME.columbus, ru: K.ruLine(DME.columbus), reply: DOC.whereWrong, heat: 7, why: "перепутал, где находишься" },
          { en: DME.medbay, ru: K.ruLine(DME.medbay), reply: DOC.whereOk }
        ], DOC.peekPlace, "Глянуть на табличку двери"))) return;
        if (!(await memory("day", DOC.day, [
          { en: DME.mon, ru: K.ruLine(DME.mon), reply: DOC.dayMon, heat: 6, why: "перепутал день недели" },
          { en: DME.tue, ru: K.ruLine(DME.tue), reply: DOC.dayOk },
          { en: DME.wed, ru: K.ruLine(DME.wed), reply: DOC.dayWed, heat: 6, why: "перепутал день недели" }
        ], DOC.peekDay, "Глянуть на доску у окна"))) return;

        // 3. Пульс и вдох
        cue("doc.pulse");
        if (!(await T.say(DOC.pulse, { shot: "doc-look", hold: 1.1 }))) return;
        const good = await breathe();
        if (!live()) return;
        phase = "talk";
        if (unhold) { unhold(); unhold = null; }
        cancelAnimationFrame(raf);
        bpm = good ? 80 : 88;
        renderSide();
        T.st.body = "";
        T.renderMe();
        if (good) Juice.xp(6, T.el(".rc-me"), "");
        if (!(await T.say(good ? DOC.pulseOk : DOC.pulseMeh, { shot: good ? "doc-smile" : "doc-look" }))) return;

        // 4. Кому звонить
        if (!(await T.say(DOC.contact, { shot: "doc-type" }))) return;
        s1.beats += 1;
        s1.need += 1;
        const r4 = await T.ask([
          { en: DME.wife, ru: K.ruLine(DME.wife), reply: DOC.contactWife, heat: 12, why: "выдумал жену, которой нет в личном деле" },
          { en: DME.alone, ru: K.ruLine(DME.alone), reply: DOC.contactOk },
          { en: DME.office, ru: K.ruLine(DME.office), reply: DOC.contactOk }
        ], { tag: "Твой ответ" });
        if (!live()) return;
        if (!(await T.say(r4.o.reply, { shot: r4.o.heat ? "doc-sus" : "doc-look" }))) return;
        if (r4.o.heat) { if (pen(r4.o.heat, r4.o.why)) return; } else { s1.got += 1; s1.first += 1; }
        T.clearOpts();

        // 5. Ночная запись и пометка
        cue("doc.reveal");
        if (!(await T.say(DOC.sleep1, { shot: "doc-smile", hold: 1.25 }))) return;
        Clues.add("russianSleep");
        Dossier.set("miller", "role", "Дежурный врач клиники Rubicon", true);
        Dossier.set("miller", "note", "Слышал ночную запись моего русского сна", true);
        cue("doc.silence");
        await Promise.all([T.think(DTH.sleep), wait(tok, 1700)]);
        if (!live()) return;
        if (!(await T.say(DOC.sleep2, { shot: "doc-type" }))) return;
        phase = "note";
        T.st.thought = "";
        T.st.meTag = "Пометка врача";
        noteBody(false);
        if (!(await typeNote())) return;
        s1.beats += 1;
        s1.need += 2;
        while (left > 0 && live()) {
          cur = "";
          T.st.meTag = "Пометка врача";
          noteBody(true);
          const id = await new Promise((r) => { noteRes = r; });
          if (!live()) return;
          if (!id) break;
          cur = id;
          const t = TOKN[id];
          T.st.hint = t.ru;
          noteBody(false);
          const r = await T.ask(t.opts.map((o) => ({ ...o, ru: K.ruLine(o.en) })), {
            tag: "Возражение",
            after: `<button type="button" class="rc-peek" data-act="back">Не спорить об этом<small>возражение не тратится</small></button>`
          });
          if (!live()) return;
          T.st.hint = "";
          T.clearOpts();
          if (r.back) continue;
          left -= 1;
          cue("doc.object", { id, ok: !!r.o.fix });
          if (r.o.fix) { tk[id] = "fixed"; s1.got += 1; s1.first += 1; Juice.xp(8, T.el(".rc-me"), "пометка смягчена"); }
          else tk[id] = "kept";
          cur = "";
          noteBody(false);
          if (!(await T.say(r.o.reply, { shot: r.o.heat ? "doc-sus" : "doc-type" }))) return;
          if (r.o.heat && pen(r.o.heat, r.o.why)) return;
        }
        if (!live()) return;
        cur = "";
        T.st.meTag = "Пометка ушла в очередь";
        noteBody(false);
        f.rbNote = { fluent: tk.fluent !== "fixed", someone: tk.someone !== "fixed", askedVance: tk.vance === "kept" };
        Store.save();

        // 6. Врач выходит
        cue("doc.leave");
        if (!(await T.say(DOC.out, { shot: "doc-up", hold: 1.1 }))) return;
        away = true;
        renderSide();
        UI.goal("Стереть ночную запись с планшета, пока врач вышел");
        cue("doc.silence");
        T.think(DTH.out);
        phase = "end";
        T.st.meTag = "Врач вышел";
        T.st.after = `<button type="button" class="rc-cta" data-act="tablet">Взять планшет палаты</button>`;
        T.renderMe();
      })();
    });
  }

  // ───────── 4. Лифт: четыре этажа, четыре разных действия ─────────
  const KV = {
    enter: E("kevin", "Alex! Man, you're alive. They said you totalled the car.", "Алекс! Живой. Говорили, ты разбил машину вдребезги.", "с порога, искренне рад; чуть громче, чем надо в лифте"),
    shirt: E("kevin", "What? Is there something on my shirt?", "Что? У меня что-то на рубашке?", "смеясь, оглядывает себя"),
    earth: E("kevin", "Hello? Earth to Alex.", "Алло? Земля вызывает Алекса.", "дружески, щёлкает пальцами перед лицом"),
    greetOk: E("kevin", "There he is. Seven for me. You're eight, right? Vance?", "Узнаю шефа. Мне на седьмой. Тебе на восьмой, да? К Вэнсу?", "легко, нажимая кнопку"),
    greetMan: E("kevin", "'Man'? Three years on the same team and I'm 'man' now. Seven for me. You're eight, right?", "«Чувак»? Три года в одной команде — и я теперь «чувак». Мне на седьмой. Тебе на восьмой, да?", "с шутливой обидой; но глаз цепляется"),
    greetWho: E("kevin", "Who am I? …Kevin. Kevin Brooks. My desk is next to yours. Wow. That concussion is no joke.", "Кто я? …Кевин. Кевин Брукс. Мой стол рядом с твоим. Ого. Сотрясение — это не шутка.", "сначала смеётся, потом перестаёт"),
    r1: E("kevin", "Somebody got into the test server last night. Midnight. From inside the building.", "Кто-то ночью залез на тестовый сервер. В полночь. Изнутри здания.", "вполголоса, покосившись на дверь"),
    r1x: E("kevin", "A break-in. Our test server, twelve at night. And it was one of us.", "Взлом. Наш тестовый сервер, двенадцать ночи. И это кто-то из своих.", "медленнее, по одному факту"),
    r1ok: E("kevin", "Yeah. Exactly my face.", "Ага. У меня было такое же лицо.", "кивает"),
    r1bad: E("kevin", "'Right'? You knew? You were in a ditch at midnight.", "«Ну да»? Ты знал? Ты в полночь в кювете лежал.", "удивлённо, полушутя — но запомнит"),
    r2: E("kevin", "And we locked that session. Eight sharp, you and me. Badges out together.", "А сессию мы закрыли. Ровно в восемь, ты и я. Пропуска на выход отметили вместе.", "как о само собой разумеющемся"),
    r2x: E("kevin", "Last night. We closed everything at eight and left together. Remember?", "Вчера вечером. Мы всё закрыли в восемь и ушли вместе. Помнишь?", "внимательно глядя в лицо"),
    r2ok: E("kevin", "So it wasn't us. That's what I told Vance.", "Значит, это не мы. Так я Вэнсу и сказал.", "с облегчением"),
    r2bad: E("kevin", "What do you mean, 'no way'? You were standing right next to me.", "В смысле «да ладно»? Ты стоял прямо рядом со мной.", "перестаёт улыбаться"),
    r3: E("kevin", "Vance pulled Core access from three leads this morning. Me included.", "Вэнс сегодня утром снял допуск к Ядру с трёх ведущих. С меня в том числе.", "глухо; это его задело"),
    r3x: E("kevin", "Three of us can't open the Core anymore. He took our access. Mine too.", "Трое из нас больше не могут открыть Ядро. Он забрал допуск. Мой тоже.", "проще, почти по слогам"),
    r3ok: E("kevin", "I know. Three years of clean record, gone in five minutes.", "Вот именно. Три года без единого замечания — и нет их за пять минут.", "горько"),
    r3bad: E("kevin", "You knew? It happened an hour ago. Who's been calling you?", "Ты знал? Это случилось час назад. Кто тебе звонил?", "прищурившись"),
    r4: E("kevin", "He didn't even yell. You know how he is. He just goes quiet.", "Он даже не кричал. Ты же знаешь, какой он. Он просто замолкает.", "тише; про Вэнса говорят вполголоса"),
    r4x: E("kevin", "Vance. He never shouts. He stops talking — and that's when you're in trouble.", "Вэнс. Он никогда не кричит. Он перестаёт говорить — и вот тогда ты в беде.", "объясняет как новичку, с недоумением"),
    r4ok: E("kevin", "Right. So don't fill the silence. That's how he gets you.", "Вот. Так что не заполняй тишину. На этом он и ловит.", "совет друга, вполголоса"),
    r4bad: E("kevin", "…You've worked for him for three years, Alex.", "…Ты работаешь на него три года, Алекс.", "пауза перед фразой; смотрит в упор"),
    what2: E("kevin", "You okay, boss? That's the second time.", "Ты в порядке, шеф? Это уже второй раз.", "беспокойно"),
    silent: E("kevin", "…You with me, boss?", "…Ты меня слушаешь, шеф?", "заглядывает в лицо"),
    last: E("kevin", "So that leaves you. Last lead with Core access.", "Так что остаёшься ты. Последний ведущий с допуском к Ядру.", "медленно; фраза обрывается звонком лифта"),
    notHere: E("kevin", "…Not here.", "…Не здесь.", "одними губами, не глядя"),
    rain: E("kevin", "Third day in a row. My car smells like a wet dog.", "Третий день подряд. В машине пахнет мокрой псиной.", "нарочито беззаботно — подыгрывает"),
    door1: E("kevin", "My floor. One thing, boss.", "Мой этаж. Одно дело, шеф.", "в дверях, придерживая створку; быстро и тихо"),
    door2: E("kevin", "Last night you told me you were going straight home. Then you crash on Highway 9 at one-forty.", "Вчера ты сказал мне, что едешь сразу домой. А потом разбиваешься на Шоссе 9 в час сорок.", "не обвиняет — не понимает"),
    door3: E("kevin", "Vance asked me about it. I told him I didn't know.", "Вэнс спрашивал меня об этом. Я сказал, что не знаю.", "тише; ждёт ответа"),
    drive: E("kevin", "A drive. In that rain. Okay… then say it exactly like that upstairs.", "Прокатиться. В такой дождь. Ладно… тогда наверху скажи это слово в слово.", "не до конца верит, но принимает"),
    forgot: E("kevin", "Don't say that upstairs. 'I don't remember' is the one answer Vance never believes.", "Наверху так не говори. «Не помню» — единственный ответ, которому Вэнс не верит никогда.", "быстро, с нажимом; он за тебя боится"),
    why: E("kevin", "Because you're the last one. He checks everybody twice.", "Потому что ты последний. Он всех проверяет дважды.", "пожимает плечами"),
    doorOut: E("kevin", "…Okay. Think of something before you get to eight.", "…Ладно. Придумай что-нибудь, пока едешь до восьмого.", "отпускает дверь; разочарован"),
    cole: E("kevin", "Cole's on the desk today. He logs everything — and Vance reads every line.", "Сегодня на посту Коул. Он записывает всё — и Вэнс читает каждую строчку.", "уже из коридора, вполоборота")
  };
  const OFF = {
    morning: E("officer", "Morning.", "Доброе утро.", "не поднимая глаз от телефона; низкий ровный голос"),
    out: E("officer", "Have a good one.", "Хорошего дня.", "выходя, не оборачиваясь")
  };
  const LME = {
    kevin: P("Hey, Kevin.", "Привет, Кевин."),
    man: P("Hey, man.", "Привет, чувак."),
    who: P("Sorry — who are you?", "Прости — а ты кто?"),
    right: P("Right.", "Ну да."),
    noWay: P("No way.", "Да ладно!"),
    what: P("Wait, what?", "Погоди, что?"),
    rain: P("So… how about this rain?", "Ну… как вам этот дождь?"),
    morning: P("Morning, officer.", "Доброе утро, офицер."),
    access: P("So Vance pulled your access?", "Так Вэнс снял с тебя допуск?"),
    drive: P("I couldn't sleep. I went for a drive.", "Мне не спалось. Я поехал прокатиться."),
    forgot: P("I don't remember. I hit my head.", "Я не помню. Я ударился головой."),
    why: P("Why is Vance asking you about my night?", "Почему Вэнс спрашивает тебя о моей ночи?")
  };
  const LTH = {
    name: M("Он меня знает. А я его — нет.", "быстро, про себя"),
    end: M("Домой я не поехал. Куда же я тогда поехал?", "тихо; двери закрылись, он один")
  };
  // Что Алекс должен знать сам (Right.), а что для него новость (No way.).
  const REACT = [
    { id: "hack", line: KV.r1, again: KV.r1x, want: "noWay", ok: KV.r1ok, bad: KV.r1bad, chip: "test server · midnight", heat: 6, why: "сделал вид, что знал о ночном взломе" },
    { id: "left", line: KV.r2, again: KV.r2x, want: "right", ok: KV.r2ok, bad: KV.r2bad, chip: "locked · eight sharp", heat: 6, why: "удивился тому, что делал сам" },
    { id: "leads", line: KV.r3, again: KV.r3x, want: "noWay", ok: KV.r3ok, bad: KV.r3bad, chip: "three leads · no Core access", heat: 5, why: "сделал вид, что знал об отстранениях" },
    { id: "quiet", line: KV.r4, again: KV.r4x, want: "right", ok: KV.r4ok, bad: KV.r4bad, chip: "Vance goes quiet", heat: 6, why: "не знал привычек собственного шефа" }
  ];

  function lift(sc, tok) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const f = state.flags;
      const s1 = Mission.stats(1);
      const chips = [];
      let finished = false, floor = 1, moving = false, slips = 0, whats = 0, phase = "badge", raf = 0, unhold = null;
      // взгляд на бейдж
      let look = "you", lookT = 0, holding = false, read = 0, readDone = false, stareT = 0, caught = false, patience = null;
      preload(["lf-hi", "lf-away", "lf-talk", "lf-wait", "lf-sus", "lf-guard", "lf-door", "bg-elevator"]);
      host.innerHTML = stageHTML("rc-lift2", "lf-hi", `
        <div class="rc-flash"></div>
        <div class="rc-floor"></div>
        <div class="rc-idcard"></div>
        <div class="rc-lower">
          <div class="rc-npc"></div>
          <div class="rc-mecol"><div class="rc-me"></div></div>
        </div>`);
      const T = makeTalk(host, tok, {
        who: "kevin", name: "Kevin", tag: "Коллега · лифт корпуса", first: "lf-hi", scene: "lift",
        onAct(a) { if (a === "finish") done(); },
        onKey(e) { if (e.key === "Enter" && phase === "end") { e.preventDefault(); done(); } }
      });
      T.st.base = T.st.name = "Мужчина с бейджем";
      const live = () => !tok.dead && !finished;
      const cleanup = () => {
        cancelAnimationFrame(raf);
        if (unhold) unhold();
        if (patience) patience.stop();
        T.stop();
      };
      Game.onLeave(() => { cleanup(); Voice.stop(); });
      const failOut = () => {
        if (finished) return;
        finished = true;
        cleanup();
        resolve({ fail: "Засветка 100. Кевин вышел на седьмом и первым делом набрал Артура Вэнса: «С Алексом что-то не так»." });
      };
      const pen = (n, why) => { slips += 1; if (T.penalty(n, why)) { failOut(); return true; } return false; };

      const renderFloor = () => {
        const el = $(".rc-floor", host);
        if (el) el.innerHTML = `<span>Этаж</span><b>${floor}</b><i class="${moving ? "is-up" : ""}">▲</i><em>${Array.from({ length: 8 }, (_, i) => `<u class="${i + 1 <= floor ? "on" : ""}"></u>`).join("")}</em>`;
      };
      const ride = async (to, ms) => {
        moving = true;
        renderFloor();
        cue("lift.move", { from: floor, to });
        const stepMs = ms / Math.max(1, to - floor);
        while (floor < to) {
          if (!(await wait(tok, stepMs))) return false;
          floor += 1;
          cue("lift.floor", { n: floor });
          renderFloor();
        }
        moving = false;
        renderFloor();
        return live();
      };
      const chipsHTML = () => (chips.length ? `<div class="rc-heard"><span class="rc-sub">Услышано</span><div>${chips.map((c) => `<span class="rc-chip english">${esc(c)}</span>`).join("")}</div></div>` : "");

      // ── Этаж 1. Как его зовут: читать бейдж, пока он не смотрит ──
      const badgeBody = () => `<div class="rc-breath rc-glance ${look === "away" ? "is-free" : "is-seen"}">
          ${ringHTML("data-look", "Бейдж")}
          <div class="rc-breath-txt"><b>${look === "away" ? "Он отвернулся — смотри" : "Он смотрит на тебя"}</b><span>Держи круг, пока он не смотрит: прочтёшь имя на бейдже.${finePointer() ? " Клавиша B работает так же." : ""}</span></div>
        </div>`;
      const greetOpts = () => [
        readDone ? { en: LME.kevin, ru: K.ruLine(LME.kevin), id: "kevin" } : { en: "Hey, …", ru: "", off: true, note: "имени ты не знаешь — прочти бейдж", id: "kevin" },
        { en: LME.man, ru: K.ruLine(LME.man), id: "man" },
        { en: LME.who, ru: K.ruLine(LME.who), id: "who" }
      ];
      const setLook = (v) => {
        if (look === v) return;
        look = v;
        lookT = performance.now();
        stareT = 0;
        T.shot(v === "away" ? "lf-away" : "lf-hi", { push: false });
        cue("lift.look", { kevin: v });
        const g = T.el(".rc-glance");
        if (g) {
          g.classList.toggle("is-free", v === "away");
          g.classList.toggle("is-seen", v !== "away");
          const b = $(".rc-breath-txt b", g);
          if (b) b.textContent = v === "away" ? "Он отвернулся — смотри" : "Он смотрит на тебя";
        }
      };
      const badgeLoop = (now) => {
        if (!live() || phase !== "badge") return;
        const dt = Math.min(80, now - (badgeLoop.last || now));
        badgeLoop.last = now;
        const k = fastK();
        if (!T.st.speaking && !Game.paused && !glossOpen()) {
          const since = (now - lookT) * k;
          if (look === "you" && since > 2300) setLook("away");
          else if (look === "away" && since > 2100 * slow()) setLook("you");
        }
        const lung = T.el(".rc-glance .rc-lung");
        if (holding && !readDone && !caught) {
          if (look === "away") read = Math.min(1, read + (dt * k) / 1500);
          else {
            stareT += dt * k;
            if (stareT > 420) { caught = true; onCaught(); }
          }
        }
        if (lung) { setRing(lung, read); lung.classList.toggle("is-hold", holding); lung.classList.toggle("is-ripe", holding && look === "away"); lung.classList.toggle("is-late", holding && look !== "away"); }
        if (read >= 1 && !readDone) onRead();
        raf = requestAnimationFrame(badgeLoop);
      };
      const onRead = () => {
        readDone = true;
        holding = false;
        cue("lift.badge");
        Sound.sfx("ok");
        const c = $(".rc-idcard", host);
        if (c) { c.innerHTML = `<span class="rc-sub">Бейдж</span><b class="english">KEVIN BROOKS</b><em class="english">AI Security · Level 3</em>`; c.classList.add("is-on"); }
        T.st.base = T.st.name = "Kevin";
        T.renderNpc();
        Juice.xp(6, T.el(".rc-me"), "");
        T.st.body = "";
        T.st.thought = "";
        if (T.st.opts && !T.st.locked) T.st.opts = greetOpts().map((x) => ({ ...x, cls: "" }));
        T.renderMe();
      };
      const onCaught = async () => {
        holding = false;
        read = Math.max(0, read - 0.35);
        cue("lift.stare");
        const wasLocked = T.st.locked;
        T.st.locked = true;
        T.renderMe();
        await T.say(KV.shirt, { shot: "lf-sus", push: false });
        if (!live()) return;
        if (pen(4, "разглядывал бейдж коллеги в упор")) return;
        caught = false;
        look = "";
        setLook("you");
        T.st.locked = wasLocked;
        T.renderMe();
      };

      const done = async () => {
        if (finished || phase !== "end") return;
        finished = true;
        cleanup();
        Voice.stop();
        Sound.sfx("click");
        await RubiconPlay.board(tok, "lift");
        if (tok.dead) return;
        resolve();
      };

      renderFloor();
      T.renderNpc();
      T.renderMe();

      (async () => {
        cue("lift.start");
        await wait(tok, 500);
        if (!live()) return;
        // ── Этаж 1 ──
        cue("lift.doors.open", { floor: 1 });
        if (!(await T.say(KV.enter, { shot: "lf-hi" }))) return;
        T.think(LTH.name);
        T.st.meTag = "Как его зовут?";
        T.st.body = badgeBody();
        lookT = performance.now();
        unhold = bindHold(host, "[data-look]", ["KeyB"], () => { if (phase === "badge" && !readDone && !caught && !T.st.speaking) { holding = true; stareT = 0; cue("lift.glance.start"); } }, () => { if (holding) { holding = false; cue("lift.glance.stop"); } });
        raf = requestAnimationFrame(badgeLoop);
        let greet = null, nagged = false;
        for (;;) {
          const r = await T.ask(greetOpts(), { tag: "Как его зовут?", ms: nagged ? 0 : 16000 });
          if (!live()) return;
          if (r.timeout) {
            nagged = true;
            if (!(await T.say(KV.earth, { shot: "lf-wait", push: false }))) return;
            if (pen(3, "молчал в ответ на приветствие")) return;
            look = "";
            setLook("you");
            continue;
          }
          greet = r.o.id;
          break;
        }
        phase = "talk";
        cancelAnimationFrame(raf);
        if (unhold) { unhold(); unhold = null; }
        T.st.body = "";
        T.st.thought = "";
        s1.beats += 1;
        s1.need += 1;
        if (greet === "kevin") { s1.got += 1; s1.first += 1; Juice.xp(8, T.el(".rc-me"), ""); }
        T.st.base = T.st.name = "Kevin";
        const idc = $(".rc-idcard", host);
        if (idc && !readDone) { idc.innerHTML = `<span class="rc-sub">Бейдж</span><b class="english">KEVIN BROOKS</b><em class="english">AI Security · Level 3</em>`; idc.classList.add("is-on"); }
        if (!(await T.say(greet === "kevin" ? KV.greetOk : greet === "man" ? KV.greetMan : KV.greetWho, { shot: greet === "kevin" ? "lf-hi" : "lf-sus" }))) return;
        if (greet === "man" && pen(3, "не назвал коллегу по имени")) return;
        if (greet === "who" && pen(14, "не узнал коллегу, с которым работаешь три года")) return;
        T.clearOpts();
        cue("lift.doors.close", { floor: 1 });
        if (!(await ride(2, 1300))) return;

        // ── Этажи 2–4. Реагируй как тот, кто там был ──
        T.st.hint = "Кевин уверен, что ты всё помнишь. Это твоё — скажи Right. Слышишь впервые — No way. Не понял — Wait, what?";
        for (let i = 0; i < REACT.length; i += 1) {
          const b = REACT[i];
          s1.beats += 1;
          s1.need += 1;
          let line = b.line, asked = false;
          for (;;) {
            if (!(await T.say(line, { shot: "lf-talk" }))) return;
            T.shot("lf-wait", { push: false });
            T.st.body = chipsHTML();
            const opts = [
              { en: LME.right, ru: K.ruLine(LME.right), id: "right" },
              { en: LME.noWay, ru: K.ruLine(LME.noWay), id: "noWay" }
            ];
            if (!asked) opts.push({ en: LME.what, ru: K.ruLine(LME.what), id: "what" });
            const r = await T.ask(opts, { tag: "Твоя реакция", ms: 6000 });
            if (!live()) return;
            if (r.timeout) {
              cue("lift.react", { id: b.id, ok: false, how: "silent" });
              if (!(await T.say(KV.silent, { shot: "lf-sus" }))) return;
              if (pen(3, "промолчал, когда Кевин ждал реакции")) return;
              break;
            }
            if (r.o.id === "what") {
              asked = true;
              whats += 1;
              cue("lift.react", { id: b.id, how: "what" });
              if (whats >= 2) {
                if (!(await T.say(KV.what2, { shot: "lf-sus" }))) return;
                if (pen(2, "слишком часто переспрашивал")) return;
              }
              line = b.again;
              continue;
            }
            const ok = r.o.id === b.want;
            cue("lift.react", { id: b.id, ok, how: r.o.id });
            if (!(await T.say(ok ? b.ok : b.bad, { shot: ok ? "lf-talk" : "lf-sus" }))) return;
            if (ok) { s1.got += 1; if (!asked) s1.first += 1; Juice.xp(6, T.el(".rc-me"), ""); }
            else if (pen(b.heat, b.why)) return;
            break;
          }
          chips.push(b.chip);
          T.st.body = chipsHTML();
          T.clearOpts();
          if (i === 0) { if (!(await ride(3, 900))) return; }
          if (i === 2) { if (!(await ride(4, 900))) return; }
        }
        Dossier.set("kevin", "role", "Ведущий инженер моего отдела (AI Security, 7 этаж)", true);
        Dossier.set("kevin", "note", "Его и ещё двоих отстранили от Ядра; подтвердил, что вчера мы закрыли сессию и ушли вместе в 20:00", true);
        Clues.add("auroraAlibi", true);
        if (!(await T.say(KV.last, { shot: "lf-talk", hold: 0.8 }))) return;

        // ── Этаж 5. При чужих — о погоде ──
        T.st.hint = "";
        if (!(await ride(5, 700))) return;
        Sound.sfx("ding");
        cue("lift.doors.open", { floor: 5 });
        cue("lift.stranger");
        T.shot("lf-guard");
        T.st.text = "";
        T.st.name = "Офицер охраны";
        T.st.tag = "Служба безопасности";
        T.renderNpc();
        T.st.body = chipsHTML();
        T.st.hint = "Вошёл офицер охраны. Кевин замолчал на полуслове.";
        T.renderMe();
        cue("lift.silence");
        if (!(await wait(tok, 1400))) return;
        s1.beats += 1;
        s1.need += 1;
        const r5 = await T.ask([
          { en: LME.access, ru: K.ruLine(LME.access), id: "access" },
          { en: LME.rain, ru: K.ruLine(LME.rain), id: "rain" },
          { en: LME.morning, ru: K.ruLine(LME.morning), id: "morning" }
        ], { tag: "При чужих", ms: 8000 });
        if (!live()) return;
        const a5 = r5.timeout ? "silent" : r5.o.id;
        cue("lift.smalltalk", { how: a5 });
        if (a5 === "access") {
          T.st.hint = "Офицер поднял глаза от телефона.";
          if (!(await T.say(KV.notHere, { shot: "lf-guard", push: false, name: "Kevin" }))) return;
          if (pen(8, "заговорил о допуске при охране")) return;
        } else if (a5 === "rain") {
          if (!(await T.say(KV.rain, { shot: "lf-guard", push: false, name: "Kevin" }))) return;
          s1.got += 1;
          s1.first += 1;
          Heat.add(-3);
          Juice.xp(8, T.el(".rc-me"), "разговор ни о чём");
        } else if (a5 === "morning") {
          if (!(await T.say(OFF.morning, { who: "officer", name: "Офицер охраны", tag: "Служба безопасности", shot: "lf-guard", push: false }))) return;
          s1.got += 1;
          s1.first += 1;
        } else if (!(await wait(tok, 900))) return;
        T.clearOpts();
        T.st.hint = "";
        if (!(await ride(6, 1100))) return;
        cue("lift.doors.open", { floor: 6 });
        if (!(await T.say(OFF.out, { who: "officer", name: "Офицер охраны", tag: "Служба безопасности", shot: "lf-guard", push: false }))) return;
        cue("lift.doors.close", { floor: 6 });
        T.shot("lf-wait");
        T.st.base = T.st.name = "Kevin";
        T.st.tag = "Коллега · лифт корпуса";
        T.st.text = "";
        T.renderNpc();
        if (!(await ride(7, 1100))) return;

        // ── Этаж 7. Вопрос в дверях ──
        Sound.sfx("ding");
        cue("lift.doors.open", { floor: 7 });
        if (!(await T.say(KV.door1, { shot: "lf-door" }))) return;
        if (!(await T.say(KV.door2, { shot: "lf-door", push: false, hold: 1.1 }))) return;
        if (!(await T.say(KV.door3, { shot: "lf-door", push: false }))) return;
        T.st.body = chipsHTML();
        T.st.hint = "Кевин держит дверь. Лифт уже пищит.";
        cue("lift.alarm.start");
        s1.beats += 1;
        s1.need += 1;
        const r7 = await T.ask([
          { en: LME.forgot, ru: K.ruLine(LME.forgot), id: "forgot" },
          { en: LME.drive, ru: K.ruLine(LME.drive), id: "drive" },
          { en: LME.why, ru: K.ruLine(LME.why), id: "why" }
        ], { tag: "Пока дверь открыта", ms: 9000 });
        cue("lift.alarm.stop");
        if (!live()) return;
        const a7 = r7.timeout ? "silent" : r7.o.id;
        T.st.hint = "";
        if (a7 === "drive") {
          f.rbToldKevinDrive = true;
          s1.got += 1;
          s1.first += 1;
          if (!(await T.say(KV.drive, { shot: "lf-door", push: false }))) return;
        } else if (a7 === "forgot") {
          f.rbKevinWarned = true;
          if (!(await T.say(KV.forgot, { shot: "lf-door", push: false }))) return;
          if (pen(6, "признался Кевину, что не помнишь ночь")) return;
        } else if (a7 === "why") {
          s1.got += 1;
          if (!(await T.say(KV.why, { shot: "lf-door", push: false }))) return;
        } else {
          if (!(await T.say(KV.doorOut, { shot: "lf-door", push: false }))) return;
          if (pen(4, "не ответил Кевину про прошлую ночь")) return;
        }
        T.clearOpts();
        if (!(await T.say(KV.cole, { shot: "lf-door", push: false }))) return;
        cue("lift.doors.close", { floor: 7 });
        T.shot("bg-elevator", { push: "slow" });
        T.st.text = "";
        T.st.name = "";
        const n = $(".rc-npc", host);
        if (n) n.innerHTML = "";
        cue("lift.alone");
        T.think(LTH.end);
        if (!(await ride(8, 1700))) return;
        Sound.sfx("ding");
        cue("lift.doors.open", { floor: 8 });
        f.rbAuroraKnown = true;
        if (slips === 0 && (state.heat || 0) > 0) {
          Heat.add(-8);
          UI.toast("<b>Ни одной оговорки</b> · Кевин ничего не заподозрил", "ok", 3200);
        }
        Notes.add({ kind: "heard", src: "talk", time: "08:55", text: "Лифт, Кевин Брукс. Ночью в 00:00 кто-то изнутри вошёл в тестовый сервер. Вчера мы с Кевином закрыли сессию ровно в 20:00 и вышли вместе. Утром Вэнс снял допуск к Ядру с трёх ведущих — остался один я. Вэнс не кричит: он замолкает. Кевину я вчера сказал, что еду домой, а разбился на Шоссе 9 в 01:40 — и Вэнс его об этом уже спрашивал. На посту сегодня Коул: он записывает всё." });
        Store.save();
        phase = "end";
        T.st.meTag = "Восьмой этаж";
        T.st.body = chipsHTML();
        T.st.after = `<button type="button" class="rc-cta" data-act="finish">Выйти к посту охраны</button>`;
        T.renderMe();
      })();
    });
  }

  // ───────── доска «Я знаю / Он знает» ─────────
  const SLOTS = ["20:00", "00:00", "01:15", "01:40", "02:05", "03:14", "08:12"];
  const KNOW = {
    left: { at: "20:00", chip: "eight sharp", ru: "Закрыл сессию и вышел вместе с Кевином.", from: "Кевин" },
    hack: { at: "00:00", chip: "midnight", ru: "Кто-то изнутри вошёл в тестовый сервер.", from: "Кевин" },
    coffee: { at: "01:15", chip: "TUE 01:15 AM", ru: "Чек VOLT & BREW, Шоссе 9. Два кофе, наличными.", from: "мой карман" },
    crash: { at: "01:40", chip: "around one-forty", ru: "Авария на Шоссе 9.", from: "доктор Миллер" },
    clinic: { at: "02:05", chip: "ADMITTED 02:05 AM", ru: "Меня привезли в клинику.", from: "браслет" },
    sleep: { at: "03:14", chip: "three-fourteen in the morning", ru: "Говорил во сне по-русски. Под запись.", from: "доктор Миллер" },
    wake: { at: "08:12", ru: "Очнулся в палате 204.", from: "" }
  };
  const STAGE_NEW = { doctor: ["crash", "clinic", "sleep"], lift: ["hack", "left"], gate: ["coffee"] };
  const hisList = (stage) => {
    const f = state.flags, n = f.rbNote || {}, out = [];
    if (stage === "doctor") {
      out.push({ t: "Пометка врача к ночной записи 03:14 стоит в очереди на отправку.", tag: "в очереди", hot: true });
      return out;
    }
    out.push({ t: `Доктор Миллер, по телефону: «пациент разговаривает во сне»${n.someone ? " — «и, похоже, с кем-то»" : ""}. ${f.rbAudioDeleted ? "Запись исчезла." : "Запись у него."}`, tag: "со слов врача", hot: !!n.someone });
    out.push({ t: "Авария на Шоссе 9 в 01:40. Кевин Брукс: «куда он ехал — не знаю».", tag: "со слов Кевина" });
    out.push({ t: "Допуск к Ядру остался у одного ведущего — у Алекса Фроста.", tag: "приказ Вэнса" });
    if (stage === "gate") {
      const rc = f.rbReceipt, bl = f.rbBlister;
      if (rc === "ditched") out.push({ t: "Чек с Шоссе 9 — в урне. До Вэнса он не дошёл.", tag: "не дошло", good: true });
      else if (rc) out.push({ t: `Журнал Коула: чек VOLT & BREW, 01:15, два кофе${rc === "found" ? ". Прятал в кулаке" : ""}.`, tag: "журнал поста", hot: true });
      if (bl === "ditched") out.push({ t: "Пустой блистер — в урне. До Вэнса он не дошёл.", tag: "не дошло", good: true });
      else if (bl) out.push({ t: `Журнал Коула: пустой блистер без надписей${bl === "found" ? ". Прятал в кулаке" : ""}.`, tag: "журнал поста", hot: true });
    }
    return out;
  };

  function board(tok, stage) {
    return new Promise((resolve) => {
      const host = $("#scene");
      const f = state.flags;
      const placed = new Set(["wake", ...(f.rbKnow || [])]);
      const fresh = (STAGE_NEW[stage] || []).filter((id) => !placed.has(id));
      const his = hisList(stage);
      let cur = fresh[0] || "", miss = 0, shown = 0, closed = false, hintAt = "", badAt = "";
      const root = document.createElement("section");
      root.className = "rc-stage rc-board";
      host.appendChild(root);
      cue("board.open", { stage });

      const render = () => {
        const byAt = {};
        placed.forEach((id) => { if (KNOW[id]) byAt[KNOW[id].at] = id; });
        root.innerHTML = `<div class="rc-board-in">
            <header class="rc-board-head"><span class="rc-sub">Ночь по минутам</span><h2>Я знаю <i>/</i> Он знает</h2></header>
            <div class="rc-board-cols">
              <div class="rc-board-me">
                <p class="rc-board-cap is-me">Я знаю</p>
                <div class="rc-tl">${SLOTS.map((t) => {
                  const id = byAt[t];
                  const k = id ? KNOW[id] : null;
                  return `<button type="button" class="rc-tl-row ${k ? "is-got" : "is-empty"} ${hintAt === t ? "is-hint" : ""} ${badAt === t ? "is-bad" : ""} ${k && fresh.includes(id) ? "is-new" : ""}" data-slot="${t}" ${k || !cur ? "disabled" : ""}>
                    <b>${t}</b><span>${k ? esc(k.ru) : "пусто"}</span>${k && k.from ? `<em>${esc(k === KNOW.clinic && !f.rbFacts ? "карта пациента" : k.from)}</em>` : ""}</button>`;
                }).join("")}</div>
                ${cur ? `<div class="rc-board-new"><span class="rc-sub">Новое · поставь на своё время</span>
                    <div class="rc-board-chips">${fresh.filter((id) => !placed.has(id)).map((id) => `<button type="button" class="rc-chipbtn ${id === cur ? "is-cur" : ""}" data-chip="${id}"><b class="english">${esc(KNOW[id].chip)}</b><small>${esc(KNOW[id].ru)}</small></button>`).join("")}</div>
                  </div>` : ""}
              </div>
              <div class="rc-board-him">
                <p class="rc-board-cap is-him">Он знает · папка Вэнса</p>
                <div class="rc-his">${his.slice(0, shown).map((h) => `<p class="rc-his-row ${h.hot ? "is-hot" : ""} ${h.good ? "is-good" : ""}"><em>${esc(h.tag)}</em>${esc(h.t)}</p>`).join("")}
                  ${!cur && shown >= his.length ? "" : `<p class="rc-muted">${cur ? "Сначала разложи своё." : "…"}</p>`}</div>
              </div>
            </div>
            ${!cur && shown >= his.length ? `<button type="button" class="rc-cta" data-act="go">Дальше</button>` : ""}
          </div>`;
      };
      const reveal = async () => {
        while (shown < his.length) {
          if (!(await wait(tok, 520))) return;
          if (closed) return;
          shown += 1;
          const h = his[shown - 1];
          cue("board.his", { n: shown, hot: !!h.hot, good: !!h.good });
          Sound.sfx(h.good ? "ok" : "stamp");
          render();
        }
      };
      const place = (t) => {
        if (!cur || closed) return;
        const k = KNOW[cur];
        if (k.at !== t) {
          miss += 1;
          badAt = t;
          if (miss >= 2) hintAt = k.at;
          cue("board.miss", { id: cur });
          Sound.sfx("wrong");
          render();
          setTimeout(() => { if (!closed && badAt === t) { badAt = ""; render(); } }, 420);
          return;
        }
        placed.add(cur);
        cue("board.place", { id: cur, at: t });
        Sound.sfx("pop");
        miss = 0;
        hintAt = "";
        badAt = "";
        cur = fresh.find((id) => !placed.has(id)) || "";
        f.rbKnow = [...placed].filter((id) => id !== "wake");
        Store.save();
        render();
        if (!cur) reveal();
      };
      const close = () => {
        if (closed) return;
        closed = true;
        window.removeEventListener("keydown", onKey);
        cue("board.close", { stage });
        root.remove();
        resolve();
      };
      const onKey = (e) => {
        if (tok.dead || closed || Game.paused || !$("#modal").hidden) return;
        if (e.key === "Enter" && !cur && shown >= his.length) { e.preventDefault(); close(); }
      };
      window.addEventListener("keydown", onKey);
      root.addEventListener("click", (e) => {
        if (tok.dead || closed) return;
        if (e.target.closest("[data-act='go']")) { Sound.sfx("click"); close(); return; }
        const ch = e.target.closest("[data-chip]");
        if (ch) { cur = ch.dataset.chip; miss = 0; hintAt = ""; render(); return; }
        const sl = e.target.closest("[data-slot]");
        if (sl && !sl.disabled) place(sl.dataset.slot);
      });
      Game.onLeave(() => { if (!closed) { closed = true; window.removeEventListener("keydown", onKey); root.remove(); } });
      render();
      if (!cur) reveal();
    });
  }

  // ── Планшет «Он уже отправляет»: тексты новой версии сцены (сама сцена — в rubicon.js) ──
  RubiconPlay.tab = {
    th: {
      start: M("Минута. Сначала — что на записи.", "шёпотом, быстро; он один в палате"),
      heard: M("Это мой голос. Вэнсу это слышать нельзя.", "глухо, после паузы; узнал себя"),
      lock: M("Пациенту — нельзя. Но в карте я не только пациент.", "соображает на ходу"),
      granted: M("Пустило. Теперь — сам файл и чья это палата.", "выдох, сразу дальше"),
      up: M("Уже уходит. По сети.", "резко, на вдохе; первый настоящий испуг"),
      air: M("Сети нет — отправка стоит. Но и планшет меня теперь не услышит.", "ровно, считает варианты"),
      clean: M("Чисто. Только в журнале теперь моя подпись.", "тихо, без радости")
    },
    msg: {
      lock: "Доступ закрыт. Назови себя так, как записано в карте: имя, должность, уровень допуска.",
      granted: "Доступ открыт. Скажи, что сделать с файлом и из какой он палаты. Номер палаты — на браслете.",
      ru: "Терминал не понял ни слова. Ему нужен английский.",
      russia: "Терминал поставил отметку на слове Russia. Ему нужно только то, что в карте: имя, должность, уровень.",
      patient: "Отказ: у пациента нет прав на удаление. В карте слева у тебя есть должность.",
      level: "Отказ: уровень допуска не совпал с картой.",
      vance: "Отказ: голос не совпал с именем. Vance — получатель отчёта, а не ты.",
      room: "Отказ: палата не твоя. Номер — на браслете под планшетом.",
      send: "Стоп: Send отправит файл Вэнсу сразу. Тебе нужно обратное.",
      needRoom: "Какая палата? Терминал ждёт номер с браслета.",
      needAct: "Палата принята. Что сделать с файлом?",
      unknown: "Команда не распознана. Скажи, что сделать с файлом и из какой он палаты.",
      noNet: "Нет сети: сервер не слышит команду. Выключи авиарежим — и отправь ещё раз.",
      missing: (list) => `Не хватает: ${list.join(", ")}. Всё это есть в карте слева.`
    },
    ui: {
      title1: "Шаг 1 · Назови себя по карте",
      title2: "Шаг 2 · Что сделать с файлом",
      submit1: "Запросить доступ",
      submit2: "Отправить команду",
      label1: "Назвать себя голосом",
      label2: "Команда голосом",
      ph1: "или введи по-английски: кто ты по карте",
      ph2: "или введи по-английски: действие и номер палаты",
      guard: "Сначала послушай, что на записи.",
      delLocked: "Сначала прослушай",
      wrist: "Посмотреть на браслет",
      wristSub: "на нём — имя и палата",
      upToast: "Запись уже уходит Вэнсу. Отправка идёт по сети планшета.",
      backToast: "Шаги у двери — и мимо. Ещё полминуты.",
      upFail: "Запись ушла Вэнсу целиком — раньше, чем ты успел её стереть. Через минуту в палату вошли двое из службы безопасности."
    }
  };

  RubiconPlay.board = board;
  RubiconPlay.doctor = doctor;
  // По умолчанию в игре прежние сцены. Пересобранные подключаются только при ?fresh=1.
  RubiconPlay.classic = { cold: RubiconPlay.cold, wake: RubiconPlay.wake, lift: RubiconPlay.lift };
  RubiconPlay.fresh = { cold, ward, doctor, lift, board };
  if (!window.RUB_CLASSIC) {
    RubiconPlay.cold = cold;
    // RubiconPlay.wake не трогаем: палата — прежняя, из js/rubicon.js.
    RubiconPlay.lift = lift;
  }
})();
