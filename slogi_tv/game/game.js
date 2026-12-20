/* Большое Путешествие Мишки v13 — 4 Unique Worlds (М, С, Ш, Ж) + Super-Mix!
   - Distinct Magical Worlds & Mystery Containers: Chests (М), Surprise Eggs (С), Carnival Gifts (Ш), Magic Flower Buds (Ж)!
   - NEW Mini-Game: «🫧 Мыльные Пузыри со слогами!» (Clap & Pop Giant Golden Soap Bubbles!)
   - NEW Super Disco Club Party with DJ Mishka (star sunglasses & headphones), Laser Spotlights, Mirror Ball & Dance Bangers!
   - Physical Action Rewards: Hopping Frog, Buzzing Beetle, Feeding Mishka & Jump Challenge! */

const SYL_SLUG = {
  "МА": "ma", "МУ": "mu", "МО": "mo", "МЫ": "my",
  "СА": "sa", "СУ": "su", "СО": "so", "СЫ": "sy",
  "ША": "sha", "ШУ": "shu", "ШО": "sho", "ШИ": "shi",
  "ЖА": "zha", "ЖУ": "zhu", "ЖО": "zho", "ЖИ": "zhi",
};

const CONS_SOUND = {
  "М": "sound_m",
  "С": "sound_s",
  "Ш": "sound_sh",
  "Ж": "sound_zh",
};

const WORLDS = {
  m: {
    cons: "М",
    bg: "img/bg_meadow.jpg",
    boxClosed: "img/item_chest.png",
    boxOpen: "img/item_chest_open.png",
    crackSfx: "rumble",
    soundAudio: "sound_m",
    introAudio: "world_m",
    chooseAudio: "choose_chest",
    items: [
      { syl: "МА", c: "М", v: "А", word: "МАЛИНА", img: "img/item_malina.png", blend: "blend_ma", win: "win_ma", payoff: "feed" },
      { syl: "МУ", c: "М", v: "У", word: "КОРОВКА", img: "img/item_cow.png", blend: "blend_mu", win: "win_mu", payoff: "fly_f" },
      { syl: "МО", c: "М", v: "О", word: "МОРОЖЕНОЕ", img: "img/item_morozhenoe.png", blend: "blend_mo", win: "win_mo", payoff: "feed" },
      { syl: "МЫ", c: "М", v: "Ы", word: "МЫШКА", img: "img/item_myshka.png", blend: "blend_my", win: "win_my", payoff: "fly_f" },
    ],
  },
  s: {
    cons: "С",
    bg: "img/bg_sky_island.jpg",
    boxClosed: "img/item_chest.png",
    boxOpen: "img/item_chest_open.png",
    crackSfx: "rumble",
    soundAudio: "sound_s",
    introAudio: "world_s",
    chooseAudio: "choose_chest",
    items: [
      { syl: "СА", c: "С", v: "А", word: "САМОЛЁТ", img: "img/item_samolet.png", blend: "blend_sa", win: "win_sa", payoff: "fly_m" },
      { syl: "СУ", c: "С", v: "У", word: "СУМКА", img: "img/item_sumka.png", blend: "blend_su", win: "win_su", payoff: "fly_f" },
      { syl: "СО", c: "С", v: "О", word: "СОВА", img: "img/item_sova.png", blend: "blend_so", win: "win_so", payoff: "fly_f" },
      { syl: "СЫ", c: "С", v: "Ы", word: "СЫР", img: "img/item_syr.png", blend: "blend_sy", win: "win_sy", payoff: "feed" },
    ],
  },
  sh: {
    cons: "Ш",
    bg: "img/bg_carnival.jpg",
    boxClosed: "img/item_chest.png",
    boxOpen: "img/item_chest_open.png",
    crackSfx: "rumble",
    soundAudio: "sound_sh",
    introAudio: "world_sh",
    chooseAudio: "choose_chest",
    items: [
      { syl: "ША", c: "Ш", v: "А", word: "ШАРИК", img: "img/item_sharik.png", blend: "blend_sha", win: "win_sha", payoff: "fly_m" },
      { syl: "ШУ", c: "Ш", v: "У", word: "ШУБА", img: "img/item_shuba.png", blend: "blend_shu", win: "win_shu", payoff: "fly_f" },
      { syl: "ШО", c: "Ш", v: "О", word: "ШОКОЛАД", img: "img/item_shokolad.png", blend: "blend_sho", win: "win_sho", payoff: "feed" },
      { syl: "ШИ", c: "Ш", v: "И", word: "ШИШКА", img: "img/item_shishka.png", blend: "blend_shi", win: "win_shi", payoff: "fly_f" },
    ],
  },
  zh: {
    cons: "Ж",
    bg: "img/bg_flower_glade.jpg",
    boxClosed: "img/item_chest.png",
    boxOpen: "img/item_chest_open.png",
    crackSfx: "rumble",
    soundAudio: "sound_zh",
    introAudio: "world_zh",
    chooseAudio: "choose_chest",
    items: [
      { syl: "ЖА", c: "Ж", v: "А", word: "ЖАБА", img: "img/item_zhaba.png", blend: "blend_zha", win: "win_zha", payoff: "hop" },
      { syl: "ЖУ", c: "Ж", v: "У", word: "ЖУК", img: "img/item_zhuk.png", blend: "blend_zhu", win: "win_zhu", payoff: "buzz" },
      { syl: "ЖО", c: "Ж", v: "О", word: "ПИРОЖОК", img: "img/item_pirozhok.png", blend: "blend_zho", win: "win_zho", payoff: "feed" },
      { syl: "ЖИ", c: "Ж", v: "И", word: "ЖИРАФ", img: "img/item_zhiraf.png", blend: "blend_zhi", win: "win_zhi", payoff: "hop" },
    ],
  },
};

const MELODIES = [
  { name: "Полянка", src: "audio/music/melody_2_polyanka.ogg?v=2", party: false },
  { name: "Паровозик", src: "audio/music/melody_1_parovozik.ogg?v=2", party: false },
  { name: "Диско-Хит 🔥", src: "audio/music/melody_4_disco_banger.ogg?v=13", party: true },
  { name: "Буги-Драйв 🎸", src: "audio/music/melody_5_boogie_drive.ogg?v=13", party: true },
  { name: "Танцы", src: "audio/music/melody_3_tanec.ogg?v=2", party: true },
  { name: "Выкл", src: null, party: false },
];

const BEAR_POSE_FILE = {
  idle: "bear_idle.png",
  blink: "bear_blink.png",
  talk: "bear_talk.png",
  wave: "bear_wave.png",
  listen: "bear_listen.png",
  hum: "bear_hum.png",
  whisper: "bear_whisper.png",
  giant: "bear_giant.png",
  happy: "bear_happy.png",
  superjump: "bear_happy.png",
  sad: "bear_sad.png",
  dance: "bear_dance.png",
  disco: "bear_disco.png",
  tickle: "bear_happy.png",
  yummy: "bear_yummy.png",
  conductor: "bear_conductor.png",
};

function bearSpriteUrl(pose, skin = (typeof state !== "undefined" ? state.bearSkin : "viral")) {
  const folder = skin === "plush" ? "bear_plush" : "bear_viral";
  const file = BEAR_POSE_FILE[pose] || "bear_idle.png";
  return `img/${folder}/${file}?v=23`;
}

function preloadBearSkin(skin) {
  Object.keys(BEAR_POSE_FILE).forEach((pose) => {
    const im = new Image();
    im.src = bearSpriteUrl(pose, skin);
  });
}

// Preload active skin & chests for zero-flicker swaps
preloadBearSkin("viral");
["img/item_chest.png", "img/item_chest_open.png"].forEach((src) => {
  const im = new Image();
  im.src = src;
});

const DEFAULT_PROGRESS = {
  m: [false, false, false, false],
  s: [false, false, false, false],
  sh: [false, false, false, false],
  zh: [false, false, false, false],
  mix: [false, false, false, false],
};

const savedProg = (() => {
  try {
    const p = JSON.parse(localStorage.getItem("mishka_progress_v2") || "null");
    return p ? { ...DEFAULT_PROGRESS, ...p } : null;
  } catch (e) {
    return null;
  }
})();

const state = {
  started: false,
  audioUnlocked: false,
  worldKey: "zh",
  items: [],
  openedByWorld: savedProg || { ...DEFAULT_PROGRESS },
  mixItems: null,
  opened: [false, false, false, false],
  activeIdx: 0,
  view: "main_menu",
  bearSkin: (() => { try { return localStorage.getItem("mishka_skin_v1") || "viral"; } catch (e) { return "viral"; } })(),
  bearPose: "wave",
  danceFlip: 1,
  danceMoveStep: 0,
  melodyIdx: 0,
  savedPrePartyMelodyIdx: null,
  partyToggleIdx: 2, // Alternates between track 2 (Диско-Хит) and track 3 (Буги-Драйв)!
  musicVolPct: 85,
  voicePlayingCount: 0,
  lastRemoteSeq: 0,
  autoNextTimer: null,
  fireworksTimer: null,
  danceBeatTimer: null,
  unlockingNow: false,
  roundCounter: 0,
  roundVoiceMode: "normal",
  findTargetIdx: 0,
  findBusy: false,
  bubbleTargetIdx: 0,
  bubblePopped: [false, false, false, false],
  bubbleBusy: false,
  trainMode: "build", // "build" | "secret"
  trainWordIdx: 0,
  trainStep: 0, // 0 = need wagon 1, 1 = need wagon 2, 2 = ready to read whole word!
  trainCoupled: false,
  trainDeparting: false,
  trainSecretRevealed: false,
  trainDepot: [],
  trainDoneWords: (() => {
    try {
      return JSON.parse(localStorage.getItem("mishka_train_v1") || "{}") || {};
    } catch (e) {
      return {};
    }
  })(),
  trainBusy: false,
  lastActivityAt: Date.now(),
};

let flowToken = 0;

function touchActivity(extraDelayMs = 0) {
  state.lastActivityAt = Date.now() + extraDelayMs;
}

function saveProgress() {
  try {
    localStorage.setItem("mishka_progress_v2", JSON.stringify(state.openedByWorld));
  } catch (e) {}
}

function waitMs(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function itemContainerClosed(it) {
  return it.boxClosed || (WORLDS[state.worldKey] && WORLDS[state.worldKey].boxClosed) || "img/item_chest.png";
}
function itemContainerOpen(it) {
  return it.boxOpen || (WORLDS[state.worldKey] && WORLDS[state.worldKey].boxOpen) || "img/item_chest_open.png";
}
function itemCrackSfx(it) {
  return it.crackSfx || (WORLDS[state.worldKey] && WORLDS[state.worldKey].crackSfx) || "rumble";
}

function setWorldBackground(bgUrl) {
  document.getElementById("meadow-bg").style.backgroundImage = `url("${bgUrl}")`;
}

// --- AUDIO ENGINE ---
const bgmAudio = new Audio();
bgmAudio.loop = true;
bgmAudio.volume = 0.75;
let currentVoice = null;

function updateBgmDucking() {
  const tr = MELODIES[state.melodyIdx];
  if (!tr || !tr.src || state.musicVolPct <= 0) {
    bgmAudio.volume = 0;
    return;
  }
  const base = Math.min(1.0, (state.musicVolPct / 100) * 0.95);
  if (state.view === "dance") {
    bgmAudio.volume = state.voicePlayingCount > 0 ? Math.min(1.0, base * 0.55) : Math.min(1.0, base * 1.15);
  } else {
    bgmAudio.volume = state.voicePlayingCount > 0 ? base * 0.32 : base;
  }
}

function playSfx(name, vol = 0.68) {
  const a = new Audio(`audio/sfx/${name}.ogg?v=13`);
  a.volume = Math.min(1.0, vol);
  a.play().catch(() => {});
}

function stopCurrentVoice() {
  if (currentVoice) {
    const v = currentVoice;
    currentVoice = null;
    v.pause();
    if (typeof v._finish === "function") v._finish();
  }
}

function playVoice(name) {
  return new Promise((resolve) => {
    stopCurrentVoice();
    touchActivity();
    const a = new Audio(`audio/voice/${name}.ogg?v=13`);
    currentVoice = a;
    state.voicePlayingCount++;
    updateBgmDucking();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (currentVoice === a) currentVoice = null;
      state.voicePlayingCount = Math.max(0, state.voicePlayingCount - 1);
      touchActivity();
      updateBgmDucking();
      resolve();
    };
    a._finish = finish;
    a.onended = finish;
    a.onerror = finish;
    a.play().catch(finish);
  });
}

