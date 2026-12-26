// Распознавание речи:
// 1) Нативный Android SpeechRecognizer (через Tauri 2 плагин AppBridge) — основной режим в мобильном приложении.
// 2) Дополнительный высокоточный режим Cloud Whisper (OpenAI / Groq / свой OpenAI-совместимый сервер) —
//    пишет аудио (нативно в AAC .m4a на Android или через MediaRecorder в браузере) и расшифровывает с учётом акцента A1–B1.
// 3) Браузерный Web Speech API — основной режим в Chrome / Edge на ПК.

const Mic = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const hasBridge = () => typeof AppBridge !== "undefined" && AppBridge.isNativeAndroid;
  const isFile = location.protocol === "file:" && !hasBridge();

  const STT_PROVIDERS = {
    openai: {
      label: "OpenAI Whisper",
      url: "https://api.openai.com/v1/audio/transcriptions",
      model: "gpt-4o-mini-transcribe"
    },
    groq: {
      label: "Groq Whisper Turbo (быстро)",
      url: "https://api.groq.com/openai/v1/audio/transcriptions",
      model: "whisper-large-v3-turbo"
    },
    custom: {
      label: "Свой Whisper-сервер",
      url: "http://localhost:8000/v1/audio/transcriptions",
      model: "whisper-1"
    }
  };

  const WHISPER_PROMPT =
    "English learner dialogue in a spy thriller: Alex Frost, Rubicon, Ohio, Columbus, Dr. Miller, Arthur Vance, Kevin Brooks, Officer Cole, room 204, concussion, polygraph, coffee, black, no sugar.";

  let nativeSpeechOk = hasBridge(); // оптимистично true на Android до ответа плагина
  let nativeRecorderOk = hasBridge();
  let perm = hasBridge() ? "prompt" : "unknown";
  let fileNoted = false;

  let activeBackend = null; // "native" | "whisper-native" | "whisper-web" | "web" | null
  let rec = null;
  let webRecorder = null;
  let webStream = null;
  let webChunks = [];
  let finalText = "";
  let interim = "";
  let waiter = null;
  let error = null;
  let liveCb = null;
  let selfEndCb = null;
  let rmsListeners = new Set();
  let sessionId = 0;

  const text = () => (finalText + " " + interim).replace(/\s+/g, " ").trim();

  function emitRms(v) {
    const val = Math.max(0, Math.min(1, Number(v) || 0));
    rmsListeners.forEach((fn) => {
      try { fn(val); } catch { /* ignore */ }
    });
  }

  // Инициализация разрешений и возможностей на Android или в браузере
  if (hasBridge()) {
    AppBridge.speech.checkAvailable().then((r) => {
      if (r) {
        nativeSpeechOk = !!r.available;
        nativeRecorderOk = r.hasRecorder !== false;
      }
    });
    AppBridge.speech.checkPermission().then((r) => {
      if (r && r.state) perm = r.state;
    });

    AppBridge.on("speechPartial", (ev) => {
      if (activeBackend !== "native") return;
      interim = String(ev.text || "");
      if (liveCb) liveCb(text());
    });
    AppBridge.on("speechFinal", (ev) => {
      if (activeBackend !== "native") return;
      finalText = String(ev.text || "");
      interim = "";
      if (liveCb) liveCb(text());
    });
    AppBridge.on("speechRms", (ev) => {
      emitRms(ev.rms);
    });
    AppBridge.on("speechError", (ev) => {
      if (activeBackend !== "native") return;
      error = ev.error || "error";
      if (error === "not-allowed" || error === "service-not-allowed") {
        if (error === "not-allowed") perm = "denied";
      }
    });
    AppBridge.on("speechEnd", () => {
      if (activeBackend !== "native") return;
      activeBackend = null;
      emitRms(0);
      if (typeof RubAudio !== "undefined") RubAudio.onMicState(false);
      const out = text();
      if (waiter) {
        const w = waiter;
        waiter = null;
        w(out);
      } else if (selfEndCb) {
        const cb = selfEndCb;
        selfEndCb = null;
        cb();
      }
    });
  } else if (navigator.permissions && navigator.permissions.query) {
    navigator.permissions.query({ name: "microphone" }).then((st) => {
      perm = st.state;
      st.onchange = () => { perm = st.state; };
    }).catch(() => {});
  }

  function getSettings() {
    return typeof Settings !== "undefined" && Settings.get ? Settings.get() : {};
  }

  function whisperConfig() {
    const s = getSettings();
    const provKey = s.sttProvider || "openai";
    const preset = STT_PROVIDERS[provKey] || STT_PROVIDERS.openai;
    const apiKey = (s.sttApiKey || "").trim() || (provKey === s.provider ? (s.apiKey || "").trim() : "");
    const url = provKey === "custom" ? ((s.sttBaseUrl || "").trim() || preset.url) : preset.url;
    const model = (s.sttModel || "").trim() || preset.model;
    const ready = provKey === "custom" ? !!url : !!apiKey;
    return { provKey, url, model, apiKey, ready };
  }

  function canRecordForWhisper() {
    if (!whisperConfig().ready) return false;
    if (hasBridge() && nativeRecorderOk) return true;
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== "undefined");
  }

  function chosenBackend() {
    const s = getSettings();
    const mode = s.sttMode || "auto";
    if (mode === "whisper") {
      if (canRecordForWhisper()) return hasBridge() ? "whisper-native" : "whisper-web";
    }
    if (mode === "native" || mode === "native_offline") {
      if (hasBridge() && nativeSpeechOk) return "native";
      if (SR) return "web";
    }
    // Режим auto: на Android — сначала нативный SpeechRecognizer, иначе Whisper, иначе Web Speech
    if (hasBridge()) {
      if (nativeSpeechOk) return "native";
      if (canRecordForWhisper()) return "whisper-native";
      return null;
    }
    if (SR) return "web";
    if (canRecordForWhisper()) return "whisper-web";
    return null;
  }

  function base64ToBlob(b64, mimeType) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mimeType || "audio/mp4" });
  }

  async function transcribeWhisper(blob, filename = "speech.m4a") {
    const cfg = whisperConfig();
    if (!cfg.ready) {
      error = "whisper-no-key";
      return "";
    }
    const fd = new FormData();
    fd.append("file", blob, filename);
    fd.append("model", cfg.model);
    fd.append("language", "en");
    fd.append("prompt", WHISPER_PROMPT);

    const headers = {};
    if (cfg.apiKey) headers.authorization = "Bearer " + cfg.apiKey;

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 16000);
    try {
      const res = await fetch(cfg.url, { method: "POST", signal: ctrl.signal, headers, body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        error = "network";
        console.warn("[Mic Whisper]", res.status, data);
        return "";
      }
      return String(data.text || "").trim();
    } catch (e) {
      error = "network";
      console.warn("[Mic Whisper]", e);
      return "";
    } finally {
      clearTimeout(timer);
    }
  }

  function stopWebStream() {
    if (webStream) {
      webStream.getTracks().forEach((t) => { try { t.stop(); } catch { /* ok */ } });
      webStream = null;
    }
  }

  return {
    STT_PROVIDERS,
    supported: () => !!chosenBackend(),
    backend: () => chosenBackend() || "none",
    whisperReady: () => canRecordForWhisper(),
    error: () => error,
    isFile: () => isFile,
    perm: () => perm,
    onRms(fn) {
      rmsListeners.add(fn);
      return () => rmsListeners.delete(fn);
    },

    async ask() {
      if (hasBridge()) {
        const res = await AppBridge.speech.requestPermission();
        perm = (res && res.state) || (res && res.granted ? "granted" : "denied");
        return !!(res && res.granted);
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return true;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
        perm = "granted";
        return true;
      } catch (e) {
        if (e && (e.name === "NotAllowedError" || e.name === "SecurityError")) perm = "denied";
        return false;
      }
    },

    fileNote() {
      if (!isFile || fileNoted) return;
      fileNoted = true;
      UI.toast("Игра открыта как файл, поэтому браузер спрашивает про микрофон каждый раз. Запусти её через play.cmd в папке игры — спросит один раз и запомнит.", "info", 12000);
    },

    start(onLive, onSelfEnd) {
      const backend = chosenBackend();
      if (!backend) return false;
      this.abort();

      finalText = "";
      interim = "";
      error = null;
      liveCb = onLive || null;
      selfEndCb = onSelfEnd || null;
      sessionId += 1;
      const mySession = sessionId;

      if (backend === "native") {
        activeBackend = "native";
        const preferOffline = getSettings().sttMode === "native_offline";
        if (typeof RubAudio !== "undefined") RubAudio.onMicState(true);
        AppBridge.speech.startListening("en-US", preferOffline).then((r) => {
          if (mySession !== sessionId) return;
          if (!r || !r.ok) {
            // Если нативный сервис не ответил, ошибка и speechEnd уже придут из Kotlin
          } else {
            perm = "granted";
          }
        }).catch(() => {
          if (mySession !== sessionId) return;
          activeBackend = null;
          error = "start";
          if (typeof RubAudio !== "undefined") RubAudio.onMicState(false);
          if (selfEndCb) { const cb = selfEndCb; selfEndCb = null; cb(); }
        });
        return true;
      }

      if (backend === "whisper-native") {
        activeBackend = "whisper-native";
        if (typeof RubAudio !== "undefined") RubAudio.onMicState(true);
        AppBridge.speech.startAudioRecord().then((r) => {
          if (mySession !== sessionId) return;
          if (!r || !r.ok) {
            activeBackend = null;
            error = "not-allowed";
            if (typeof RubAudio !== "undefined") RubAudio.onMicState(false);
            if (selfEndCb) { const cb = selfEndCb; selfEndCb = null; cb(); }
          } else {
            perm = "granted";
          }
        }).catch(() => {
          if (mySession !== sessionId) return;
          activeBackend = null;
          error = "start";
          if (typeof RubAudio !== "undefined") RubAudio.onMicState(false);
        });
        return true;
      }

      if (backend === "whisper-web") {
        activeBackend = "whisper-web";
        webChunks = [];
        if (typeof RubAudio !== "undefined") RubAudio.onMicState(true);
        navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
          if (mySession !== sessionId || activeBackend !== "whisper-web") {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          perm = "granted";
          webStream = stream;
          const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
            ? "audio/webm;codecs=opus"
            : MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : "";
          const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
          webRecorder = mr;
          mr.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) webChunks.push(ev.data); };
          mr.start(250);
        }).catch(() => {
          if (mySession !== sessionId) return;
          activeBackend = null;
          error = "not-allowed";
          if (typeof RubAudio !== "undefined") RubAudio.onMicState(false);
          if (selfEndCb) { const cb = selfEndCb; selfEndCb = null; cb(); }
        });
        return true;
      }

      // Браузерный Web Speech API
      if (!SR) return false;
      activeBackend = "web";
      const r = new SR();
      rec = r;
      r.lang = "en-US";
      r.interimResults = true;
      r.continuous = true;
      r.maxAlternatives = 1;
      r.onresult = (e) => {
        let f = "", i = "";
        for (let k = 0; k < e.results.length; k++) {
          const res = e.results[k];
          if (res.isFinal) f += res[0].transcript + " "; else i += res[0].transcript + " ";
        }
        finalText = f;
        interim = i;
        if (liveCb) liveCb(text());
      };
      r.onerror = (e) => {
        error = e.error;
        if (e.error === "not-allowed" || e.error === "service-not-allowed") { if (!isFile) perm = "denied"; }
      };
      r.onstart = () => { if (!isFile) perm = "granted"; if (typeof RubAudio !== "undefined") RubAudio.onMicState(true); };
      r.onend = () => {
        if (typeof RubAudio !== "undefined") RubAudio.onMicState(false);
        const mine = rec === r;
        if (mine) { rec = null; activeBackend = null; }
        if (waiter) { const w = waiter; waiter = null; w(text()); }
        else if (mine && selfEndCb) { const cb = selfEndCb; selfEndCb = null; cb(); }
      };
      try { r.start(); } catch { error = "start"; rec = null; activeBackend = null; return false; }
      return true;
    },

    async stop() {
      const backend = activeBackend;
      if (!backend) return text();

      if (backend === "native") {
        return new Promise((resolve) => {
          waiter = resolve;
          AppBridge.speech.stopListening().catch(() => {
            activeBackend = null;
            if (waiter === resolve) { waiter = null; resolve(text()); }
          });
          setTimeout(() => {
            if (waiter === resolve) {
              waiter = null;
              activeBackend = null;
              emitRms(0);
              if (typeof RubAudio !== "undefined") RubAudio.onMicState(false);
              resolve(text());
            }
          }, 2200);
        });
      }

      if (backend === "whisper-native") {
        activeBackend = null;
        emitRms(0);
        if (typeof RubAudio !== "undefined") RubAudio.onMicState(false);
        if (liveCb) liveCb("распознаю запись…");
        const res = await AppBridge.speech.stopAudioRecord().catch(() => null);
        if (!res || !res.ok || !res.base64) {
          error = "audio-capture";
          return "";
        }
        const blob = base64ToBlob(res.base64, res.mimeType || "audio/mp4");
        const out = await transcribeWhisper(blob, "speech.m4a");
        finalText = out;
        interim = "";
        if (liveCb) liveCb(out);
        return out;
      }

      if (backend === "whisper-web") {
        activeBackend = null;
        if (typeof RubAudio !== "undefined") RubAudio.onMicState(false);
        const mr = webRecorder;
        webRecorder = null;
        if (!mr) { stopWebStream(); return ""; }
        if (liveCb) liveCb("распознаю запись…");
        const blob = await new Promise((resolve) => {
          const done = () => {
            stopWebStream();
            const type = mr.mimeType || "audio/webm";
            resolve(new Blob(webChunks, { type }));
          };
          mr.onstop = done;
          try {
            if (mr.state !== "inactive") mr.stop(); else done();
          } catch { done(); }
        });
        if (!blob || blob.size < 200) return "";
        const ext = (blob.type || "").includes("mp4") ? "m4a" : "webm";
        const out = await transcribeWhisper(blob, "speech." + ext);
        finalText = out;
        interim = "";
        if (liveCb) liveCb(out);
        return out;
      }

      // Web Speech API
      return new Promise((resolve) => {
        if (!rec) { activeBackend = null; return resolve(text()); }
        waiter = resolve;
        try { rec.stop(); } catch { waiter = null; activeBackend = null; resolve(text()); return; }
        setTimeout(() => { if (waiter === resolve) { waiter = null; activeBackend = null; resolve(text()); } }, 1800);
      });
    },

    abort() {
      const backend = activeBackend;
      sessionId += 1;
      activeBackend = null;
      waiter = null;
      liveCb = null;
      selfEndCb = null;
      emitRms(0);
      if (typeof RubAudio !== "undefined") RubAudio.onMicState(false);

      if (backend === "native") {
        AppBridge.speech.abortListening().catch(() => {});
      } else if (backend === "whisper-native") {
        AppBridge.speech.cancelAudioRecord().catch(() => {});
      } else if (backend === "whisper-web") {
        const mr = webRecorder;
        webRecorder = null;
        if (mr) { try { mr.onstop = null; if (mr.state !== "inactive") mr.stop(); } catch { /* ok */ } }
        stopWebStream();
      } else if (rec) {
        const r = rec;
        rec = null;
        try { r.abort(); } catch { /* idle */ }
      }
    }
  };
})();

const PTT = (() => {
  let handler = null, down = false;
  const typing = () => {
    const a = document.activeElement;
    return a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT" || a.isContentEditable);
  };
  function press() { if (down || !handler) return; down = true; handler.start("hold"); }
  function release() { if (!down) return; down = false; if (handler) handler.end(); }
  window.addEventListener("keydown", (e) => {
    if (e.code !== "Space" || e.repeat || !handler || typing()) return;
    if (!$("#modal").hidden) return;
    e.preventDefault();
    press();
  });
  window.addEventListener("keyup", (e) => {
    if (e.code !== "Space" || !down) return;
    e.preventDefault();
    release();
  });
  window.addEventListener("blur", release);
  return {
    bind(h) { handler = h; },
    unbind(h) { if (!h || handler === h) { release(); handler = null; } },
    press, release
  };
})();
