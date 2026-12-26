// Ход игры: титул, сцены по порядку, пауза, настройки.

Object.entries(SCENES).forEach(([id, sc]) => { sc.id = id; });

const Game = {
  tok: null,
  cleanups: [],
  paused: false,
  playing: false,

  day() { const sc = SCENES[this.flow()[state.step]]; return sc ? (sc.mission || sc.day || 1) : 1; },
  flow() { return FLOW3; },
  clockText() { return $("#hud-time").textContent || ""; },
  inPlay() { return this.playing; },
  onLeave(fn) { this.cleanups.push(fn); },
  skipScene(delta) {
    if (!this.playing) return;
    const fl = this.flow();
    const next = clamp((state.step || 0) + delta, 0, fl.length - 1);
    if (next === state.step && delta > 0) return this.title();
    Voice.stop();
    state.step = next;
    Store.save();
    this.run();
  },
  skipStep() {
    if (!this.playing) return;
    if (Voice.busy()) { Voice.stop(); return; }
    if (ReplyBox.active && ReplyBox.active.isWaiting()) { ReplyBox.active.skip(); return; }
    const btn = [...document.querySelectorAll("#scene .btn.primary:not(:disabled), #scene .o-ring-btn, #scene [data-act='go'], #scene [data-act='next']")]
      .find((b) => (b.checkVisibility ? b.checkVisibility() : b.offsetParent !== null));
    if (btn) { btn.click(); return; }
    this.skipScene(1);
  },
  leave() {
    if (this.tok) this.tok.dead = true;
    const fns = this.cleanups;
    this.cleanups = [];
    fns.forEach((f) => { try { f(); } catch (e) { console.warn(e); } });
    Voice.stop();
    Music.stop();
    Sound.staticOff();
    if (typeof RubAudio !== "undefined" && RubAudio.resetSceneAudio) RubAudio.resetSceneAudio();
    PTT.unbind();
    Mic.abort();
    UI.hideGloss();
    UI.toggleNotebook(false);
  },

  boot() {
    UI.init();
    UI.bumpNotes();
    $("#btn-notes").classList.remove("new");
    this.title();
  },

  title(pick) {
    this.leave();
    this.playing = false;
    if (typeof AppBridge !== "undefined") AppBridge.keepScreenOn(false);
    const sb = $("#skip-bar");
    if (sb) sb.hidden = true;
    let last = null;
    try { last = localStorage.getItem("iney-last-pack-v2"); } catch { /* без хранилища показываем первый сезон */ }
    const listed = Pack.list();
    const canPick = (id) => !!(PACKS[id] && !PACKS[id].meta.soon);
    const canAuto = (id) => !!(listed.includes(id) && canPick(id));
    const pid = canPick(pick) ? pick : canAuto(last) ? last : "rubicon";
    const pk = PACKS[pid], M = pk.meta;
    const toon = M.theme === "toon";
    Theme.set(toon ? "toon" : "night");
    UI.hideHud();
    document.body.classList.add("s3");
    document.body.dataset.m = "";
    Sound.setAmbience(null);
    Pack.use(pid);
    UI.setBg(M.bg, toon ? "day" : M.look);
    const saves = {};
    Object.values(PACKS).forEach((p) => {
      if (p.meta.soon) return;
      const sv = Store.peek(p.meta.key);
      saves[p.meta.season] = p.migrate ? p.migrate(sv) : sv;
    });
    const has = (n) => !!(saves[n] && saves[n].started && saves[n].step > 0);
    const sv = saves[M.season], hasCur = has(M.season);
    const where = hasCur && pk.FLOW ? SCENES[pk.FLOW[Math.min(sv.step, pk.FLOW.length - 1)]] : null;
    const stars = hasCur ? Object.values(sv.missions || {}).reduce((a, x) => a + (x.stars || 0), 0) : 0;
    const P = Profile.get(), rank = Profile.rank();
    const trained = Profile.trainedToday();
    const path = Object.entries(pk.MISSIONS || {}).map(([n, m]) => {
      const st = sv && sv.missions && sv.missions[n];
      const cur = where ? where.mission === Number(n) : Number(n) === 1;
      const st3 = st ? [1, 2, 3].map((i) => `<i class="${i <= st.stars ? "on" : ""}">${ICON.starFill}</i>`).join("") : "";
      return `<li class="${st ? "done" : ""} ${cur ? "cur" : ""}"><i class="t-ico">${ICON[st && !cur ? "check" : m.ico] || ICON.pin}</i><div><small>${M.unit} ${n}${cur ? " · ты здесь" : ""}</small><b>${esc(m.title)}</b></div><em>${st3}</em></li>`;
    }).join("");
    const tabs = listed.map((id) => {
      const m = PACKS[id].meta, played = has(m.season);
      if (m.soon) return `<button class="t-tab locked" type="button" disabled title="Сезон в разработке — скоро появится"><b>${esc(m.tab)}</b><span>🔒 скоро</span></button>`;
      const sub = played ? "▶ начат" : (m.tabSub || "доступен");
      return `<button class="t-tab ${id === pid ? "on" : ""} ${m.featured ? "featured" : ""}" data-act="pack" data-pack="${id}"><b>${esc(m.tab)}${m.pill ? `<i>${esc(m.pill)}</i>` : ""}</b><span>${esc(sub)}</span></button>`;
    }).join("");
    const archive = "";
    $("#scene").innerHTML = toon ? Toon.title({ pk, M, sv, hasCur, where, stars, trained, tabs, archive }) : `
      <section class="title hub o-title">
        <header class="t-top">
          <div class="t-brand"><i>${ICON.snow}</i><div><b>Иней</b><span>английский под прикрытием</span></div></div>
          <button class="t-agent" data-act="coll" title="Личное дело"><i>${rank.mark}</i><div><span>Агент Иней</span><b>${esc(rank.name)}</b><div class="xp-bar"><u style="width:${rank.pct}%"></u></div></div></button>
        </header>
        <div class="t-main">
          <article class="o-hero">
            <div class="t-tabs">${tabs}</div>
            <p class="kicker">${esc(M.kicker)}</p>
            <h1>${esc(M.title)}</h1>
            <p class="lead">${esc(M.lead)}</p>
            <div class="row">
              ${hasCur ? `<button class="btn primary" data-act="continue" data-season="${M.season}">Продолжить${where && where.mission ? " · " + M.unit.toLowerCase() + " " + where.mission : ""}</button>` : ""}
              <button class="btn ${hasCur ? "ghost" : "primary"}" data-act="new" data-season="${M.season}">${hasCur ? "Начать заново" : esc(M.cta)}</button>
            </div>
            <p class="t-note">Отвечаешь голосом или текстом — как удобнее. Проверяется смысл, а не точные слова. Лучше в Chrome или Edge, в наушниках.</p>${Mic.isFile() ? `<p class="t-note t-warn">${ICON.mic}<span>Игра открыта как файл: браузер будет спрашивать про микрофон каждый раз. Запусти <b>play.cmd</b> в папке игры — спросит один раз и запомнит.</span></p>` : ""}
          </article>
          <ol class="t-path">${path}${stars ? `<li class="t-total"><b>Звёзд собрано</b><em>${stars} из ${Math.max(1, Object.keys(pk.MISSIONS || {}).length) * 3}</em></li>` : ""}</ol>
        </div>
        <nav class="t-links">
          <button data-act="train">${ICON.target}<b>Тренировка</b>${trained ? "" : "<u>×2 сегодня</u>"}</button>
          <button data-act="coll">${ICON.shield}<b>Личное дело</b><span>${Object.keys(P.badges).length}/${Object.keys(BADGES).length}</span></button>
          <button data-act="settings">${ICON.gear}<b>Настройки</b></button>
        </nav>
      </section>`;
    const tt = $(".t-tabs"), on = tt && $(".t-tab.on", tt);
    if (on) { const d = on.getBoundingClientRect().right - tt.getBoundingClientRect().right; if (d > 0) tt.scrollLeft += d + 6; }
    document.body.classList.add("rbp-on-title");
    document.body.classList.remove("rbp-start-hover", "rbp-diving");
    this.onLeave(() => {
      document.body.classList.remove("rbp-on-title", "rbp-start-hover");
    });
    this.titleMusic();
    const titleEl = $(".title");

    // ───── Живая проба рации «Иней» в главном меню (по удержанию Пробела или кнопки рации) ─────
    const probeEl = $("#rbp-ptt-probe", titleEl);
    if (probeEl) {
      const waveBars = [...probeEl.querySelectorAll(".rbp-ptt-wave i")];
      const pttTitle = $("#rbp-ptt-title", probeEl);
      const pttSub = $("#rbp-ptt-sub", probeEl);
      let pttActive = false, pttStartedAt = 0, heardVoice = false, lastTranscript = "", nativeRms = 0;
      let micStream = null, micAnalyser = null, micData = null, micSrc = null, pttRaf = 0, resetTimer = 0;
      const unsubProbeRms = (Mic.onRms) ? Mic.onRms((r) => { nativeRms = r; if (r > 0.14) heardVoice = true; }) : null;
      const isNativeMic = typeof AppBridge !== "undefined" && AppBridge.isNativeAndroid;

      const ensureMicMeter = async () => {
        if (isNativeMic) return true;
        if (micAnalyser) return true;
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
        try {
          Sound.ensure();
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (!Sound.ctx) return false;
          micSrc = Sound.ctx.createMediaStreamSource(micStream);
          micAnalyser = Sound.ctx.createAnalyser();
          micAnalyser.fftSize = 64;
          micAnalyser.smoothingTimeConstant = 0.65;
          micData = new Uint8Array(micAnalyser.frequencyBinCount);
          micSrc.connect(micAnalyser);
          return true;
        } catch {
          return false;
        }
      };

      const renderWave = (now) => {
        if (!probeEl.isConnected) return;
        const t = now * 0.001;
        if (pttActive && isNativeMic) {
          waveBars.forEach((bar, idx) => {
            const center = 1 - Math.abs(idx - 5.5) / 6.5;
            const h = Math.round(22 + Math.min(78, nativeRms * 88 * (0.55 + center * 0.6) + 10 * Math.abs(Math.sin(t * 9 + idx * 0.7))));
            bar.style.height = h + "%";
          });
        } else if (pttActive && micAnalyser && micData) {
          micAnalyser.getByteFrequencyData(micData);
          let sum = 0;
          for (let i = 1; i < 16; i++) sum += micData[i];
          if (sum / 15 > 22) heardVoice = true;
          waveBars.forEach((bar, idx) => {
            const v = micData[1 + (idx % 12)] / 255;
            const h = Math.round(20 + Math.min(80, v * 115 + 8 * Math.sin(t * 9 + idx)));
            bar.style.height = h + "%";
          });
        } else if (pttActive) {
          // Мягкая несущая волна эфира, пока ждём доступ к микрофону
          waveBars.forEach((bar, idx) => {
            const h = Math.round(32 + 28 * Math.abs(Math.sin(t * 7.5 + idx * 0.55)));
            bar.style.height = h + "%";
          });
        } else {
          // Тихое дежурное дыхание рации в такт фону
          const me = Sound.musicEnergy ? Sound.musicEnergy() : { mid: 0 };
          waveBars.forEach((bar, idx) => {
            const center = 1 - Math.abs(idx - 5.5) / 6.5;
            const h = Math.round(18 + center * (12 + me.mid * 34) + 5 * Math.sin(t * 2.4 + idx * 0.7));
            bar.style.height = h + "%";
          });
        }
        pttRaf = requestAnimationFrame(renderWave);
      };
      pttRaf = requestAnimationFrame(renderWave);

      const startProbe = () => {
        if (pttActive || this.playing) return;
        if (!$("#modal").hidden || titleEl.classList.contains("chapters-open")) return;
        clearTimeout(resetTimer);
        pttActive = true;
        pttStartedAt = performance.now();
        heardVoice = false;
        lastTranscript = "";
        Sound.ensure();
        Sound.sfx("ptt-on");
        if (typeof Music.duck === "function") Music.duck(true);
        probeEl.classList.add("is-live");
        if (pttTitle) pttTitle.textContent = "Канал «Иней» в эфире…";
        if (pttSub) pttSub.textContent = "Говорите по-английски (например: Copy that, I am ready)";
        ensureMicMeter().then((ok) => {
          if (!pttActive) return;
          if (!ok && pttSub) pttSub.textContent = "Микрофон не найден — в игре доступен ввод текстом и карточками";
        });
        if (Mic.supported()) {
          Mic.start((txt) => {
            if (!pttActive || !txt) return;
            heardVoice = true;
            lastTranscript = txt;
            if (pttSub) pttSub.textContent = "Принято: «" + txt + "»";
          });
        }
      };

      const stopProbe = () => {
        if (!pttActive) return;
        pttActive = false;
        const heldMs = performance.now() - pttStartedAt;
        Sound.sfx("ptt-off");
        if (typeof Music.duck === "function") Music.duck(false);
        probeEl.classList.remove("is-live");
        if (Mic.supported()) Mic.stop().catch(() => {});
        if (lastTranscript) {
          if (pttTitle) pttTitle.textContent = "Сигнал чистый · Голос принят";
          if (pttSub) pttSub.textContent = "«" + lastTranscript + "» — рация готова к операции";
        } else if (heardVoice) {
          if (pttTitle) pttTitle.textContent = "Канал чистый · Микрофон работает";
          if (pttSub) pttSub.textContent = "Уровень сигнала отличный — рация готова к диалогам";
        } else if (heldMs < 380) {
          if (pttTitle) pttTitle.textContent = "Удерживай Пробел во время речи";
          if (pttSub) pttSub.textContent = "Зажми и держи Пробел (или эту кнопку), пока говоришь фразу";
        } else {
          if (pttTitle) pttTitle.textContent = "Эфир проверен";
          if (pttSub) pttSub.textContent = "В игре можно отвечать голосом, текстом или сборкой карточек";
        }
        resetTimer = setTimeout(() => {
          if (pttActive || !probeEl.isConnected) return;
          if (pttTitle) pttTitle.textContent = "Проба голоса";
          if (pttSub) pttSub.textContent = "Зажми и скажи фразу";
        }, 5200);
      };

      const onPttKeyDown = (e) => {
        if (e.code !== "Space" || e.repeat) return;
        const a = document.activeElement;
        if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT" || a.isContentEditable)) return;
        if (!$("#modal").hidden || titleEl.classList.contains("chapters-open")) return;
        e.preventDefault();
        startProbe();
      };
      const onPttKeyUp = (e) => {
        if (e.code !== "Space" || !pttActive) return;
        e.preventDefault();
        stopProbe();
      };
      const onProbeDown = (e) => { e.preventDefault(); startProbe(); };
      const onProbeUp = () => { if (pttActive) stopProbe(); };

      probeEl.addEventListener("pointerdown", onProbeDown);
      window.addEventListener("pointerup", onProbeUp);
      window.addEventListener("pointercancel", onProbeUp);
      window.addEventListener("keydown", onPttKeyDown);
      window.addEventListener("keyup", onPttKeyUp);
      window.addEventListener("blur", onProbeUp);

      this.onLeave(() => {
        if (unsubProbeRms) unsubProbeRms();
        clearTimeout(resetTimer);
        cancelAnimationFrame(pttRaf);
        if (pttActive) { pttActive = false; if (typeof Music.duck === "function") Music.duck(false); }
        Mic.abort();
        if (micSrc) { try { micSrc.disconnect(); } catch { /* ok */ } micSrc = null; }
        if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
        micAnalyser = null;
        window.removeEventListener("pointerup", onProbeUp);
        window.removeEventListener("pointercancel", onProbeUp);
        window.removeEventListener("keydown", onPttKeyDown);
        window.removeEventListener("keyup", onPttKeyUp);
        window.removeEventListener("blur", onProbeUp);
      });
    }

    const onTitleKey = (e) => {
      if (e.key === "Escape" && titleEl && titleEl.classList.contains("chapters-open")) {
        e.preventDefault();
        titleEl.classList.remove("chapters-open");
        Sound.sfx("click");
      }
    };
    window.addEventListener("keydown", onTitleKey);
    this.onLeave(() => window.removeEventListener("keydown", onTitleKey));
    let lastHoverEl = null, lastHoverAt = 0, launching = false;
    const hoverSel = ".rbp-vitem, .gh-season-tab, .rbp-ch-row:not(.locked)";
    titleEl.addEventListener("pointerover", (e) => {
      const item = e.target.closest(hoverSel);
      if (!item || item === lastHoverEl) return;
      lastHoverEl = item;
      const now = performance.now();
      if (Sound.ctx && Sound.ctx.state === "running" && now - lastHoverAt > 65) {
        lastHoverAt = now;
        Sound.sfx("menu-hover");
      }
    });
    titleEl.addEventListener("pointerout", (e) => {
      const item = e.target.closest(hoverSel);
      if (!item) return;
      if (e.relatedTarget && item.contains(e.relatedTarget)) return;
      if (lastHoverEl === item) lastHoverEl = null;
    });

    const launchRun = (prepFn) => {
      if (launching) return;
      launching = true;
      Sound.sfx("menu-select");
      prepFn();
      this.run();
    };

    titleEl.addEventListener("click", (e) => {
      const a = e.target.closest("[data-act]");
      if (!a || launching) return;
      if (a.dataset.act === "ptt-probe") return;
      Sound.ensure();
      if (Sound.ctx && Sound.ctx.state === "suspended") Sound.ctx.resume().catch(() => {});
      const isLaunch = a.dataset.act === "new" || a.dataset.act === "continue";
      if (!isLaunch && a.dataset.act !== "music-toggle" && a.dataset.act !== "wire-play") {
        Sound.sfx("menu-select");
      }
      if (a.dataset.act === "wire-play") {
        const wireEl = a.closest(".gh-en-wire");
        const lines = (typeof Toon !== "undefined" && Toon.WIRE_LINES) || [];
        const idx = wireEl ? Number(wireEl.dataset.idx || 0) : 0;
        const item = lines[idx % Math.max(1, lines.length)];
        if (!item) return;
        if (a.classList.contains("is-playing")) {
          Voice.stop();
          a.classList.remove("is-playing");
          return;
        }
        a.classList.add("is-playing");
        const h = Voice.say(item.en, { who: item.who });
        h.done.then(() => { if (a.isConnected) a.classList.remove("is-playing"); });
        return;
      }
      if (a.dataset.act === "wire-next") {
        const wireEl = a.closest(".gh-en-wire");
        const lines = (typeof Toon !== "undefined" && Toon.WIRE_LINES) || [];
        if (!wireEl || !lines.length) return;
        Voice.stop();
        const playBtn = $(".gh-wire-play", wireEl);
        if (playBtn) playBtn.classList.remove("is-playing");
        const nextIdx = (Number(wireEl.dataset.idx || 0) + 1) % lines.length;
        wireEl.dataset.idx = String(nextIdx);
        const lineBox = $("#gh-wire-line", wireEl);
        if (lineBox) lineBox.innerHTML = enHTML(lines[nextIdx].en);
        UI.hideGloss();
        return;
      }
      if (a.dataset.act === "music-toggle") {
        const s = Settings.get();
        const wasOff = this.isMenuMusicOff();
        if (!wasOff) {
          if ((s.musicVol ?? 0.5) > 0.01) this._prevMusicVol = s.musicVol ?? 0.5;
          Settings.set({ menuMusicMuted: true });
          Music.stop();
        } else {
          const patch = { menuMusicMuted: false };
          if ((s.musicVol ?? 0.5) <= 0.01) patch.musicVol = this._prevMusicVol || 0.5;
          Settings.set(patch);
          Sound.applyVolumes();
          if (!this.playing) Music.play("calm");
        }
        this.syncSoundBtns();
        return;
      }
      if (a.dataset.act === "chapters") {
        titleEl.classList.toggle("chapters-open");
        return;
      }
      if (a.dataset.act === "chapters-close") {
        titleEl.classList.remove("chapters-open");
        return;
      }
      if (a.dataset.act === "pack") {
        try { localStorage.setItem("iney-last-pack-v2", a.dataset.pack); } catch { /* не страшно */ }
        return this.title(a.dataset.pack);
      }
      if (a.dataset.act === "settings") return this.settings(() => {
        this.syncSoundBtns();
        const ml = $("#gh-mode-lbl");
        if (ml && typeof Toon !== "undefined" && Toon.modeLabel) {
          ml.textContent = Toon.modeLabel(Settings.get().difficulty);
        }
      });
      if (a.dataset.act === "train") return Arcade.hub();
      if (a.dataset.act === "play-game" && a.dataset.game && Arcade.GAMES && Arcade.GAMES[a.dataset.game]) {
        return Arcade.play(a.dataset.game);
      }
      if (a.dataset.act === "locked-mission") {
        UI.toast(`Сначала пройди предыдущую миссию, чтобы открыть «${a.dataset.mtitle || "эту главу"}»!`, "info", 2400);
        return;
      }
      if (a.dataset.act === "locked-season") {
        UI.toast(`Сезон «${a.dataset.stitle || "продолжение"}» находится в разработке и скоро откроется!`, "info", 2400);
        return;
      }
      if (a.dataset.act === "coll") return Arcade.collection();
      const season = Number(a.dataset.season);
      const sp = Pack.bySeason(season);
      if (sp && listed.includes(sp.meta.id)) {
        try { localStorage.setItem("iney-last-pack-v2", sp.meta.id); } catch { /* не страшно */ }
      }
      if (a.dataset.act === "new") {
        if (has(season) && !confirm(toon && season === M.season
          ? "Начать сезон заново? Прогресс миссий сотрётся, ранг и стикеры останутся."
          : "Начать сезон заново? Прогресс миссий сотрётся, уровень и отметки останутся.")) return;
        return launchRun(() => {
          Store.use(season);
          Store.reset();
          if (sp && sp.migrate) sp.migrate(state);
          state.season = 3; state.started = true; state.step = 0; Store.save();
        });
      } else if (a.dataset.act === "continue") {
        return launchRun(() => {
          Store.use(season);
          document.body.classList.add("s3");
        });
      }
    });
  },

  isMenuMusicOff() {
    const s = Settings.get();
    return Boolean(s.menuMusicMuted) || (s.musicVol ?? 0.5) <= 0.01;
  },

  syncSoundBtns() {
    const off = this.isMenuMusicOff();
    const tip = off ? "Включить музыку меню" : "Выключить музыку меню";
    $$('[data-act="music-toggle"]').forEach((btn) => {
      btn.classList.toggle("is-off", off);
      btn.setAttribute("title", tip);
      btn.setAttribute("aria-label", tip);
    });
  },

  titleMusic() {
    const go = () => {
      if (!this.playing && !this.isMenuMusicOff() && $(".o-title, .a-hub, .a-coll")) Music.play("calm");
    };
    Sound.ensure();
    if (Sound.ctx && Sound.ctx.state === "running") return go();
    const once = (e) => {
      if (e && e.target && e.target.closest && e.target.closest('[data-act="music-toggle"]')) return;
      document.removeEventListener("pointerdown", once);
      document.removeEventListener("keydown", once);
      Sound.ensure();
      if (Sound.ctx && Sound.ctx.state === "suspended") Sound.ctx.resume().catch(() => {});
      setTimeout(go, 40);
    };
    document.addEventListener("pointerdown", once);
    document.addEventListener("keydown", once);
    this.onLeave(() => {
      document.removeEventListener("pointerdown", once);
      document.removeEventListener("keydown", once);
    });
  },

  async run() {
    this.leave();
    const id = this.flow()[state.step];
    const sc = SCENES[id];
    if (!sc) return this.title();
    if ((sc.skip && sc.skip(state)) || (sc.when && !sc.when(state))) { state.step += 1; Store.save(); return this.run(); }
    state.started = true;
    if (typeof sc.boot === "function") sc.boot(state);
    if (sc.missionStart) {
      state.marks = { ...(state.marks || {}), ["m" + sc.mission]: Store.snapshot() };
      Mission.begin(sc.mission);
    }
    state.checkpoint = Store.snapshot();
    // Сцена, на которую возвращает провал другой сцены (failBack), держит свою точку возврата отдельно.
    if (this.flow().some((k) => SCENES[k] && SCENES[k].failBack === id)) {
      state.marks = { ...(state.marks || {}), ["cp:" + id]: state.checkpoint };
    }
    Store.save();
    const tok = (this.tok = { dead: false });
    this.playing = true;
    this.paused = false;
    const sb = $("#skip-bar");
    if (sb) sb.hidden = false;
    Theme.set(Pack.meta().theme || "night");
    UI.setBg(sc.bg, sc.look || "day");
    UI.hud(sc);
    Sound.setAmbience(sc.ambience || (sc.look === "night" ? "night" : "room"));
    if (typeof Pack !== "undefined" && Pack.cur === "rubicon") {
      // Выход в коридор идёт без музыки; пост охраны и полиграф — со своими низкими тонами.
      const mKind = sc.id === "r1-exit" ? ""
        : sc.id === "r1-tablet" ? "tense"
        : sc.id === "r1-pocket" ? "gate"
        : sc.id === "r1-polygraph" ? "poly"
        : (sc.id === "r1-debrief" || sc.id === "r1-next") ? "calm" : "room";
      if (mKind) Music.play(mKind); else Music.stop();
      // Метка начала сцены для звукорежиссуры (см. story/05-zvuk-glava1-tz.txt). Сама ничего не играет.
      if (window.RubCue) window.RubCue("scene", { id: sc.id, type: sc.type });
    }
    let result;
    try {
      if (sc.chapter) { $("#scene").innerHTML = ""; await Kit.chapter(sc.chapter); if (tok.dead) return; }
      result = await ENGINES[sc.type](sc, tok);
    } catch (e) {
      console.error(e);
      UI.toast("Сцена сломалась: " + esc(e.message) + ". Переиграйте её из паузы.", "bad", 9000);
      return;
    }
    if (tok.dead) return;
    if (result && result.fail) return this.fail(result.fail);
    if (result && result.goto) {
      const dest = SCENES[result.goto];
      (dest && dest.resetOnReplay || []).forEach((f) => { state.flags[f] = false; });
      state.step = this.flow().indexOf(result.goto);
      Store.save();
      return this.run();
    }
    state.step += 1;
    Store.save();
    this.run();
  },

  retryScene(fromFail, back) {
    UI.closeModal();
    const far = back && state.marks && state.marks["cp:" + back];
    if (far) Store.restore(far);
    else if (state.checkpoint) Store.restore(state.checkpoint);
    if (fromFail && (state.heat || 0) >= 75) {
      state.heat = 60;
      Store.save();
    }
    UI.bumpNotes();
    this.run();
  },

  fail(text) {
    this.leave();
    this.playing = false;
    Sound.sfx("bad");
    const sc = SCENES[this.flow()[state.step]] || {};
    const back = sc.failBack && state.marks && state.marks["cp:" + sc.failBack] ? sc.failBack : "";
    $("#scene").innerHTML = `
      <section class="card-scene">
        <article class="story-card fail">
          ${TOON() ? '<div class="fail-ico">🔥</div>' : ""}
          <p class="kicker">${esc((typeof Pack !== "undefined" && Pack.meta().failKicker) || "Легенда сгорела")}</p>
          <h1>Провал</h1>
          <p class="lead">${esc(text)}</p>
          ${back && sc.failBackNote ? `<p class="fail-back">${esc(sc.failBackNote)}</p>` : ""}
          <div class="row"><button class="btn primary" data-act="retry">${esc(back ? (sc.failBackLabel || "Переиграть") : "Переиграть сцену")}</button><button class="btn ghost" data-act="title">Главное меню</button></div>
        </article>
      </section>`;
    $(".story-card").addEventListener("click", (e) => {
      const a = e.target.closest("[data-act]");
      if (!a) return;
      if (a.dataset.act === "retry") { this.playing = true; this.retryScene(true, back); } else this.title();
    });
  },

  menu() {
    if (!this.playing) return;
    this.paused = true;
    const isMob = typeof AppBridge !== "undefined" && AppBridge.isMobile;
    const hint = isMob
      ? "Нажми на любое английское слово для перевода · Кнопка «Назад» открывает паузу."
      : "Пробел — говорить. N — блокнот. Esc — пауза. Любое английское слово можно нажать.";
    UI.modal(`
      <h2>Пауза</h2>
      <div class="menu-list">
        <button class="btn primary" data-m="resume">Продолжить</button>
        <button class="btn ghost" data-m="settings">Настройки и микрофон</button>
        <button class="btn ghost" data-m="retry">Переиграть сцену</button>
        <button class="btn ghost" data-m="title">Главное меню</button>
      </div>
      <p class="muted small">${hint}</p>`, "menu");
    $("#modal").onclick = (e) => {
      const b = e.target.closest("[data-m]");
      if (!b) return;
      const m = b.dataset.m;
      if (m === "resume") this.closeMenu();
      else if (m === "settings") this.settings(() => this.menu());
      else if (m === "retry") { this.paused = false; this.retryScene(); }
      else if (m === "title") { UI.closeModal(); this.paused = false; this.title(); }
    };
  },
  closeMenu() {
    UI.closeModal();
    $("#modal").onclick = null;
    this.paused = false;
  },

  settings(onClose) {
    const s = Settings.get();
    this.paused = true;
    const provs = Object.entries(AI.PROVIDERS).map(([k, p]) => `<option value="${k}" ${s.provider === k ? "selected" : ""}>${esc(p.label)}</option>`).join("");
    const sttModes = [
      ["auto", "Авто (системный микрофон → Whisper)"],
      ["native", "Системный (Android / браузер, бесплатно)"],
      ["native_offline", "Оффлайн Android (без интернета)"],
      ["whisper", "Облачный Whisper (точнее для акцента)"]
    ].map(([k, lbl]) => `<option value="${k}" ${(s.sttMode || "auto") === k ? "selected" : ""}>${esc(lbl)}</option>`).join("");
    const sttProvs = Object.entries((typeof Mic !== "undefined" && Mic.STT_PROVIDERS) || {
      openai: { label: "OpenAI Whisper" },
      groq: { label: "Groq Whisper Turbo (быстро)" },
      custom: { label: "Свой Whisper-сервер" }
    }).map(([k, p]) => `<option value="${k}" ${(s.sttProvider || "openai") === k ? "selected" : ""}>${esc(p.label)}</option>`).join("");
    const m = UI.modal(`
      <h2>Настройки</h2>
      <section><h4>Сложность</h4>
        <div class="levels compact">${Object.entries(LEVELS).map(([k, l]) => `<button class="level ${s.difficulty === k ? "on" : ""}" data-level="${k}"><b>${l.name}</b><span>${esc(l.desc)}</span></button>`).join("")}</div>
      </section>
      <section><h4>Голос и распознавание речи</h4>
        <label>Движок распознавания <select name="sttMode">${sttModes}</select></label>
        <label class="f-stt-prov">Сервис Whisper <select name="sttProvider">${sttProvs}</select></label>
        <label class="f-stt-key">Ключ STT API <input name="sttApiKey" type="password" value="${esc(s.sttApiKey || "")}" placeholder="если пусто — берётся ключ LLM ниже" autocomplete="off"></label>
        <label class="f-stt-model">Модель Whisper <input name="sttModel" value="${esc(s.sttModel || "")}" placeholder=""></label>
        <label class="f-stt-url">Адрес Whisper <input name="sttBaseUrl" value="${esc(s.sttBaseUrl || "")}" placeholder="http://localhost:8000/v1/audio/transcriptions"></label>
        <div class="row f-mic-test"><button class="btn ghost small" data-s="mictest">Проверить микрофон</button><span class="mic-res muted"></span></div>
        <p class="muted small">По умолчанию на Android работает встроенное распознавание Google без ключей. Whisper — дополнительный режим: лучше понимает русский акцент на уровне A1–B1 (подойдёт ключ OpenAI или бесплатный Groq).</p>
      </section>
      <section><h4>Языковая модель (проверка смысла)</h4>
        <label>Провайдер <select name="provider">${provs}</select></label>
        <label class="f-key">Ключ API <input name="apiKey" type="password" value="${esc(s.apiKey)}" placeholder="вставьте ключ" autocomplete="off"></label>
        <label class="f-model">Модель <input name="model" value="${esc(s.model)}" placeholder=""></label>
        <label class="f-url">Адрес <input name="baseUrl" value="${esc(s.baseUrl)}" placeholder="${esc(AI.PROVIDERS.custom.url)}"></label>
        <label class="check f-cloud"><input type="checkbox" name="cloudVoices" ${s.cloudVoices ? "checked" : ""}> Живые голоса OpenAI: глухо через стену, хрип рации</label>
        <div class="row f-ping"><button class="btn ghost small" data-s="ping">Проверить связь</button><span class="ping-res muted"></span></div>
        <p class="muted small">Ключ хранится только на этом устройстве. Без модели игра проверяет ответы по ключевым словам и работает без сети.</p>
      </section>
      <section><h4>Звук и отклик</h4>
        <label>Голоса <input type="range" name="voiceVol" min="0" max="1" step="0.05" value="${s.voiceVol}"></label>
        <label>Фон <input type="range" name="ambVol" min="0" max="1" step="0.05" value="${s.ambVol}"></label>
        <label>Музыка <input type="range" name="musicVol" min="0" max="1" step="0.05" value="${s.musicVol ?? 0.5}"></label>
        <label class="check"><input type="checkbox" name="haptics" ${s.haptics !== false ? "checked" : ""}> Вибрация (пульс, полиграф, звонки)</label>
      </section>
      <div class="row"><button class="btn primary" data-s="close">Готово</button><button class="btn ghost danger-text" data-s="reset">Стереть прогресс</button></div>`, "settings");
    const sync = () => {
      const cur = Settings.get();
      const p = cur.provider;
      $(".f-key", m).hidden = p === "none";
      $(".f-model", m).hidden = p === "none";
      $(".f-url", m).hidden = p !== "custom";
      $(".f-cloud", m).hidden = p !== "openai";
      $(".f-ping", m).hidden = p === "none";
      $('[name="model"]', m).placeholder = (AI.PROVIDERS[p] && AI.PROVIDERS[p].model) || "";

      const showWhisper = cur.sttMode === "whisper";
      const sp = cur.sttProvider || "openai";
      $(".f-stt-prov", m).hidden = !showWhisper;
      $(".f-stt-key", m).hidden = !showWhisper;
      $(".f-stt-model", m).hidden = !showWhisper;
      $(".f-stt-url", m).hidden = !showWhisper || sp !== "custom";
      const sttPreset = Mic && Mic.STT_PROVIDERS && Mic.STT_PROVIDERS[sp];
      $('[name="sttModel"]', m).placeholder = (sttPreset && sttPreset.model) || "whisper-1";
    };
    sync();
    const applySettingField = (t) => {
      if (!t || !t.name) return;
      const v = t.type === "checkbox" ? t.checked : t.type === "range" ? Number(t.value) : t.value.trim();
      const patch = { [t.name]: v };
      if (t.name === "musicVol" && v > 0.01) {
        this._prevMusicVol = v;
        if (!this.playing && Settings.get().menuMusicMuted) patch.menuMusicMuted = false;
      }
      Sound.ensure();
      if (Sound.ctx && Sound.ctx.state === "suspended") Sound.ctx.resume().catch(() => {});
      Settings.set(patch);
      Sound.applyVolumes();
      if (t.name === "provider" || t.name === "apiKey") AI.resetFailures();
      if (t.name === "musicVol" && !this.playing && $(".o-title, .a-hub, .a-coll")) {
        if (v > 0.01 && !Settings.get().menuMusicMuted) Music.play("calm");
        else if (v <= 0.01) Music.stop();
      }
      this.syncSoundBtns();
      sync();
    };
    m.oninput = (e) => applySettingField(e.target);
    m.onchange = (e) => applySettingField(e.target);
    m.onclick = async (e) => {
      const lv = e.target.closest("[data-level]");
      if (lv) {
        Settings.set({ difficulty: lv.dataset.level });
        $$("[data-level]", m).forEach((b) => b.classList.toggle("on", b === lv));
        const cc = $(".o-vc-bar .cc");
        if (cc) cc.classList.toggle("on", level().subs === "live");
        Sound.sfx("click");
        return;
      }
      const b = e.target.closest("[data-s]");
      if (!b) return;
      if (b.dataset.s === "mictest") {
        const out = $(".mic-res", m);
        out.textContent = "запрашиваю доступ…";
        out.className = "mic-res muted";
        const ok = await Mic.ask();
        if (!ok) {
          out.textContent = "Доступ к микрофону отклонён.";
          out.className = "mic-res bad";
          return;
        }
        const bk = Mic.backend ? Mic.backend() : "none";
        if (bk === "none") {
          out.textContent = "Нет активного движка STT — выберите Whisper или включите Google Speech на телефоне.";
          out.className = "mic-res bad";
          return;
        }
        const bkName = bk === "native" ? "Android Speech" : bk.startsWith("whisper") ? "Whisper" : "Web Speech";
        out.textContent = `Готов (${bkName}) · скажи фразу…`;
        out.className = "mic-res ok";
        let stopped = false;
        Mic.start((txt) => {
          if (txt) out.textContent = `«${txt}»`;
        }, () => {
          if (stopped) return;
          stopped = true;
          Mic.stop().then((finalTxt) => {
            out.textContent = finalTxt ? `Распознано: «${finalTxt}»` : `Микрофон работает (${bkName})`;
            out.className = "mic-res ok";
          });
        });
        setTimeout(() => {
          if (stopped) return;
          stopped = true;
          Mic.stop().then((finalTxt) => {
            out.textContent = finalTxt ? `Распознано: «${finalTxt}»` : `Микрофон работает (${bkName})`;
            out.className = "mic-res ok";
          });
        }, 4200);
      } else if (b.dataset.s === "ping") {
        const out = $(".ping-res", m);
        out.textContent = "проверяю…";
        try { await AI.ping(); out.textContent = "Связь есть."; out.className = "ping-res ok"; }
        catch (err) { out.textContent = "Не вышло: " + err.message; out.className = "ping-res bad"; }
      } else if (b.dataset.s === "close") {
        if (typeof Mic !== "undefined" && Mic.abort) Mic.abort();
        UI.closeModal();
        m.oninput = null;
        m.onchange = null;
        m.onclick = null;
        this.paused = false;
        if (onClose) onClose();
      } else if (b.dataset.s === "reset") {
        if (!confirm("Стереть весь прогресс игры и личное дело (уровень, репутацию, стикеры и главы)?")) return;
        if (typeof Mic !== "undefined" && Mic.abort) Mic.abort();
        Store.resetAll();
        Profile.reset();
        if (typeof Juice !== "undefined") Juice.combo = 0;
        UI.bumpNotes();
        const nb = $("#btn-notes");
        if (nb) nb.classList.remove("new");
        UI.closeModal();
        m.oninput = null;
        m.onchange = null;
        m.onclick = null;
        this.paused = false;
        this.title();
        UI.toast("Весь прогресс и личное дело очищены", "info", 2400);
      }
    };
  }
};

