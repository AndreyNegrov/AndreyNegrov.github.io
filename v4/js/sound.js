// ═══════════════════════════════════════════════════════════════════════════
// ПОЗЫВНОЙ: ИНЕЙ (v4) — Тактильный звук гаджетов, ЭКГ, музыка и речь
// ═══════════════════════════════════════════════════════════════════════════

window.SoundV4 = (() => {
  let ctx = null;
  let master = null, sfxBus = null, voiceBus = null, musicBus = null;
  let musicTrack = null;
  let manifest = null;
  let manifestPromise = null;
  const bufCache = new Map();
  let activeVoice = null;

  const CAST_META = {
    mind: { lang: "ru", gender: "m" },
    alex_whisper: { lang: "ru", gender: "m" },
    alex_en: { lang: "en", gender: "m" },
    claire: { lang: "en", gender: "f" },
    vance: { lang: "en", gender: "m" },
    dispatch: { lang: "en", gender: "m" },
    aura: { lang: "en", gender: "f" }
  };

  const settings = {
    musicVol: 0.44,
    voiceVol: 1.0,
    sfxVol: 0.72,
    muted: false
  };

  function loadSettings(s) {
    if (!s) return;
    if (typeof s.musicVol === "number") settings.musicVol = s.musicVol;
    if (typeof s.voiceVol === "number") settings.voiceVol = s.voiceVol;
    if (typeof s.sfxVol === "number") settings.sfxVol = s.sfxVol;
    if (typeof s.muted === "boolean") settings.muted = s.muted;
    applyVolumes();
  }

  function ensure() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);
    sfxBus = ctx.createGain();
    sfxBus.connect(master);
    voiceBus = ctx.createGain();
    voiceBus.connect(master);
    musicBus = ctx.createGain();
    musicBus.connect(master);
    applyVolumes();
    return ctx;
  }

  function applyVolumes(duck = false) {
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.setTargetAtTime(settings.muted ? 0 : 1, t, 0.04);
    sfxBus.gain.setTargetAtTime(settings.sfxVol, t, 0.05);
    voiceBus.gain.setTargetAtTime(settings.voiceVol, t, 0.05);
    const mTarget = settings.musicVol * (duck ? 0.24 : 0.78);
    musicBus.gain.setTargetAtTime(mTarget, t, 0.16);
  }

  function tone(freq, dur, { type = "sine", vol = 0.10, at = 0, attack = 0.004, slideTo = null } = {}) {
    if (!ensure()) return;
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  function noiseBurst(dur, { freq = 2400, q = 1.1, vol = 0.08, at = 0, filterType = "bandpass" } = {}) {
    if (!ensure()) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * (dur + 0.04)));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.value = freq;
    flt.Q.value = q;
    const g = ctx.createGain();
    const t = ctx.currentTime + at;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(sfxBus);
    src.start(t);
    src.stop(t + dur + 0.03);
  }

  const SFX = {
    hover: () => noiseBurst(0.012, { freq: 3400, q: 1.8, vol: 0.035 }),
    click: () => {
      noiseBurst(0.018, { freq: 2400, q: 1.4, vol: 0.07 });
      tone(420, 0.035, { vol: 0.055, type: "triangle" });
    },
    cardFlip: () => {
      noiseBurst(0.09, { freq: 1300, q: 0.9, vol: 0.085 });
      tone(290, 0.11, { vol: 0.05, slideTo: 520, type: "sine" });
    },
    pinTap: () => {
      tone(1140, 0.045, { vol: 0.065, type: "sine" });
      noiseBurst(0.012, { freq: 4200, q: 2.0, vol: 0.035 });
    },
    phoneUnlock: () => {
      tone(587.3, 0.09, { vol: 0.08, type: "triangle" });
      tone(880.0, 0.14, { vol: 0.09, at: 0.08, type: "triangle" });
    },
    phoneErr: () => {
      tone(185, 0.12, { vol: 0.09, type: "sawtooth" });
      tone(155, 0.16, { vol: 0.09, at: 0.10, type: "sawtooth" });
    },
    nfcUnlock: () => {
      tone(1568, 0.06, { vol: 0.075, type: "sine" });
      tone(2093, 0.10, { vol: 0.085, at: 0.07, type: "sine" });
    },
    clueLock: () => {
      tone(659.25, 0.08, { vol: 0.07, type: "triangle" });
      tone(987.77, 0.12, { vol: 0.08, at: 0.06, type: "triangle" });
    },
    paperTear: () => {
      noiseBurst(0.24, { freq: 2900, q: 0.7, vol: 0.12 });
      noiseBurst(0.18, { freq: 1800, q: 0.8, vol: 0.10, at: 0.14 });
    },
    trash: () => {
      noiseBurst(0.11, { freq: 620, q: 0.8, vol: 0.09, filterType: "lowpass" });
      tone(190, 0.08, { vol: 0.07, slideTo: 95, type: "triangle" });
    },
    breathCalm: () => {
      noiseBurst(0.35, { freq: 720, q: 0.7, vol: 0.055, filterType: "lowpass" });
      tone(329.6, 0.28, { vol: 0.065, type: "sine" });
      tone(493.9, 0.34, { vol: 0.065, at: 0.08, type: "sine" });
    },
    ekgBeep: () => {
      tone(988, 0.045, { vol: 0.024, type: "sine" });
    },
    ekgSpikeBeep: () => {
      tone(1318, 0.06, { vol: 0.055, type: "sine" });
    },
    bpmSpike: () => {
      [0, 0.14, 0.36, 0.50].forEach((at) => tone(1174.6, 0.075, { vol: 0.085, at, type: "sine" }));
    },
    warn: () => {
      tone(196, 0.14, { vol: 0.09, type: "triangle" });
      tone(146.8, 0.20, { vol: 0.095, at: 0.11, type: "triangle" });
    },
    purge: () => {
      [523.25, 659.25, 1046.5].forEach((f, i) => tone(f, 0.13, { vol: 0.08, at: i * 0.06, type: "triangle" }));
    },
    radioClick: () => {
      noiseBurst(0.08, { freq: 1950, q: 1.2, vol: 0.09 });
      tone(1380, 0.04, { vol: 0.05, at: 0.03 });
    },
    micOn: () => tone(587, 0.07, { vol: 0.06, slideTo: 880 }),
    micOff: () => tone(784, 0.07, { vol: 0.05, slideTo: 523 })
  };

  function sfx(name) {
    if (settings.muted) return;
    if (SFX[name]) {
      try { SFX[name](); } catch {}
    }
  }

  function startPhoneRing() {
    if (!ensure()) return () => {};
    let alive = true;
    const pulse = () => {
      if (!alive || settings.muted) return;
      tone(523.25, 0.11, { vol: 0.075, at: 0.0, type: "triangle" });
      tone(659.25, 0.14, { vol: 0.08, at: 0.14, type: "triangle" });
      noiseBurst(0.18, { freq: 180, q: 1.0, vol: 0.05, at: 0.0, filterType: "lowpass" });
    };
    pulse();
    const iv = setInterval(pulse, 2100);
    return () => { alive = false; clearInterval(iv); };
  }

  const TRACK_URLS = {
    menu: "audio/caper-menu.ogg",
    room: "audio/caper-room.ogg",
    heist: "audio/caper-heist.ogg"
  };

  function playMusic(mode) {
    if (!mode || !TRACK_URLS[mode]) { stopMusic(); return; }
    if (!ensure()) return;
    const url = TRACK_URLS[mode];
    const targetLevel = mode === "room" ? 0.50 : mode === "heist" ? 0.86 : 0.85;

    if (musicTrack && musicTrack.url === url) {
      musicTrack.gain.gain.setTargetAtTime(targetLevel, ctx.currentTime, 0.35);
      if (musicTrack.el.paused) musicTrack.el.play().catch(() => {});
      return;
    }
    stopMusic();
    try {
      const el = new Audio(url);
      el.loop = true;
      el.crossOrigin = "anonymous";
      const src = ctx.createMediaElementSource(el);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      src.connect(g);
      g.connect(musicBus);
      el.play().then(() => {
        if (ctx) g.gain.setTargetAtTime(targetLevel, ctx.currentTime, 0.45);
      }).catch(() => {});
      musicTrack = { mode, url, el, gain: g };
    } catch {}
  }

  function stopMusic() {
    if (!musicTrack) return;
    const old = musicTrack;
    musicTrack = null;
    try {
      if (ctx) old.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
      setTimeout(() => { try { old.el.pause(); old.el.removeAttribute("src"); } catch {} }, 220);
    } catch {}
  }

  function loadManifest() {
    if (manifest) return Promise.resolve(manifest);
    if (manifestPromise) return manifestPromise;
    manifestPromise = fetch("audio/voices/manifest.json?v=4")
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((m) => { manifest = m || {}; return manifest; });
    return manifestPromise;
  }
  loadManifest();

  function normKey(txt) {
    return String(txt || "").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function lookupVoiceUrl(who, text) {
    if (!manifest) return null;
    const nk = normKey(text);
    const exact = manifest[`${who}|${nk}`] || manifest[nk];
    return exact ? `${exact}?v=4` : null;
  }

  async function decodeUrl(url) {
    if (bufCache.has(url)) return bufCache.get(url);
    const p = (async () => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("voice " + res.status);
      ensure();
      return ctx.decodeAudioData(await res.arrayBuffer());
    })();
    bufCache.set(url, p);
    p.catch(() => bufCache.delete(url));
    return p;
  }

  function stopVoice() {
    if (activeVoice) {
      const v = activeVoice;
      activeVoice = null;
      v.stop();
    }
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    applyVolumes(false);
  }

  function speakBrowser(text, { lang = "en-US", gender = "m", rate = 1.0 } = {}) {
    return new Promise((resolve) => {
      const synth = window.speechSynthesis;
      if (!synth) return setTimeout(resolve, 400);
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = Math.max(0.7, Math.min(1.2, rate));
      const pool = synth.getVoices().filter((v) => (v.lang || "").toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
      if (pool.length) {
        const reF = /female|aria|jenny|zira|samantha|ava|emma|google us english/i;
        const reM = /\bmale\b|guy|andrew|christopher|david|daniel|eric|dmitry/i;
        const hit = pool.find((v) => (gender === "f" ? reF.test(v.name) : reM.test(v.name))) || pool[0];
        if (hit) u.voice = hit;
      }
      let done = false;
      const fin = () => { if (!done) { done = true; resolve(); } };
      u.onend = fin;
      u.onerror = fin;
      setTimeout(fin, Math.min(11000, Math.max(1200, text.split(/\s+/).length * 420)));
      synth.speak(u);
    });
  }

  async function say(who, text, { fx = "clean" } = {}) {
    stopVoice();
    if (!text) return;
    await loadManifest();
    ensure();
    applyVolumes(true);

    let cancelled = false;
    let srcNode = null;
    const handle = {
      stop() {
        cancelled = true;
        if (srcNode) {
          try { srcNode.onended = null; srcNode.stop(); } catch {}
          srcNode = null;
        }
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      }
    };
    activeVoice = handle;

    const url = lookupVoiceUrl(who, text);
    try {
      if (url && ctx) {
        const buf = await decodeUrl(url);
        if (cancelled) return;
        await new Promise((resolve) => {
          srcNode = ctx.createBufferSource();
          srcNode.buffer = buf;
          let node = srcNode;
          if (fx === "phone") {
            const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 340;
            const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3150;
            node.connect(hp); hp.connect(lp); node = lp;
          } else if (fx === "muffled") {
            const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 820;
            node.connect(lp); node = lp;
          }
          node.connect(voiceBus);
          srcNode.onended = resolve;
          srcNode.start();
        });
      } else {
        const meta = CAST_META[who] || { lang: "en", gender: "m" };
        await speakBrowser(text, { lang: meta.lang === "ru" ? "ru-RU" : "en-US", gender: meta.gender });
      }
    } catch {
      if (!cancelled) {
        const meta = CAST_META[who] || { lang: "en", gender: "m" };
        await speakBrowser(text, { lang: meta.lang === "ru" ? "ru-RU" : "en-US", gender: meta.gender });
      }
    } finally {
      if (activeVoice === handle) {
        activeVoice = null;
        applyVolumes(false);
      }
    }
  }

  function sayWord(word) {
    if (!word) return;
    if (activeVoice) return;
    speakBrowser(word, { lang: "en-US", gender: "m", rate: 0.90 });
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  let recListening = false;

  function normWords(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[’']/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\b8\b/g, "eight")
      .replace(/\b2\b/g, "two")
      .split(/\s+/)
      .filter(Boolean);
  }

  function startListening({ onUpdate, onFinish, onError } = {}) {
    if (!SR) {
      if (onError) onError("Голосовой ввод доступен в Chrome и Edge.");
      return false;
    }
    stopListening();
    stopVoice();
    sfx("micOn");

    let finalStr = "", interimStr = "";
    const r = new SR();
    rec = r;
    recListening = true;
    r.lang = "en-US";
    r.interimResults = true;
    r.continuous = true;

    r.onresult = (e) => {
      let f = "", inter = "";
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) f += e.results[i][0].transcript + " ";
        else inter += e.results[i][0].transcript + " ";
      }
      finalStr = f;
      interimStr = inter;
      const full = (finalStr + " " + interimStr).replace(/\s+/g, " ").trim();
      if (onUpdate) onUpdate(full, normWords(full));
    };

    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        recListening = false;
        if (onError) onError("Разреши микрофон в адресной строке браузера.");
      }
    };

    r.onend = () => {
      const wasActive = rec === r && recListening;
      if (rec === r) { rec = null; recListening = false; }
      if (wasActive) {
        sfx("micOff");
        const full = (finalStr + " " + interimStr).replace(/\s+/g, " ").trim();
        if (onFinish) onFinish(full, normWords(full));
      }
    };

    try {
      r.start();
      return true;
    } catch {
      rec = null;
      recListening = false;
      if (onError) onError("Не удалось запустить микрофон.");
      return false;
    }
  }

  function stopListening() {
    if (!rec) return;
    try { rec.stop(); } catch { rec = null; recListening = false; }
  }

  async function runMicMeterTest(onLevel) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("Микрофон недоступен");
    }
    ensure();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const src = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser();
    an.fftSize = 256;
    src.connect(an);
    const data = new Uint8Array(an.frequencyBinCount);
    let active = true;
    const tick = () => {
      if (!active) return;
      an.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      onLevel(Math.min(1, Math.sqrt(sum / data.length) * 4.5));
      requestAnimationFrame(tick);
    };
    tick();
    return () => {
      active = false;
      stream.getTracks().forEach((t) => t.stop());
      try { src.disconnect(); } catch {}
    };
  }

  return {
    ensure,
    loadSettings,
    settings,
    sfx,
    playMusic,
    stopMusic,
    startPhoneRing,
    say,
    sayWord,
    stopVoice,
    isListening: () => recListening,
    startListening,
    stopListening,
    normWords,
    runMicMeterTest
  };
})();
