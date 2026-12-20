// ═══════════════════════════════════════════════════════════════════════════
// ПОЗЫВНОЙ: ИНЕЙ (v5) — Кинематографичный звук, трип-хоп нуар и живая речь
// ═══════════════════════════════════════════════════════════════════════════

window.SoundV5 = (() => {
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

  const settings = { musicVol: 0.48, voiceVol: 1.0, sfxVol: 0.72, muted: false };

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
    master = ctx.createGain(); master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    voiceBus = ctx.createGain(); voiceBus.connect(master);
    musicBus = ctx.createGain(); musicBus.connect(master);
    applyVolumes();
    return ctx;
  }

  function applyVolumes(duck = false) {
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.setTargetAtTime(settings.muted ? 0 : 1, t, 0.04);
    sfxBus.gain.setTargetAtTime(settings.sfxVol, t, 0.05);
    voiceBus.gain.setTargetAtTime(settings.voiceVol, t, 0.05);
    musicBus.gain.setTargetAtTime(settings.musicVol * (duck ? 0.28 : 0.82), t, 0.18);
  }

  function tone(freq, dur, { type = "sine", vol = 0.09, at = 0, attack = 0.005, slideTo = null } = {}) {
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
    osc.connect(g); g.connect(sfxBus);
    osc.start(t); osc.stop(t + dur + 0.03);
  }

  function noiseBurst(dur, { freq = 2200, q = 1.1, vol = 0.075, at = 0, filterType = "bandpass" } = {}) {
    if (!ensure()) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * (dur + 0.04)));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = filterType; flt.frequency.value = freq; flt.Q.value = q;
    const g = ctx.createGain();
    const t = ctx.currentTime + at;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(sfxBus);
    src.start(t); src.stop(t + dur + 0.03);
  }

  const SFX = {
    hover: () => noiseBurst(0.012, { freq: 3200, q: 1.8, vol: 0.03 }),
    click: () => {
      noiseBurst(0.018, { freq: 2200, q: 1.3, vol: 0.065 });
      tone(380, 0.04, { vol: 0.05, type: "triangle" });
    },
    leather: () => {
      noiseBurst(0.11, { freq: 950, q: 0.8, vol: 0.085, filterType: "lowpass" });
      tone(240, 0.08, { vol: 0.04, slideTo: 360 });
    },
    pinTap: () => tone(1120, 0.04, { vol: 0.06 }),
    unlock: () => {
      tone(587.3, 0.09, { vol: 0.075, type: "triangle" });
      tone(880.0, 0.14, { vol: 0.085, at: 0.08, type: "triangle" });
    },
    paperTear: () => {
      noiseBurst(0.22, { freq: 2800, q: 0.7, vol: 0.11 });
      noiseBurst(0.16, { freq: 1700, q: 0.8, vol: 0.09, at: 0.13 });
    },
    bpmSpike: () => {
      [0, 0.14, 0.38, 0.52].forEach((at) => tone(1108.7, 0.075, { vol: 0.08, at }));
    },
    warn: () => {
      tone(196, 0.14, { vol: 0.085, type: "triangle" });
      tone(146.8, 0.2, { vol: 0.09, at: 0.11, type: "triangle" });
    },
    purge: () => {
      [523.25, 659.25, 1046.5].forEach((f, i) => tone(f, 0.13, { vol: 0.075, at: i * 0.06, type: "triangle" }));
    },
    micOn: () => tone(587, 0.07, { vol: 0.06, slideTo: 880 }),
    micOff: () => tone(784, 0.07, { vol: 0.05, slideTo: 523 })
  };

  function sfx(name) {
    if (!settings.muted && SFX[name]) { try { SFX[name](); } catch {} }
  }

  function startPhoneRing() {
    if (!ensure()) return () => {};
    let alive = true;
    const pulse = () => {
      if (!alive || settings.muted) return;
      tone(523.25, 0.11, { vol: 0.07, type: "triangle" });
      tone(659.25, 0.14, { vol: 0.075, at: 0.14, type: "triangle" });
    };
    pulse();
    const iv = setInterval(pulse, 2200);
    return () => { alive = false; clearInterval(iv); };
  }

  const TRACK_URLS = {
    menu: "audio/noir-menu.ogg",
    room: "audio/noir-room.ogg",
    heist: "audio/noir-heist.ogg"
  };

  function playMusic(mode) {
    if (!mode || !TRACK_URLS[mode]) { stopMusic(); return; }
    if (!ensure()) return;
    const url = TRACK_URLS[mode];
    const targetLevel = mode === "room" ? 0.54 : mode === "heist" ? 0.85 : 0.86;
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
      src.connect(g); g.connect(musicBus);
      el.play().then(() => {
        if (ctx) g.gain.setTargetAtTime(targetLevel, ctx.currentTime, 0.5);
      }).catch(() => {});
      musicTrack = { mode, url, el, gain: g };
    } catch {}
  }

  function stopMusic() {
    if (!musicTrack) return;
    const old = musicTrack;
    musicTrack = null;
    try {
      if (ctx) old.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.16);
      setTimeout(() => { try { old.el.pause(); old.el.removeAttribute("src"); } catch {} }, 220);
    } catch {}
  }

  function loadManifest() {
    if (manifest) return Promise.resolve(manifest);
    if (manifestPromise) return manifestPromise;
    manifestPromise = fetch("audio/voices/manifest.json?v=5")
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
    return exact ? `${exact}?v=5` : null;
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
    if (activeVoice) { const v = activeVoice; activeVoice = null; v.stop(); }
    if (window.speechSynthesis && window.speechSynthesis.speaking) window.speechSynthesis.cancel();
    applyVolumes(false);
  }

  function speakBrowser(text, { lang = "en-US", gender = "m", rate = 1.0 } = {}) {
    return new Promise((resolve) => {
      const synth = window.speechSynthesis;
      if (!synth) return setTimeout(resolve, 400);
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang; u.rate = rate;
      const pool = synth.getVoices().filter((v) => (v.lang || "").toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
      if (pool.length) {
        const reF = /female|aria|jenny|zira|samantha|ava|emma|google us english/i;
        const reM = /\bmale\b|guy|andrew|christopher|david|daniel|eric|dmitry/i;
        const hit = pool.find((v) => (gender === "f" ? reF.test(v.name) : reM.test(v.name))) || pool[0];
        if (hit) u.voice = hit;
      }
      let done = false;
      const fin = () => { if (!done) { done = true; resolve(); } };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, Math.min(10000, Math.max(1200, text.split(/\s+/).length * 420)));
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
        if (srcNode) { try { srcNode.onended = null; srcNode.stop(); } catch {} srcNode = null; }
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
            const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3100;
            node.connect(hp); hp.connect(lp); node = lp;
          } else if (fx === "muffled") {
            const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 800;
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
      if (activeVoice === handle) { activeVoice = null; applyVolumes(false); }
    }
  }

  function sayWord(word) {
    if (!word || activeVoice) return;
    speakBrowser(word, { lang: "en-US", gender: "m", rate: 0.90 });
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, recListening = false;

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
    rec = r; recListening = true;
    r.lang = "en-US"; r.interimResults = true; r.continuous = true;
    r.onresult = (e) => {
      let f = "", inter = "";
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) f += e.results[i][0].transcript + " ";
        else inter += e.results[i][0].transcript + " ";
      }
      finalStr = f; interimStr = inter;
      const full = (finalStr + " " + interimStr).replace(/\s+/g, " ").trim();
      if (onUpdate) onUpdate(full, normWords(full));
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        recListening = false;
        if (onError) onError("Разреши доступ к микрофону в браузере.");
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
    try { r.start(); return true; }
    catch { rec = null; recListening = false; return false; }
  }

  function stopListening() {
    if (!rec) return;
    try { rec.stop(); } catch { rec = null; recListening = false; }
  }

  return {
    ensure, loadSettings, settings, sfx, playMusic, stopMusic,
    startPhoneRing, say, sayWord, stopVoice,
    isListening: () => recListening, startListening, stopListening, normWords
  };
})();