function setMusicTrack(idx) {
  state.melodyIdx = ((idx % MELODIES.length) + MELODIES.length) % MELODIES.length;
  const track = MELODIES[state.melodyIdx];
  if (!track.src) {
    bgmAudio.pause();
  } else {
    if (!bgmAudio.src.endsWith(track.src)) {
      bgmAudio.src = track.src;
    }
    updateBgmDucking();
    if (state.started) bgmAudio.play().catch(() => {});
  }
  syncStatus();
}

// --- LIVING 3D PIXAR MISHKA PUPPET CONTROLLER (Blinking + Talking + 13 Poses!) ---
let talkMouthToggle = false;

function setBearPose(pose) {
  state.bearPose = pose;
  talkMouthToggle = false;
  const img = document.getElementById("mishka-img");
  const body = document.getElementById("mishka-body");
  const stage = document.getElementById("mishka-stage");
  const shadow = document.getElementById("mishka-shadow");
  const ripples = document.getElementById("listen-ripples");

  img.src = bearSpriteUrl(pose);
  const isCenter = pose === "dance" || pose === "disco";
  body.className = `mishka-body pose-${isCenter ? "dance" : pose}`;
  stage.classList.toggle("center-dance", isCenter);
  ripples.classList.toggle("hidden", pose !== "listen" && pose !== "whisper");
  shadow.style.transform = (pose === "happy" || pose === "tickle" || pose === "superjump") ? "scale(0.72)" : "scale(1)";

  if (!isCenter) {
    body.style.transform = "";
  }
}

function setBearSkin(skin) {
  state.bearSkin = skin === "plush" ? "plush" : "viral";
  try { localStorage.setItem("mishka_skin_v1", state.bearSkin); } catch (e) {}
  preloadBearSkin(state.bearSkin);
  document.getElementById("mishka-img").src = bearSpriteUrl(state.bearPose);
  playSfx("sparkle", 0.55);
  spawnConfetti(430, 480, 40, true);
  syncStatus();
}

// Natural Pixar eye blinking every ~5s when Mishka is calmly looking at the child!
function scheduleNextBlink() {
  const delay = 4200 + Math.random() * 2800;
  setTimeout(() => {
    if (state.started && state.voicePlayingCount === 0 && state.bearPose === "idle" && state.view !== "dance") {
      const img = document.getElementById("mishka-img");
      img.src = bearSpriteUrl("blink");
      setTimeout(() => {
        if (state.bearPose === "idle" && state.voicePlayingCount === 0) {
          img.src = bearSpriteUrl("idle");
        }
      }, 170);
    }
    scheduleNextBlink();
  }, delay);
}
scheduleNextBlink();

// Smooth storytelling pose while speaking (zero frantic arm flickering!)
function updateSpeakingPose() {
  if (!state.started || state.view === "dance") return;
  const img = document.getElementById("mishka-img");
  if (state.voicePlayingCount > 0 && state.bearPose === "idle") {
    if (!img.src.includes("bear_talk.png")) img.src = bearSpriteUrl("talk");
  } else if (state.voicePlayingCount === 0 && state.bearPose === "idle") {
    if (img.src.includes("bear_talk.png")) img.src = bearSpriteUrl("idle");
  }
}
setInterval(updateSpeakingPose, 250);

function clearVoiceAtmosphere() {
  const vp = document.getElementById("tv-viewport");
  const sylCard = document.getElementById("syllable-card");
  vp.classList.remove("giant-stomp", "whisper-mode");
  if (sylCard) sylCard.classList.remove("giant-mode", "whisper-mode");
}

// Periodic subtle card wiggle (without abruptly snapping Mishka's pose!)
setInterval(() => {
  if (!state.started) return;
  if (["main_menu", "hub", "find_game", "bubble_game"].includes(state.view)) {
    const candidates = document.querySelectorAll(".view.active .chest-slot:not(.opened):not(.knocking-chest)");
    if (candidates.length > 0) {
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      pick.classList.remove("entice");
      void pick.offsetWidth;
      pick.classList.add("entice");
    }
  }
}, 4200);

setInterval(() => {
  if (!state.started || !state.audioUnlocked || state.voicePlayingCount > 0) return;
  const idleMs = Date.now() - state.lastActivityAt;
  if (idleMs < 13000) return;

  if (state.view === "main_menu") {
    touchActivity(6500);
    setBearPose("wave");
    spawnConfetti(430, 460, 22, true);
    playVoice("idle_menu");
  } else if (state.view === "hub") {
    const closedSlots = [];
    document.querySelectorAll("#chests-grid .chest-slot").forEach((el, idx) => {
      if (!state.opened[idx]) closedSlots.push({ el, idx });
    });
    if (closedSlots.length > 0) {
      touchActivity(7500);
      const chosen = closedSlots[Math.floor(Math.random() * closedSlots.length)];
      chosen.el.classList.remove("knocking-chest");
      void chosen.el.offsetWidth;
      chosen.el.classList.add("knocking-chest");
      setTimeout(() => chosen.el.classList.remove("knocking-chest"), 1800);

      const pt = elemCenterToCanvas(chosen.el);
      spawnConfetti(pt.x, pt.y - 40, 28, true);
      setBearPose("listen");
      playSfx("knock_chest", 0.85);
      setTimeout(() => {
        if (state.view === "hub" && state.voicePlayingCount === 0) {
          setBearPose("wave");
          playVoice("idle_chest_knock").then(() => {
            if (state.view === "hub") setBearPose("idle");
          });
        }
      }, 650);
    }
  }
}, 1000);

function elemCenterToCanvas(el) {
  const vp = document.getElementById("tv-viewport").getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (!vp.width || !vp.height) return { x: 1200, y: 500 };
  return {
    x: ((r.left + r.width * 0.5 - vp.left) / vp.width) * 1920,
    y: ((r.top + r.height * 0.5 - vp.top) / vp.height) * 1080,
  };
}

// --- AMBIENT NATURE + SUPER DISCO SPOTLIGHTS CANVAS ---
const ambCanvas = document.getElementById("ambient-canvas");
const ambCtx = ambCanvas.getContext("2d");

const spores = Array.from({ length: 24 }, () => ({
  x: Math.random() * 1920,
  y: Math.random() * 1080,
  r: 2.5 + Math.random() * 4.5,
  vx: 0.25 + Math.random() * 0.55,
  vy: -0.15 - Math.random() * 0.35,
  ph: Math.random() * 6.28,
}));

const butterflies = [
  { x: 240, y: 260, vx: 1.35, baseY: 250, amp: 55, ph: 0.0, col: "#FF9F1C", col2: "#FFE066" },
  { x: 1180, y: 190, vx: -1.1, baseY: 210, amp: 45, ph: 2.1, col: "#FF5C8A", col2: "#FFC2D4" },
  { x: 760, y: 340, vx: 0.95, baseY: 320, amp: 60, ph: 4.2, col: "#5CE1E6", col2: "#FFFFFF" },
];

function tickAmbient(now) {
  const t = now * 0.001;
  ambCtx.clearRect(0, 0, 1920, 1080);

  if (state.view === "dance") {
    // SUPER DISCO LASER BEAMS & SWEEPING CONCERT SPOTLIGHTS!
    const beamColors = [
      "rgba(255, 56, 152, 0.28)",
      "rgba(56, 189, 248, 0.28)",
      "rgba(250, 204, 21, 0.28)",
      "rgba(74, 222, 128, 0.26)",
      "rgba(168, 85, 247, 0.28)",
    ];
    for (let i = 0; i < 5; i++) {
      const srcX = 240 + i * 360;
      const swing = Math.sin(t * 2.6 + i * 1.3) * 420;
      ambCtx.save();
      const g = ambCtx.createLinearGradient(srcX, 0, srcX + swing, 1080);
      g.addColorStop(0, beamColors[i]);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ambCtx.fillStyle = g;
      ambCtx.beginPath();
      ambCtx.moveTo(srcX - 24, 0);
      ambCtx.lineTo(srcX + 24, 0);
      ambCtx.lineTo(srcX + swing + 210, 1080);
      ambCtx.lineTo(srcX + swing - 210, 1080);
      ambCtx.closePath();
      ambCtx.fill();
      ambCtx.restore();
    }
  } else {
    // Warm storybook sunbeams
    const grad = ambCtx.createLinearGradient(0, 0, 900, 750);
    grad.addColorStop(0, `rgba(255, 248, 195, ${0.14 + 0.04 * Math.sin(t * 0.8)})`);
    grad.addColorStop(1, "rgba(255, 248, 195, 0)");
    ambCtx.fillStyle = grad;
    ambCtx.beginPath();
    ambCtx.moveTo(0, 0);
    ambCtx.lineTo(720, 0);
    ambCtx.lineTo(1180, 1080);
    ambCtx.lineTo(140, 1080);
    ambCtx.closePath();
    ambCtx.fill();
  }

  for (const s of spores) {
    s.x += s.vx + Math.sin(t + s.ph) * 0.3;
    s.y += s.vy;
    if (s.x > 1940) s.x = -20;
    if (s.y < -20) s.y = 1100;
    const al = 0.35 + 0.35 * Math.sin(t * 2.2 + s.ph);
    ambCtx.fillStyle = state.view === "dance" ? `rgba(255, 180, 255, ${al + 0.2})` : `rgba(255, 250, 190, ${al})`;
    ambCtx.beginPath();
    ambCtx.arc(s.x, s.y, state.view === "dance" ? s.r * 1.6 : s.r, 0, Math.PI * 2);
    ambCtx.fill();
  }

  for (const b of butterflies) {
    b.x += b.vx;
    b.y = b.baseY + Math.sin(t * 1.7 + b.ph) * b.amp;
    if (b.x > 1980) b.x = -60;
    if (b.x < -60) b.x = 1980;
    const flap = 0.25 + 0.75 * Math.abs(Math.sin(t * 11.5 + b.ph));
    const dir = b.vx >= 0 ? 1 : -1;

    ambCtx.save();
    ambCtx.translate(b.x, b.y);
    ambCtx.rotate(dir * 0.18 * Math.cos(t * 1.7 + b.ph));
    ambCtx.scale(dir, 1);

    ambCtx.fillStyle = b.col;
    ambCtx.beginPath();
    ambCtx.ellipse(-6, -8 * flap, 13, 18 * flap, -0.35, 0, Math.PI * 2);
    ambCtx.fill();

    ambCtx.fillStyle = b.col2;
    ambCtx.beginPath();
    ambCtx.ellipse(6, -5 * flap, 9, 13 * flap, 0.3, 0, Math.PI * 2);
    ambCtx.fill();

    ambCtx.restore();
  }

  if (state.voicePlayingCount > 0 && !["dance", "disco", "happy", "superjump", "tickle", "yummy"].includes(state.bearPose)) {
    const bob = 1 + 0.011 * Math.sin(t * 5.2);
    document.getElementById("mishka-img").style.transform = `scale(${1 / bob}, ${bob})`;
  } else {
    document.getElementById("mishka-img").style.transform = "";
  }

  requestAnimationFrame(tickAmbient);
}
requestAnimationFrame(tickAmbient);

// --- FOREGROUND FX CANVAS (Confetti, Stars, Hearts & Floating Soap Bubbles!) ---
const fxCanvas = document.getElementById("fx-canvas");
const fxCtx = fxCanvas.getContext("2d");
const particles = [];