const ENGINES = {
  chat: (sc, tok) => Chat.run(sc, tok),
  legend: (sc) => Kit.legend(sc),
  conv: (sc, tok) => Conv.run(sc, tok),
  rounds: (sc, tok) => Rounds.run(sc, tok),
  eaves: (sc, tok) => Eaves.run(sc, tok),
  stall: (sc, tok) => Stall.run(sc, tok),
  debrief: (sc) => Kit.debrief(sc),
  finale: (sc) => Kit.finale(sc),
  decode: (sc, tok) => Decode.run(sc, tok),
  crack: (sc, tok) => Crack.run(sc, tok),
  lift: (sc, tok) => Lift.run(sc, tok),
  search: (sc, tok) => Search.run(sc, tok),
  elevator: (sc, tok) => LiftCab.run(sc, tok),
  deskSearch: (sc, tok) => DeskSearch.run(sc, tok),
  caseboard: (sc, tok) => Caseboard.run(sc, tok),
  ride: (sc, tok) => Ride.run(sc, tok),
  rubWake: (sc, tok) => RubiconPlay.wake(sc, tok),
  rubTablet: (sc, tok) => RubiconPlay.tablet(sc, tok),
  rubLift: (sc, tok) => RubiconPlay.lift(sc, tok),
  rubPocket: (sc, tok) => RubiconPlay.pocket(sc, tok),
  rubPolygraph: (sc, tok) => RubiconPlay.polygraph(sc, tok),
  rubNext: (sc) => RubiconPlay.next(sc),
  rubDoctor: (sc, tok) => RubiconPlay.doctor(sc, tok),
  rubExit: (sc, tok) => RubiconPlay.exit(sc, tok)
};

Game.boot();

const skipBar = $("#skip-bar");
if (skipBar) {
  skipBar.addEventListener("click", (e) => {
    const b = e.target.closest("[data-skip]");
    if (!b) return;
    const act = b.dataset.skip;
    if (act === "prev") Game.skipScene(-1);
    else if (act === "step") Game.skipStep();
    else if (act === "next") Game.skipScene(1);
  });
}

// Enter нажимает главную кнопку экрана, когда она одна: «Дальше», «Начать».
window.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.repeat || !document.body.classList.contains("s3")) return;
  const a = document.activeElement;
  if (a && ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "SUMMARY"].includes(a.tagName)) return;
  if (!$("#modal").hidden) return;
  const main = [...document.querySelectorAll("#scene .btn.primary:not(:disabled), #scene .o-ring-btn")].filter((b) => (b.checkVisibility ? b.checkVisibility() : b.offsetParent !== null));
  if (main.length !== 1) return;
  e.preventDefault();
  main[0].click();
});
