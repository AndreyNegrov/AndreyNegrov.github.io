// Режиссура звука Главы 1 «Чужой голос» (сезон «Рубикон»).
// Слушает события window «rub:cue», управляет акустическими пространствами (два языка — два пространства),
// органическим сердцем, дыханием, тишиной, вакуумом, динамическим миксом и предметным Foley.

const RubAudio = (() => {
  const SFX_BASE = "audio/rubicon/sfx/";
  const AMB_BASE = "audio/rubicon/amb/";
  const VER = "?v=2";

  let attached = false;
  let sceneId = "";
  let sceneType = "";
  let coldCutLocked = false;
  let stingLocked = false;
  let liftDoorsOpen = false;
  let exitEchoActive = false;
  let lastGateSay = "water";
  let millerTypingPaused = false;
  let docMonitorFast = false;
  let docMusicCut = false;
  let docMusicTense = false;

  // Кэш загруженных AudioBuffer
  const bufCache = new Map();
  const bufInflight = new Map();

  // Акустические импульсные отклики (IR) для разных помещений главы
  let irs = null;

  // Пользовательские узлы микса поверх Sound
  let worldFilter = null;
  let worldGain = null;
  let worldDuck = null;
  let musicDuck = null;
  let heartBus = null;
  let heartDuck = null;
  let heartGate = null;
  let foleyBus = null;
  let uiBus = null;

  // Постоянные/сценовые генераторы
  let customAmb = null;        // { src, gain, url }
  let floor7Amb = null;        // доп. слой шума 7 этажа при открытии дверей лифта
  let tinnitus = null;         // { o1, o2, gain, active }
  let camWhine = null;         // { o1, o2, gain }
  let failTone = null;         // { osc, gain }
  let breathInNode = null;     // активный вдох (обрывается чисто в любой момент)
  let awayHandle = null;       // таймер-на-слух Коула (кулер / клавиатура)
  let docMonitorIv = null;     // писк монитора у кровати (палата / врач)
  let docTypeTimers = [];      // таймеры печати Миллера в его микрофон
  let whisperBed = null;       // шум потолочного микрофона под ночной записью
  let whisperOverlaySrc = null;// фоновый фрагмент alex_ru на exit.whisper
  let gateSilenceTimer = null;
  let gateSayTimer = null;
  let gateReceiptTimer = null;
  let docTenseTimer1 = null;
  let docTenseTimer2 = null;
  let breathExhaleTimer = null;
  let wipedVoidTimer = null;
  let lastHbIdx = -1;
  let lastTabletStepSec = 99;
  let cottonWoolUntil = 0;
  let lastHeatSoundAt = 0;
  let lastLiftCueAt = 0;

  // Единое состояние дакинга/тишины/вакуума — все переходы сходятся в syncMix()
  const mix = {
    englishVo: false,
    vanceVo: false,
    mindVo: false,
    micOn: false,
    gateSay: false,
    silence: false,
    vacuum: false,
    exitSilence: false,
    exitSeek: false,
    breathExhale: false,
    whisperPlaying: false,
    wipedVoid: false,
    receiptRead: false,
    handsCheck: false,
    placesLow: false,
    liftSlip: false
  };

  function isRubicon() {
    return typeof Pack !== "undefined" && Pack.cur === "rubicon";
  }

  function ctx() {
    return (typeof Sound !== "undefined" && Sound.ensure()) ? Sound.ctx : null;
  }

  function ensureGraph() {
    const cx = ctx();
    if (!cx) return null;
    if (attached && worldFilter) return cx;
    attached = true;

    // Узлы, встроенные в граф Sound (см. Sound.rubiconNodes в js/audio.js)
    const nodes = Sound._rubNodes;
    if (nodes) {
      worldFilter = nodes.worldFilter;
      worldGain = nodes.worldGain;
      worldDuck = nodes.worldDuck;
      musicDuck = nodes.musicDuck;
      heartBus = nodes.heartBus;
      heartDuck = nodes.heartDuck;
      heartGate = nodes.heartGate;
      foleyBus = nodes.foleyBus;
      uiBus = nodes.uiBus;
    } else {
      // Резервная ветка на случай вызова до патча Sound
      worldFilter = cx.createBiquadFilter();
      worldFilter.type = "lowpass";
      worldFilter.frequency.value = 18000;
      worldGain = cx.createGain();
      worldDuck = cx.createGain();
      musicDuck = cx.createGain();
      heartBus = cx.createGain();
      heartDuck = cx.createGain();
      heartGate = cx.createGain();
      foleyBus = cx.createGain();
      uiBus = cx.createGain();
      worldDuck.connect(worldFilter);
      foleyBus.connect(worldDuck);
      worldFilter.connect(worldGain);
      worldGain.connect(cx.destination);
      heartBus.connect(heartDuck);
      heartDuck.connect(heartGate);
      heartGate.connect(cx.destination);
      uiBus.connect(cx.destination);
    }

    buildImpulseResponses(cx);
    return cx;
  }

  // ───────── Генерация стерео-импульсов (IR) для акустики каждого помещения ─────────
  function makeIR(cx, rt60, preDelayMs, lpHz, earlyList, seed) {
    const sr = cx.sampleRate;
    const len = Math.max(128, Math.floor((rt60 + 0.08) * sr));
    const buf = cx.createBuffer(2, len, sr);
    let s = seed >>> 0;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return (s / 4294967296) * 2 - 1;
    };
    const pre = Math.floor((preDelayMs / 1000) * sr);
    const alpha = Math.min(0.98, Math.exp(-2 * Math.PI * lpHz / sr));
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        if (i < pre) { d[i] = 0; continue; }
        const t = (i - pre) / sr;
        const env = Math.exp(-6.9077 * t / Math.max(0.05, rt60));
        const w = rand() * env * 0.24;
        lp = lp * alpha + w * (1 - alpha);
        d[i] = lp;
      }
      for (const [ms, gl, gr] of earlyList) {
        const idx = Math.floor((ms / 1000) * sr);
        if (idx >= 0 && idx < len) d[idx] += (ch === 0 ? gl : gr);
      }
      // Нормируем энергию хвоста
      let e = 0;
      for (let i = 0; i < len; i++) e += d[i] * d[i];
      const norm = 1 / Math.max(0.001, Math.sqrt(e));
      for (let i = 0; i < len; i++) d[i] *= norm;
    }
    return buf;
  }

  function buildImpulseResponses(cx) {
    if (irs) return;
    irs = {
      // Палата 204: стекло и медицинские стены
      clinic: makeIR(cx, 0.34, 7, 3600, [[9, 0.38, 0.22], [17, 0.20, 0.34], [28, 0.16, 0.14]], 101),
      // Лифт: маленькая стеклянно-металлическая кабина
      lift: makeIR(cx, 0.24, 3, 4400, [[5, 0.44, 0.36], [11, 0.30, 0.34], [18, 0.20, 0.18]], 202),
      // Лифт с открытыми дверями на 7 этаж
      liftOpen: makeIR(cx, 0.56, 9, 3400, [[11, 0.34, 0.26], [23, 0.24, 0.28], [39, 0.16, 0.18]], 203),
      // Пост охраны Коула: большой гулкий холл из камня и стекла
      hall: makeIR(cx, 0.96, 14, 4200, [[15, 0.46, 0.28], [24, 0.26, 0.42], [38, 0.28, 0.24], [55, 0.18, 0.20]], 303),
      // Кабинет полиграфа Вэнса: ковёр, мягкие панели, «шкатулка»
      poly: makeIR(cx, 0.16, 3, 2100, [[6, 0.28, 0.24], [13, 0.14, 0.16]], 404)
    };
  }

  // ───────── Загрузка и проигрывание аудиоклипов ─────────
  async function loadBuf(url) {
    const cx = ensureGraph();
    if (!cx) return null;
    if (bufCache.has(url)) return bufCache.get(url);
    if (bufInflight.has(url)) return bufInflight.get(url);
    const p = (async () => {
      try {
        const r = await fetch(url);
        if (!r.ok) throw new Error("http " + r.status);
        const ab = await r.arrayBuffer();
        const decoded = await cx.decodeAudioData(ab);
        bufCache.set(url, decoded);
        return decoded;
      } catch (e) {
        return null;
      } finally {
        bufInflight.delete(url);
      }
    })();
    bufInflight.set(url, p);
    return p;
  }

  function playBuf(url, { bus = "foley", vol = 1, rate = 1, loop = false, delay = 0, pan = 0, hp = 0, lp = 0 } = {}) {
    const cx = ensureGraph();
    if (!cx) return null;
    let src = null, gainNode = null, stopped = false;
    const targetBus = bus === "heart" ? heartBus : bus === "ui" ? uiBus : foleyBus;
    const handle = {
      stop(fade = 0.04) {
        if (stopped) return;
        stopped = true;
        if (gainNode && cx) {
          const t = cx.currentTime;
          try {
            gainNode.gain.cancelScheduledValues(t);
            gainNode.gain.setTargetAtTime(0.0001, t, Math.max(0.005, fade * 0.35));
          } catch { /* ok */ }
        }
        if (src) {
          const s = src;
          setTimeout(() => { try { s.stop(); } catch { /* ok */ } }, Math.max(40, fade * 1000 + 40));
        }
      },
      setGain(v, tc = 0.08) {
        if (gainNode && cx && !stopped) {
          try { gainNode.gain.setTargetAtTime(v, cx.currentTime, tc); } catch { /* ok */ }
        }
      },
      setRate(r, tc = 0.12) {
        if (src && cx && !stopped) {
          try { src.playbackRate.setTargetAtTime(r, cx.currentTime, tc); } catch { /* ok */ }
        }
      }
    };
    loadBuf(url).then((buf) => {
      if (!buf || stopped) return;
      if (cx.state === "suspended") cx.resume().catch(() => {});
      src = cx.createBufferSource();
      src.buffer = buf;
      src.loop = loop;
      src.playbackRate.value = rate;
      let node = src;
      if (hp > 0) {
        const f = cx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp;
        node.connect(f); node = f;
      }
      if (lp > 0) {
        const f = cx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp;
        node.connect(f); node = f;
      }
      if (pan !== 0 && cx.createStereoPanner) {
        const p = cx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
        node.connect(p); node = p;
      }
      gainNode = cx.createGain();
      gainNode.gain.value = vol;
      node.connect(gainNode);
      gainNode.connect(targetBus);
      src.start(cx.currentTime + Math.max(0, delay));
    });
    return handle;
  }

  const sfxUrl = (name) => `${SFX_BASE}${name}.ogg${VER}`;
  const ambUrl = (name) => `${AMB_BASE}${name}.ogg${VER}`;

  function preloadSet(names) {
    names.forEach((n) => loadBuf(n.startsWith("amb-") ? ambUrl(n) : sfxUrl(n)));
  }

  // ───────── Сценовые эмбиент-слои ─────────
  function stopCustomAmb(fade = 0.45) {
    if (customAmb) {
      customAmb.stop(fade);
      customAmb = null;
    }
    if (floor7Amb) {
      floor7Amb.stop(fade);
      floor7Amb = null;
    }
  }

  function startCustomAmb(ambName, vol = 0.72, fadeIn = 0.9) {
    const cx = ensureGraph();
    if (!cx) return;
    const url = ambUrl(ambName);
    if (customAmb && customAmb.url === url) return;
    if (customAmb) customAmb.stop(0.35);
    const h = playBuf(url, { bus: "foley", vol: 0.0001, loop: true });
    if (h) {
      h.url = url;
      customAmb = h;
      setTimeout(() => { if (customAmb === h) h.setGain(vol, fadeIn * 0.45); }, 40);
    }
  }

  // ───────── Единый миксер (приоритеты, тишина, вакуум, дакинг) ─────────
  function syncMix(opts = {}) {
    const cx = ensureGraph();
    if (!cx || !worldFilter || !worldGain || !worldDuck || !musicDuck || !heartDuck) return;
    const t = cx.currentTime;

    // 1. Музыка (тишина 3.3, вакуум 3.4, ночная запись 4.3, пустота стирания, дакинг под речь/микрофон)
    let mTarget = 1.0;
    let mTime = opts.musicTime ?? 0.14;
    if (mix.exitSilence || mix.wipedVoid || mix.whisperPlaying || mix.silence || mix.vacuum) {
      mTarget = 0.0001;
      mTime = mix.silence ? 0.10 : mix.vacuum ? 0.45 : mix.wipedVoid ? 0.03 : 0.09;
    } else {
      if (mix.receiptRead) mTarget *= 0.25;
      if (mix.handsCheck) mTarget *= 0.08;
      if (mix.placesLow) mTarget *= 0.34;
      if (mix.liftSlip) mTarget *= 0.14;
      if (mix.englishVo) mTarget *= 0.40;
      else if (mix.mindVo) mTarget *= 0.62;
      if (mix.micOn || mix.gateSay) mTarget *= 0.45;
      if (mix.breathExhale) mTarget *= 0.65;
      if (sceneId === "r1-debrief" || sceneId === "r1-next") mTarget *= 0.48;
      if (sceneId === "r1-wake") mTarget *= 0.42;
      if (sceneId === "r1-tablet") mTarget *= 0.56;
    }
    musicDuck.gain.cancelScheduledValues(t);
    musicDuck.gain.setTargetAtTime(Math.max(0.0001, mTarget), t, mTime);

    // 2. Фон комнаты / эмбиент / Foley дакинг
    let wDuck = 1.0;
    if (mix.englishVo) wDuck *= 0.58;
    else if (mix.mindVo) wDuck *= 0.78;
    if (mix.micOn || mix.gateSay) wDuck *= 0.62;
    if (mix.exitSeek) wDuck *= 0.62;
    if (mix.breathExhale) wDuck *= 0.58;
    if (mix.wipedVoid) wDuck *= 0.14;
    worldDuck.gain.cancelScheduledValues(t);
    worldDuck.gain.setTargetAtTime(Math.max(0.0001, wDuck), t, opts.duckTime ?? 0.11);

    // 3. Мир: вакуум (3.4) / предтитровая тишина (4.7) / вата (4.1 защищена по cottonWoolUntil) / обрыв cold.cut
    if (!opts.keepWorldFilter && !coldCutLocked) {
      const inCottonWool = cottonWoolUntil > t;
      if (mix.exitSilence) {
        worldGain.gain.cancelScheduledValues(t);
        worldGain.gain.setTargetAtTime(0.0001, t, 0.05);
      } else if (mix.vacuum) {
        worldFilter.frequency.cancelScheduledValues(t);
        worldFilter.frequency.setTargetAtTime(245, t, 0.52);
        worldGain.gain.cancelScheduledValues(t);
        worldGain.gain.setTargetAtTime(0.125, t, 0.52); // -18 дБ
      } else if (!opts.cottonWool) {
        const retTime = opts.worldReturnTime ?? 0.35;
        if (!inCottonWool) {
          worldFilter.frequency.cancelScheduledValues(t);
          worldFilter.frequency.setTargetAtTime(18000, t, retTime);
        }
        worldGain.gain.cancelScheduledValues(t);
        worldGain.gain.setTargetAtTime(1.0, t, retTime);
      }
    }

    // 4. Сердце: под репликой Вэнса −6 дБ (0.50), в молчании — на первом плане (1.0)
    let hTarget = 1.0;
    if (mix.vanceVo) hTarget *= 0.50;
    else if (mix.englishVo) hTarget *= 0.65;
    else if (mix.mindVo) hTarget *= 0.84;
    if (mix.breathExhale) hTarget *= 0.66;
    heartDuck.gain.cancelScheduledValues(t);
    heartDuck.gain.setTargetAtTime(hTarget, t, 0.09);
  }

  // ───────── Акустический маршрутизатор голосов (два языка — два пространства) ─────────
  function makeSoftClipCurve(amount) {
    const n = 256, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i * 2) / n - 1; c[i] = Math.tanh(x * amount); }
    return c;
  }

  function routeVoice(srcNode, who, opts = {}) {
    const cx = ensureGraph();
    if (!cx || !isRubicon()) return srcNode;
    buildImpulseResponses(cx);

    // 1. РУССКИЙ ВНУТРЕННИЙ ГОЛОС (mind): сухо, близко «в черепе», центр, без реверберации, тише английской речи
    if (who === "mind") {
      const low = cx.createBiquadFilter(); low.type = "lowshelf"; low.frequency.value = 185; low.gain.value = 2.4;
      const hi = cx.createBiquadFilter(); hi.type = "highshelf"; hi.frequency.value = 6500; hi.gain.value = -2.6;
      const g = cx.createGain(); g.gain.value = 0.74;
      srcNode.connect(low); low.connect(hi); hi.connect(g);
      return g;
    }

    // 2. НОЧНАЯ ЗАПИСЬ С ПОТОЛОЧНОГО МИКРОФОНА (alex_ru)
    if (who === "alex_ru") {
      const hp = cx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 270;
      const lp = cx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3400;
      const pk = cx.createBiquadFilter(); pk.type = "peaking"; pk.frequency.value = 1550; pk.Q.value = 1.1; pk.gain.value = 3.0;
      const ws = cx.createWaveShaper(); ws.curve = makeSoftClipCurve(1.45);
      const out = cx.createGain(); out.gain.value = 0.92;
      srcNode.connect(hp); hp.connect(lp); lp.connect(pk); pk.connect(ws);
      ws.connect(out);
      if (irs && irs.clinic) {
        const conv = cx.createConvolver(); conv.buffer = irs.clinic;
        const wet = cx.createGain(); wet.gain.value = 0.28;
        ws.connect(conv); conv.connect(wet); wet.connect(out);
      }
      return out;
    }

    // 3. ВОСПОМИНАНИЕ ВЭНСА В КОРИДОРЕ (r1-exit, exit.echo): суше, уже, тише, БЕЗ комнаты
    if (who === "vance" && (sceneId === "r1-exit" || exitEchoActive)) {
      const hp = cx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 360;
      const lp = cx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3100;
      const g = cx.createGain(); g.gain.value = 0.66;
      srcNode.connect(hp); hp.connect(lp); lp.connect(g);
      return g;
    }

    // 4. ГОЛОС ВЭНСА НА ТЕЛЕФОНЕ В СЦЕНЕ ПЛАНШЕТА (r1-tablet)
    if (who === "vance" && sceneId === "r1-tablet") {
      const hp = cx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 220;
      const lp = cx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5000;
      const g = cx.createGain(); g.gain.value = 0.94;
      srcNode.connect(hp); hp.connect(lp); lp.connect(g);
      return g;
    }

    // 5. ДОКТОР МИЛЛЕР ИЗ ДИНАМИКА ПЛАНШЕТА (r1-doctor)
    if (who === "miller" && sceneId === "r1-doctor") {
      const hp = cx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 265;
      const lp = cx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4600;
      const pk = cx.createBiquadFilter(); pk.type = "peaking"; pk.frequency.value = 1480; pk.Q.value = 1.0; pk.gain.value = 2.6;
      const out = cx.createGain(); out.gain.value = 0.96;
      srcNode.connect(hp); hp.connect(lp); lp.connect(pk);
      pk.connect(out);
      if (irs && irs.clinic) {
        const conv = cx.createConvolver(); conv.buffer = irs.clinic;
        const wet = cx.createGain(); wet.gain.value = 0.15;
        pk.connect(conv); conv.connect(wet); wet.connect(out);
      }
      return out;
    }

    // 6. ЖИВЫЕ АНГЛИЙСКИЕ РЕПЛИКИ В АКУСТИКЕ КОНКРЕТНОГО ПОМЕЩЕНИЯ
    let irBuf = null, wetLevel = 0.0, gainLevel = 1.0;
    if (who === "guard" || sceneId === "r1-pocket") {
      // Большой гулкий холл (камень + стекло)
      irBuf = irs && irs.hall;
      wetLevel = 0.34;
    } else if (who === "vance" && (sceneId === "r1-polygraph" || sceneId === "r1-cold")) {
      // Мёртвый близкий кабинет-«шкатулка» с ковром и панелями
      irBuf = irs && irs.poly;
      wetLevel = 0.13;
    } else if (who === "kevin" || sceneId === "r1-lift") {
      // Кабина лифта (при открытых дверях 7 этажа — просторнее и чуть тише!)
      irBuf = irs && (liftDoorsOpen ? irs.liftOpen : irs.lift);
      wetLevel = liftDoorsOpen ? 0.30 : 0.25;
      gainLevel = liftDoorsOpen ? 0.80 : 0.96;
    } else if (who === "miller" && sceneId === "r1-tablet") {
      // Миллер зашёл в палату лично
      irBuf = irs && irs.clinic;
      wetLevel = 0.22;
    }

    if (!irBuf || wetLevel <= 0) return srcNode;
    const hp = cx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 80;
    const out = cx.createGain(); out.gain.value = gainLevel;
    const dry = cx.createGain(); dry.gain.value = 1.0;
    const conv = cx.createConvolver(); conv.buffer = irBuf;
    const wet = cx.createGain(); wet.gain.value = wetLevel;
    srcNode.connect(hp);
    hp.connect(dry); dry.connect(out);
    hp.connect(conv); conv.connect(wet); wet.connect(out);
    return out;
  }

  // Хуки начала и конца реплики из Voice (js/audio.js) для точного микса и дакинга
  function onVoiceStart(who) {
    if (!isRubicon()) return;
    if (who === "mind") {
      mix.mindVo = true;
      mix.englishVo = false;
      mix.vanceVo = false;
    } else if (who === "alex_ru") {
      mix.whisperPlaying = true;
      startWhisperBed();
    } else if (who && who !== "guest") {
      mix.englishVo = true;
      mix.vanceVo = who === "vance";
      mix.mindVo = false;
      if (who === "miller" && sceneId === "r1-doctor") {
        if (millerTypingPaused) {
          // На ошибке игрока Миллер перестаёт печатать на свою следующую реплику!
          millerTypingPaused = false;
          stopDocTyping();
        } else {
          startDocTyping();
        }
      }
    }
    syncMix();
  }

  function onVoiceEnd(who) {
    if (!isRubicon()) return;
    if (who === "mind") mix.mindVo = false;
    else if (who === "alex_ru") {
      mix.whisperPlaying = false;
      stopWhisperBed();
    } else if (who && who !== "guest") {
      mix.englishVo = false;
      mix.vanceVo = false;
      if (who === "miller") stopDocTyping();
    }
    syncMix({ musicTime: 0.35, duckTime: 0.28 });
  }

  function onMicState(active) {
    if (!isRubicon()) return;
    mix.micOn = !!active;
    syncMix({ musicTime: active ? 0.08 : 0.28, duckTime: active ? 0.08 : 0.25 });
  }

  // ───────── 3.1 СЕРДЦЕ (pulse.beat) и ЗВОН В УШАХ >110 BPM ─────────
  function setTinnitus(level, tc = 0.25) {
    const cx = ensureGraph();
    if (!cx || !heartGate) return;
    if (level <= 0.0002) {
      if (tinnitus) {
        try { tinnitus.gain.gain.setTargetAtTime(0.0001, cx.currentTime, tc); } catch { /* ok */ }
      }
      return;
    }
    if (!tinnitus) {
      const o1 = cx.createOscillator(), o2 = cx.createOscillator(), g = cx.createGain();
      o1.type = "sine"; o1.frequency.value = 5780;
      o2.type = "sine"; o2.frequency.value = 5787;
      g.gain.value = 0.0001;
      o1.connect(g); o2.connect(g); g.connect(heartGate);
      o1.start(); o2.start();
      tinnitus = { o1, o2, gain: g };
    }
    try { tinnitus.gain.gain.setTargetAtTime(level, cx.currentTime, tc); } catch { /* ok */ }
  }

  function stopTinnitusHard() {
    if (!tinnitus) return;
    const t = tinnitus;
    tinnitus = null;
    try {
      const cx = ctx();
      if (cx) { t.gain.gain.cancelScheduledValues(cx.currentTime); t.gain.gain.setValueAtTime(0, cx.currentTime); }
      t.o1.stop(); t.o2.stop();
    } catch { /* ok */ }
  }

  function onPulseBeat(bpmRaw, beatScene) {
    if (!isRubicon()) return;
    if (coldCutLocked && (beatScene === "cold" || sceneId === "r1-cold")) return;
    const cx = ensureGraph();
    if (!cx) return;

    const bpm = Math.max(60, Math.min(150, Number(bpmRaw) || 80));
    const isFlat72 = sceneId === "r1-polygraph" && bpm <= 74 && mix.vacuum;

    // 3 зоны по ТЗ 3.1: <=86 (подушка), 86-110 (тук-тук), >110 (красная зона: щелчок + звон в ушах)
    const zone = (stingLocked || bpm > 110) ? "hot" : bpm > 86 ? "mid" : "soft";
    let idx = Math.floor(Math.random() * 3) + 1;
    if (idx === lastHbIdx) idx = (idx % 3) + 1;
    lastHbIdx = idx;

    // Органическая вариативность (кроме пугающе ровных 72 ударов после главного вопроса)
    const rate = isFlat72 ? 1.0 : (0.965 + Math.random() * 0.07);
    const volBase = zone === "hot"
      ? 0.92 + Math.min(0.28, (bpm - 110) * 0.011)
      : zone === "mid"
        ? 0.68 + ((bpm - 86) / 24) * 0.22
        : isFlat72 ? 0.56 : 0.44 + Math.max(0, (bpm - 70) / 16) * 0.18;
    const vol = volBase * (isFlat72 ? 1.0 : (0.94 + Math.random() * 0.12));

    playBuf(sfxUrl(`hb-${zone}-${idx}`), { bus: "heart", vol, rate });

    // Тонкий звон в ушах выше порога 110 BPM
    if (zone === "hot") {
      const over = Math.max(4, bpm - 110);
      setTinnitus(Math.min(0.026, 0.007 + over * 0.0008), 0.28);
    } else {
      setTinnitus(0, 0.35);
    }
  }

  // ───────── 3.2 ДЫХАНИЕ НА ПОЛИГРАФЕ (breath.in / breath.out) ─────────
  function stopBreathIn(fadeMs = 45) {
    if (!breathInNode) return;
    const b = breathInNode;
    breathInNode = null;
    const cx = ctx();
    if (!cx) return;
    const t = cx.currentTime;
    try {
      b.gain.gain.cancelScheduledValues(t);
      b.gain.gain.setTargetAtTime(0.0001, t, fadeMs / 3000);
      setTimeout(() => { try { b.src.stop(); } catch { /* ok */ } }, fadeMs + 60);
    } catch { /* ok */ }
  }

  function startBreathIn() {
    const cx = ensureGraph();
    if (!cx) return;
    stopBreathIn(30);
    // Носовой вдох героя до 3.2 с, красиво обрываемый в любой момент
    const dur = 3.4;
    const n = Math.floor(cx.sampleRate * dur);
    const buf = cx.createBuffer(1, n, cx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.296; b2 = 0.57 * b2 + w * 1.05;
      d[i] = (b0 + b1 + b2 + w * 0.18) * 0.20;
    }
    const src = cx.createBufferSource();
    src.buffer = buf;
    const bp1 = cx.createBiquadFilter(); bp1.type = "bandpass"; bp1.Q.value = 1.6;
    const bp2 = cx.createBiquadFilter(); bp2.type = "bandpass"; bp2.Q.value = 2.2;
    const g = cx.createGain();
    const g2 = cx.createGain(); g2.gain.value = 0.42;
    const t = cx.currentTime;
    bp1.frequency.setValueAtTime(640, t);
    bp1.frequency.linearRampToValueAtTime(980, t + 2.6);
    bp2.frequency.setValueAtTime(2200, t);
    bp2.frequency.linearRampToValueAtTime(3100, t + 2.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.28);
    g.gain.linearRampToValueAtTime(0.32, t + 1.9);
    g.gain.linearRampToValueAtTime(0.16, t + 3.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp1); bp1.connect(g);
    src.connect(bp2); bp2.connect(g2); g2.connect(g);
    g.connect(uiBus);
    src.start(t);
    src.stop(t + dur + 0.05);
    breathInNode = { src, gain: g };
    src.onended = () => { if (breathInNode && breathInNode.src === src) breathInNode = null; };
  }

  function playBreathOut(detail = {}) {
    stopBreathIn(40);
    const cx = ensureGraph();
    if (!cx) return;
    const t = cx.currentTime;

    if (detail.good) {
      // Длинный ровный выдох; на секунду весь мир приглушается, сердце отступает
      playBreathNoise(cx, 1.38, 420, 230, 1450, 900, 0.30, 0.14);
      mix.breathExhale = true;
      clearTimeout(breathExhaleTimer);
      syncMix({ duckTime: 0.12, musicTime: 0.14 });
      breathExhaleTimer = setTimeout(() => {
        mix.breathExhale = false;
        syncMix({ duckTime: 0.35, musicTime: 0.45 });
      }, 1050);
    } else if (detail.why === "late") {
      // Передержал: судорожный вдох + лёгкое головокружение (звон на 0.5 с)
      playBreathNoise(cx, 0.34, 820, 1450, 2600, 3800, 0.34, 0.03);
      const o = cx.createOscillator(), g = cx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(4920, t);
      o.frequency.linearRampToValueAtTime(4650, t + 0.55);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.024, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);
      o.connect(g); g.connect(uiBus);
      o.start(t); o.stop(t + 0.6);
    } else {
      // Рано: короткий сорванный выдох
      playBreathNoise(cx, 0.28, 560, 440, 1750, 1400, 0.22, 0.025);
    }
  }

  function playBreathNoise(cx, dur, f1a, f1b, f2a, f2b, vol, atk) {
    const n = Math.floor(cx.sampleRate * dur);
    const buf = cx.createBuffer(1, n, cx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.296; b2 = 0.57 * b2 + w * 1.05;
      d[i] = (b0 + b1 + b2 + w * 0.18) * 0.20;
    }
    const src = cx.createBufferSource(); src.buffer = buf;
    const bp1 = cx.createBiquadFilter(); bp1.type = "bandpass"; bp1.Q.value = 1.4;
    const bp2 = cx.createBiquadFilter(); bp2.type = "bandpass"; bp2.Q.value = 2.0;
    const g = cx.createGain(), g2 = cx.createGain(); g2.gain.value = 0.35;
    const t = cx.currentTime;
    bp1.frequency.setValueAtTime(f1a, t); bp1.frequency.exponentialRampToValueAtTime(Math.max(80, f1b), t + dur);
    bp2.frequency.setValueAtTime(f2a, t); bp2.frequency.exponentialRampToValueAtTime(Math.max(120, f2b), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp1); bp1.connect(g);
    src.connect(bp2); bp2.connect(g2); g2.connect(g);
    g.connect(uiBus);
    src.start(t); src.stop(t + dur + 0.05);
  }

  // ───────── 4.1 / 4.2 МОНИТОР У КРОВАТИ И КЛАВИАТУРА МИЛЛЕРА ─────────
  function stopDocMonitor() {
    if (docMonitorIv) { clearInterval(docMonitorIv); docMonitorIv = null; }
  }

  function startDocMonitor(bpm = 76) {
    stopDocMonitor();
    const intervalMs = Math.round(60000 / bpm);
    const blip = () => {
      if (typeof Game !== "undefined" && Game.paused) return;
      if (sceneId !== "r1-wake" && sceneId !== "r1-doctor") { stopDocMonitor(); return; }
      const cx = ensureGraph();
      if (!cx || cx.state !== "running") return;
      const t = cx.currentTime;
      const o = cx.createOscillator(), g = cx.createGain();
      o.type = "sine";
      o.frequency.value = docMonitorFast ? 830 : 760;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(sceneId === "r1-wake" ? 0.022 : 0.015, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
      o.connect(g); g.connect(foleyBus);
      o.start(t); o.stop(t + 0.07);
    };
    docMonitorIv = setInterval(blip, intervalMs);
  }

  function stopDocTyping() {
    docTypeTimers.forEach(clearTimeout);
    docTypeTimers = [];
  }

  function startDocTyping() {
    stopDocTyping();
    // Тихое печатание Миллера в его микрофон (пропущенное через узкий фильтр микрофона планшета)
    let t = 280 + Math.random() * 400;
    const bursts = 3;
    for (let b = 0; b < bursts; b++) {
      const keys = 3 + Math.floor(Math.random() * 5);
      for (let k = 0; k < keys; k++) {
        const at = t;
        docTypeTimers.push(setTimeout(() => {
          if (sceneId !== "r1-doctor" || !mix.englishVo || millerTypingPaused) return;
          playBuf(sfxUrl("cole-key-tap"), {
            bus: "foley", vol: 0.13 + Math.random() * 0.06,
            rate: 0.9 + Math.random() * 0.22, hp: 650, lp: 3800, pan: -0.15
          });
        }, at));
        t += 78 + Math.random() * 68;
      }
      t += 480 + Math.random() * 620;
    }
  }

  // ───────── 4.3 ПОТОЛОЧНЫЙ МИКРОФОН НОЧНОЙ ЗАПИСИ ─────────
  function stopWhisperBed() {
    if (!whisperBed) return;
    const wb = whisperBed;
    whisperBed = null;
    const cx = ctx();
    if (!cx) return;
    try {
      wb.gain.gain.setTargetAtTime(0.0001, cx.currentTime, 0.08);
      setTimeout(() => { try { wb.src.stop(); } catch { /* ok */ } }, 280);
    } catch { /* ok */ }
  }

  function startWhisperBed() {
    stopWhisperBed();
    const cx = ensureGraph();
    if (!cx) return;
    // Шум потолочного микрофона палаты + далёкий приглушённый дождь
    const len = cx.sampleRate * 4;
    const buf = cx.createBuffer(1, len, cx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.992 * b0 + w * 0.08;
      b1 = 0.85 * b1 + w * 0.25;
      d[i] = (b0 + b1 + w * 0.12) * 0.18;
    }
    const src = cx.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = cx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1350; bp.Q.value = 0.55;
    const g = cx.createGain(); g.gain.setValueAtTime(0.0001, cx.currentTime);
    g.gain.setTargetAtTime(0.11, cx.currentTime, 0.12);
    src.connect(bp); bp.connect(g); g.connect(uiBus);
    src.start();
    whisperBed = { src, gain: g };
  }

  // ───────── 4.5 ТАЙМЕР-НА-СЛУХ КОУЛА (кулер / клавиатура + tick параметр) ─────────
  function stopGateAway() {
    if (!awayHandle) return;
    const ah = awayHandle;
    awayHandle = null;
    if (ah.pour) ah.pour.stop(0.06);
    if (ah.typeTimer) clearTimeout(ah.typeTimer);
  }

  function startGateAway(ms) {
    stopGateAway();
    const kind = lastGateSay === "vance" ? "monitor" : "cooler";
    const h = { kind, ms, pour: null, typeTimer: null, tapered: false, stoppedAction: false, creaked: false };
    awayHandle = h;

    if (kind === "cooler") {
      // Кулер за спиной слева: вода льётся в стакан, пока льётся — Коул не смотрит
      h.pour = playBuf(sfxUrl("cole-water-pour"), { bus: "foley", vol: 0.72, rate: 0.96, pan: -0.28 });
    } else {
      // Монитор справа: ровные серии клавиш, пока печатает — Коул не смотрит
      const scheduleTap = () => {
        if (awayHandle !== h || h.stoppedAction) return;
        const slowFactor = h.tapered ? 2.1 : 1.0;
        playBuf(sfxUrl("cole-key-tap"), {
          bus: "foley",
          vol: h.tapered ? 0.34 : (0.48 + Math.random() * 0.14),
          rate: 0.88 + Math.random() * 0.24,
          pan: 0.26
        });
        const burstPause = !h.tapered && Math.random() < 0.22 ? 260 : 0;
        h.typeTimer = setTimeout(scheduleTap, (95 + Math.random() * 90 + burstPause) * slowFactor);
      };
      // Если Коул только что начал вбивать слово кроссворда (gate.word.solved), даём короткому аккорду и первым ударам доиграть плавно
      h.typeTimer = setTimeout(scheduleTap, 680);
    }
  }

  function tickGateAway(leftMs) {
    const h = awayHandle;
    if (!h) return;
    // Параметр последних 2200 мс: НЕ триггер на каждый тик, а плавный переход к развороту!
    if (leftMs <= 1650 && !h.tapered) {
      h.tapered = true;
      if (h.pour) {
        // Стакан почти полон: струя чуть выше и тише
        h.pour.setRate(1.16, 0.35);
        h.pour.setGain(0.42, 0.35);
      }
    }
    if (leftMs <= 950 && !h.stoppedAction) {
      h.stoppedAction = true;
      if (h.pour) {
        h.pour.stop(0.18);
        h.pour = null;
      }
      if (h.typeTimer) {
        clearTimeout(h.typeTimer);
        h.typeTimer = null;
        // Финальное нажатие Enter
        playBuf(sfxUrl("cole-key-tap"), { bus: "foley", vol: 0.56, rate: 0.76, pan: 0.26 });
      }
    }
    if (leftMs <= 680 && !h.creaked) {
      h.creaked = true;
      // Скрип стула / шаг обратно — игрок БЕЗ взгляда на экран слышит «он сейчас обернётся»!
      playBuf(sfxUrl("cole-chair-creak"), { bus: "foley", vol: 0.76, pan: h.kind === "cooler" ? -0.18 : 0.18 });
    }
  }

  // ───────── 4.7 ЭЛЕКТРИЧЕСКИЙ ПИСК КАМЕРЫ ПОД ПОТОЛКОМ (exit.seek) ─────────
  function stopCamWhine(fade = 0.12) {
    if (!camWhine) return;
    const cw = camWhine;
    camWhine = null;
    const cx = ctx();
    if (!cx) return;
    try {
      cw.gain.gain.setTargetAtTime(0.0001, cx.currentTime, fade * 0.35);
      setTimeout(() => { try { cw.o1.stop(); cw.o2.stop(); } catch { /* ok */ } }, fade * 1000 + 80);
    } catch { /* ok */ }
  }

  function startCamWhine() {
    stopCamWhine(0.05);
    const cx = ensureGraph();
    if (!cx) return;
    const o1 = cx.createOscillator(), o2 = cx.createOscillator(), g = cx.createGain();
    o1.type = "sine"; o1.frequency.value = 3740;
    o2.type = "triangle"; o2.frequency.value = 1870;
    const g2 = cx.createGain(); g2.gain.value = 0.22;
    g.gain.setValueAtTime(0.0001, cx.currentTime);
    g.gain.setTargetAtTime(0.022, cx.currentTime, 0.55);
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(uiBus);
    o1.start(); o2.start();
    camWhine = { o1, o2, gain: g };
  }

  // ───────── 4.6 СПЛОШНОЙ ТОН МОНИТОРА НА ПРОВАЛЕ (poly.fail) ─────────
  function stopFailTone() {
    if (!failTone) return;
    const ft = failTone;
    failTone = null;
    const cx = ctx();
    if (!cx) return;
    try {
      ft.gain.gain.setTargetAtTime(0.0001, cx.currentTime, 0.08);
      setTimeout(() => { try { ft.osc.stop(); } catch { /* ok */ } }, 300);
    } catch { /* ok */ }
  }

  function startFailTone() {
    stopFailTone();
    const cx = ensureGraph();
    if (!cx) return;
    const osc = cx.createOscillator(), g = cx.createGain();
    osc.type = "sine";
    osc.frequency.value = 987.77;
    g.gain.setValueAtTime(0.0001, cx.currentTime);
    g.gain.setTargetAtTime(0.048, cx.currentTime, 0.14);
    osc.connect(g); g.connect(uiBus);
    osc.start();
    failTone = { osc, gain: g };
  }

  // ───────── Очистка при смене сцены / выходе в меню ─────────
  function resetSceneAudio() {
    stopCustomAmb(0.35);
    stopDocMonitor();
    stopDocTyping();
    stopBreathIn(30);
    stopGateAway();
    stopWhisperBed();
    stopCamWhine(0.08);
    stopFailTone();
    stopTinnitusHard();
    if (whisperOverlaySrc) { whisperOverlaySrc.stop(0.1); whisperOverlaySrc = null; }
    clearTimeout(gateSilenceTimer);
    clearTimeout(gateSayTimer);
    clearTimeout(gateReceiptTimer);
    clearTimeout(docTenseTimer1);
    clearTimeout(docTenseTimer2);
    clearTimeout(breathExhaleTimer);
    clearTimeout(wipedVoidTimer);

    coldCutLocked = false;
    stingLocked = false;
    liftDoorsOpen = false;
    exitEchoActive = false;
    millerTypingPaused = false;
    docMonitorFast = false;
    docMusicCut = false;
    docMusicTense = false;
    lastTabletStepSec = 99;
    cottonWoolUntil = 0;
    lastHeatSoundAt = 0;
    lastLiftCueAt = 0;

    Object.keys(mix).forEach((k) => { mix[k] = false; });

    const cx = ctx();
    if (cx && heartGate) {
      const t = cx.currentTime;
      heartGate.gain.cancelScheduledValues(t);
      heartGate.gain.setValueAtTime(1.0, t);
    }
    syncMix({ worldReturnTime: 0.18, musicTime: 0.18 });
  }

  // ───────── СЦЕНА ЗАПУЩЕНА (scene) ─────────
  function onScene(id, type) {
    resetSceneAudio();
    sceneId = id || "";
    sceneType = type || "";
    if (!isRubicon()) return;
    const cx = ensureGraph();

    if (id === "r1-cold") {
      preloadSet(["amb-cold-room", "hb-mid-1", "hb-mid-2", "hb-mid-3", "hb-hot-1", "hb-hot-2", "hb-hot-3", "spike-heavy", "cold-title"]);
      startCustomAmb("amb-cold-room", 0.55, 0.4);
    } else if (id === "r1-wake") {
      preloadSet(["ui-wake-ring", "ui-callpick"]);
      // 4.1: первые 4–5 с всё звучит как через вату, затем проясняется!
      if (cx && worldFilter) {
        const t = cx.currentTime;
        cottonWoolUntil = t + 4.65;
        worldFilter.frequency.cancelScheduledValues(t);
        worldFilter.frequency.setValueAtTime(340, t);
        worldFilter.frequency.exponentialRampToValueAtTime(18000, t + 4.6);
      }
      startDocMonitor(96);
      syncMix({ cottonWool: true, keepWorldFilter: true });
    } else if (id === "r1-doctor") {
      preloadSet(["doc-steps-door", "cole-key-tap", "heat-low", "heat-mid", "heat-high"]);
      // 4.2: в палате остаётся мягкий дождь за окном и тихий монитор у кровати
      if (typeof Sound !== "undefined") Sound.setAmbience("rain-soft");
      startDocMonitor(76);
    } else if (id === "r1-tablet") {
      preloadSet(["amb-clinic-corridor", "tab-wake", "tab-lock", "tab-granted", "tab-wiped", "tab-msgpush", "clinic-step-mid", "clinic-step-near", "ui-stamp"]);
      startCustomAmb("amb-clinic-corridor", 0.78, 0.7);
    } else if (id === "r1-lift") {
      preloadSet([
        "amb-lift-cab", "amb-lift-floor7", "lift-floor", "lift-doors-open", "lift-doors-close",
        "lift-jolt", "lift-hold-lock", "lift-badge-scan", "lift-key-beep", "lift-release",
        "poly-sensor", "poly-options", "spike", "spike-heavy",
        "hb-soft-1", "hb-soft-2", "hb-soft-3", "hb-mid-1", "hb-mid-2", "hb-mid-3", "hb-hot-1", "hb-hot-2", "hb-hot-3"
      ]);
      // 4.4: в закрытой кабине дождя нет — только ровный гул кабины и вентиляция
      if (typeof Sound !== "undefined") Sound.setAmbience(null);
      startCustomAmb("amb-lift-cab", 0.78, 0.6);
    } else if (id === "r1-pocket") {
      preloadSet([
        "amb-gate-hall", "gate-steps", "pocket-badge", "pocket-phone", "pocket-keys", "pocket-receipt", "pocket-blister",
        "tray-badge", "tray-phone", "tray-keys", "tray-receipt", "tray-blister",
        "hold-receipt", "hold-blister", "bin-ok-receipt", "bin-ok-blister", "bin-warn", "bin-caught",
        "gate-found", "gate-clear", "cole-chair-creak", "cole-water-pour", "cole-key-tap",
        "gate-word-open", "gate-word-tile", "gate-word-miss", "gate-word-solved", "gate-pocket-miss", "gate-sleeve-rustle", "poly-options"
      ]);
      if (typeof Sound !== "undefined") Sound.setAmbience(null);
      startCustomAmb("amb-gate-hall", 0.80, 0.7);
    } else if (id === "r1-polygraph") {
      preloadSet([
        "amb-poly-room", "poly-door-close", "poly-chair", "poly-sensor", "poly-pen-desk", "poly-options", "poly-lock-fail",
        "poly-cards-deal", "poly-cards-fan", "poly-card-pick", "poly-card-reveal", "poly-list-start",
        "poly-thump", "poly-thump-heavy", "poly-bite", "poly-pen-draw",
        "hb-soft-1", "hb-soft-2", "hb-soft-3", "hb-mid-1", "hb-mid-2", "hb-mid-3", "hb-hot-1", "hb-hot-2", "hb-hot-3",
        "spike", "spike-heavy", "heat-low", "heat-mid", "heat-high"
      ]);
      if (typeof Sound !== "undefined") Sound.setAmbience(null);
      startCustomAmb("amb-poly-room", 0.85, 0.6);
    } else if (id === "r1-exit") {
      preloadSet(["exit-door-breath", "exit-cam-servo", "exit-slam"]);
    } else if (id === "r1-next") {
      preloadSet(["amb-basement-b1"]);
    }
  }

  // ───────── ГЛАВНЫЙ ДИСПЕТЧЕР МЕТОК «rub:cue» ─────────
  function handleCue(detail) {
    if (!detail || !detail.name) return;
    if (!isRubicon() && detail.name !== "scene") return;
    const name = detail.name;

    switch (name) {
      case "scene":
        onScene(detail.id, detail.type);
        break;

      // ─── 3.1 Сердце ───
      case "pulse.beat":
        onPulseBeat(detail.bpm, detail.scene);
        break;

      // ─── 3.2 Дыхание ───
      case "breath.in":
        startBreathIn();
        break;
      case "breath.out":
        playBreathOut(detail);
        break;

      // ─── 3.6 Засветка ───
      case "heat": {
        const add = Number(detail.add) || 0;
        if (add > 0) {
          lastHeatSoundAt = performance.now();
          const lvl = add >= 16 ? "high" : add >= 8 ? "mid" : "low";
          const vol = add >= 16 ? 0.96 : add >= 8 ? 0.72 : Math.max(0.28, add * 0.11);
          playBuf(sfxUrl(`heat-${lvl}`), { bus: "ui", vol });
          if (sceneId === "r1-doctor") {
            // 4.2: на ошибках Миллер перестаёт печатать на свою реплику
            millerTypingPaused = true;
            stopDocTyping();
          }
        }
        break;
      }

      // ─── 4.0 Холодное открытие ───
      case "cold.start":
        coldCutLocked = false;
        break;
      case "cold.sensor":
        playBuf(sfxUrl("poly-sensor"), { bus: "ui", vol: 0.78 });
        break;
      case "cold.spike":
        playBuf(sfxUrl("spike-heavy"), { bus: "heart", vol: 1.0 });
        setTinnitus(0.022, 0.16);
        break;
      case "cold.cut": {
        // ОБРЫВ НА ПОЛУДАРЕ: 0.5 с абсолютного цифрового нуля!
        coldCutLocked = true;
        stopTinnitusHard();
        stopCustomAmb(0.005);
        const cx = ctx();
        if (cx && heartGate && worldGain) {
          const t = cx.currentTime;
          heartGate.gain.cancelScheduledValues(t);
          heartGate.gain.setValueAtTime(0, t);
          worldGain.gain.cancelScheduledValues(t);
          worldGain.gain.setValueAtTime(0, t);
        }
        break;
      }
      case "cold.title": {
        // Титр «Часом ранее»: один далёкий низкий удар, из него вырастает дождь палаты
        coldCutLocked = false;
        const cx = ctx();
        if (cx && worldGain) {
          const t = cx.currentTime;
          worldGain.gain.cancelScheduledValues(t);
          worldGain.gain.setValueAtTime(0.0001, t);
          worldGain.gain.linearRampToValueAtTime(1.0, t + 1.8);
        }
        playBuf(sfxUrl("cold-title"), { bus: "ui", vol: 0.92 });
        setTimeout(() => {
          if (sceneId === "r1-cold" && typeof Sound !== "undefined") Sound.setAmbience("rain-soft");
        }, 420);
        break;
      }

      // ─── 4.1 Палата 204 ───
      case "wake.ring":
        // Реализуется через Sound.videoRing (в Рубиконе играет ui-wake-ring.ogg)
        break;

      // ─── 4.2 / 4.4 Реплики-крючки (vo) ───
      case "vo": {
        const text = String(detail.text || "");
        if (sceneId === "r1-doctor" && detail.who === "miller") {
          if (!docMusicCut && /spoke russian\.\s*for five minutes/i.test(text)) {
            docMusicCut = true;
            if (typeof Music !== "undefined") Music.stop();
          }
          if (!docMonitorFast && /remember the dream/i.test(text)) {
            docMonitorFast = true;
            startDocMonitor(90);
          }
          if (!docMusicTense && /goes straight to arthur vance/i.test(text)) {
            docMusicTense = true;
            clearTimeout(docTenseTimer1);
            clearTimeout(docTenseTimer2);
            docTenseTimer1 = setTimeout(() => {
              if (sceneId !== "r1-doctor") return;
              playBuf(sfxUrl("doc-steps-door"), { bus: "foley", vol: 0.78 });
              docTenseTimer2 = setTimeout(() => {
                if (sceneId === "r1-doctor" && typeof Music !== "undefined") Music.play("tense");
              }, 1500);
            }, 2400);
          }
        }
        if (sceneId === "r1-lift" && detail.who === "kevin") {
          if (/my floor\.\s*one thing,\s*boss/i.test(text) && !liftDoorsOpen) {
            liftDoorsOpen = true;
            playBuf(sfxUrl("lift-doors-open"), { bus: "foley", vol: 0.72 });
            floor7Amb = playBuf(ambUrl("amb-lift-floor7"), { bus: "foley", vol: 0.0001, loop: true });
            if (floor7Amb) setTimeout(() => floor7Amb && floor7Amb.setGain(0.68, 0.35), 200);
          }
        }
        break;
      }

      // ─── 4.3 Планшет палаты ───
      case "tablet.start":
        playBuf(sfxUrl("tab-wake"), { bus: "ui", vol: 0.72 });
        break;
      case "tablet.lock":
        playBuf(sfxUrl("tab-lock"), { bus: "ui", vol: 0.80 });
        break;
      case "tablet.granted":
        playBuf(sfxUrl("tab-granted"), { bus: "ui", vol: 0.82 });
        break;
      case "tablet.whisper":
        mix.whisperPlaying = true;
        startWhisperBed();
        syncMix({ musicTime: 0.09 });
        break;
      case "tablet.whisper.end":
        mix.whisperPlaying = false;
        stopWhisperBed();
        syncMix({ musicTime: 0.65 });
        break;
      case "tablet.tick": {
        const secs = Number(detail.secs);
        if (!mix.whisperPlaying && secs <= 24 && secs > 0 && secs < lastTabletStepSec) {
          lastTabletStepSec = secs;
          // Шаги приближаются к концу таймера (с 24с — редкие далёкие, с 12с — всё ближе)
          const near = secs <= 12;
          const every = near ? 1 : 2;
          if (secs % every === 0) {
            const prox = Math.max(0.25, Math.min(0.95, 1.0 - secs / 26));
            playBuf(sfxUrl(near ? "clinic-step-near" : "clinic-step-mid"), {
              bus: "foley", vol: prox * 0.68, rate: 0.92 + Math.random() * 0.14, pan: -0.25
            });
          }
        }
        break;
      }
      case "tablet.wiped":
        // Короткий сухой щелчок и ПУСТОТА на секунду (НЕ победный звук!)
        playBuf(sfxUrl("tab-wiped"), { bus: "ui", vol: 0.85 });
        mix.wipedVoid = true;
        syncMix({ musicTime: 0.03, duckTime: 0.04 });
        clearTimeout(wipedVoidTimer);
        wipedVoidTimer = setTimeout(() => {
          mix.wipedVoid = false;
          syncMix({ musicTime: 0.85, duckTime: 0.55 });
        }, 1150);
        break;

      // ─── 4.4 Лифт с Кевином («Стоп-кадр») ───
      case "lift.start":
        playBuf(sfxUrl("ui-click"), { bus: "ui", vol: 0.45 });
        break;
      case "lift.floor": {
        lastLiftCueAt = performance.now();
        const fl = Number(detail.floor) || 2;
        playBuf(sfxUrl("lift-floor"), { bus: "foley", vol: 0.52, rate: 0.95 + (fl - 2) * 0.018 });
        break;
      }
      case "lift.jolt":
        lastLiftCueAt = performance.now();
        playBuf(sfxUrl("lift-jolt"), { bus: "foley", vol: 0.95 });
        break;
      case "lift.slip":
        mix.liftSlip = true;
        syncMix({ musicTime: 0.06, duckTime: 0.08 });
        setTimeout(() => { mix.liftSlip = false; syncMix({ musicTime: 0.7, duckTime: 0.4 }); }, 2000);
        break;
      case "lift.hold":
        lastLiftCueAt = performance.now();
        playBuf(sfxUrl("lift-hold-lock"), { bus: "ui", vol: 0.84 });
        break;
      case "lift.badge":
        playBuf(sfxUrl("lift-badge-scan"), { bus: "foley", vol: 0.86 });
        break;
      case "lift.key":
        playBuf(sfxUrl("lift-key-beep"), { bus: "ui", vol: 0.62, rate: 0.96 + Math.random() * 0.08 });
        break;
      case "lift.sensor":
        playBuf(sfxUrl(detail.on ? "poly-sensor" : "ui-click"), { bus: "ui", vol: detail.on ? 0.78 : 0.48 });
        break;
      case "lift.name":
        playBuf(sfxUrl("spike-heavy"), { bus: "heart", vol: 0.98 });
        break;
      case "lift.pulse.spike": {
        lastLiftCueAt = performance.now();
        const pk = Number(detail.peak) || 112;
        if (detail.over || pk >= 110) {
          playBuf(sfxUrl(pk >= 122 ? "spike-heavy" : "spike"), { bus: "heart", vol: pk >= 122 ? 0.96 : 0.82 });
        }
        break;
      }
      case "lift.release":
        lastLiftCueAt = performance.now();
        playBuf(sfxUrl("lift-release"), { bus: "foley", vol: 0.88 });
        break;
      case "lift.options":
        playBuf(sfxUrl("poly-options"), { bus: "ui", vol: 0.42 });
        break;
      case "lift.answer":
        playBuf(sfxUrl("ui-click"), { bus: "ui", vol: 0.54 });
        break;
      case "lift.doors":
      case "lift.doors.open":
      case "lift.doors.close": {
        lastLiftCueAt = performance.now();
        const isOpen = name === "lift.doors.open" ? true : name === "lift.doors.close" ? false : !!detail.open;
        if (isOpen) {
          if (!liftDoorsOpen) {
            liftDoorsOpen = true;
            playBuf(sfxUrl("lift-doors-open"), { bus: "foley", vol: 0.72 });
            if (!floor7Amb) {
              floor7Amb = playBuf(ambUrl("amb-lift-floor7"), { bus: "foley", vol: 0.0001, loop: true });
              if (floor7Amb) setTimeout(() => floor7Amb && floor7Amb.setGain(0.68, 0.35), 180);
            }
          }
        } else {
          if (liftDoorsOpen) {
            liftDoorsOpen = false;
            playBuf(sfxUrl("lift-doors-close"), { bus: "foley", vol: 0.78 });
            if (floor7Amb) { floor7Amb.stop(0.35); floor7Amb = null; }
          }
        }
        break;
      }

      // ─── 4.5 Пост охраны, офицер Коул ───
      case "gate.start":
        playBuf(sfxUrl("gate-steps"), { bus: "foley", vol: 0.78 });
        break;
      case "gate.pocket": {
        const item = detail.item || "badge";
        playBuf(sfxUrl(`pocket-${item}`), { bus: "foley", vol: 0.88 });
        break;
      }
      case "gate.tray": {
        const item = detail.item || "badge";
        playBuf(sfxUrl(`tray-${item}`), { bus: "foley", vol: 0.92 });
        break;
      }
      case "gate.hold": {
        const item = detail.item === "blister" ? "blister" : "receipt";
        playBuf(sfxUrl(`hold-${item}`), { bus: "ui", vol: 0.82 });
        break;
      }
      case "gate.say":
        if (detail.id) lastGateSay = detail.id;
        // Кратковременный дакинг под реплику игрока (не конфликтует с mix.micOn)
        mix.gateSay = true;
        syncMix({ musicTime: 0.08, duckTime: 0.08 });
        clearTimeout(gateSayTimer);
        gateSayTimer = setTimeout(() => { mix.gateSay = false; syncMix({ musicTime: 0.35, duckTime: 0.3 }); }, 1400);
        break;
      case "gate.away.start":
        startGateAway(Number(detail.ms) || 6500);
        break;
      case "gate.away.tick":
        tickGateAway(Number(detail.left) || 0);
        break;
      case "gate.away.end":
        stopGateAway();
        break;
      case "gate.bin.ok": {
        const item = detail.item === "blister" ? "blister" : "receipt";
        playBuf(sfxUrl(`bin-ok-${item}`), { bus: "foley", vol: 0.78 });
        break;
      }
      case "gate.bin.warn":
        playBuf(sfxUrl("bin-warn"), { bus: "ui", vol: 0.80 });
        break;
      case "gate.bin.caught":
        playBuf(sfxUrl("bin-caught"), { bus: "foley", vol: 0.95 });
        mix.silence = true;
        syncMix({ musicTime: 0.06 });
        clearTimeout(gateSilenceTimer);
        gateSilenceTimer = setTimeout(() => { mix.silence = false; syncMix({ musicTime: 1.2 }); }, 3600);
        break;
      case "gate.receipt.read":
        mix.receiptRead = true;
        syncMix({ musicTime: 0.22 });
        clearTimeout(gateReceiptTimer);
        gateReceiptTimer = setTimeout(() => { mix.receiptRead = false; syncMix({ musicTime: 0.8 }); }, 7500);
        break;
      case "gate.silence":
        mix.silence = true;
        syncMix({ musicTime: 0.10 }); // уходит полностью за ~0.3 с
        clearTimeout(gateSilenceTimer);
        gateSilenceTimer = setTimeout(() => {
          mix.silence = false;
          syncMix({ musicTime: 0.95 }); // возвращается медленно за 2–3 с
        }, 4200);
        break;
      case "gate.found":
        mix.handsCheck = false;
        playBuf(sfxUrl("gate-found"), { bus: "ui", vol: 0.94 });
        break;
      case "gate.clear":
        mix.handsCheck = false;
        syncMix({ musicTime: 0.7 });
        playBuf(sfxUrl("gate-clear"), { bus: "foley", vol: 0.90 });
        break;
      case "gate.word.open":
        playBuf(sfxUrl("gate-word-open"), { bus: "ui", vol: 0.72 });
        break;
      case "gate.word.tile":
        playBuf(sfxUrl("gate-word-tile"), { bus: "ui", vol: 0.68, rate: 0.95 + Math.random() * 0.12 });
        break;
      case "gate.word.miss":
        playBuf(sfxUrl("gate-word-miss"), { bus: "ui", vol: 0.76 });
        break;
      case "gate.word.solved":
        lastGateSay = "vance";
        playBuf(sfxUrl("gate-word-solved"), { bus: "foley", vol: 0.86 });
        break;
      case "gate.pocket.miss":
        playBuf(sfxUrl("gate-pocket-miss"), { bus: "foley", vol: 0.72 });
        break;
      case "gate.options":
        playBuf(sfxUrl("poly-options"), { bus: "ui", vol: 0.48 });
        break;
      case "gate.hands.start":
        mix.handsCheck = true;
        syncMix({ musicTime: 0.25 });
        break;
      case "gate.hands.look": {
        const w = detail.where || "";
        const pan = w === "left" ? -0.22 : w === "right" ? 0.22 : 0;
        if (detail.hit) {
          mix.silence = true;
          syncMix({ musicTime: 0.05 });
          clearTimeout(gateSilenceTimer);
          gateSilenceTimer = setTimeout(() => { mix.silence = false; syncMix({ musicTime: 1.0 }); }, 3600);
        } else {
          playBuf(sfxUrl("gate-sleeve-rustle"), { bus: "foley", vol: 0.74, pan });
        }
        break;
      }

      // ─── 4.6 Полиграф, Артур Вэнс ───
      case "poly.start":
        // Дверь закрывается за спиной, холл отрезается как крышкой; затем кресло принимает вес
        playBuf(sfxUrl("poly-door-close"), { bus: "foley", vol: 0.84 });
        playBuf(sfxUrl("poly-chair"), { bus: "foley", vol: 0.74, delay: 0.42 });
        break;
      case "poly.sensor":
        playBuf(sfxUrl("poly-sensor"), { bus: "ui", vol: 0.84 });
        break;
      case "poly.breath.tutorial":
        break;
      case "poly.yn":
        // Сухой нейтральный одинаковый клик — машина не оценивает
        playBuf(sfxUrl("ui-click"), { bus: "ui", vol: 0.62 });
        break;
      case "poly.name":
        // Узнаваемый сильный скачок из холодного открытия
        playBuf(sfxUrl("spike-heavy"), { bus: "heart", vol: 1.05 });
        setTinnitus(0.022, 0.16);
        break;
      case "poly.options":
        playBuf(sfxUrl("poly-options"), { bus: "ui", vol: 0.55 });
        break;
      case "poly.cards":
        playBuf(sfxUrl("poly-cards-deal"), { bus: "foley", vol: 0.82 });
        break;
      case "poly.cards.fan":
        playBuf(sfxUrl("poly-cards-fan"), { bus: "foley", vol: 0.84 });
        break;
      case "poly.cards.pick":
        playBuf(sfxUrl("poly-card-pick"), { bus: "foley", vol: 0.80 });
        break;
      case "poly.cards.reveal":
        playBuf(sfxUrl("poly-card-reveal"), { bus: "foley", vol: 0.88 });
        break;
      case "poly.list.start":
        playBuf(sfxUrl("poly-list-start"), { bus: "foley", vol: 0.74 });
        break;
      case "poly.thump": {
        const pk = Number(detail.peak) || 105;
        const heavy = pk > 110;
        playBuf(sfxUrl(heavy ? "poly-thump-heavy" : "poly-thump"), { bus: "heart", vol: heavy ? 1.05 : 0.90 });
        break;
      }
      case "poly.bite":
        playBuf(sfxUrl("poly-bite"), { bus: "foley", vol: 0.84 });
        break;
      case "poly.places":
        mix.placesLow = true;
        syncMix({ musicTime: 0.45 });
        break;
      case "poly.russian":
        playBuf(sfxUrl("heat-mid"), { bus: "ui", vol: 0.72 });
        break;
      case "poly.answer": {
        const how = detail.how || "";
        if (how === "bite") {
          // Укус уже прозвучал по отдельной метке poly.bite
        } else if (how === "calm") {
          playBuf(sfxUrl("poly-pen-draw"), { bus: "foley", vol: 0.62, rate: 0.86 });
        } else if (how === "plain") {
          playBuf(sfxUrl("poly-pen-draw"), { bus: "foley", vol: 0.68 });
        } else {
          playBuf(sfxUrl("ui-click"), { bus: "ui", vol: 0.60 });
        }
        break;
      }
      case "poly.spike": {
        const pk = Number(detail.peak) || 116;
        const heavy = pk >= 124;
        playBuf(sfxUrl(heavy ? "spike-heavy" : "spike"), { bus: "heart", vol: heavy ? 1.05 : 0.92 });
        if (heavy && stingLocked) setTinnitus(0.024, 0.16);
        break;
      }
      case "poly.nudge":
        if (Number(detail.level) === 2) {
          // Перед «I asked you a question, Alex.»: Вэнс кладёт ручку на стол. Один звук.
          playBuf(sfxUrl("poly-pen-desk"), { bus: "foley", vol: 0.86 });
        }
        break;
      case "poly.silence.start":
        mix.silence = true;
        syncMix({ musicTime: 0.10 }); // 0.3 с до нуля
        break;
      case "poly.silence.end":
        mix.silence = false;
        syncMix({ musicTime: 0.95 }); // 2–3 с медленный возврат
        break;
      case "poly.vacuum.start":
        mix.placesLow = false;
        mix.vacuum = true;
        syncMix({ musicTime: 0.48 });
        break;
      case "poly.flat":
        // Ровные 72 удара в вакууме — убираем звон в ушах, остаётся мёртвая пугающая ровность
        setTinnitus(0, 0.25);
        break;
      case "poly.vacuum.end":
        mix.vacuum = false;
        syncMix({ worldReturnTime: 0.72, musicTime: 0.85 });
        break;
      case "poly.sting":
        // Полсекунды тишины перед уколом; после скачка на 126 сердце не успокаивается
        stingLocked = true;
        mix.silence = true;
        syncMix({ musicTime: 0.08 });
        break;
      case "poly.fail":
        stopBreathIn(20);
        setTinnitus(0, 0.15);
        mix.silence = true;
        syncMix({ musicTime: 0.08 });
        startFailTone();
        playBuf(sfxUrl("poly-lock-fail"), { bus: "foley", vol: 0.92, delay: 0.22 });
        break;

      // ─── 4.7 Коридор после полиграфа ───
      case "exit.start":
        playBuf(sfxUrl("exit-door-breath"), { bus: "foley", vol: 0.84 });
        break;
      case "exit.echo":
        exitEchoActive = true;
        break;
      case "exit.seek":
        exitEchoActive = false;
        mix.exitSeek = true;
        syncMix({ duckTime: 0.35 });
        startCamWhine();
        break;
      case "exit.camera":
        mix.exitSeek = false;
        stopCamWhine(0.06);
        syncMix({ duckTime: 0.25 });
        playBuf(sfxUrl("exit-cam-servo"), { bus: "foley", vol: 0.88 });
        break;
      case "exit.whisper":
        // Очень тихо подкладываем сам клип alex_ru_whisper.ogg с узким фильтром под мысль
        if (whisperOverlaySrc) whisperOverlaySrc.stop(0.05);
        whisperOverlaySrc = playBuf("audio/rubicon/alex_ru_whisper.ogg?v=32", {
          bus: "foley", vol: 0.17, hp: 360, lp: 2600
        });
        break;
      case "exit.silence":
        if (whisperOverlaySrc) { whisperOverlaySrc.stop(0.08); whisperOverlaySrc = null; }
        mix.exitSilence = true;
        syncMix();
        break;
      case "exit.slam":
        // Титр «Глава 2 · Слепая зона»: тяжёлый сухой удар двери хранилища и хвост в дождь
        playBuf(sfxUrl("exit-slam"), { bus: "ui", vol: 1.0 });
        setTimeout(() => {
          mix.exitSilence = false;
          syncMix({ worldReturnTime: 0.9 });
        }, 280);
        break;

      // ─── 4.8 Тизер уровня B1 ───
      case "next.start":
        if (typeof Sound !== "undefined") Sound.setAmbience(null);
        startCustomAmb("amb-basement-b1", 0.78, 0.9);
        break;
    }
  }

  // ───────── Замена заглушек SFX в режиме «Рубикон» ─────────
  // Возвращает true, если RubAudio перехватил и сыграл/заглушил звук.
  function playRubiconSfx(name) {
    if (!isRubicon()) return false;

    // 1. В новых сценах отдельные старые вызовы заменены адресными метками rub:cue — гасим дубликаты!
    if (name === "wrong") {
      // Если Heat.add только что сыграл heat-low/mid/high — не накладываем второй звук сверху!
      if (performance.now() - lastHeatSoundAt < 140) return true;
      // В полиграфе и посте охраны вместо викторинного писка работает heat / gate.bin.warn / poly.spike
      if (sceneId === "r1-polygraph" || sceneId === "r1-pocket") return true;
      // В планшете (закрытая кнопка / ошибка ввода) — матовый глухой отказ вместо писка викторины
      playBuf(sfxUrl("tab-lock"), { bus: "ui", vol: 0.72 });
      return true;
    }
    if (name === "ding") {
      // На полиграфе заменён на poly.sensor; в лифте гасим дубликат сразу после lift.floor / lift.doors
      if (sceneId === "r1-polygraph") return true;
      if (sceneId === "r1-lift" && performance.now() - lastLiftCueAt < 700) return true;
      playBuf(sfxUrl("lift-floor"), { bus: "foley", vol: 0.52 });
      return true;
    }
    if (name === "freeze") {
      // Вместо аркадного перезвона при снижении засветки — тихий матовый тон
      playBuf(sfxUrl("ui-ok"), { bus: "ui", vol: 0.42 });
      return true;
    }
    if (name === "ptt-on") {
      playBuf(sfxUrl("ui-click"), { bus: "ui", vol: 0.34 });
      return true;
    }
    if (name === "ptt-off") {
      playBuf(sfxUrl("ui-tick"), { bus: "ui", vol: 0.28 });
      return true;
    }
    if (name === "stamp") {
      // В коридоре заменён на exit.camera; в лифте заменён на lift.jolt
      if (sceneId === "r1-exit" || sceneId === "r1-lift") return true;
      playBuf(sfxUrl("ui-stamp"), { bus: "foley", vol: 0.78 });
      return true;
    }
    if (name === "win" || name === "combo" || name === "levelup" || name === "star" || name === "coin" || name === "xp") {
      // Никаких фанфар, звёздочек, «комбо» и победных звуков в Рубиконе!
      if (sceneId === "r1-tablet" || sceneId === "r1-polygraph" || sceneId === "r1-pocket" || sceneId === "r1-cold" || sceneId === "r1-exit") {
        return true;
      }
      if (sceneId === "r1-debrief" || sceneId === "r1-next") {
        // 4.8: цифры и строки итогов появляются с мягким матовым щелчком
        playBuf(sfxUrl("ui-note"), { bus: "ui", vol: 0.55 });
        return true;
      }
      playBuf(sfxUrl("ui-tick"), { bus: "ui", vol: 0.42 });
      return true;
    }
    if (name === "bad") {
      playBuf(sfxUrl("heat-mid"), { bus: "ui", vol: 0.80 });
      return true;
    }
    if (name === "click") {
      // В полиграфе клик ответа играет через poly.yn / poly.answer — не дублируем
      if (sceneId === "r1-polygraph") return true;
      playBuf(sfxUrl("ui-click"), { bus: "ui", vol: 0.55 });
      return true;
    }
    if (name === "pop") {
      if (sceneId === "r1-pocket" || sceneId === "r1-polygraph") return true; // заменены адресными gate.* / poly.*
      if (sceneId === "r1-lift" && performance.now() - lastLiftCueAt < 350) return true;
      playBuf(sfxUrl("ui-pop"), { bus: "ui", vol: 0.52 });
      return true;
    }
    if (name === "tick") {
      if (sceneId === "r1-lift" || sceneId === "r1-polygraph") return true; // заменены на lift.floor / poly.answer / breath.out
      playBuf(sfxUrl("ui-tick"), { bus: "ui", vol: 0.48 });
      return true;
    }
    if (name === "ok") {
      if (sceneId === "r1-tablet" || sceneId === "r1-pocket") return true; // заменены на tablet.granted / gate.word.solved / gate.hands.look
      playBuf(sfxUrl("ui-ok"), { bus: "ui", vol: 0.55 });
      return true;
    }
    if (name === "note") {
      playBuf(sfxUrl("ui-note"), { bus: "ui", vol: 0.52 });
      return true;
    }
    if (name === "drawer") {
      if (sceneId === "r1-pocket") return true; // заменён на gate.pocket / gate.bin.ok
      playBuf(sfxUrl("ui-drawer"), { bus: "foley", vol: 0.62 });
      return true;
    }
    if (name === "callpick") {
      playBuf(sfxUrl("ui-callpick"), { bus: "ui", vol: 0.70 });
      return true;
    }
    if (name === "msgpush") {
      if (sceneId === "r1-lift") return true; // заменён на lift.hold
      playBuf(sfxUrl("tab-msgpush"), { bus: "ui", vol: 0.82 });
      return true;
    }
    return false;
  }

  // 4.1 Корпоративный мягкий стеклянный сигнал входящего видеовызова планшета
  function startWakeRing() {
    if (!isRubicon()) return null;
    let stopped = false;
    let cur = null;
    const playOnce = () => {
      if (stopped) return;
      if (typeof Game !== "undefined" && Game.paused) return;
      cur = playBuf(sfxUrl("ui-wake-ring"), { bus: "foley", vol: 0.80 });
    };
    playOnce();
    const iv = setInterval(playOnce, 3200);
    return () => {
      if (stopped) return;
      stopped = true;
      clearInterval(iv);
      if (cur) { cur.stop(0.08); cur = null; }
    };
  }

  // Слушаем все метки сцен
  window.addEventListener("rub:cue", (e) => handleCue(e.detail));

  return {
    ensureGraph,
    routeVoice,
    onVoiceStart,
    onVoiceEnd,
    onMicState,
    playRubiconSfx,
    startWakeRing,
    resetSceneAudio,
    get sceneId() { return sceneId; },
    get mix() { return mix; }
  };
})();
window.RubAudio = RubAudio;