function spawnConfetti(cx = 1350, cy = 500, count = 85, starMix = true) {
  const colors = ["#FFCA28", "#F5304E", "#1C76FF", "#2ECC71", "#FF78D2", "#FF9F1A", "#FFF176"];
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.96 + Math.random() * Math.PI * 0.92;
    const spd = 8 + Math.random() * 23;
    particles.push({
      kind: starMix && i % 3 === 0 ? "star" : "rect",
      x: cx + (Math.random() - 0.5) * 90,
      y: cy + (Math.random() - 0.5) * 60,
      vx: Math.cos(ang) * spd + (Math.random() - 0.5) * 5,
      vy: Math.sin(ang) * spd,
      gy: 0.48,
      r: 9 + Math.random() * 12,
      col: colors[Math.floor(Math.random() * colors.length)],
      life: 1.0,
      decay: 0.013,
      rot: Math.random() * 6.28,
      vrot: (Math.random() - 0.5) * 0.25,
    });
  }
}

function spawnTrailSparkles(cx, cy, count = 3) {
  const cols = ["#FFE066", "#FFFFFF", "#67E8F9", "#FF9F1C", "#FF78D2"];
  for (let i = 0; i < count; i++) {
    particles.push({
      kind: "star",
      x: cx + (Math.random() - 0.5) * 44,
      y: cy + (Math.random() - 0.5) * 70,
      vx: -2.2 + (Math.random() - 0.5) * 2.5,
      vy: (Math.random() - 0.5) * 3.0 - 0.8,
      gy: 0.06,
      r: 7 + Math.random() * 9,
      col: cols[Math.floor(Math.random() * cols.length)],
      life: 1.0,
      decay: 0.032,
      rot: Math.random() * 6.28,
      vrot: (Math.random() - 0.5) * 0.22,
    });
  }
}

function spawnHearts(cx = 430, cy = 420, count = 16) {
  const cols = ["#FF3E5E", "#FF6B8B", "#FF99AC", "#FFCA28"];
  for (let i = 0; i < count; i++) {
    particles.push({
      kind: "heart",
      x: cx + (Math.random() - 0.5) * 140,
      y: cy + (Math.random() - 0.5) * 80,
      vx: (Math.random() - 0.5) * 4.5,
      vy: -3.8 - Math.random() * 5.2,
      gy: -0.03,
      r: 14 + Math.random() * 14,
      col: cols[Math.floor(Math.random() * cols.length)],
      life: 1.0,
      decay: 0.014,
      rot: (Math.random() - 0.5) * 0.4,
      vrot: (Math.random() - 0.5) * 0.03,
    });
  }
}

function spawnFloatingBubbles(count = 26) {
  const cols = ["#67E8F9", "#F472B6", "#FDE047", "#A78BFA", "#86EFAC"];
  for (let i = 0; i < count; i++) {
    particles.push({
      kind: "bubble",
      x: 120 + Math.random() * 1680,
      y: 980 + Math.random() * 180,
      vx: (Math.random() - 0.5) * 3.2,
      vy: -4.2 - Math.random() * 5.5,
      gy: -0.02,
      r: 18 + Math.random() * 34,
      col: cols[Math.floor(Math.random() * cols.length)],
      life: 1.0,
      decay: 0.0065,
      rot: Math.random() * 6.28,
      vrot: 0.02,
    });
  }
}

function drawStar5(c, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r * 1.25 : r * 0.52;
    if (i === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  c.closePath();
  c.fill();
}

function drawHeart(c, r) {
  c.beginPath();
  const top = -r * 0.35;
  c.moveTo(0, r * 0.75);
  c.bezierCurveTo(-r * 1.2, r * 0.1, -r * 1.1, -r * 0.85, 0, top);
  c.bezierCurveTo(r * 1.1, -r * 0.85, r * 1.2, r * 0.1, 0, r * 0.75);
  c.closePath();
  c.fill();
}

function drawBubble(c, r, col) {
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fillStyle = "rgba(255, 255, 255, 0.18)";
  c.fill();
  c.lineWidth = 3.5;
  c.strokeStyle = col;
  c.stroke();
  c.beginPath();
  c.arc(-r * 0.34, -r * 0.34, r * 0.24, 0, Math.PI * 2);
  c.fillStyle = "rgba(255, 255, 255, 0.85)";
  c.fill();
}

function tickFx() {
  fxCtx.clearRect(0, 0, 1920, 1080);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx + (p.kind === "bubble" || p.kind === "smoke" ? Math.sin(p.rot * 2) * 1.3 : 0);
    p.y += p.vy;
    p.vy += p.gy;
    p.rot += p.vrot;
    p.life -= p.decay;
    if (p.life <= 0 || p.y > 1200 || p.y < -140 || p.x < -140 || p.x > 2060) {
      particles.splice(i, 1);
      continue;
    }
    fxCtx.save();
    fxCtx.translate(p.x, p.y);
    if (p.kind !== "bubble") fxCtx.rotate(p.rot);
    fxCtx.globalAlpha = Math.min(1, p.life * 1.45);
    fxCtx.fillStyle = p.col;
    if (p.kind === "star") {
      drawStar5(fxCtx, p.r);
    } else if (p.kind === "heart") {
      drawHeart(fxCtx, p.r);
    } else if (p.kind === "bubble") {
      drawBubble(fxCtx, p.r, p.col);
    } else if (p.kind === "smoke") {
      fxCtx.beginPath();
      fxCtx.arc(0, 0, p.r * (1.5 - p.life * 0.4), 0, Math.PI * 2);
      fxCtx.fill();
    } else {
      fxCtx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2);
    }
    fxCtx.restore();
  }
  requestAnimationFrame(tickFx);
}
requestAnimationFrame(tickFx);

function triggerMagicFlash() {
  const fl = document.getElementById("magic-flash");
  fl.classList.add("boom");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => fl.classList.remove("boom"));
  });
}

// --- TIMERS & VIEWS ---
function clearTimers() {
  if (state.autoNextTimer) {
    clearTimeout(state.autoNextTimer);
    state.autoNextTimer = null;
  }
  if (state.fireworksTimer) {
    clearInterval(state.fireworksTimer);
    state.fireworksTimer = null;
  }
  if (state.danceBeatTimer) {
    clearInterval(state.danceBeatTimer);
    state.danceBeatTimer = null;
  }
  state.unlockingNow = false;
  state.findBusy = false;
  state.bubbleBusy = false;
  state.trainBusy = false;
  state.trainDeparting = false;
  clearVoiceAtmosphere();
  document.getElementById("tv-viewport").classList.remove("disco-club");
  document.getElementById("disco-ball-wrap").classList.add("hidden");
  document.getElementById("dance-orbit").classList.add("hidden");
  document.getElementById("flying-stage").innerHTML = "";
  const rStage = document.getElementById("railway-stage");
  if (rStage) rStage.classList.remove("departing");
  const pImg = document.getElementById("prize-img");
  if (pImg) pImg.style.opacity = "1";

  // Restore calm background music when leaving Disco Party!
  if (state.savedPrePartyMelodyIdx !== null && state.view === "dance") {
    const restoreIdx = state.savedPrePartyMelodyIdx;
    state.savedPrePartyMelodyIdx = null;
    setMusicTrack(restoreIdx);
  }
}

const WORLD_CARDS = [
  { key: "m", spanClass: "world-span-2", label: '<span class="c">М</span>', box: "img/item_chest.png", trophy: "img/item_malina.png", extraClass: "", toys: WORLDS.m.items },
  { key: "s", spanClass: "world-span-2", label: '<span class="c">С</span>', box: "img/item_chest.png", trophy: "img/item_samolet.png", extraClass: "", toys: WORLDS.s.items },
  { key: "sh", spanClass: "world-span-2", label: '<span class="c">Ш</span>', box: "img/item_chest.png", trophy: "img/item_sharik.png", extraClass: "", toys: WORLDS.sh.items },
  { key: "zh", spanClass: "world-span-2", label: '<span class="c">Ж</span>', box: "img/item_chest.png", trophy: "img/item_zhaba.png", extraClass: "emerald-zh", toys: WORLDS.zh.items, badgeSpark: "🌟" },
  { key: "mix", spanClass: "world-span-2", label: "🎲", box: "img/item_chest.png", trophy: "img/item_morozhenoe.png", extraClass: "gold-mix", toys: null },
  { key: "train", spanClass: "world-span-2", label: "🚂", box: "img/train_loco.png", trophy: "img/train_loco.png", extraClass: "coral-train", toys: null, badgeSpark: "⭐" },
];

function renderMainMenuTV() {
  const grid = document.getElementById("main-menu-grid");
  if (!grid) return;
  grid.innerHTML = "";
  WORLD_CARDS.forEach((wc) => {
    const isTrain = wc.key === "train";
    const arr = state.openedByWorld[wc.key] || [false, false, false, false];
    const cnt = arr.filter(Boolean).length;
    const trainCnt = Object.keys(state.trainDoneWords || {}).filter((k) => state.trainDoneWords[k]).length;
    const isCompleted = isTrain ? trainCnt >= 8 : cnt === 4;
    const div = document.createElement("div");
    div.className = `chest-slot world-card ${wc.spanClass} ${wc.extraClass}` + (isCompleted ? " opened" : "");

    let collectionHtml = "";
    if (wc.toys) {
      collectionHtml = `<div class="toy-silhouettes">${wc.toys
        .map((t, idx) => `<img class="mini-toy ${arr[idx] ? 'unlocked' : 'locked'}" src="${t.img}" alt="" />`)
        .join("")}</div>`;
    } else if (isTrain) {
      collectionHtml = `<div class="toy-silhouettes">
        <img class="mini-toy unlocked" src="img/word_mama.png" alt="" />
        <img class="mini-toy unlocked" src="img/word_papa.png" alt="" />
        <img class="mini-toy unlocked" src="img/word_myshi.png" alt="" />
        <img class="mini-toy unlocked" src="img/word_lisa.png" alt="" />
      </div>`;
    }

    const centerVisual = `<img class="slot-img" src="${isTrain ? 'img/train_loco.png' : (isCompleted ? wc.trophy : 'img/item_chest.png')}" alt="" />`;

    div.innerHTML = `
      ${isCompleted ? '<div class="slot-sunrays"></div><div class="slot-sparkles">✨</div>' : (wc.badgeSpark ? `<div class="slot-sparkles">${wc.badgeSpark}</div>` : "")}
      <div class="slot-syl">${wc.label}</div>
      ${centerVisual}
      ${collectionHtml}
    `;
    div.onclick = () => (isTrain ? openTrainMode() : loadWorld(wc.key, true));
    grid.appendChild(div);
  });
}

function switchView(v) {
  const wasDance = state.view === "dance";
  clearTimers();
  if (wasDance && v !== "dance" && state.savedPrePartyMelodyIdx !== null) {
    const restoreIdx = state.savedPrePartyMelodyIdx;
    state.savedPrePartyMelodyIdx = null;
    setMusicTrack(restoreIdx);
  }
  touchActivity();
  state.view = v;
  if (v === "main_menu") {
    setWorldBackground("img/bg_meadow.jpg");
    renderMainMenuTV();
  }
  document.getElementById("game-stage").classList.toggle("party-hidden", v === "dance");
  document.getElementById("view-main-menu").classList.toggle("active", v === "main_menu");
  document.getElementById("view-hub").classList.toggle("active", v === "hub" || v === "find_game");
  document.getElementById("view-bubbles").classList.toggle("active", v === "bubble_game");
  document.getElementById("view-train").classList.toggle("active", v === "train");
  document.getElementById("view-round").classList.toggle("active", v === "round");
  document.getElementById("view-prize").classList.toggle("active", v === "prize");
  updateBgmDucking();
  syncStatus();
}

function goMainMenu(speakPrompt = true) {
  const myToken = ++flowToken;
  stopCurrentVoice();
  switchView("main_menu");
  setBearPose("wave");
  playSfx("whoosh", 0.42);
  if (speakPrompt && state.audioUnlocked) {
    playVoice("choose_letter").then(() => {
      if (myToken === flowToken && state.view === "main_menu") setBearPose("idle");
    });
  }
}

