// Звук: фон локаций, шумы и эффекты на Web Audio, голоса персонажей.

const Sound = (() => {
  let ctx = null, master, amb, sfxBus, voiceBus, musicBus, musicAnalyser = null, freqData = null;
  let worldFilter = null, worldGain = null, worldDuck = null, musicDuck = null;
  let heartBus = null, heartDuck = null, heartGate = null, foleyBus = null, uiBus = null;
  const buffers = {};
  let current = null;
  let staticNode = null;

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);

    // Слой мира и динамического микса Рубикона (на 100% прозрачен в остальных режимах)
    worldFilter = ctx.createBiquadFilter();
    worldFilter.type = "lowpass";
    worldFilter.frequency.value = 18000;
    worldFilter.Q.value = 0.6;
    worldGain = ctx.createGain(); worldGain.gain.value = 1;
    worldDuck = ctx.createGain(); worldDuck.gain.value = 1;
    musicDuck = ctx.createGain(); musicDuck.gain.value = 1;

    worldDuck.connect(worldFilter);
    worldFilter.connect(worldGain);
    worldGain.connect(master);

    amb = ctx.createGain(); amb.connect(worldDuck);
    foleyBus = ctx.createGain(); foleyBus.connect(worldDuck);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    uiBus = ctx.createGain(); uiBus.connect(master);
    voiceBus = ctx.createGain(); voiceBus.connect(master);

    // Сердце и звон в ушах идут мимо worldFilter/worldGain (остаются в фокусе во время вакуума)
    heartBus = ctx.createGain();
    heartDuck = ctx.createGain(); heartDuck.gain.value = 1;
    heartGate = ctx.createGain(); heartGate.gain.value = 1;
    heartBus.connect(heartDuck);
    heartDuck.connect(heartGate);
    heartGate.connect(master);

    musicBus = ctx.createGain();
    musicAnalyser = ctx.createAnalyser();
    musicAnalyser.fftSize = 256;
    musicAnalyser.smoothingTimeConstant = 0.78;
    freqData = new Uint8Array(musicAnalyser.frequencyBinCount);
    musicBus.connect(musicDuck);
    musicDuck.connect(worldFilter);
    musicBus.connect(musicAnalyser);
    applyVolumes();
    return ctx;
  }
  function musicEnergy() {
    if (!ctx || !musicAnalyser || ctx.state !== "running") return { bass: 0, mid: 0, high: 0, active: false };
    musicAnalyser.getByteFrequencyData(freqData);
    let b = 0, m = 0, h = 0;
    for (let i = 1; i <= 5; i++) b += freqData[i];
    for (let i = 6; i <= 26; i++) m += freqData[i];
    for (let i = 27; i <= 64; i++) h += freqData[i];
    const bass = Math.min(1, b / (5 * 215));
    const mid = Math.min(1, m / (21 * 185));
    const high = Math.min(1, h / (38 * 150));
    return { bass, mid, high, bins: freqData, active: (bass + mid) > 0.02 };
  }
  function applyVolumes() {
    if (!ctx) return;
    const s = Settings.get();
    const t = ctx.currentTime;
    const ambGain = s.ambVol ?? 0.7;
    const sfxGain = ambGain <= 0.01 ? 0 : Math.max(0.25, ambGain);
    const voiceGain = s.voiceVol ?? 1;
    const musicGain = (s.musicVol ?? 0.5) * 0.6;
    master.gain.cancelScheduledValues(t);
    amb.gain.cancelScheduledValues(t);
    sfxBus.gain.cancelScheduledValues(t);
    voiceBus.gain.cancelScheduledValues(t);
    musicBus.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(1, t);
    amb.gain.setValueAtTime(ambGain, t);
    sfxBus.gain.setValueAtTime(sfxGain, t);
    if (foleyBus) { foleyBus.gain.cancelScheduledValues(t); foleyBus.gain.setValueAtTime(sfxGain, t); }
    if (uiBus) { uiBus.gain.cancelScheduledValues(t); uiBus.gain.setValueAtTime(sfxGain, t); }
    if (heartBus) { heartBus.gain.cancelScheduledValues(t); heartBus.gain.setValueAtTime(sfxGain, t); }
    voiceBus.gain.setValueAtTime(voiceGain, t);
    musicBus.gain.setValueAtTime(musicGain, t);
  }
  function noise(type) {
    if (!buffers[type]) {
      const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0, b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (type === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
        else if (type === "pink") {
          b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913;
          d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18;
        } else d[i] = w;
      }
      buffers[type] = buf;
    }
    const s = ctx.createBufferSource();
    s.buffer = buffers[type];
    s.loop = true;
    return s;
  }
  function filter(type, freq, q = 0.7) { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; return f; }
  function gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function chain(...nodes) { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); return nodes[nodes.length - 1]; }

  const RAIN_URL = "audio/rubicon/rain-ambience.mp3?v=1";
  let rainRawPromise = null;
  let rainBufPromise = null;

  function fetchRainRaw() {
    if (!rainRawPromise) {
      rainRawPromise = fetch(RAIN_URL)
        .then((r) => { if (!r.ok) throw new Error("rain " + r.status); return r.arrayBuffer(); })
        .catch((err) => { rainRawPromise = null; throw err; });
    }
    return rainRawPromise;
  }
  if (typeof location !== "undefined" && location.protocol !== "file:") {
    fetchRainRaw().catch(() => {});
  }

  function buildSeamlessRainBuffer(raw) {
    const sr = raw.sampleRate;
    const chCount = raw.numberOfChannels;
    const trimStart = Math.min(0.6, raw.duration * 0.05);
    const trimEnd = Math.max(trimStart + 1.5, raw.duration - Math.min(2.2, raw.duration * 0.1));
    const startIdx = Math.floor(trimStart * sr);
    const endIdx = Math.min(raw.length, Math.floor(trimEnd * sr));
    const total = endIdx - startIdx;
    if (total < sr) return raw;

    const xfadeLen = Math.min(Math.floor(2.0 * sr), Math.floor(total / 4));
    const bodyLen = total - xfadeLen;
    const loopBuf = ctx.createBuffer(chCount, bodyLen, sr);

    let sqSum = 0, sqCount = 0, peak = 0;
    const step = Math.max(1, Math.floor(bodyLen / 65536));
    for (let c = 0; c < chCount; c++) {
      const src = raw.getChannelData(c);
      for (let i = startIdx; i < endIdx; i += step) {
        const v = src[i];
        sqSum += v * v;
        sqCount += 1;
        const av = Math.abs(v);
        if (av > peak) peak = av;
      }
    }
    const rms = Math.sqrt(sqSum / Math.max(1, sqCount));
    let norm = rms > 0.001 ? Math.min(0.65, 0.068 / rms) : 0.22;
    if (peak > 0.01) norm = Math.min(norm, 0.88 / peak);

    for (let c = 0; c < chCount; c++) {
      const src = raw.getChannelData(c);
      const dst = loopBuf.getChannelData(c);
      for (let i = 0; i < xfadeLen; i++) {
        const p = i / xfadeLen;
        const a = Math.sin(p * Math.PI * 0.5);
        const b = Math.cos(p * Math.PI * 0.5);
        dst[i] = (src[startIdx + i] * a + src[endIdx - xfadeLen + i] * b) * norm;
      }
      for (let i = xfadeLen; i < bodyLen; i++) {
        dst[i] = src[startIdx + i] * norm;
      }
    }
    return loopBuf;
  }

  function loadRainBuffer() {
    if (rainBufPromise) return rainBufPromise;
    rainBufPromise = fetchRainRaw()
      .then((ab) => ctx.decodeAudioData(ab.slice(0)))
      .then((raw) => {
        rainRawPromise = null;
        return buildSeamlessRainBuffer(raw);
      })
      .catch((err) => { rainBufPromise = null; throw err; });
    return rainBufPromise;
  }

  function bed(name) {
    const out = gain(0);
    out.connect(amb);
    const nodes = [], timers = [];
    const add = (src) => { nodes.push(src); src.start(); return src; };
    let street = null;
    const handle = { name, out, nodes, timers, street, dead: false };
    const isRain = name === "rain" || name === "rain-soft";
    if (!isRain) {
      const baseVol = name === "night" ? 0.3 : 0.22;
      add(noise("brown")).connect(filter("lowpass", 150)).connect(gain(baseVol)).connect(out);
    }
    if (name === "night") {
      street = gain(0.05);
      handle.street = street;
      chain(add(noise("pink")), filter("lowpass", 900), filter("highpass", 120), street, out);
    }
    if (name === "cafe") {
      chain(add(noise("pink")), filter("highpass", 900), filter("lowpass", 7000), gain(0.1), out);
      const murmur = gain(0.05);
      chain(add(noise("pink")), filter("bandpass", 450, 0.8), murmur, out);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.25;
      const depth = gain(0.03);
      lfo.connect(depth); depth.connect(murmur.gain);
      add(lfo);
      timers.push(setInterval(() => { if (Math.random() < 0.55) clink(0.035); }, 2400));
    }
    if (isRain) {
      const soft = name === "rain-soft";
      loadRainBuffer().then((buf) => {
        if (handle.dead || current !== handle || !ctx) return;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        if (soft) {
          // Мягкий дождь за толстым стеклом лифта: слышны капли, но верх и уровень не спорят с английской речью
          chain(src, filter("highpass", 120, 0.5), filter("lowpass", 4000, 0.6), gain(0.42), out);
        } else {
          src.connect(out);
        }
        nodes.push(src);
        src.start();
        out.gain.setTargetAtTime(1, ctx.currentTime, 0.55);
      }).catch(() => {
        if (handle.dead || current !== handle || !ctx) return;
        // Резервный запуск через HTMLAudioElement (например, при открытии напрямую через file://)
        try {
          const el = new Audio(RAIN_URL);
          el.loop = true;
          el.volume = Math.max(0, Math.min(1, (Settings.get().ambVol ?? 0.7) * (soft ? 0.11 : 0.26)));
          nodes.push({ stop() { try { el.pause(); el.removeAttribute("src"); } catch { /* ok */ } } });
          el.play().catch(() => {});
        } catch { /* ignore */ }
      });
      return handle;
    }
    out.gain.setTargetAtTime(1, ctx.currentTime, 0.7);
    return handle;
  }
  function setAmbience(name) {
    if (name === "none") name = null;
    if (!ensure()) return;
    if (ctx.state === "suspended") {
      const unlock = () => {
        document.removeEventListener("pointerdown", unlock);
        document.removeEventListener("keydown", unlock);
        if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
      };
      document.addEventListener("pointerdown", unlock);
      document.addEventListener("keydown", unlock);
    }
    if (current && current.name === name) return;
    if (current) {
      const c = current;
      c.dead = true;
      c.timers.forEach(clearInterval);
      const t = ctx.currentTime;
      if (c.out.gain.cancelAndHoldAtTime) c.out.gain.cancelAndHoldAtTime(t);
      c.out.gain.setTargetAtTime(0, t, 0.35);
      setTimeout(() => c.nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } }), 1800);
    }
    current = name ? bed(name) : null;
  }
  function setWindow(open) {
    if (current && current.street) current.street.gain.setTargetAtTime(open ? 0.34 : 0.05, ctx.currentTime, 0.3);
  }

  function staticOn() {
    if (!ensure() || staticNode) return;
    const n = noise("white"), g = gain(0);
    chain(n, filter("bandpass", 1900, 0.6), g, sfxBus);
    n.start();
    staticNode = { n, g };
  }
  function staticLevel(v) { if (staticNode) staticNode.g.gain.setTargetAtTime(v, ctx.currentTime, 0.05); }
  function staticOff() {
    if (!staticNode) return;
    const s = staticNode;
    staticNode = null;
    s.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    setTimeout(() => { try { s.n.stop(); } catch { /* already stopped */ } }, 300);
  }

  // Неразборчивая речь: шум, нарезанный на «слоги».
  function babble(seconds, { level = 0.12, cutoff = 500 } = {}) {
    if (!ensure()) return () => {};
    const n = noise("pink"), bp = filter("bandpass", 380, 1.2), g = gain(0);
    chain(n, bp, filter("lowpass", cutoff), g, sfxBus);
    n.start();
    const t0 = ctx.currentTime;
    let t = t0;
    while (t < t0 + seconds) {
      const syl = 0.09 + Math.random() * 0.16;
      const gap = 0.03 + Math.random() * 0.12 + (Math.random() < 0.15 ? 0.3 : 0);
      g.gain.setTargetAtTime(level * (0.5 + Math.random() * 0.6), t, 0.02);
      bp.frequency.setTargetAtTime(260 + Math.random() * 420, t, 0.03);
      g.gain.setTargetAtTime(0, t + syl, 0.03);
      t += syl + gap;
    }
    n.stop(t0 + seconds + 0.3);
    return () => {
      try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); n.stop(ctx.currentTime + 0.2); }
      catch { /* already stopped */ }
    };
  }

  function tone(freq, dur, { type = "sine", vol = 0.2, at = 0, attack = 0.005, lp } = {}) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = gain(0);
    const t = ctx.currentTime + at;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (lp) chain(o, filter("lowpass", lp), g, sfxBus); else chain(o, g, sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function burst(dur, { freq = 2000, q = 0.8, vol = 0.3, at = 0, type = "bandpass", noiseType = "white" } = {}) {
    const n = noise(noiseType), g = gain(0), t = ctx.currentTime + at;
    chain(n, filter(type, freq, q), g, sfxBus);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.start(t);
    n.stop(t + dur + 0.05);
  }
  function swell(peak, rise, total, cutoff) {
    const n = noise("brown"), g = gain(0), t = ctx.currentTime;
    chain(n, filter("lowpass", cutoff), g, sfxBus);
    g.gain.linearRampToValueAtTime(peak, t + rise);
    g.gain.linearRampToValueAtTime(0, t + total);
    n.start();
    n.stop(t + total + 0.2);
  }
  function clink(vol = 0.08) {
    const f = 2200 + Math.random() * 1600;
    tone(f, 0.25, { vol });
    tone(f * 1.48, 0.18, { vol: vol * 0.6, at: 0.01 });
  }
  const SFX = {
    "ptt-on": () => { burst(0.05, { freq: 2500, vol: 0.25 }); tone(1200, 0.07, { vol: 0.12, at: 0.03 }); },
    "ptt-off": () => burst(0.18, { freq: 2200, vol: 0.18 }),
    squelch: () => { burst(0.22, { freq: 2600, vol: 0.35 }); tone(1400, 0.06, { vol: 0.1 }); },
    ring: () => { for (let k = 0; k < 2; k++) { tone(440, 0.9, { vol: 0.05, at: k * 1.6, lp: 600, type: "square" }); tone(480, 0.9, { vol: 0.05, at: k * 1.6, lp: 600, type: "square" }); } },
    phone: () => { for (let k = 0; k < 4; k++) tone(150, 0.3, { vol: 0.3, at: k * 0.45, type: "square", lp: 320 }); },
    knock: () => { for (let k = 0; k < 3; k++) burst(0.08, { freq: 180, q: 1, vol: 0.9, at: k * 0.22, type: "lowpass", noiseType: "brown" }); },
    engine: () => swell(0.9, 1.2, 5, 140),
    car: () => swell(0.8, 2, 4.5, 260),
    window: () => { burst(0.5, { freq: 900, vol: 0.18, type: "lowpass", noiseType: "pink" }); tone(90, 0.12, { vol: 0.2, type: "triangle" }); },
    serve: () => clink(0.12),
    coin: () => { tone(1320, 0.12, { vol: 0.1 }); tone(1760, 0.18, { vol: 0.1, at: 0.08 }); },
    ok: () => { tone(660, 0.15, { vol: 0.08 }); tone(990, 0.25, { vol: 0.08, at: 0.1 }); },
    bad: () => { tone(220, 0.25, { vol: 0.12, type: "triangle" }); tone(180, 0.3, { vol: 0.1, type: "triangle", at: 0.12 }); },
    note: () => tone(1046, 0.12, { vol: 0.05 }),
    msgpush: () => {
      // Двойная отчётливая вибрация смартфона + кристальный двойной сигнал уведомления Rubicon
      for (let k = 0; k < 2; k++) {
        const t = k * 0.22;
        tone(145, 0.14, { vol: 0.28, at: t, type: "sawtooth", lp: 340, attack: 0.008 });
        tone(72.5, 0.14, { vol: 0.22, at: t, type: "triangle", lp: 220, attack: 0.008 });
      }
      tone(880, 0.24, { vol: 0.26, at: 0.12, type: "sine", attack: 0.004 });
      tone(1760, 0.16, { vol: 0.09, at: 0.12, type: "sine", attack: 0.004 });
      tone(1174.66, 0.44, { vol: 0.28, at: 0.26, type: "sine", attack: 0.004 });
      tone(2349.32, 0.26, { vol: 0.09, at: 0.26, type: "sine", attack: 0.004 });
      tone(587.33, 0.36, { vol: 0.12, at: 0.26, type: "triangle", lp: 1800, attack: 0.006 });
    },
    click: () => burst(0.03, { freq: 3000, vol: 0.15 }),
    // игровые звуки сезона «Онбординг»
    pop: () => tone(740, 0.09, { vol: 0.1, type: "triangle" }),
    xp: () => { tone(1175, 0.07, { vol: 0.06 }); tone(1568, 0.14, { vol: 0.06, at: 0.06 }); },
    combo: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.12, { vol: 0.08, at: i * 0.07, type: "triangle" })),
    levelup: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, { vol: 0.09, at: i * 0.09, type: "triangle" })); tone(2093, 0.7, { vol: 0.05, at: 0.45 }); },
    win: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.13, { vol: 0.1, at: i * 0.11, type: "triangle" })); tone(1047, 0.6, { vol: 0.1, at: 0.46, type: "triangle" }); tone(1319, 0.6, { vol: 0.06, at: 0.46 }); },
    wrong: () => { tone(196, 0.16, { vol: 0.09, type: "sawtooth", lp: 900 }); tone(147, 0.24, { vol: 0.09, type: "sawtooth", lp: 800, at: 0.1 }); },
    whoosh: () => burst(0.28, { freq: 900, q: 0.5, vol: 0.14, noiseType: "pink" }),
    stamp: () => { burst(0.1, { freq: 150, q: 1, vol: 0.9, type: "lowpass", noiseType: "brown" }); tone(92, 0.14, { vol: 0.25, type: "triangle" }); },
    pin: () => { tone(1500, 0.05, { vol: 0.08 }); burst(0.03, { freq: 4000, vol: 0.12 }); },
    key: () => tone(620, 0.05, { vol: 0.07, type: "square", lp: 1800 }),
    ding: () => { tone(1568, 0.5, { vol: 0.1 }); tone(2093, 0.6, { vol: 0.05, at: 0.02 }); },
    star: () => { tone(1319, 0.1, { vol: 0.09 }); tone(1760, 0.28, { vol: 0.09, at: 0.07 }); },
    tick: () => burst(0.02, { freq: 5000, vol: 0.09 }),
    shutter: () => { burst(0.05, { freq: 3500, vol: 0.3 }); burst(0.07, { freq: 1800, vol: 0.25, at: 0.08 }); },
    drawer: () => burst(0.26, { freq: 320, q: 0.7, vol: 0.4, type: "lowpass", noiseType: "brown" }),
    freeze: () => [2093, 1568, 1319, 988, 784].forEach((f, i) => tone(f, 0.2, { vol: 0.05, at: i * 0.05 })),
    steps: () => { for (let k = 0; k < 4; k++) burst(0.07, { freq: 140, q: 1, vol: 0.5, at: k * 0.32, type: "lowpass", noiseType: "brown" }); },
    awkward: () => { tone(330, 0.5, { vol: 0.04, type: "sine" }); tone(311, 0.7, { vol: 0.04, type: "sine", at: 0.25 }); },
    callpick: () => {
      tone(587.33, 0.14, { vol: 0.09, type: "sine" });
      tone(880, 0.24, { vol: 0.1, type: "triangle", at: 0.07, lp: 2400 });
    },
    "menu-hover": () => {
      // Отчётливый тактический отклик в тональности шпионской темы (D Phrygian: D5 / A5)
      tone(587.33, 0.098, { vol: 0.085, type: "sine", attack: 0.004 });
      tone(880.00, 0.08, { vol: 0.048, type: "triangle", at: 0.006, lp: 2500 });
    },
    "menu-select": () => {
      tone(587.33, 0.12, { vol: 0.105, type: "sine", attack: 0.003 });
      tone(880.00, 0.16, { vol: 0.075, type: "triangle", at: 0.016, lp: 2600 });
    },
    "menu-launch": () => {
      // Мощный кинематографичный удар старта операции (D2 sub-drop + D4-A4-D5 аккорд)
      tone(73.42, 0.58, { vol: 0.22, type: "sine", attack: 0.006 });
      tone(293.66, 0.36, { vol: 0.065, type: "triangle", at: 0.008, lp: 1900 });
      tone(440.00, 0.42, { vol: 0.055, type: "sine", at: 0.022 });
      tone(587.33, 0.48, { vol: 0.048, type: "sine", at: 0.040 });
    }
  };
  const HAPTIC_SFX = {
    "ptt-on": "ptt",
    "ptt-off": "tap",
    ok: "ok",
    bad: "bad",
    wrong: "warn",
    stamp: "heavy",
    msgpush: "ring",
    callpick: "ok",
    "menu-launch": "heavy",
    "menu-select": "tap"
  };
  function sfx(name) {
    if (typeof AppBridge !== "undefined" && HAPTIC_SFX[name]) AppBridge.haptic(HAPTIC_SFX[name]);
    if (!ensure()) return;
    if (typeof RubAudio !== "undefined" && RubAudio.playRubiconSfx && RubAudio.playRubiconSfx(name)) return;
    if (!SFX[name]) return;
    try { SFX[name](); } catch (e) { console.warn(e); }
  }

  // Мелодичный рингтон входящего видеозвонка (тёплый стеклянный перезвон с повтором и мгновенной остановкой при ответе)
  function videoRing() {
    if (!ensure()) return () => {};
    if (typeof RubAudio !== "undefined" && RubAudio.startWakeRing) {
      const stopRub = RubAudio.startWakeRing();
      if (stopRub) return stopRub;
    }
    let stopped = false;
    const ringBus = gain(1);
    const lp = filter("lowpass", 2600, 0.7);
    chain(lp, ringBus, sfxBus);

    const bell = (freq, dur, at, vol) => {
      const t = ctx.currentTime + at;
      const voices = [
        { f: freq, type: "sine", v: vol, d: dur },
        { f: freq, type: "triangle", v: vol * 0.34, d: dur * 0.85 },
        { f: freq * 2, type: "sine", v: vol * 0.16, d: dur * 0.52 }
      ];
      voices.forEach(({ f, type, v, d }) => {
        const o = ctx.createOscillator();
        const g = gain(0);
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(v, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g);
        g.connect(lp);
        o.start(t);
        o.stop(t + d + 0.05);
      });
    };

    const playMotif = () => {
      if (stopped) return;
      if (typeof Game !== "undefined" && Game.paused) return;
      if (ctx.state === "suspended") ctx.resume();
      bell(293.66, 0.85, 0.00, 0.055); // D4 тёплая подложка
      bell(587.33, 0.48, 0.00, 0.105); // D5
      bell(739.99, 0.48, 0.13, 0.105); // F#5
      bell(880.00, 0.54, 0.26, 0.115); // A5
      bell(1108.73, 0.82, 0.40, 0.065); // C#6
      bell(1318.51, 0.88, 0.40, 0.095); // E6 (аккорд Dmaj9)
      bell(880.00, 0.42, 0.94, 0.055); // мягкое эхо A5
      bell(1174.66, 0.72, 1.08, 0.070); // D6
    };

    playMotif();
    const iv = setInterval(playMotif, 3200);

    return () => {
      if (stopped) return;
      stopped = true;
      clearInterval(iv);
      try {
        ringBus.gain.cancelScheduledValues(ctx.currentTime);
        ringBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
        setTimeout(() => { try { ringBus.disconnect(); } catch { /* ok */ } }, 180);
      } catch { /* ok */ }
    };
  }

  return {
    ensure, applyVolumes, setAmbience, setWindow, staticOn, staticLevel, staticOff, babble, sfx, videoRing, filter, gain, chain, musicEnergy,
    note(freq, dur = 0.12, o = {}) { if (ensure()) tone(freq, dur, { vol: 0.09, type: "triangle", ...o }); },
    get ctx() { return ctx; }, get voiceBus() { return voiceBus; }, get musicBus() { return musicBus; },
    get _rubNodes() { return ctx ? { worldFilter, worldGain, worldDuck, musicDuck, heartBus, heartDuck, heartGate, foleyBus, uiBus } : null; }
  };
})();

