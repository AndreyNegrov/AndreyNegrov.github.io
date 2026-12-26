// Мост между игрой и мобильным приложением Tauri 2 (Android):
// нативный микрофон/STT, запись аудио для Whisper, тактильная отдача (Haptics),
// пауза звука при сворачивании, кнопка «Назад», высота экранной клавиатуры.

const AppBridge = (() => {
  const isTauri = typeof window !== "undefined" && !!(window.__TAURI_INTERNALS__ || window.__TAURI__);
  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  const isAndroid = /android/i.test(ua);
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const isMobile = isAndroid || isIOS || (typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches);
  const isNativeAndroid = isTauri && isAndroid;

  const listeners = new Map();
  let lastTapHaptic = 0;
  let lastBackAt = 0;
  let suspendedByBg = false;

  if (typeof document !== "undefined" && document.body) {
    if (isTauri) document.body.classList.add("is-app");
    if (isNativeAndroid) document.body.classList.add("is-android");
    if (isMobile) document.body.classList.add("is-touch");
  }

  function rawInvoke(cmd, args) {
    const core = window.__TAURI__ && window.__TAURI__.core;
    if (core && typeof core.invoke === "function") {
      return core.invoke("plugin:iney-mobile|" + cmd, args || {});
    }
    if (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === "function") {
      return window.__TAURI_INTERNALS__.invoke("plugin:iney-mobile|" + cmd, args || {});
    }
    return Promise.reject(new Error("tauri-unavailable"));
  }

  function on(type, fn) {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(fn);
    return () => {
      const set = listeners.get(type);
      if (set) set.delete(fn);
    };
  }

  function emit(ev) {
    if (!ev || !ev.type) return;
    const set = listeners.get(ev.type);
    if (set) {
      set.forEach((fn) => {
        try { fn(ev); } catch (e) { console.warn("[AppBridge]", e); }
      });
    }
  }

  function applyInsets(ev) {
    if (!ev) return;
    const top = Math.max(0, Number(ev.top) || 0);
    const bottom = Math.max(0, Number(ev.bottom) || 0);
    const ime = Math.max(0, Number(ev.ime) || 0);
    const root = document.documentElement;
    root.style.setProperty("--safe-top", top + "px");
    root.style.setProperty("--safe-bottom", bottom + "px");
    root.style.setProperty("--kb-h", ime + "px");
    if (document.body) document.body.classList.toggle("kb-open", ime > 110);
  }

  window.__ineyNativeEvent = (ev) => {
    if (!ev || !ev.type) return;
    if (ev.type === "backPressed") {
      handleBack();
      return;
    }
    if (ev.type === "insets") {
      applyInsets(ev);
      return;
    }
    emit(ev);
  };

  if (isNativeAndroid) {
    rawInvoke("get_insets").then(applyInsets).catch(() => {});
  }

  // ─── Тактильная отдача (Haptics) ───
  const WEB_VIB = {
    tap: 10,
    click: 10,
    ptt: 16,
    heartbeat: [24, 90, 40],
    "heartbeat-fast": [28, 68, 48],
    spike: [50, 34, 84],
    ring: [100, 75, 100],
    ok: [14, 40, 22],
    warn: [42, 36, 62],
    bad: [42, 36, 62],
    heavy: 68
  };

  function hapticsEnabled() {
    if (typeof Settings !== "undefined" && Settings.get) {
      return Settings.get().haptics !== false;
    }
    return true;
  }

  function haptic(kind = "tap") {
    if (!hapticsEnabled()) return;
    const now = performance.now();
    if ((kind === "tap" || kind === "click") && now - lastTapHaptic < 40) return;
    if (kind === "tap" || kind === "click") lastTapHaptic = now;

    if (isNativeAndroid) {
      rawInvoke("haptic", { kind }).catch(() => {});
      return;
    }
    if (isMobile && navigator.vibrate && WEB_VIB[kind]) {
      try { navigator.vibrate(WEB_VIB[kind]); } catch { /* ignore */ }
    }
  }

  function keepScreenOn(enabled) {
    if (!isNativeAndroid) return;
    rawInvoke("set_keep_screen_on", { enabled: !!enabled }).catch(() => {});
  }

  // ─── Системная кнопка «Назад» на Android ───
  function handleBack() {
    const gloss = document.getElementById("gloss");
    if (gloss && !gloss.hidden && typeof UI !== "undefined") {
      UI.hideGloss();
      return;
    }
    const nb = document.getElementById("notebook");
    if (nb && !nb.hidden && typeof UI !== "undefined") {
      UI.toggleNotebook(false);
      return;
    }
    const chOpen = document.querySelector(".rbp-noir-title.chapters-open");
    if (chOpen) {
      chOpen.classList.remove("chapters-open");
      if (typeof Sound !== "undefined") Sound.sfx("click");
      return;
    }
    const modal = document.getElementById("modal");
    if (modal && !modal.hidden) {
      const closeBtn = modal.querySelector('[data-s="close"], [data-m="resume"]');
      if (closeBtn) {
        closeBtn.click();
      } else if (typeof Game !== "undefined") {
        Game.closeMenu();
      } else if (typeof UI !== "undefined") {
        UI.closeModal();
      }
      return;
    }
    if (typeof Game !== "undefined" && Game.playing) {
      Game.menu();
      return;
    }
    // Из тренажёра или коллекции — назад в главное меню
    const backBtn = document.querySelector('#scene [data-act="title"], #scene [data-act="back"], #scene .a-back');
    if (backBtn && !document.querySelector(".rbp-game-hub, .rbp-noir-title")) {
      backBtn.click();
      return;
    }
    // На главном экране — двойное нажатие «Назад» для выхода
    const now = performance.now();
    if (now - lastBackAt < 2200) {
      rawInvoke("exit_app").catch(() => {});
      return;
    }
    lastBackAt = now;
    haptic("tap");
    if (typeof UI !== "undefined") {
      UI.toast("Нажми «Назад» ещё раз, чтобы выйти", "info", 2200);
    }
  }

  // ─── Пауза звука и сброс микрофона при сворачивании приложения ───
  function onVisibilityChange() {
    if (document.hidden) {
      if (typeof Mic !== "undefined" && Mic.abort) Mic.abort();
      if (typeof Sound !== "undefined" && Sound.ctx && Sound.ctx.state === "running") {
        suspendedByBg = true;
        Sound.ctx.suspend().catch(() => {});
      }
    } else if (suspendedByBg) {
      suspendedByBg = false;
      const paused = typeof Game !== "undefined" && Game.paused;
      if (!paused && typeof Sound !== "undefined" && Sound.ctx && Sound.ctx.state === "suspended") {
        Sound.ctx.resume().catch(() => {});
      }
    }
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibilityChange);
  }
  if (typeof window !== "undefined") {
    window.addEventListener("pagehide", () => {
      if (typeof Mic !== "undefined" && Mic.abort) Mic.abort();
      if (typeof Sound !== "undefined" && Sound.ctx && Sound.ctx.state === "running") {
        suspendedByBg = true;
        Sound.ctx.suspend().catch(() => {});
      }
    });
  }

  // ─── Отслеживание экранной клавиатуры (visualViewport -> CSS --kb-h и body.kb-open) ───
  if (typeof window !== "undefined" && window.visualViewport) {
    let baseH = window.innerHeight;
    const syncKb = () => {
      if (!document.body) return;
      const vv = window.visualViewport;
      if (window.innerHeight > baseH) baseH = window.innerHeight;
      const diff = Math.max(0, Math.round(baseH - vv.height - vv.offsetTop));
      const open = diff > 130;
      document.documentElement.style.setProperty("--kb-h", (open ? diff : 0) + "px");
      document.body.classList.toggle("kb-open", open);
    };
    window.visualViewport.addEventListener("resize", syncKb);
    window.visualViewport.addEventListener("scroll", syncKb);
    window.addEventListener("orientationchange", () => {
      setTimeout(() => { baseH = window.innerHeight; syncKb(); }, 250);
    });
  }

  // ─── Тактильная привязка к звуковым меткам сезона «Рубикон» ───
  if (typeof window !== "undefined") {
    window.addEventListener("rub:cue", (e) => {
      const d = e && e.detail;
      if (!d || !d.name) return;
      const n = d.name;
      if (n === "poly.spike" || n === "poly.name") haptic("spike");
      else if (n === "poly.thump") haptic((Number(d.peak) || 0) > 110 ? "heartbeat-fast" : "heartbeat");
      else if (n === "poly.fail" || n === "exit.slam" || n === "lift.jolt") haptic("heavy");
      else if (n === "heat") haptic((Number(d.delta) || 0) >= 12 ? "warn" : "tap");
      else if (n === "poly.cards.pick" || n === "poly.yn" || n === "poly.sensor" || n === "gate.pocket") haptic("tap");
      else if (n === "tablet.granted" || n === "gate.word.solved") haptic("ok");
      else if (n === "wake.ring") haptic("ring");
      else if (n === "scene") keepScreenOn(true);
    });
  }

  return {
    isTauri,
    isAndroid,
    isIOS,
    isMobile,
    isNativeAndroid,
    invoke: rawInvoke,
    on,
    haptic,
    keepScreenOn,
    handleBack,
    speech: {
      checkAvailable: () => isNativeAndroid
        ? rawInvoke("check_speech_available").catch(() => ({ available: false, hasRecorder: true }))
        : Promise.resolve({ available: false, hasRecorder: false }),
      checkPermission: () => isNativeAndroid
        ? rawInvoke("check_mic_permission").catch(() => ({ granted: false, state: "prompt" }))
        : Promise.resolve({ granted: false, state: "unknown" }),
      requestPermission: () => isNativeAndroid
        ? rawInvoke("request_mic_permission").catch(() => ({ granted: false, state: "denied" }))
        : Promise.resolve({ granted: false, state: "denied" }),
      startListening: (language = "en-US", preferOffline = false) =>
        rawInvoke("start_listening", { language, preferOffline }),
      stopListening: () => rawInvoke("stop_listening"),
      abortListening: () => rawInvoke("abort_listening"),
      startAudioRecord: () => rawInvoke("start_audio_record"),
      stopAudioRecord: () => rawInvoke("stop_audio_record"),
      cancelAudioRecord: () => rawInvoke("cancel_audio_record")
    }
  };
})();

window.AppBridge = AppBridge;