function loadWorld(key, speakIntro = true, forceReset = false) {
  const myToken = ++flowToken;
  stopCurrentVoice();
  clearTimers();
  state.worldKey = key;
  state.roundCounter = 0;

  if (key === "mix") {
    const bgs = ["img/bg_sky_island.jpg", "img/bg_carnival.jpg", "img/bg_flower_glade.jpg", "img/bg_meadow.jpg"];
    setWorldBackground(bgs[Math.floor(Math.random() * bgs.length)]);
    if (!state.mixItems || forceReset) {
      // Pick 1 random item from EACH of the 4 worlds so all 4 container types appear together!
      const worldList = ["m", "s", "sh", "zh"];
      const picked = worldList.map((wk) => {
        const w = WORLDS[wk];
        const base = w.items[Math.floor(Math.random() * w.items.length)];
        return { ...base, boxClosed: w.boxClosed, boxOpen: w.boxOpen, crackSfx: w.crackSfx };
      });
      for (let i = picked.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [picked[i], picked[j]] = [picked[j], picked[i]];
      }
      state.mixItems = picked;
      state.openedByWorld.mix = [false, false, false, false];
    }
    state.items = state.mixItems;
  } else {
    const w = WORLDS[key];
    setWorldBackground(w.bg);
    state.items = w.items.map((it) => ({
      ...it,
      boxClosed: w.boxClosed,
      boxOpen: w.boxOpen,
      crackSfx: w.crackSfx,
    }));
    if (forceReset || !Array.isArray(state.openedByWorld[key])) {
      state.openedByWorld[key] = [false, false, false, false];
    }
  }

  state.opened = state.openedByWorld[key];
  saveProgress();
  state.activeIdx = 0;
  renderHubChests();
  setBearPose("wave");
  switchView("hub");
  playSfx("slot_pop", 0.5);

  if (speakIntro && state.started) {
    (async () => {
      if (key === "mix") {
        await playVoice("world_mix");
        if (myToken !== flowToken || state.view !== "hub") return;
        await playVoice("choose_chest");
      } else {
        await playVoice(WORLDS[key].introAudio);
        if (myToken !== flowToken || state.view !== "hub") return;
        setBearPose("hum");
        await playVoice(WORLDS[key].soundAudio);
        if (myToken !== flowToken || state.view !== "hub") return;
        setBearPose("wave");
        await playVoice(WORLDS[key].chooseAudio || "choose_chest");
      }
      if (myToken === flowToken && state.view === "hub") setBearPose("idle");
    })();
  }
}

function renderHubChests() {
  const grid = document.getElementById("chests-grid");
  grid.innerHTML = "";
  state.items.forEach((it, idx) => {
    const isOpened = state.opened[idx];
    const div = document.createElement("div");
    div.className = "chest-slot" + (isOpened ? " opened" : "");
    div.innerHTML = `
      ${isOpened ? '<div class="slot-sunrays"></div><div class="slot-sparkles">✨</div>' : ""}
      <div class="slot-syl"><span class="c">${it.c}</span><span class="v">${it.v}</span></div>
      <img class="slot-img" src="${isOpened ? it.img : itemContainerClosed(it)}" alt="" />
    `;
    div.onclick = () => openRound(idx);
    grid.appendChild(div);
  });
}

// --- MINI-GAME 1: "НАЙДИ СЛОГ ПАЛЬЧИКОМ!" (Detective Mode) ---
function renderFindCards(revealedIdx = -1) {
  const grid = document.getElementById("chests-grid");
  grid.innerHTML = "";
  state.items.forEach((it, idx) => {
    const isHit = idx === revealedIdx;
    const div = document.createElement("div");
    div.id = `find-slot-${idx}`;
    div.className = "chest-slot find-card" + (isHit ? " find-correct" : "");
    div.innerHTML = `
      ${isHit ? '<div class="slot-sunrays"></div><div class="slot-sparkles">🌟</div>' : ""}
      <div class="slot-syl"><span class="c">${it.c}</span><span class="v">${it.v}</span></div>
      ${isHit ? `<img class="slot-img" src="${it.img}" alt="" />` : ""}
    `;
    div.onclick = () => handleFindPick(idx);
    grid.appendChild(div);
  });
}

async function startFindGame(prevIdx = -1) {
  const myToken = ++flowToken;
  stopCurrentVoice();
  clearTimers();

  const candidates = [0, 1, 2, 3].filter((i) => i !== prevIdx);
  const unopenedCand = candidates.filter((i) => !state.opened[i]);
  const pool = unopenedCand.length > 0 ? unopenedCand : candidates;
  state.findTargetIdx = pool[Math.floor(Math.random() * pool.length)];
  state.findBusy = false;

  renderFindCards(-1);
  setBearPose("wave");
  switchView("find_game");
  playSfx("sparkle", 0.55);

  const targetItem = state.items[state.findTargetIdx];
  const slug = SYL_SLUG[targetItem.syl] || "ma";
  await playVoice(`find_${slug}`);
  if (myToken === flowToken && state.view === "find_game") {
    setBearPose("listen");
  }
}

async function handleFindPick(idx) {
  if (state.view !== "find_game" || state.findBusy) return;
  const myToken = ++flowToken;
  touchActivity();

  const cardEl = document.getElementById(`find-slot-${idx}`);
  if (idx === state.findTargetIdx) {
    state.findBusy = true;
    state.opened[idx] = true;
    state.openedByWorld[state.worldKey] = state.opened;
    saveProgress();

    renderFindCards(idx);
    syncStatus();
    const hitEl = document.getElementById(`find-slot-${idx}`);
    const pt = hitEl ? elemCenterToCanvas(hitEl) : { x: 1350, y: 500 };

    triggerMagicFlash();
    playSfx("magic_burst", 0.8);
    playSfx("boing", 0.55);
    spawnConfetti(pt.x, pt.y, 95, true);
    setBearPose("happy");

    await playVoice("find_win");
    if (myToken !== flowToken || state.view !== "find_game") return;

    if (state.opened.every(Boolean)) {
      await startBearVictoryDance();
    } else {
      await waitMs(700);
      if (myToken === flowToken && state.view === "find_game") {
        startFindGame(idx);
      }
    }
  } else {
    if (cardEl) {
      cardEl.classList.remove("find-wrong");
      void cardEl.offsetWidth;
      cardEl.classList.add("find-wrong");
    }
    playSfx("boop", 0.58);
    setBearPose("sad");
    await playVoice("find_retry");
    if (myToken === flowToken && state.view === "find_game") {
      setBearPose("listen");
    }
  }
}

// --- MINI-GAME 2: "🫧 ЛОПНИ МЫЛЬНЫЕ ПУЗЫРИ ГОЛОСОМ И ЛАДОШКОЙ!" ---
function renderBubbleArena() {
  const arena = document.getElementById("bubbles-arena");
  arena.innerHTML = "";
  state.items.forEach((it, idx) => {
    const popped = state.bubblePopped[idx];
    const isTarget = !popped && idx === state.bubbleTargetIdx;
    const div = document.createElement("div");
    div.id = `bubble-slot-${idx}`;
    div.className = "soap-bubble" + (popped ? " popped-prize" : (isTarget ? " target-gold" : ""));
    if (popped) {
      div.innerHTML = `<img class="popped-img" src="${it.img}" alt="" />`;
    } else {
      div.innerHTML = `<div class="bubble-syl"><span class="c">${it.c}</span><span class="v">${it.v}</span></div>`;
      div.onclick = () => popTargetBubble(idx);
    }
    arena.appendChild(div);
  });
}

async function startBubbleGame() {
  const myToken = ++flowToken;
  stopCurrentVoice();
  clearTimers();

  state.bubblePopped = [false, false, false, false];
  state.bubbleTargetIdx = Math.floor(Math.random() * 4);
  state.bubbleBusy = false;

  renderBubbleArena();
  setBearPose("happy");
  switchView("bubble_game");
  playSfx("bubble_pop", 0.72);
  spawnFloatingBubbles(22);

  await playVoice("bubble_start");
  if (myToken === flowToken && state.view === "bubble_game") {
    setBearPose("listen");
  }
}

async function popTargetBubble(clickedIdx) {
  if (state.view !== "bubble_game" || state.bubbleBusy) return;
  const idx = typeof clickedIdx === "number" && !state.bubblePopped[clickedIdx] ? clickedIdx : state.bubbleTargetIdx;
  if (state.bubblePopped[idx]) return;

  const myToken = ++flowToken;
  state.bubbleBusy = true;
  touchActivity();

  const bEl = document.getElementById(`bubble-slot-${idx}`);
  const pt = bEl ? elemCenterToCanvas(bEl) : { x: 1350, y: 500 };

  state.bubblePopped[idx] = true;
  state.opened[idx] = true;
  state.openedByWorld[state.worldKey] = state.opened;
  saveProgress();

  playSfx("bubble_pop", 0.95);
  playSfx("magic_burst", 0.65);
  spawnFloatingBubbles(16);
  spawnConfetti(pt.x, pt.y, 80, true);
  setBearPose("happy");

  // Pick next unpopped bubble if any remain!
  const remaining = [0, 1, 2, 3].filter((i) => !state.bubblePopped[i]);
  if (remaining.length > 0) {
    state.bubbleTargetIdx = remaining[Math.floor(Math.random() * remaining.length)];
  }
  renderBubbleArena();
  syncStatus();

  if (remaining.length === 0) {
    await playVoice(state.items[idx].win);
    if (myToken === flowToken && state.view === "bubble_game") {
      await startBearVictoryDance();
    }
  } else {
    await playVoice("bubble_pop_win");
    if (myToken === flowToken && state.view === "bubble_game") {
      state.bubbleBusy = false;
      setBearPose("listen");
    }
  }
}

// --- "🚂 ПАРОВОЗИК СЛОВ!" (2-Syllable Bukvar First-Word Builder & Secret Reader!) ---
const WAGON_SYL_AUDIO = {
  "МА": "wagon_ma", "ПА": "wagon_pa", "МИ": "wagon_mi", "МЫ": "wagon_my",
  "КА": "wagon_ka", "ЛУ": "wagon_lu", "МУ": "wagon_mu", "ЛИ": "wagon_li",
  "ША": "wagon_sha", "ШИ": "wagon_shi", "ЖА": "wagon_zha", "ХА": "wagon_kha",
  "СА": "wagon_sa", "СУ": "wagon_su", "СО": "wagon_so", "ЖУ": "wagon_zhu",
};

const TRAIN_WORDS = [
  { id: "mama",  word: "МАМА", s1: "МА", s2: "МА", img: "img/word_mama.png",  distractors: ["СА", "ША", "ЛУ"] },
  { id: "papa",  word: "ПАПА", s1: "ПА", s2: "ПА", img: "img/word_papa.png",  distractors: ["КА", "МА", "СО"] },
  { id: "misha", word: "МИША", s1: "МИ", s2: "ША", img: "img/word_misha.png", distractors: ["МУ", "СА", "ЖУ"] },
  { id: "myshi", word: "МЫШИ", s1: "МЫ", s2: "ШИ", img: "img/word_myshi.png", distractors: ["СО", "ЖА", "КА"] },
  { id: "kasha", word: "КАША", s1: "КА", s2: "ША", img: "img/word_kasha.png", distractors: ["ЛУ", "МИ", "СУ"] },
  { id: "luzha", word: "ЛУЖА", s1: "ЛУ", s2: "ЖА", img: "img/word_luzha.png", distractors: ["МА", "ШИ", "СА"] },
  { id: "mukha", word: "МУХА", s1: "МУ", s2: "ХА", img: "img/word_mukha.png", distractors: ["ЛИ", "ША", "СО"] },
  { id: "lisa",  word: "ЛИСА", s1: "ЛИ", s2: "СА", img: "img/word_lisa.png",  distractors: ["МУ", "ЖА", "ШИ"] },
];

function saveTrainProgress() {
  try {
    localStorage.setItem("mishka_train_v1", JSON.stringify(state.trainDoneWords));
  } catch (e) {}
}