const Voice = (() => {
  const synth = window.speechSynthesis;
  let voices = [];
  let current = null;
  let lastCancel = 0;
  let cloudBroken = false;
  const cache = new Map();
  let localManifest = null;
  let localLoading = null;

  function loadLocalManifest() {
    if (localManifest) return Promise.resolve(localManifest);
    if (localLoading) return localLoading;
    localLoading = Promise.all([
      fetch("audio/office/manifest.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      fetch("audio/rubicon/manifest.json?v=47").then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
    ]).then(([officeM, rubiconM]) => {
      localManifest = { ...(officeM || {}), ...(rubiconM || {}) };
      return localManifest;
    });
    return localLoading;
  }
  // Загружаем карту озвучки заранее, чтобы первая реплика звучала без задержки.
  loadLocalManifest();
  const normKey = (t) => String(t || "").replace(/\s+/g, " ").trim().toLowerCase();
  const withBust = (u) => (u && u.startsWith("audio/rubicon/") ? u + "?v=47" : u);
  function localUrl(who, text) {
    if (!localManifest) return null;
    const curPack = typeof Pack !== "undefined" ? Pack.cur : "office";
    const officeCast = ["priya", "grace", "tom", "max", "dev", "sova"];
    const rubiconCast = ["miller", "vance", "alex_ru", "mind", "kevin", "guard"];
    if (curPack === "rubicon") {
      if (who && who !== "guest" && !rubiconCast.includes(who)) return null;
    } else if (curPack !== "office" && !officeCast.includes(who)) {
      return null;
    }
    const nk = normKey(text);
    const exact = localManifest[(who || "guest") + "|" + nk];
    if (exact) return withBust(exact);
    // Чужой голос по «*|...» берём только для guest (разговорник/подсказки), чтобы мужчина не заговорил женским голосом.
    return !who || who === "guest" ? withBust(localManifest["*|" + nk] || null) : null;
  }
  async function localBuffer(url) {
    if (cache.has(url)) return cache.get(url);
    const p = (async () => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("audio " + res.status);
      return Sound.ctx.decodeAudioData(await res.arrayBuffer());
    })();
    cache.set(url, p);
    p.catch(() => cache.delete(url));
    return p;
  }

  function load() { voices = synth ? synth.getVoices() : []; }
  if (synth) { load(); synth.onvoiceschanged = load; }

  const FEMALE = /female|aria|jenny|zira|susan|hazel|libby|sonia|emma|ava|michelle|samantha|karen|moira|tessa|fiona|victoria|serena|kate|catherine|natasha|clara|google us english|svetlana|irina|dariya|ekaterina|milena/i;
  const MALE = /\bmale\b|guy|david|mark|george|ryan|christopher|eric|brian|andrew|roger|steffan|thomas|daniel|alex|fred|liam|william|james|dmitry|pavel|maxim/i;
  const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

  function pick(lang, g, seed, prefer) {
    const pool = voices.filter((v) => (v.lang || "").toLowerCase().replace("_", "-").startsWith(lang));
    if (!pool.length) return null;
    for (const want of prefer || []) {
      const re = new RegExp(want, "i");
      const hit = pool.find((v) => re.test(v.name) && /natural|online|neural/i.test(v.name)) || pool.find((v) => re.test(v.name + " " + v.lang));
      if (hit) return hit;
    }
    const nice = pool.filter((v) => /natural|online|neural|google/i.test(v.name));
    const base = nice.length ? nice : pool;
    const byG = base.filter((v) => (g === "f" ? FEMALE.test(v.name) && !MALE.test(v.name) : MALE.test(v.name)));
    const list = byG.length ? byG : base;
    return list[seed % list.length];
  }

  function browserSay(text, o) {
    let resolve;
    const done = new Promise((r) => { resolve = r; });
    const lang = o.lang === "ru" ? "ru" : "en";
    const v = synth ? pick(lang, o.g, o.seed, o.prefer) : null;
    if (!synth || (lang === "ru" && !v)) {
      const t = setTimeout(() => resolve(true), lang === "ru" ? 700 : 10);
      return { done, stop() { clearTimeout(t); resolve(false); }, progress: () => 1 };
    }
    const u = new SpeechSynthesisUtterance(text);
    if (v) u.voice = v;
    u.lang = v && v.lang ? v.lang : lang === "ru" ? "ru-RU" : "en-US";
    u.rate = clamp(o.rate, 0.5, 1.6);
    u.pitch = clamp(o.pitch ?? 1, 0, 2);
    u.volume = clamp(o.volume ?? 1, 0, 1);
    const words = Math.max(1, text.split(/\s+/).length);
    const est = words * 380 / u.rate + 300;
    let t0 = performance.now(), charIdx = 0, ended = false, startedHook = false;
    const notifyStart = () => {
      if (startedHook || o._fromLocal) return;
      startedHook = true;
      if (typeof RubAudio !== "undefined" && RubAudio.onVoiceStart) RubAudio.onVoiceStart(o.who);
    };
    u.onstart = () => { t0 = performance.now(); notifyStart(); };
    u.onboundary = (e) => { charIdx = e.charIndex || charIdx; };
    const finish = (ok) => {
      if (ended) return;
      ended = true;
      clearTimeout(safety);
      if (startedHook && typeof RubAudio !== "undefined" && RubAudio.onVoiceEnd) RubAudio.onVoiceEnd(o.who);
      resolve(ok);
    };
    u.onend = () => finish(true);
    u.onerror = () => finish(false);
    const wait = performance.now() - lastCancel < 120 ? 120 : 0;
    const timer = setTimeout(() => {
      if (synth.paused) synth.resume();
      synth.speak(u);
    }, wait);
    const safety = setTimeout(() => finish(true), Math.min(est * 2.2 + 3000, 12000));
    return {
      done,
      stop() {
        if (ended) return;
        clearTimeout(timer);
        finish(false);
        synth.cancel();
        lastCancel = performance.now();
      },
      progress() {
        if (ended) return 1;
        const byChar = charIdx / text.length;
        const byTime = (performance.now() - t0) / est;
        return clamp(Math.max(byChar, Math.min(byTime, 0.97)), 0, 1);
      }
    };
  }

  async function cloudBuffer(text, o) {
    const s = Settings.get();
    const key = [o.cloud, o.lang, o.rate.toFixed(2), text].join("|");
    if (cache.has(key)) return cache.get(key);
    const p = (async () => {
      const res = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + s.apiKey },
        body: JSON.stringify({
          model: "gpt-4o-mini-tts", voice: o.cloud || "alloy", input: text, response_format: "mp3",
          speed: clamp(o.rate, 0.7, 1.3),
          instructions: (o.style || "") + (o.lang === "ru" ? " Speak Russian." : " Speak clear, natural English.")
        })
      });
      if (!res.ok) throw new Error("tts " + res.status);
      return Sound.ctx.decodeAudioData(await res.arrayBuffer());
    })();
    cache.set(key, p);
    p.catch(() => cache.delete(key));
    return p;
  }
  function radioShaper() {
    const ws = Sound.ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 2.2); }
    ws.curve = curve;
    return ws;
  }
  function applyFx(node, fx) {
    if (fx === "wall") node = Sound.chain(node, Sound.filter("lowpass", 520), Sound.gain(1.4));
    if (fx === "radio") node = Sound.chain(node, Sound.filter("highpass", 450), Sound.filter("lowpass", 2600), radioShaper(), Sound.gain(0.8));
    if (fx === "phone") node = Sound.chain(node, Sound.filter("highpass", 320), Sound.filter("lowpass", 3200));
    if (fx === "dock") node = Sound.chain(node, Sound.filter("lowpass", 2200), Sound.gain(0.75));
    if (fx === "table") node = Sound.chain(node, Sound.filter("lowpass", 900), Sound.gain(0.55));
    if (fx === "aside") node = Sound.chain(node, Sound.filter("lowpass", 1800), Sound.gain(0.5));
    return node;
  }
  function localSay(url, text, o) {
    let resolve;
    const done = new Promise((r) => { resolve = r; });
    let el = null, srcNode = null, startAt = 0, dur = 0, stopped = false, ended = false, fallback = null, startedHook = false;
    const notifyStart = () => {
      if (startedHook) return;
      startedHook = true;
      if (typeof RubAudio !== "undefined" && RubAudio.onVoiceStart) RubAudio.onVoiceStart(o.who);
    };
    const finish = (ok) => {
      if (ended) return;
      ended = true;
      if (startedHook && typeof RubAudio !== "undefined" && RubAudio.onVoiceEnd) RubAudio.onVoiceEnd(o.who);
      resolve(ok);
    };
    const runFallback = () => {
      if (stopped || ended || fallback) return;
      if (el) { el.onended = el.onerror = null; try { el.pause(); el.removeAttribute("src"); } catch { /* ignore */ } el = null; }
      if (srcNode) { srcNode.onended = null; try { srcNode.stop(); } catch { /* ignore */ } srcNode = null; }
      notifyStart();
      fallback = browserSay(text, { ...o, _fromLocal: true, volume: (o.volume ?? 1) * (FX_VOL[o.fx] || 1) });
      fallback.done.then((ok) => finish(ok));
    };
    const rate = clamp(o.playRate || 1, 0.72, 1.3);
    const useBuffer = Math.abs(rate - 1) <= 0.05;
    Sound.ensure();
    if (Sound.ctx && Sound.ctx.state === "suspended") Sound.ctx.resume().catch(() => {});

    if (useBuffer && Sound.ctx) {
      // Web Audio AudioBuffer: идеально точный onended, никогда не перебивается и не блокируется автоплеем после await.
      (async () => {
        try {
          const buf = await localBuffer(url);
          if (stopped || ended) return finish(false);
          const ctx = Sound.ctx;
          srcNode = ctx.createBufferSource();
          srcNode.buffer = buf;
          srcNode.playbackRate.value = rate;
          let node = applyFx(srcNode, o.fx);
          if (typeof RubAudio !== "undefined" && RubAudio.routeVoice) node = RubAudio.routeVoice(node, o.who, o);
          Sound.chain(node, Sound.gain(o.volume ?? 1), Sound.voiceBus);
          srcNode.onended = () => finish(!stopped);
          startAt = ctx.currentTime;
          dur = buf.duration / rate;
          notifyStart();
          srcNode.start();
        } catch {
          runFallback();
        }
      })();
    } else {
      try {
        el = new Audio(url);
        el.crossOrigin = "anonymous";
        el.preservesPitch = true;
        el.mozPreservesPitch = true;
        el.webkitPreservesPitch = true;
        el.playbackRate = rate;
        if (Sound.ctx) {
          const src = Sound.ctx.createMediaElementSource(el);
          let node = applyFx(src, o.fx);
          if (typeof RubAudio !== "undefined" && RubAudio.routeVoice) node = RubAudio.routeVoice(node, o.who, o);
          Sound.chain(node, Sound.gain(o.volume ?? 1), Sound.voiceBus);
        } else {
          el.volume = clamp((o.volume ?? 1) * (FX_VOL[o.fx] || 1) * Settings.get().voiceVol, 0, 1);
        }
        el.onended = () => finish(!stopped);
        el.onerror = runFallback;
        notifyStart();
        el.play().catch(runFallback);
      } catch {
        runFallback();
      }
    }
    return {
      done,
      stop() {
        if (stopped) return;
        stopped = true;
        if (srcNode) {
          srcNode.onended = null;
          try { srcNode.stop(); } catch { /* ignore */ }
          srcNode = null;
        }
        if (el) {
          el.onended = el.onerror = null;
          try { el.pause(); el.removeAttribute("src"); el.load(); } catch { /* ignore */ }
          el = null;
        }
        if (fallback) fallback.stop();
        finish(false);
      },
      progress() {
        if (fallback) return fallback.progress();
        if (srcNode && Sound.ctx && dur > 0) return clamp((Sound.ctx.currentTime - startAt) / dur, 0, 1);
        if (!el || !el.duration || !isFinite(el.duration)) return 0;
        return clamp(el.currentTime / el.duration, 0, 1);
      }
    };
  }
  function cloudSay(text, o) {
    let resolve;
    const done = new Promise((r) => { resolve = r; });
    let src = null, startAt = 0, dur = 0, stopped = false, fallback = null;
    const safety = setTimeout(() => {
      if (stopped) return;
      stopped = true;
      if (src) { try { src.stop(); } catch { /* not started */ } }
      if (fallback) fallback.stop();
      resolve(false);
    }, 12000);
    const finish = (ok) => { clearTimeout(safety); resolve(ok); };
    (async () => {
      try {
        Sound.ensure();
        const buf = await cloudBuffer(text, o);
        if (stopped) return finish(false);
        const ctx = Sound.ctx;
        src = ctx.createBufferSource();
        src.buffer = buf;
        const node = applyFx(src, o.fx);
        Sound.chain(node, Sound.gain(o.volume ?? 1), Sound.voiceBus);
        src.onended = () => finish(!stopped);
        startAt = ctx.currentTime;
        dur = buf.duration;
        src.start();
      } catch (e) {
        if (stopped) return finish(false);
        if (!cloudBroken) {
          cloudBroken = true;
          UI.toast("Облачные голоса не ответили. Дальше звучат голоса браузера.", "info");
        }
        fallback = browserSay(text, { ...o, volume: (o.volume ?? 1) * FX_VOL[o.fx] });
        fallback.done.then((ok) => finish(ok));
      }
    })();
    return {
      done,
      stop() {
        if (stopped) return;
        stopped = true;
        clearTimeout(safety);
        if (src) { try { src.stop(); } catch { /* not started */ } }
        if (fallback) fallback.stop();
        resolve(false);
      },
      progress() {
        if (fallback) return fallback.progress();
        if (!src || !dur) return 0;
        return clamp((Sound.ctx.currentTime - startAt) / dur, 0, 1);
      }
    };
  }

  const FX_VOL = { clean: 1, wall: 0.55, dock: 0.7, table: 0.4, radio: 0.9, phone: 0.9, aside: 0.5 };

  function say(text, opts = {}) {
    const person = opts.who && PEOPLE[opts.who] ? PEOPLE[opts.who] : null;
    const pv = { ...(person ? person.voice : PEOPLE.guest.voice), ...(opts.voice || {}) };
    const lang = opts.lang || (person && person.lang) || "en";
    const s = Settings.get();
    const fx = opts.fx || "clean";
    const playRate = opts.rate || 1;
    const o = {
      who: opts.who || "guest",
      lang, fx, g: pv.g, pitch: pv.pitch, cloud: pv.cloud, style: pv.style, prefer: pv.prefer,
      seed: hash(opts.who || pv.cloud || "guest"),
      rate: playRate * (pv.rate || 1),
      playRate,
      volume: opts.volume ?? 1
    };
    stop();
    Sound.ensure();
    const local = localUrl(opts.who, text);
    const cloud = !local && s.cloudVoices && s.provider === "openai" && s.apiKey && !cloudBroken;
    const raw = local
      ? localSay(local, text, o)
      : cloud ? cloudSay(text, o) : browserSay(text, { ...o, volume: o.volume * (FX_VOL[fx] || 1) * s.voiceVol });
    let settled = false;
    const done = new Promise((resolve) => {
      const cap = setTimeout(() => {
        if (settled) return;
        settled = true;
        raw.stop();
        resolve(false);
      }, 26000);
      raw.done.then((ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(cap);
        resolve(ok);
      });
    });
    const h = { done, stop: () => raw.stop(), progress: () => raw.progress() };
    current = h;
    h.done.then(() => { if (current === h) current = null; });
    return h;
  }
  function stop() {
    if (current) { const c = current; current = null; c.stop(); }
    else if (synth && synth.speaking) { synth.cancel(); lastCancel = performance.now(); }
  }

  return {
    say,
    sayAsync: (text, opts) => say(text, opts).done,
    stop,
    busy: () => !!current,
    preload(who, text) {
      loadLocalManifest().then(() => {
        const u = localUrl(who, text);
        if (u && Sound.ensure() && Sound.ctx) localBuffer(u).catch(() => {});
      });
    },
    hasLocal: (who, text) => !!localUrl(who, text),
    hasRussian: () => voices.some((v) => (v.lang || "").toLowerCase().startsWith("ru"))
  };
})();
window.Sound = Sound;
window.Voice = Voice;
