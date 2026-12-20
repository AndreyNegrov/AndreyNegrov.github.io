// ═══════════════════════════════════════════════════════════════════════════
// ИНЕЙ (v2 Cinematic Thriller Edition) — Аудиодвижок, Электронный Саундтрек и Речь
// ═══════════════════════════════════════════════════════════════════════════

window.SoundV2 = (() => {
  let ctx = null;
  let master = null, sfxBus = null, voiceBus = null, musicBus = null;
  let musicTrack = null;
  let manifest = null;
  let manifestPromise = null;
  const bufCache = new Map();
  let activeVoice = null;

  const settings = {
    musicVol: 0.44,
    voiceVol: 1.0,
    sfxVol: 0.68,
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
    const mTarget = settings.musicVol * (duck ? 0.28 : 0.78);
    musicBus.gain.setTargetAtTime(mTarget, t, 0.18);
  }

  function tone(freq, dur, { type = "sine", vol = 0.12, at = 0, attack = 0.004, slideTo = null } = {}) {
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

  function noiseBurst(dur, { freq = 2600, q = 1.2, vol = 0.09, at = 0, filterType = "bandpass" } = {}) {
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

  // Строгие, минималистичные тактические звуки (без мультяшных колокольчиков!)
  const SFX = {
    hover: () => noiseBurst(0.014, { freq: 4200, q: 2.0, vol: 0.035 }),
    click: () => {
      noiseBurst(0.018, { freq: 3200, q: 1.5, vol: 0.07 });
      tone(280, 0.035, { vol: 0.05, type: "triangle" });
    },
    decode: () => {
      [0, 0.045, 0.09].forEach((at, i) =>
        tone(820 + i * 190, 0.05, { vol: 0.045, at, type: "sine" })
      );
    },
    wordHit: () => tone(980, 0.055, { vol: 0.05, type: "sine" }),
    warn: () => {
      tone(155, 0.16, { vol: 0.1, type: "triangle" });
      tone(130, 0.22, { vol: 0.09, at: 0.11, type: "triangle" });
    },
    bpmSpike: () => {
      [0, 0.15, 0.44, 0.59].forEach((at) =>
        tone(1080, 0.085, { vol: 0.085, at, type: "sine" })
      );
    },
    doorSlide: () => {
      noiseBurst(0.36, { freq: 520, q: 0.7, vol: 0.09, filterType: "lowpass" });
    },
    purge: () => {
      noiseBurst(0.18, { freq: 2200, q: 0.8, vol: 0.09 });
      tone(440, 0.18, { vol: 0.07, slideTo: 880, type: "sine" });
    },
    micOn: () => tone(640, 0.07, { vol: 0.06, slideTo: 860 }),
    micOff: () => tone(740, 0.07, { vol: 0.05, slideTo: 520 })
  };

  function sfx(name) {
    if (settings.muted) return;
    if (SFX[name]) { try { SFX[name](); } catch {} }
  }

  function startEncryptedRing() {
    if (!ensure()) return () => {};
    let alive = true;
    const pulse = () => {
      if (!alive || settings.muted) return;
      tone(440, 0.12, { vol: 0.07, at: 0.0, type: "sine" });
      tone(440, 0.12, { vol: 0.07, at: 0.18, type: "sine" });
      tone(330, 0.22, { vol: 0.05, at: 0.42, type: "triangle" });
    };
    pulse();
    const iv = setInterval(pulse, 2300);
    return () => { alive = false; clearInterval(iv); };
  }

  const TRACK_URLS = {
    menu: "audio/spy-menu.ogg",
    suite: "audio/suite-ambient.ogg",
    heist: "audio/heist-clock.ogg"
  };

  function playMusic(mode) {
    if (!mode || !TRACK_URLS[mode]) {
      stopMusic();
      return;
    }
    if (!ensure()) return;
    const url = TRACK_URLS[mode];
    const targetLevel = mode === "suite" ? 0.55 : mode === "heist" ? 0.86 : 0.90;

    if (musicTrack && musicTrack.url === url) {
      musicTrack.gain.gain.setTargetAtTime(targetLevel, ctx.currentTime, 0.4);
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
        if (ctx) g.gain.setTargetAtTime(targetLevel, ctx.currentTime, 0.55);
      }).catch(() => {});
      musicTrack = { mode, url, el, gain: g };
    } catch {}
  }

  function stopMusic() {
    if (!musicTrack) return;
    const old = musicTrack;
    musicTrack = null;
    try {
      if (ctx) old.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.18);
      setTimeout(() => { try { old.el.pause(); old.el.removeAttribute("src"); } catch {} }, 260);
    } catch {}
  }

  function loadManifest() {
    if (manifest) return Promise.resolve(manifest);
    if (manifestPromise) return manifestPromise;
    manifestPromise = fetch("audio/voices_v3/manifest.json?v=1")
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
    const exact = manifest[`${who}|${nk}`];
    if (exact) return exact + "?v=1";
    if (!who || who === "alex_en") {
      const star = manifest[`*|${nk}`] || manifest[`alex_en|${nk}`];
      if (star) return star + "?v=1";
    }
    return null;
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

  function speakBrowser(text, { lang = "en-US", gender = "f", rate = 1.0 } = {}) {
    return new Promise((resolve) => {
      const synth = window.speechSynthesis;
      if (!synth) return setTimeout(resolve, 420);
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = Math.max(0.68, Math.min(1.2, rate));
      const pool = synth.getVoices().filter((v) => (v.lang || "").toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
      if (pool.length) {
        const reF = /female|aria|jenny|zira|samantha|ava|emma|google us english/i;
        const reM = /\bmale\b|guy|andrew|christopher|david|daniel|eric/i;
        const hit = pool.find((v) => (gender === "f" ? reF.test(v.name) : reM.test(v.name))) || pool[0];
        if (hit) u.voice = hit;
      }
      let done = false;
      const fin = () => { if (!done) { done = true; resolve(); } };
      u.onend = fin;
      u.onerror = fin;
      setTimeout(fin, Math.min(11000, Math.max(1300, text.split(/\s+/).length * 430)));
      synth.speak(u);
    });
  }

  async function say(who, text, { rate = 1.0, fx = "clean", onStart = null, onEnd = null } = {}) {
    stopVoice();
    if (!text) return;
    await loadManifest();
    ensure();
    applyVolumes(true);

    let cancelled = false;
    let srcNode = null;
    let htmlEl = null;
    const handle = {
      stop() {
        cancelled = true;
        if (srcNode) { try { srcNode.onended = null; srcNode.stop(); } catch {} srcNode = null; }
        if (htmlEl) { try { htmlEl.onended = null; htmlEl.pause(); } catch {} htmlEl = null; }
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      }
    };
    activeVoice = handle;
    if (onStart) onStart();

    const url = lookupVoiceUrl(who, text);
    try {
      if (url && Math.abs(rate - 1.0) < 0.06 && ctx) {
        const buf = await decodeUrl(url);
        if (cancelled) return;
        await new Promise((resolve) => {
          srcNode = ctx.createBufferSource();
          srcNode.buffer = buf;
          let node = srcNode;
          if (fx === "phone") {
            const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 340;
            const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3100;
            node.connect(hp); hp.connect(lp); node = lp;
          } else if (fx === "muffled") {
            const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 720;
            node.connect(lp); node = lp;
          }
          node.connect(voiceBus);
          srcNode.onended = resolve;
          srcNode.start();
        });
      } else if (url) {
        await new Promise((resolve, reject) => {
          htmlEl = new Audio(url);
          htmlEl.preservesPitch = true;
          htmlEl.playbackRate = rate;
          if (ctx) {
            const mSrc = ctx.createMediaElementSource(htmlEl);
            mSrc.connect(voiceBus);
          }
          htmlEl.onended = resolve;
          htmlEl.onerror = reject;
          htmlEl.play().catch(reject);
        });
      } else {
        const cast = (window.INEY_DATA && window.INEY_DATA.CAST[who]) || {};
        await speakBrowser(text, { lang: cast.lang === "ru" ? "ru-RU" : "en-US", gender: cast.gender || "f", rate });
      }
    } catch {
      if (!cancelled) {
        const cast = (window.INEY_DATA && window.INEY_DATA.CAST[who]) || {};
        await speakBrowser(text, { lang: cast.lang === "ru" ? "ru-RU" : "en-US", gender: cast.gender || "f", rate });
      }
    } finally {
      if (activeVoice === handle) {
        activeVoice = null;
        applyVolumes(false);
      }
      if (onEnd) onEnd();
    }
  }

  function sayWord(word) {
    if (!word || activeVoice) return;
    speakBrowser(word, { lang: "en-US", gender: "m", rate: 0.88 });
  }

  // ───────── ГОЛОСОВОЙ РАСПОЗНАВАТЕЛЬ И PUSH-TO-TALK ─────────
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  let recListening = false;

  function normWords(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[’']/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\b204\b/g, "two oh four")
      .split(/\s+/)
      .filter(Boolean);
  }

  function startListening({ onUpdate, onFinish, onError } = {}) {
    if (!SR) {
      if (onError) onError("Распознавание речи доступно в Chrome или Edge.");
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
        if (onError) onError("Разрешите доступ к микрофону в браузере.");
      }
    };

    r.onend = () => {
      const wasActive = rec === r && recListening;
      if (rec === r) { rec = null; recListening = false; }
      if (wasActive) {
        sfx("micOff");
        const full = (finalStr + " " + interimStr).replace(/\s+/g, " ").trim();
        if (onFinish) onFinish(full);
      }
    };

    try { r.start(); return true; }
    catch {
      rec = null; recListening = false;
      if (onError) onError("Микрофон занят или недоступен.");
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
    ensure, loadSettings, settings, sfx, playMusic, stopMusic,
    startEncryptedRing, say, sayWord, stopVoice,
    isListening: () => recListening, startListening, stopListening, normWords, runMicMeterTest
  };
})();