function buildWagonInnerHtml(syl) {
  const c = syl[0] || "";
  const v = syl.slice(1) || "";
  return `
    <div class="wagon-syl"><span class="c">${c}</span><span class="v">${v}</span></div>
    <svg class="wagon-arc" viewBox="0 0 220 44">
      <path d="M 18 10 Q 110 40 202 10" />
    </svg>
    <div class="wagon-wheels"><span class="w-wheel"></span><span class="w-wheel"></span></div>
  `;
}

function rollTrainDepot(tw) {
  const dist = tw.distractors[Math.floor(Math.random() * tw.distractors.length)];
  const raw = [
    { syl: tw.s1, used: false },
    { syl: tw.s2, used: false },
    { syl: dist,  used: false },
  ];
  for (let i = raw.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [raw[i], raw[j]] = [raw[j], raw[i]];
  }
  state.trainDepot = raw;
}

function renderTrainTV() {
  const tw = TRAIN_WORDS[state.trainWordIdx] || TRAIN_WORDS[0];
  const isSecret = state.trainMode === "secret";

  // 1. Progress stars
  const starsEl = document.getElementById("station-stars");
  if (starsEl) {
    starsEl.innerHTML = TRAIN_WORDS.map((w, idx) => {
      const done = Boolean(state.trainDoneWords[w.id]);
      const cur = idx === state.trainWordIdx;
      return `<span class="st-star ${done ? 'done' : (cur ? 'current' : '')}">⭐</span>`;
    }).join("");
  }

  // 2. Cargo / Passenger Card (visible in build mode, mystery chest in secret mode until revealed!)
  const cargoCard = document.getElementById("train-cargo-card");
  const cargoImg = document.getElementById("cargo-img");
  const cargoQ = document.getElementById("cargo-qmark");
  const cargoRays = document.getElementById("cargo-sunrays");
  const hideSecretNow = isSecret && !state.trainSecretRevealed;
  if (cargoCard && cargoImg && cargoQ && cargoRays) {
    cargoCard.classList.toggle("secret-locked", hideSecretNow);
    cargoCard.classList.toggle("cargo-revealed", state.trainSecretRevealed || state.trainDeparting);
    cargoImg.src = hideSecretNow ? "img/item_chest.png" : tw.img;
    cargoQ.classList.toggle("hidden", !hideSecretNow);
    cargoRays.classList.toggle("hidden", !(state.trainSecretRevealed || state.trainDeparting));
  }

  // 3. Train Consist & 2 Track Wagon Slots
  const consist = document.getElementById("train-consist");
  const rStage = document.getElementById("railway-stage");
  if (consist) consist.classList.toggle("coupled", state.trainCoupled);
  if (rStage) rStage.classList.toggle("departing", state.trainDeparting);

  const slot0Filled = isSecret || state.trainStep >= 1;
  const slot1Filled = isSecret || state.trainStep >= 2;
  const s0El = document.getElementById("track-slot-0");
  const s1El = document.getElementById("track-slot-1");

  if (s0El) {
    s0El.className = "track-wagon " + (slot0Filled ? "filled" : "empty" + (state.trainStep === 0 ? " active-target" : ""));
    s0El.innerHTML = slot0Filled ? buildWagonInnerHtml(tw.s1) : '<span class="empty-slot-num">1</span>';
    s0El.onclick = slot0Filled ? () => speakTrainSyllable(0) : null;
  }
  if (s1El) {
    s1El.className = "track-wagon " + (slot1Filled ? "filled" : "empty" + (state.trainStep === 1 ? " active-target" : ""));
    s1El.innerHTML = slot1Filled ? buildWagonInnerHtml(tw.s2) : '<span class="empty-slot-num">2</span>';
    s1El.onclick = slot1Filled ? () => speakTrainSyllable(1) : null;
  }

  // 4. Bottom Depot vs Equalizer Pill
  const depotEl = document.getElementById("train-depot");
  const pillEl = document.getElementById("train-listen-pill");
  const showDepot = !isSecret && state.trainStep < 2;
  if (depotEl && pillEl) {
    depotEl.classList.toggle("hidden", !showDepot);
    pillEl.classList.toggle("hidden", showDepot || state.trainDeparting);
    if (showDepot) {
      depotEl.innerHTML = "";
      state.trainDepot.forEach((dw, idx) => {
        const d = document.createElement("div");
        d.id = `depot-wagon-${idx}`;
        d.className = "depot-wagon" + (dw.used ? " used" : "");
        d.innerHTML = buildWagonInnerHtml(dw.syl);
        d.onclick = () => handleTrainDepotPick(idx);
        depotEl.appendChild(d);
      });
    }
  }
}

async function openTrainMode() {
  const myToken = ++flowToken;
  stopCurrentVoice();
  clearTimers();
  state.trainMode = "build";

  // Pick first unfinished word if available
  const firstPending = TRAIN_WORDS.findIndex((w) => !state.trainDoneWords[w.id]);
  state.trainWordIdx = firstPending !== -1 ? firstPending : 0;

  setWorldBackground("img/bg_railway.jpg");
  setupTrainWordState(state.trainWordIdx);
  setBearPose("conductor");
  switchView("train");
  playSfx("train_whistle", 0.72);

  if (state.audioUnlocked) {
    await playVoice("train_welcome");
    if (myToken !== flowToken || state.view !== "train") return;
    const tw = TRAIN_WORDS[state.trainWordIdx];
    await playVoice(`train_ask1_${tw.id}`);
    if (myToken === flowToken && state.view === "train") setBearPose("conductor");
  }
}

function setupTrainWordState(idx) {
  state.trainWordIdx = ((idx % TRAIN_WORDS.length) + TRAIN_WORDS.length) % TRAIN_WORDS.length;
  const tw = TRAIN_WORDS[state.trainWordIdx];
  state.trainBusy = false;
  state.trainDeparting = false;
  state.trainSecretRevealed = false;
  if (state.trainMode === "secret") {
    state.trainStep = 2;
    state.trainCoupled = false;
    state.trainDepot = [];
  } else {
    state.trainStep = 0;
    state.trainCoupled = false;
    rollTrainDepot(tw);
  }
  renderTrainTV();
}

async function loadTrainWord(idx, speakPrompt = true) {
  if (state.view !== "train") return;
  const myToken = ++flowToken;
  stopCurrentVoice();
  setupTrainWordState(idx);
  setBearPose("conductor");
  playSfx("slot_pop", 0.55);
  syncStatus();

  if (speakPrompt && state.audioUnlocked) {
    const tw = TRAIN_WORDS[state.trainWordIdx];
    if (state.trainMode === "secret") {
      await playVoice("train_secret_intro");
    } else {
      await playVoice(`train_ask1_${tw.id}`);
    }
    if (myToken === flowToken && state.view === "train") {
      setBearPose(state.trainMode === "secret" ? "listen" : "conductor");
    }
  }
}

async function setTrainSubMode(mode) {
  if (state.view !== "train") return;
  state.trainMode = mode === "secret" ? "secret" : "build";
  await loadTrainWord(state.trainWordIdx, true);
}

async function speakTrainSyllable(slotIdx) {
  if (state.view !== "train" || state.trainDeparting) return;
  const tw = TRAIN_WORDS[state.trainWordIdx];
  const syl = slotIdx === 0 ? tw.s1 : tw.s2;
  const el = document.getElementById(`track-slot-${slotIdx}`);
  if (el) {
    el.classList.add("lit-reading");
    const pt = elemCenterToCanvas(el);
    spawnTrailSparkles(pt.x, pt.y, 14);
  }
  const vKey = WAGON_SYL_AUDIO[syl];
  if (vKey) await playVoice(vKey);
  if (el) el.classList.remove("lit-reading");
}

async function coupleTrainWagons(speakReadPrompt = true, tokenOverride = null) {
  if (state.view !== "train") return;
  const myToken = tokenOverride !== null ? tokenOverride : ++flowToken;
  const tw = TRAIN_WORDS[state.trainWordIdx];
  const s0El = document.getElementById("track-slot-0");
  const s1El = document.getElementById("track-slot-1");

  // Beat 1: Light & voice Wagon 1
  if (s0El) s0El.classList.add("lit-reading");
  await playVoice(WAGON_SYL_AUDIO[tw.s1]);
  if (s0El) s0El.classList.remove("lit-reading");
  if (myToken !== flowToken || state.view !== "train") return;

  await waitMs(120);

  // Beat 2: Light & voice Wagon 2
  if (s1El) s1El.classList.add("lit-reading");
  await playVoice(WAGON_SYL_AUDIO[tw.s2]);
  if (s1El) s1El.classList.remove("lit-reading");
  if (myToken !== flowToken || state.view !== "train") return;

  // Beat 3: MAGNETIC SLAM COUPLING + SPARKS!
  state.trainCoupled = true;
  renderTrainTV();
  syncStatus();
  playSfx("wagon_couple", 0.95);
  const gapEl = document.getElementById("wagon-gap");
  const pt = gapEl ? elemCenterToCanvas(gapEl) : { x: 1360, y: 520 };
  spawnConfetti(pt.x, pt.y, 48, true);

  if (speakReadPrompt) {
    setBearPose("listen");
    await playVoice("train_read_whole");
  }
}

async function handleTrainDepotPick(depotIdx) {
  if (state.view !== "train" || state.trainMode !== "build" || state.trainBusy || state.trainStep >= 2) return;
  const dw = state.trainDepot[depotIdx];
  if (!dw || dw.used) return;

  const tw = TRAIN_WORDS[state.trainWordIdx];
  const neededSyl = state.trainStep === 0 ? tw.s1 : tw.s2;
  const myToken = ++flowToken;
  state.trainBusy = true;
  touchActivity();
  stopCurrentVoice();

  const dEl = document.getElementById(`depot-wagon-${depotIdx}`);

  if (dw.syl !== neededSyl) {
    // Stress-free learning feedback: wiggle wagon & speak what syllable is actually on it!
    playSfx("wagon_boing", 0.85);
    if (dEl) {
      dEl.classList.remove("wagon-wrong");
      void dEl.offsetWidth;
      dEl.classList.add("wagon-wrong");
    }
    await playVoice(WAGON_SYL_AUDIO[dw.syl]);
    if (myToken !== flowToken || state.view !== "train") return;
    await playVoice("train_wrong_wagon");
    state.trainBusy = false;
    syncStatus();
    return;
  }

  // CORRECT WAGON PICKED! Couple onto the train track!
  dw.used = true;
  state.trainStep += 1;
  playSfx("wagon_couple", 0.92);
  renderTrainTV();
  syncStatus();

  const targetSlotEl = document.getElementById(`track-slot-${state.trainStep - 1}`);
  if (targetSlotEl) {
    targetSlotEl.classList.add("lit-reading");
    const pt = elemCenterToCanvas(targetSlotEl);
    spawnConfetti(pt.x, pt.y, 42, true);
  }
  setBearPose("happy");
  await playVoice(WAGON_SYL_AUDIO[dw.syl]);
  if (targetSlotEl) targetSlotEl.classList.remove("lit-reading");
  if (myToken !== flowToken || state.view !== "train") return;

  if (state.trainStep === 1) {
    state.trainBusy = false;
    setBearPose("conductor");
    syncStatus();
    await playVoice(`train_ask2_${tw.id}`);
  } else if (state.trainStep === 2) {
    await waitMs(220);
    await coupleTrainWagons(true, myToken);
    if (myToken === flowToken && state.view === "train") {
      state.trainBusy = false;
      syncStatus();
    }
  }
}

async function departTrainWord() {
  if (state.view !== "train" || state.trainDeparting) return;
  const myToken = ++flowToken;
  const tw = TRAIN_WORDS[state.trainWordIdx];
  stopCurrentVoice();
  state.trainBusy = true;
  state.trainCoupled = true;
  state.trainSecretRevealed = true;
  state.trainDeparting = true;
  state.trainDoneWords[tw.id] = true;
  saveTrainProgress();

  triggerMagicFlash();
  renderTrainTV();
  syncStatus();

  playSfx("train_whistle", 0.9);
  playSfx("train_chug", 0.88);
  setBearPose("happy");

  const cargoEl = document.getElementById("train-cargo-card");
  const pt = cargoEl ? elemCenterToCanvas(cargoEl) : { x: 1450, y: 260 };
  spawnConfetti(pt.x, pt.y, 110, true);
  if (tw.id === "mama" || tw.id === "papa") {
    spawnHearts(pt.x, pt.y, 26);
  }

  await playVoice(`train_win_${tw.id}`);
  if (myToken !== flowToken || state.view !== "train") return;

  await waitMs(650);
  if (myToken !== flowToken || state.view !== "train") return;

  // Advance to the next word automatically!
  const nextPending = TRAIN_WORDS.findIndex((w, i) => i > state.trainWordIdx && !state.trainDoneWords[w.id]);
  const nextIdx = nextPending !== -1 ? nextPending : (state.trainWordIdx + 1) % TRAIN_WORDS.length;
  await loadTrainWord(nextIdx, true);
}

// --- LIVE PUPPET REACTIONS ("ОЖИВИТЬ МИШКУ") ---
async function triggerPuppet(kind) {
  touchActivity();
  const prevBearPose = ["round", "find_game", "bubble_game"].includes(state.view)
    ? "listen"
    : (state.view === "train" ? "conductor" : "idle");
  const myToken = ++flowToken;
  stopCurrentVoice();

  if (kind === "tickle") {
    setBearPose("tickle");
    playSfx("boing", 0.55);
    spawnHearts(420, 440, 14);
    spawnConfetti(420, 480, 35, true);
    await playVoice("tickle_laugh");
  } else if (kind === "bubbles") {
    setBearPose("happy");
    playSfx("bubble_pop", 0.85);
    spawnFloatingBubbles(32);
    await waitMs(1800);
  } else if (kind === "jump") {
    setBearPose("superjump");
    playSfx("boing", 0.72);
    spawnConfetti(440, 520, 50, true);
    setTimeout(() => { if (myToken === flowToken) playSfx("boing", 0.72); }, 950);
    setTimeout(() => { if (myToken === flowToken) playSfx("boing", 0.82); }, 1900);
    await playVoice("jump_game");
  } else if (kind === "fist" || kind === "five_dad") {
    setBearPose("happy");
    playSfx("magic_burst", 0.65);
    spawnConfetti(450, 420, 55, true);
    await playVoice("high_five_dad");
  } else if (kind === "five_mom") {
    setBearPose("happy");
    playSfx("magic_burst", 0.65);
    spawnHearts(450, 420, 16);
    spawnConfetti(450, 420, 45, true);
    await playVoice("high_five_mom");
  } else {
    setBearPose("wave");
    playSfx("sparkle", 0.5);
    spawnConfetti(430, 430, 30, true);
    await playVoice("hey_wave");
  }

  if (myToken === flowToken && state.view !== "dance") {
    setBearPose(prevBearPose);
  }
}

// --- ANIMATE BUKVAR SUN-BALL ALONG QUADRATIC ARC ---
function animateReadingBall(durMs = 1180) {
  return new Promise((resolve) => {
    const path = document.getElementById("arc-path");
    const ball = document.getElementById("arc-ball");
    const halo = document.getElementById("arc-halo");
    const mergedC = document.getElementById("merged-c");
    const mergedV = document.getElementById("merged-v");
    const totalLen = 286;
    path.style.strokeDasharray = `${totalLen}`;
    path.style.strokeDashoffset = `${totalLen}`;

    mergedC.classList.add("reading-lit");
    mergedV.classList.remove("reading-lit");

    const t0 = performance.now();
    function step(now) {
      const u = Math.min(1, (now - t0) / durMs);
      const ease = 0.5 - 0.5 * Math.cos(Math.PI * u);
      path.style.strokeDashoffset = `${totalLen * (1 - ease)}`;

      const x = (1 - ease) * (1 - ease) * 28 + 2 * (1 - ease) * ease * 160 + ease * ease * 292;
      const y = (1 - ease) * (1 - ease) * 14 + 2 * (1 - ease) * ease * 54 + ease * ease * 14;
      ball.setAttribute("cx", x.toFixed(1));
      ball.setAttribute("cy", y.toFixed(1));
      halo.setAttribute("cx", x.toFixed(1));
      halo.setAttribute("cy", y.toFixed(1));

      if (u < 0.52) {
        mergedC.classList.add("reading-lit");
        mergedV.classList.remove("reading-lit");
      } else {
        mergedC.classList.remove("reading-lit");
        mergedV.classList.add("reading-lit");
      }

      if (u < 1) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          mergedC.classList.remove("reading-lit");
          mergedV.classList.remove("reading-lit");
          resolve();
        }, 220);
      }
    }
    requestAnimationFrame(step);
  });
}

// --- DELIBERATE 3-BEAT SYLLABLE FUSION SCENE ---
async function openRound(idx) {
  const myToken = ++flowToken;
  state.activeIdx = idx;
  state.roundCounter++;
  const it = state.items[idx];

  const cycleModes = ["normal", "giant", "whisper", "normal"];
  state.roundVoiceMode = cycleModes[(state.roundCounter - 1) % cycleModes.length];

  document.getElementById("tile-cons-txt").textContent = it.c;
  document.getElementById("tile-vow-txt").textContent = it.v;
  document.getElementById("merged-c").textContent = it.c;
  document.getElementById("merged-v").textContent = it.v;
  document.getElementById("active-chest").src = itemContainerClosed(it);

  switchView("round");
  playSfx("slot_pop", 0.55);

  await runFusionDemo(it, myToken, state.roundVoiceMode);
}

async function speakPromptWithMode(mode, token) {
  if (token !== flowToken || state.view !== "round") return;
  state.roundVoiceMode = mode;
  syncStatus();

  const vp = document.getElementById("tv-viewport");
  const sylCard = document.getElementById("syllable-card");
  const wavePill = document.getElementById("listen-wave-pill");
  const activeChest = document.getElementById("active-chest");
  const chestAura = document.getElementById("chest-aura");

  clearVoiceAtmosphere();
  if (mode === "giant") {
    vp.classList.add("giant-stomp");
    sylCard.classList.add("giant-mode");
    playSfx("rumble", 0.36);
    setBearPose("giant");
    await playVoice("govori_giant");
  } else if (mode === "whisper") {
    vp.classList.add("whisper-mode");
    sylCard.classList.add("whisper-mode");
    playSfx("sparkle", 0.35);
    setBearPose("whisper");
    await playVoice("govori_whisper");
  } else {
    setBearPose("wave");
    await playVoice("govori");
  }

  if (token === flowToken && state.view === "round") {
    playSfx("govori_cue", mode === "whisper" ? 0.38 : 0.6);
    setBearPose("listen");
    wavePill.classList.add("your-turn");
    sylCard.classList.add("waiting-pulse");
    activeChest.classList.add("waiting-shake");
    chestAura.classList.remove("hidden");
  }
}

async function runFusionDemo(it, token = flowToken, promptMode = "normal") {
  if (token !== flowToken) return;

  const runTrack = document.getElementById("run-track");
  const tileCons = document.getElementById("tile-cons");
  const tileVow = document.getElementById("tile-vow");
  const consRings = document.getElementById("cons-rings");
  const stones = Array.from(document.querySelectorAll("#magic-bridge .bridge-stone"));
  const mergedRow = document.getElementById("merged-row");
  const sylCard = document.getElementById("syllable-card");
  const activeChest = document.getElementById("active-chest");
  const chestAura = document.getElementById("chest-aura");
  const wavePill = document.getElementById("listen-wave-pill");

  clearVoiceAtmosphere();
  wavePill.classList.remove("your-turn");
  sylCard.classList.remove("waiting-pulse");
  activeChest.classList.remove("waiting-shake", "drumroll-shake");
  chestAura.classList.add("hidden");
  stones.forEach((s) => s.classList.remove("lit"));

  tileCons.style.transition = "none";
  tileVow.style.transition = "none";
  tileCons.style.transform = "translateX(0) scale(0.86)";
  tileVow.style.transform = "translateX(0) scale(0.86)";
  tileCons.classList.remove("stretching");
  consRings.classList.add("hidden");

  runTrack.classList.remove("hidden");
  mergedRow.classList.add("hidden");

  requestAnimationFrame(() => {
    tileCons.style.transition = "transform 0.34s cubic-bezier(0.34, 1.56, 0.64, 1)";
    tileVow.style.transition = "transform 0.34s cubic-bezier(0.34, 1.56, 0.64, 1)";
    tileCons.style.transform = "translateX(0) scale(1)";
    tileVow.style.transform = "translateX(0) scale(1)";
  });
  await waitMs(350);
  if (token !== flowToken || state.view !== "round") return;

  // BEAT 1: Stepping-stone bridge lights up 1->5 while pure phoneme plays!
  setBearPose("hum");
  tileCons.classList.add("stretching");
  consRings.classList.remove("hidden");

  let consVoiceDone = Promise.resolve();
  if (state.worldKey !== "mix" && CONS_SOUND[it.c]) {
    consVoiceDone = playVoice(CONS_SOUND[it.c]);
  }

  for (let i = 0; i < stones.length; i++) {
    if (token !== flowToken || state.view !== "round") return;
    stones[i].classList.add("lit");
    playSfx(i === stones.length - 1 ? "tick_hi" : "tick", 0.38);
    if (i === stones.length - 1) {
      tileVow.style.transition = "transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)";
      tileVow.style.transform = "translateX(-0.8cqw) scale(1.06) rotate(-3deg)";
    }
    await waitMs(220);
  }
  await consVoiceDone;
  if (token !== flowToken || state.view !== "round") return;

  // BEAT 2: Unhurried 1150ms magnetic glide with golden star trail & hug squash!
  const glideMs = 1150;
  tileCons.style.transition = `transform ${glideMs}ms cubic-bezier(0.38, 0.05, 0.55, 1)`;
  tileVow.style.transition = `transform ${glideMs}ms cubic-bezier(0.38, 0.05, 0.55, 1)`;

  let blendPromise = Promise.resolve();
  if (state.worldKey !== "mix") {
    setTimeout(() => {
      if (token === flowToken && state.view === "round") {
        blendPromise = playVoice(it.blend);
      }
    }, 360);
  } else {
    playSfx("run_steps", 0.45);
  }

  requestAnimationFrame(() => {
    tileCons.style.transform = "translateX(12.5cqw) rotate(3deg) scale(1.06)";
    tileVow.style.transform = "translateX(-2.5cqw) rotate(-3deg) scale(1.05)";
  });

  const tStart = performance.now();
  await new Promise((resolve) => {
    let frame = 0;
    function trailLoop(now) {
      if (token !== flowToken || state.view !== "round") return resolve();
      frame++;
      if (frame % 2 === 0) {
        const pt = elemCenterToCanvas(tileCons);
        spawnTrailSparkles(pt.x - 45, pt.y, 2);
      }
      if (now - tStart < glideMs) requestAnimationFrame(trailLoop);
      else resolve();
    }
    requestAnimationFrame(trailLoop);
  });
  if (token !== flowToken || state.view !== "round") return;

  consRings.classList.add("hidden");
  tileCons.classList.remove("stretching");
  tileCons.style.transition = "transform 0.18s cubic-bezier(0.34, 1.65, 0.64, 1)";
  tileVow.style.transition = "transform 0.18s cubic-bezier(0.34, 1.65, 0.64, 1)";
  tileCons.style.transform = "translateX(12.8cqw) scale(1.16, 0.88)";
  tileVow.style.transform = "translateX(-2.8cqw) scale(1.16, 0.88)";

  const meetPt = elemCenterToCanvas(document.getElementById("magic-bridge"));
  playSfx("boing", 0.48);
  playSfx("sparkle", 0.55);
  spawnConfetti(meetPt.x + 80, meetPt.y, 45, true);

  await waitMs(230);
  if (token !== flowToken || state.view !== "round") return;

  // BEAT 3: Unified Bukvar Card + Smooth Sun-Ball Roll!
  runTrack.classList.add("hidden");
  mergedRow.classList.remove("hidden");
  setBearPose("idle");

  await Promise.all([animateReadingBall(1180), blendPromise]);
  if (token !== flowToken || state.view !== "round") return;

  if (state.worldKey === "mix") {
    await playVoice("try_self");
    if (token === flowToken && state.view === "round") {
      playSfx("govori_cue", 0.58);
      setBearPose("listen");
      wavePill.classList.add("your-turn");
      sylCard.classList.add("waiting-pulse");
      activeChest.classList.add("waiting-shake");
      chestAura.classList.remove("hidden");
    }
  } else {
    await speakPromptWithMode(promptMode, token);
  }
}

async function triggerSadWrong() {
  if (state.view !== "round" || state.unlockingNow) return;
  const myToken = ++flowToken;
  clearVoiceAtmosphere();
  const chest = document.getElementById("active-chest");
  document.getElementById("listen-wave-pill").classList.remove("your-turn");
  document.getElementById("chest-aura").classList.add("hidden");
  chest.classList.remove("waiting-shake", "sneeze");
  void chest.offsetWidth;
  chest.classList.add("sneeze");

  setBearPose("sad");
  playSfx("boop", 0.58);
  await Promise.all([
    playVoice("oops_sad"),
    waitMs(3200),
  ]);

  if (myToken === flowToken && state.view === "round") {
    await runFusionDemo(state.items[state.activeIdx], myToken, "normal");
  }
}

// --- INTERACTIVE PAYOFF: FEED MISHKA / HOPPING FROG / BUZZING BEETLE / FLYING TOY ---
async function playPrizePayoff(it, token = flowToken) {
  if (token !== flowToken || state.view !== "prize") return;

  const flyingStage = document.getElementById("flying-stage");
  const prizeImg = document.getElementById("prize-img");
  const vpRect = document.getElementById("tv-viewport").getBoundingClientRect();
  const pRect = prizeImg.getBoundingClientRect();

  const startX = vpRect.width ? ((pRect.left + pRect.width * 0.5 - vpRect.left) / vpRect.width) * 100 : 76;
  const startY = vpRect.height ? ((pRect.top + pRect.height * 0.5 - vpRect.top) / vpRect.height) * 100 : 48;

  const flyer = document.createElement("img");
  flyer.src = it.img;
  flyer.className = "flying-item";
  flyer.style.left = `${startX}%`;
  flyer.style.top = `${startY}%`;
  flyingStage.innerHTML = "";
  flyingStage.appendChild(flyer);
  prizeImg.style.opacity = "0.18";

  if (it.payoff === "feed") {
    playSfx("whoosh", 0.55);
    const dur = 920;
    const t0 = performance.now();
    await new Promise((resolve) => {
      function step(now) {
        if (token !== flowToken) return resolve();
        const u = Math.min(1, (now - t0) / dur);
        const e = 0.5 - 0.5 * Math.cos(Math.PI * u);
        const x = (1 - e) * (1 - e) * startX + 2 * (1 - e) * e * 48 + e * e * 23.0;
        const y = (1 - e) * (1 - e) * startY + 2 * (1 - e) * e * 16 + e * e * 43.0;
        const sc = u < 0.8 ? 1.15 : 1.15 * (1 - (u - 0.8) * 3.5);
        flyer.style.left = `${x.toFixed(2)}%`;
        flyer.style.top = `${y.toFixed(2)}%`;
        flyer.style.transform = `translate(-50%, -50%) scale(${Math.max(0.15, sc).toFixed(2)}) rotate(${(-e * 25).toFixed(1)}deg)`;
        if (Math.random() < 0.55) spawnTrailSparkles((x / 100) * 1920, (y / 100) * 1080, 1);
        if (u < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
    if (token !== flowToken) return;

    flyer.remove();
    prizeImg.style.opacity = "1";
    playSfx("yummy_chomp", 0.88);
    setBearPose("yummy");
    spawnHearts(440, 400, 18);
    await playVoice("bear_yummy");
    if (token === flowToken && state.view === "prize") setBearPose("happy");
  } else if (it.payoff === "hop") {
    // 4 energetic cartoon frog/giraffe BOING hops across the meadow!
    setBearPose("superjump");
    for (let h = 0; h < 3; h++) {
      setTimeout(() => { if (token === flowToken) playSfx("boing", 0.68); }, h * 460);
    }
    const dur = 1550;
    const t0 = performance.now();
    await new Promise((resolve) => {
      function step(now) {
        if (token !== flowToken) return resolve();
        const u = Math.min(1, (now - t0) / dur);
        const x = startX - Math.sin(Math.PI * u) * 46;
        const bounce = Math.abs(Math.sin(Math.PI * 3 * u));
        const y = startY + 12 - bounce * 34;
        const sy = 0.86 + bounce * 0.32;
        const sx = 1.14 - bounce * 0.16;
        flyer.style.left = `${x.toFixed(2)}%`;
        flyer.style.top = `${y.toFixed(2)}%`;
        flyer.style.transform = `translate(-50%, -50%) scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`;
        if (Math.random() < 0.45) spawnTrailSparkles((x / 100) * 1920, (y / 100) * 1080, 2);
        if (u < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
    flyer.remove();
    prizeImg.style.opacity = "1";
    if (token === flowToken && state.view === "prize") setBearPose("happy");
  } else if (it.payoff === "buzz") {
    // Buzzing figure-8 flight of the Beetle across the glade!
    playSfx("whoosh", 0.65);
    setBearPose("happy");
    const dur = 1600;
    const t0 = performance.now();
    await new Promise((resolve) => {
      function step(now) {
        if (token !== flowToken) return resolve();
        const u = Math.min(1, (now - t0) / dur);
        const x = 52 + Math.cos(Math.PI * 2 * u - 0.5) * 28;
        const y = 44 + Math.sin(Math.PI * 4 * u) * 18;
        const rot = Math.sin(u * 45) * 14;
        flyer.style.left = `${x.toFixed(2)}%`;
        flyer.style.top = `${y.toFixed(2)}%`;
        flyer.style.transform = `translate(-50%, -50%) scale(1.22) rotate(${rot.toFixed(1)}deg)`;
        spawnTrailSparkles((x / 100) * 1920, (y / 100) * 1080, 2);
        if (u < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
    flyer.remove();
    prizeImg.style.opacity = "1";
  } else {
    playSfx("whoosh", 0.72);
    playSfx("boing", 0.5);
    setBearPose("happy");
    const flyVoicePromise = playVoice(it.payoff === "fly_m" ? "toy_fly_m" : "toy_fly");

    const dur = 1550;
    const t0 = performance.now();
    await new Promise((resolve) => {
      function step(now) {
        if (token !== flowToken) return resolve();
        const u = Math.min(1, (now - t0) / dur);
        const x = startX - Math.sin(Math.PI * u) * 56;
        const y = startY - Math.sin(Math.PI * u) * 34 - Math.sin(Math.PI * 2 * u) * 8;
        const rot = Math.sin(Math.PI * 2 * u) * 22;
        const sc = 1 + 0.32 * Math.sin(Math.PI * u);
        flyer.style.left = `${x.toFixed(2)}%`;
        flyer.style.top = `${y.toFixed(2)}%`;
        flyer.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(2)}) rotate(${rot.toFixed(1)}deg)`;
        spawnTrailSparkles((x / 100) * 1920, (y / 100) * 1080, 2);
        if (u < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
    flyer.remove();
    prizeImg.style.opacity = "1";
    await flyVoicePromise;
  }
}

// --- DRAMATIC SURPRISE OPENING + PAYOFF ---
async function unlockCurrentChest() {
  if (state.view !== "round" || state.unlockingNow) return;
  const myToken = ++flowToken;
  state.unlockingNow = true;
  clearVoiceAtmosphere();
  const idx = state.activeIdx;
  const it = state.items[idx];

  const activeChest = document.getElementById("active-chest");
  activeChest.classList.remove("waiting-shake");
  activeChest.classList.add("drumroll-shake");
  document.getElementById("chest-aura").classList.remove("hidden");
  playSfx(itemCrackSfx(it), 0.78);
  await waitMs(640);
  if (myToken !== flowToken) return;

  state.opened[idx] = true;
  state.openedByWorld[state.worldKey] = state.opened;
  saveProgress();

  triggerMagicFlash();
  setBearPose("happy");
  playSfx("magic_burst", 0.82);
  playSfx("boing", 0.55);
  spawnConfetti(1420, 470, 105, true);

  document.getElementById("prize-c").textContent = it.c;
  document.getElementById("prize-v").textContent = it.v;
  document.getElementById("open-chest-base").src = itemContainerOpen(it);
  document.getElementById("prize-img").src = it.img;

  switchView("prize");
  await playVoice(it.win);
  if (myToken !== flowToken || state.view !== "prize") return;

  await playPrizePayoff(it, myToken);
  if (myToken !== flowToken || state.view !== "prize") return;

  const allDone = state.opened.every(Boolean);
  if (allDone && state.view === "prize") {
    await startBearVictoryDance();
  } else if (state.view === "prize") {
    state.autoNextTimer = setTimeout(() => {
      playSfx("whoosh", 0.45);
      goBackToHub();
    }, 1200);
  }
}

// --- SUPER DISCO CLUB PARTY WITH DJ MISHKA, MIRROR BALL & BANGER TRACKS! ---
async function startBearVictoryDance(explicitTrackIdx = null) {
  const myToken = ++flowToken;

  // Save exploration melody so we restore it when leaving the party, and blast a Disco Banger!
  const prevMelody = state.savedPrePartyMelodyIdx !== null ? state.savedPrePartyMelodyIdx : state.melodyIdx;
  switchView("dance");
  state.savedPrePartyMelodyIdx = prevMelody;

  let partyTrack = explicitTrackIdx;
  if (typeof partyTrack !== "number") {
    partyTrack = state.partyToggleIdx;
    state.partyToggleIdx = state.partyToggleIdx === 2 ? 3 : 2; // Alternate Диско-Хит 🔥 & Буги-Драйв 🎸!
  }
  setMusicTrack(partyTrack);

  document.getElementById("tv-viewport").classList.add("disco-club");
  document.getElementById("disco-ball-wrap").classList.remove("hidden");
  setBearPose("disco");

  const orbit = document.getElementById("dance-orbit");
  orbit.innerHTML = state.items
    .map((it) => `<img class="orbit-treat" src="${it.img}" alt="" />`)
    .join("");
  orbit.classList.remove("hidden");

  // Smooth beat-synced choreography: DJ Mishka grooves smoothly and changes move every 4 beats!
  const body = document.getElementById("mishka-body");
  const bearImg = document.getElementById("mishka-img");
  state.danceFlip = 1;
  state.danceMoveStep = 0;
  state.danceBeatTimer = setInterval(() => {
    state.danceMoveStep++;
    if (state.danceMoveStep % 2 === 0) state.danceFlip *= -1;
    bearImg.src = (Math.floor(state.danceMoveStep / 4) % 2 === 1) ? bearSpriteUrl("dance") : bearSpriteUrl("disco");
    body.style.transform = `scaleX(${state.danceFlip}) translateY(-2.8cqh) rotate(${state.danceFlip * 3.5}deg)`;
    setTimeout(() => {
      if (state.view === "dance") {
        body.style.transform = `scaleX(${state.danceFlip}) translateY(0) rotate(0deg)`;
      }
    }, 240);
  }, 520);

  playSfx("victory_fanfare", 0.85);
  playSfx("firework", 0.65);
  spawnConfetti(580, 420, 115, true);
  spawnConfetti(1340, 420, 115, true);
  spawnFloatingBubbles(18);

  state.fireworksTimer = setInterval(() => {
    playSfx("firework", 0.42);
    spawnConfetti(320 + Math.random() * 1280, 180 + Math.random() * 380, 60, true);
    if (Math.random() < 0.5) spawnFloatingBubbles(8);
  }, 1450);

  await playVoice("disco_hype");
  if (myToken !== flowToken) return;
}

function goBackToHub() {
  ++flowToken;
  stopCurrentVoice();
  renderHubChests();
  switchView("hub");
  setBearPose("idle");
  playSfx("slot_pop", 0.45);
}

// --- STARTUP & BROWSER AUTOPLAY UNLOCK ---
let sharedAudioCtx = null;

function unlockAudioGesture() {
  if (!sharedAudioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) sharedAudioCtx = new AC();
  }
  if (sharedAudioCtx && sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }

  const wasUnlocked = state.audioUnlocked;
  state.started = true;
  state.audioUnlocked = true;
  touchActivity();
  document.getElementById("start-overlay").classList.add("hidden");

  const track = MELODIES[state.melodyIdx];
  if (track && track.src) {
    if (!bgmAudio.src) bgmAudio.src = track.src;
    updateBgmDucking();
    if (bgmAudio.paused) bgmAudio.play().catch(() => {});
  }

  if (!wasUnlocked) {
    const myToken = ++flowToken;
    setBearPose("wave");
    playSfx("magic_burst", 0.6);
    spawnConfetti(960, 500, 70, true);
    if (state.view === "main_menu") {
      playVoice("welcome").then(() => {
        if (myToken === flowToken && state.view === "main_menu") {
          return playVoice("choose_letter");
        }
      }).then(() => {
        if (myToken === flowToken && state.view === "main_menu") {
          setBearPose("idle");
        }
      });
    }
  }
}

function tryAutoUnlockFromRemote() {
  if (state.audioUnlocked) {
    const track = MELODIES[state.melodyIdx];
    if (track && track.src && bgmAudio.paused) {
      bgmAudio.play().catch(() => {});
    }
    return;
  }
  const track = MELODIES[state.melodyIdx];
  if (track && track.src) {
    bgmAudio.src = track.src;
    updateBgmDucking();
    bgmAudio.play().then(() => {
      state.started = true;
      state.audioUnlocked = true;
      document.getElementById("start-overlay").classList.add("hidden");
    }).catch(() => {
      document.getElementById("start-overlay").classList.remove("hidden");
    });
  }
}

document.getElementById("start-overlay").addEventListener("pointerdown", () => unlockAudioGesture());
window.addEventListener("pointerdown", () => {
  touchActivity();
  if (!state.audioUnlocked) unlockAudioGesture();
});
window.addEventListener("keydown", () => {
  touchActivity();
  if (!state.audioUnlocked) unlockAudioGesture();
});

window.addEventListener("message", (ev) => {
  if (ev.data && ev.data.type === "dad_cmd") {
    handleRemoteCmd(ev.data.action, ev.data.payload || {});
  }
});

function syncStatus() {
  const curItem = state.items[state.activeIdx] || state.items[0] || { syl: "ЖА", word: "ЖАБА", img: "img/item_zhaba.png", payoff: "hop", boxClosed: "img/item_chest.png" };
  const findItem = state.items[state.findTargetIdx] || curItem;
  const bubbleItem = state.items[state.bubbleTargetIdx] || curItem;
  fetch("/api/status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      world: state.worldKey,
      activeIdx: state.activeIdx,
      syllable: curItem.syl,
      word: curItem.word,
      img: curItem.img,
      payoff: curItem.payoff || "fly_f",
      voiceMode: state.roundVoiceMode || "normal",
      findTargetIdx: state.findTargetIdx,
      findTargetSyl: findItem ? findItem.syl : "ЖА",
      bubbleTargetIdx: state.bubbleTargetIdx,
      bubbleTargetSyl: bubbleItem ? bubbleItem.syl : "ЖА",
      bubbleTargetWord: bubbleItem ? bubbleItem.word : "ЖАБА",
      bubblePopped: state.bubblePopped,
      phase: state.view,
      bearSkin: state.bearSkin,
      trainMode: state.trainMode,
      trainWordIdx: state.trainWordIdx,
      trainWord: (TRAIN_WORDS[state.trainWordIdx] || TRAIN_WORDS[0]).word,
      trainS1: (TRAIN_WORDS[state.trainWordIdx] || TRAIN_WORDS[0]).s1,
      trainS2: (TRAIN_WORDS[state.trainWordIdx] || TRAIN_WORDS[0]).s2,
      trainImg: (TRAIN_WORDS[state.trainWordIdx] || TRAIN_WORDS[0]).img,
      trainStep: state.trainStep,
      trainCoupled: state.trainCoupled,
      trainDeparting: state.trainDeparting,
      trainDepot: state.trainDepot,
      trainDoneWords: state.trainDoneWords,
      trainDoneCount: Object.keys(state.trainDoneWords || {}).filter((k) => state.trainDoneWords[k]).length,
      opened: state.opened,
      worldCounts: {
        m: (state.openedByWorld.m || []).filter(Boolean).length,
        s: (state.openedByWorld.s || []).filter(Boolean).length,
        sh: (state.openedByWorld.sh || []).filter(Boolean).length,
        zh: (state.openedByWorld.zh || []).filter(Boolean).length,
        mix: (state.openedByWorld.mix || []).filter(Boolean).length,
      },
      items: state.items.map((x) => ({
        syl: x.syl,
        word: x.word,
        img: x.img,
        payoff: x.payoff,
        boxClosed: itemContainerClosed(x),
      })),
      musicTrack: state.melodyIdx,
      musicName: MELODIES[state.melodyIdx].name,
      musicVol: state.musicVolPct,
    }),
  }).catch(() => {});
}

async function initServerSync() {
  try {
    const r = await fetch("/api/info");
    const info = await r.json();
    state.lastRemoteSeq = info.seq || 0;
    syncStatus();
    pollRemoteCommands();
  } catch (e) {}
}

async function pollRemoteCommands() {
  while (true) {
    try {
      const r = await fetch(`/api/poll?since=${state.lastRemoteSeq}`);
      const data = await r.json();
      if (Array.isArray(data.cmds) && data.cmds.length > 0) {
        for (const c of data.cmds) {
          if (c.seq > state.lastRemoteSeq) {
            state.lastRemoteSeq = c.seq;
            handleRemoteCmd(c.action, c.payload || {});
          }
        }
      } else if (data.cmd && data.cmd.seq > state.lastRemoteSeq) {
        state.lastRemoteSeq = data.cmd.seq;
        handleRemoteCmd(data.cmd.action, data.cmd.payload || {});
      }
    } catch (e) {
      await waitMs(800);
    }
  }
}

function handleRemoteCmd(action, payload) {
  state.started = true;
  touchActivity();
  tryAutoUnlockFromRemote();

  if (action === "open_chest" && typeof payload.index === "number") {
    openRound(payload.index);
  } else if (action === "start_find") {
    startFindGame(-1);
  } else if (action === "find_pick" && typeof payload.index === "number") {
    handleFindPick(payload.index);
  } else if (action === "find_repeat") {
    if (state.view === "find_game") {
      const targetItem = state.items[state.findTargetIdx];
      if (targetItem) {
        setBearPose("wave");
        playVoice(`find_${SYL_SLUG[targetItem.syl] || "ma"}`).then(() => {
          if (state.view === "find_game") setBearPose("listen");
        });
      }
    }
  } else if (action === "start_bubbles") {
    startBubbleGame();
  } else if (action === "bubble_pop") {
    popTargetBubble(typeof payload.index === "number" ? payload.index : undefined);
  } else if (action === "open_train") {
    openTrainMode();
  } else if (action === "train_mode" && payload.mode) {
    setTrainSubMode(payload.mode);
  } else if (action === "train_word" && typeof payload.index === "number") {
    loadTrainWord(payload.index, true);
  } else if (action === "train_depot_pick" && typeof payload.index === "number") {
    handleTrainDepotPick(payload.index);
  } else if (action === "train_speak_syl" && typeof payload.slot === "number") {
    speakTrainSyllable(payload.slot);
  } else if (action === "train_couple") {
    coupleTrainWagons(true);
  } else if (action === "train_depart") {
    departTrainWord();
  } else if (action === "puppet" && payload.kind) {
    triggerPuppet(payload.kind);
  } else if (action === "bear_skin") {
    setBearSkin(payload.skin || (state.bearSkin === "viral" ? "plush" : "viral"));
  } else if (action === "voice_prompt" && payload.mode) {
    if (state.view === "round") {
      const myToken = ++flowToken;
      speakPromptWithMode(payload.mode, myToken);
    }
  } else if (action === "replay_payoff") {
    if (state.view === "prize") {
      if (state.autoNextTimer) {
        clearTimeout(state.autoNextTimer);
        state.autoNextTimer = null;
      }
      const myToken = ++flowToken;
      const it = state.items[state.activeIdx];
      if (it) playPrizePayoff(it, myToken);
    }
  } else if (action === "correct") {
    if (state.view === "round") {
      unlockCurrentChest();
    } else if (state.view === "train") {
      departTrainWord();
    } else if (state.view === "bubble_game") {
      popTargetBubble();
    } else if (state.view === "find_game") {
      handleFindPick(state.findTargetIdx);
    } else if (state.view === "hub") {
      const nextIdx = state.opened.findIndex((v) => !v);
      openRound(nextIdx !== -1 ? nextIdx : 0);
    } else {
      goBackToHub();
    }
  } else if (action === "wrong") {
    if (state.view === "round") {
      triggerSadWrong();
    }
  } else if (action === "repeat") {
    if (state.view === "round") {
      const myToken = ++flowToken;
      runFusionDemo(state.items[state.activeIdx], myToken, state.roundVoiceMode);
    } else if (state.view === "train") {
      const tw = TRAIN_WORDS[state.trainWordIdx];
      if (state.trainMode === "secret") playVoice("train_secret_intro");
      else if (state.trainStep === 0) playVoice(`train_ask1_${tw.id}`);
      else if (state.trainStep === 1) playVoice(`train_ask2_${tw.id}`);
      else coupleTrainWagons(true);
    } else if (state.view === "find_game") {
      const targetItem = state.items[state.findTargetIdx];
      if (targetItem) playVoice(`find_${SYL_SLUG[targetItem.syl] || "ma"}`);
    } else if (state.view === "bubble_game") {
      playVoice("bubble_start");
    } else if (state.view === "hub" && state.worldKey !== "mix") {
      setBearPose("hum");
      playVoice(WORLDS[state.worldKey].soundAudio).then(() => {
        if (state.view === "hub") setBearPose("idle");
      });
    } else if (state.view === "prize") {
      playVoice(state.items[state.activeIdx].win);
    }
  } else if (action === "menu" || action === "chests") {
    goBackToHub();
  } else if (action === "main_menu") {
    goMainMenu(true);
  } else if (action === "dance") {
    startBearVictoryDance(typeof payload.track === "number" ? payload.track : null);
  } else if (action === "reset") {
    if (state.view === "main_menu") {
      state.openedByWorld = {
        m: [false, false, false, false],
        s: [false, false, false, false],
        sh: [false, false, false, false],
        zh: [false, false, false, false],
        mix: [false, false, false, false],
      };
      state.mixItems = null;
      state.opened = state.openedByWorld[state.worldKey];
      saveProgress();
      renderMainMenuTV();
      syncStatus();
      playSfx("slot_pop", 0.45);
    } else {
      loadWorld(state.worldKey, true, true);
    }
  } else if (action === "world" && payload.world) {
    loadWorld(payload.world, true);
  } else if (action === "pure_sound") {
    if (state.worldKey !== "mix" && WORLDS[state.worldKey]) {
      setBearPose("hum");
      playVoice(WORLDS[state.worldKey].soundAudio).then(() => {
        if (state.view === "hub") setBearPose("idle");
      });
    }
  } else if (action === "music") {
    if (typeof payload.track === "number") setMusicTrack(payload.track);
    else setMusicTrack(state.melodyIdx + 1);
  } else if (action === "music_vol" && typeof payload.vol === "number") {
    state.musicVolPct = Math.max(0, Math.min(100, payload.vol));
    updateBgmDucking();
    syncStatus();
  }
}

loadWorld("zh", false);
switchView("main_menu");
initServerSync();
