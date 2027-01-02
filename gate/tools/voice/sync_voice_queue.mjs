#!/usr/bin/env node
/**
 * Automatic Voice Registry & Pending Queue Sync for CALLSIGN: INEY (Season "Rubicon").
 *
 * Scans ALL Rubicon scene scripts (js/rubicon.js, js/rubicon-ch*.js, js/rubicon-poly.js,
 * and any future js/rubicon-ch2.js, etc.), extracts every spoken NPC line & hero inner thought,
 * merges them with existing director's notes (rubicon_voice_registry.json / rubicon_ch1_v2_lines.json),
 * checks audio/rubicon/manifest.json + actual .ogg files on disk, and writes:
 *   1. tools/voice/rubicon_voice_registry.json — single source of truth for all chapters & scenes
 *   2. tools/voice/pending_lines.json          — compact queue of unvoiced lines ready for TTS
 *   3. tools/voice/rubicon_ch1_v2_lines.json   — keeps has_clip flags in sync (if file exists)
 *
 * Usage:
 *   node tools/voice/sync_voice_queue.mjs
 *   node tools/voice/sync_voice_queue.mjs --json
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..");
const JS_DIR = path.join(ROOT, "js");
const MANIFEST_PATH = path.join(ROOT, "audio", "rubicon", "manifest.json");
const CACHE_PATH = path.join(ROOT, "audio", "rubicon", ".v2_tts_cache.json");
const LEGACY_V2_PATH = path.join(ROOT, "tools", "voice", "rubicon_ch1_v2_lines.json");
const REGISTRY_PATH = path.join(ROOT, "tools", "voice", "rubicon_voice_registry.json");
const PENDING_PATH = path.join(ROOT, "tools", "voice", "pending_lines.json");

const JSON_OUT = process.argv.includes("--json");

const DEFAULT_VOICES = {
  miller: "Achird",
  vance: "Sadaltager",
  kevin: "Puck",
  mind: "Algenib",
  guard: "Charon",
  alex_ru: "Algenib",
  guest: "Enceladus",
};

const normKey = (t) => String(t || "").replace(/\s+/g, " ").trim().toLowerCase();
const cleanSlots = (t) => String(t || "").replace(/[{}]/g, "");

function readJson(fp, fallback) {
  try {
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(fp, obj) {
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function inferChapter(sceneId, sourceFile) {
  const mScene = String(sceneId || "").match(/^r(\d+)-/i);
  if (mScene) return `ch${mScene[1]}`;
  const mFile = String(sourceFile || "").match(/rubicon-ch(\d+)/i);
  if (mFile) return `ch${mFile[1]}`;
  return "ch1";
}

/**
 * Discover Rubicon JS modules in proper load order:
 * rubicon.js -> rubicon-ch1.js -> all other rubicon-*.js (except rubicon-audio.js),
 * putting rubicon-ch1a.js last so it is cleanly tagged as mode="fresh".
 */
function discoverRubiconFiles() {
  const all = fs
    .readdirSync(JS_DIR)
    .filter((f) => /^rubicon.*\.js$/i.test(f) && f.toLowerCase() !== "rubicon-audio.js")
    .sort();
  const ordered = [];
  for (const pinned of ["rubicon.js", "rubicon-ch1.js"]) {
    if (all.includes(pinned)) ordered.push(pinned);
  }
  for (const f of all) {
    if (!ordered.includes(f) && f !== "rubicon-ch1a.js") ordered.push(f);
  }
  if (all.includes("rubicon-ch1a.js")) ordered.push("rubicon-ch1a.js");
  return ordered;
}

/**
 * Extract literal JS string values for classic scenes inside js/rubicon.js
 * that live inside closures (wake, tablet, lift) and are not exposed on SCENES.
 */
function extractRubiconClassicClosureLines(rubiconSrc) {
  const found = [];
  // The classic lift inside js/rubicon.js is parked behind ?lift=old (the live lift is js/rubicon-lift.js):
  // its lines are tagged scene "r1-lift-old" + mode "fresh" so they never enter the main pending queue.
  const push = (who, text, scene, note = "") => {
    const clean = String(text || "").trim();
    if (!clean) return;
    const parked = scene === "r1-lift";
    found.push({ who, text: clean, scene: parked ? "r1-lift-old" : scene, source: "js/rubicon.js", mode: parked ? "fresh" : "main", note, forceScene: parked });
  };

  // Helper to evaluate a safe JS string literal token
  const unquote = (lit) => {
    try {
      return vm.runInNewContext(lit);
    } catch {
      return null;
    }
  };

  // 1. Named Russian thought constants & CHART_NOTES & direct sayMind("...")
  const thoughtConstRe = /const\s+(INITIAL_THOUGHT|LOCK_THOUGHT|GRANTED_THOUGHT|INTRO_THOUGHT|OUTRO_THOUGHT|urgentThought)\s*=\s*("(?:\\.|[^"\\])*")/g;
  const constSceneMap = {
    INITIAL_THOUGHT: "r1-wake",
    urgentThought: "r1-doctor",
    LOCK_THOUGHT: "r1-tablet",
    GRANTED_THOUGHT: "r1-tablet",
    INTRO_THOUGHT: "r1-lift",
    OUTRO_THOUGHT: "r1-lift",
  };
  for (const m of rubiconSrc.matchAll(thoughtConstRe)) {
    const val = unquote(m[2]);
    if (val) push("mind", val, constSceneMap[m[1]] || "r1-wake");
  }

  // Direct sayMind("...") literals
  for (const m of rubiconSrc.matchAll(/sayMind\(\s*("(?:\\.|[^"\\])*")/g)) {
    const val = unquote(m[1]);
    if (val) {
      const idx = m.index || 0;
      const scene = idx < 110000 ? "r1-tablet" : "r1-lift";
      push("mind", val, scene);
    }
  }

  // 2. CHART_NOTES = { ... } (sayMind strips leading "💭 " before Voice.say!)
  const chartBlock = rubiconSrc.match(/const\s+CHART_NOTES\s*=\s*\{([\s\S]*?)\n\s*\};/);
  if (chartBlock) {
    for (const m of chartBlock[1].matchAll(/:\s*("(?:\\.|[^"\\])*")/g)) {
      const val = unquote(m[1]);
      if (val) push("mind", val.replace(/^💭\s*/, "").trim(), "r1-doctor");
    }
  }

  // 3. NIGHT_WHISPER_LINE (alex_ru)
  const whisperM = rubiconSrc.match(/const\s+NIGHT_WHISPER_LINE\s*=\s*("(?:\\.|[^"\\])*")/);
  if (whisperM) {
    const val = unquote(whisperM[1]);
    if (val) push("alex_ru", val, "r1-tablet");
  }

  // 4. VANCE_OPTS & VANCE_LINE & direct Voice.say / Voice.sayAsync calls in r1-tablet
  const vanceOptsBlock = rubiconSrc.match(/const\s+VANCE_OPTS\s*=\s*\(\(\)\s*=>\s*\{([\s\S]*?)\n\s*\}\)\(\);/);
  if (vanceOptsBlock) {
    for (const m of vanceOptsBlock[1].matchAll(/reply:\s*("(?:\\.|[^"\\])*")/g)) {
      const val = unquote(m[1]);
      if (val) push("vance", val, "r1-tablet");
    }
  }
  const vanceLineM = rubiconSrc.match(/const\s+VANCE_LINE\s*=\s*("(?:\\.|[^"\\])*")/);
  if (vanceLineM) {
    const val = unquote(vanceLineM[1]);
    if (val) push("vance", val, "r1-tablet");
  }
  const tabletIdx = rubiconSrc.indexOf("tablet(sc, tok)");
  const liftIdx = rubiconSrc.indexOf("lift(sc, tok)");
  if (tabletIdx !== -1) {
    const tb = liftIdx > tabletIdx ? rubiconSrc.slice(tabletIdx, liftIdx) : rubiconSrc.slice(tabletIdx);
    for (const m of tb.matchAll(/(?:sayAsync|say)\(\s*("(?:\\.|[^"\\])*")\s*,\s*\{\s*who:\s*"(vance|miller|kevin|guard|mind|alex_ru|guest)"/g)) {
      const val = unquote(m[1]);
      if (val) push(m[2], val, "r1-tablet");
    }
  }

  // 5. Lift BEATS inside RubiconPlay.lift (Kevin's lines: template, choices[].reply, slipReply, faq[].reply)
  if (liftIdx !== -1) {
    const liftSrc = rubiconSrc.slice(liftIdx);
    const beatsM = liftSrc.match(/const\s+BEATS\s*=\s*(\[[\s\S]*?\n\s{8}\]);/);
    if (beatsM) {
      try {
        const beats = vm.runInNewContext(`(${beatsM[1]})`);
        for (const b of beats) {
          if (b.template) push("kevin", cleanSlots(b.template), "r1-lift");
          for (const c of b.choices || []) {
            if (c.reply) push("kevin", c.reply, "r1-lift");
          }
          if (b.slipReply) push("kevin", b.slipReply, "r1-lift");
          for (const fq of b.faq || []) {
            if (fq.reply) push("kevin", fq.reply, "r1-lift");
          }
        }
      } catch (e) {
        console.warn("Warning: could not parse lift BEATS:", e.message);
      }
    }
  }

  return found;
}

/**
 * Load js/rubicon.js + all js/rubicon-*.js inside a lightweight Node VM
 * to harvest SCENES, EXPLAIN, and every window.RubVO line (E / M calls) with exact source file tagging.
 */
function harvestFromVm(files) {
  const SCENES = {};
  const sandbox = {
    console,
    Math,
    Date,
    Number,
    String,
    Object,
    Array,
    Map,
    Set,
    RegExp,
    JSON,
    Promise,
    Error,
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    performance: { now: () => 0 },
    location: { search: "", protocol: "http:" },
    navigator: { userAgent: "" },
    matchMedia: () => ({ matches: true }),
    Image: class { set src(_) {} },
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
    document: {
      body: { classList: { toggle() {}, add() {}, remove() {} } },
      addEventListener() {},
      removeEventListener() {},
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, appendChild() {} }),
    },
    window: null,
    SCENES,
    PEOPLE: {},
    CAST: {},
    state: { flags: {}, heat: 0, marks: {} },
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    esc: (s) => String(s ?? ""),
    norm: (s) => String(s ?? "").toLowerCase().replace(/[^a-zа-яё0-9]+/gi, " ").trim(),
    $: () => null,
    $$: () => [],
    level: () => ({ sus: 1, rate: 1, subs: "live" }),
    Settings: { get: () => ({ ambVol: 0.7, voiceVol: 1, musicVol: 0.5 }) },
    Store: { save() {}, snapshot: () => ({}), restore() {} },
    Sound: { ensure: () => null, sfx() {}, setAmbience() {}, videoRing: () => () => {} },
    Voice: { say: () => ({ done: Promise.resolve(true), stop() {} }), sayAsync: () => Promise.resolve(true), stop() {}, preload() {}, hasLocal: () => false },
    Music: { play() {}, stop() {} },
    Mic: { ok: false, abort() {} },
    PTT: { bind: () => ({}), unbind() {} },
    UI: { toast() {}, goal() {}, hud() {}, showGloss() {}, hideGloss() {} },
    Juice: { hit() {}, miss() {}, xp() {}, shake() {}, flash() {}, float() {} },
    Heat: { add() {}, over: () => false },
    Clues: { add() {}, has: () => false },
    Notes: { add() {} },
    Dossier: { set() {} },
    Phrases: { unlock() {}, get: () => null },
    Kit: { replayMission() {} },
    Game: { onLeave() {}, title() {}, paused: false },
    Pack: { cur: "rubicon", meta: () => ({}) },
    Conv: {},
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.window.addEventListener = () => {};
  sandbox.window.removeEventListener = () => {};
  sandbox.window.dispatchEvent = () => {};

  const ctx = vm.createContext(sandbox);
  const harvested = [];
  const rubiconSrc = fs.readFileSync(path.join(JS_DIR, "rubicon.js"), "utf8");

  for (const file of files) {
    const fp = path.join(JS_DIR, file);
    const src = fs.readFileSync(fp, "utf8");
    const beforeLen = Array.isArray(sandbox.RubVO) ? sandbox.RubVO.length : 0;
    vm.runInContext(src, ctx, { filename: file });
    const afterLen = Array.isArray(sandbox.RubVO) ? sandbox.RubVO.length : 0;
    const mode = file === "rubicon-ch1a.js" ? "fresh" : "main";

    if (afterLen > beforeLen) {
      for (let i = beforeLen; i < afterLen; i++) {
        const item = sandbox.RubVO[i];
        harvested.push({
          who: item.who,
          text: String(item.text || "").trim(),
          ru: item.ru || "",
          note: item.note || "",
          scene: inferVoScene(file, item.who, item.text),
          source: `js/${file}`,
          mode,
        });
      }
    }
  }

  // Also harvest SCENES from js/rubicon.js (conv scenes like r1-doctor, debrief thoughts, etc.)
  const evalVal = (v, st) => (typeof v === "function" ? v(st) : v);
  const sampleStates = [
    { flags: { rbPolyFlagged: false, rbNote: {} }, heat: 0 },
    { flags: { rbPolyFlagged: true, rbNote: { fluent: true, someone: true } }, heat: 60 },
  ];

  for (const [sceneId, sc] of Object.entries(SCENES)) {
    const defaultWho = sc.npc || "miller";
    const add = (who, text) => {
      if (typeof text === "string" && text.trim()) {
        harvested.push({ who, text: text.trim(), ru: "", note: "", scene: sceneId, source: "js/rubicon.js", mode: "main" });
      }
    };
    if (sc.failSay) {
      for (const st of sampleStates) add(defaultWho, evalVal(sc.failSay, st));
    }
    if (sc.end && sc.end.say) {
      for (const st of sampleStates) add(sc.end.who || defaultWho, evalVal(sc.end.say, st));
    }
    if (sc.thought) {
      for (const st of sampleStates) add("mind", evalVal(sc.thought, st));
    }
    for (const fb of sc.forbid || []) {
      if (fb.reply) {
        for (const st of sampleStates) add(defaultWho, evalVal(fb.reply, st));
      }
    }
    for (const b of sc.beats || []) {
      const bWho = b.who || defaultWho;
      for (const l of b.lines || []) {
        for (const st of sampleStates) add(l.who || defaultWho, evalVal(l.text, st));
      }
      if (b.say) {
        for (const st of sampleStates) add(bWho, evalVal(b.say, st));
      }
      if (b.ok) {
        for (const st of sampleStates) add(bWho, evalVal(b.ok, st));
      }
      if (b.giveUp) {
        for (const st of sampleStates) add(bWho, evalVal(b.giveUp, st));
      }
      if (b.onWrong) {
        for (const st of sampleStates) add(bWho, evalVal(b.onWrong, st));
      }
      for (const v of Object.values(b.replies || {})) {
        for (const st of sampleStates) add(bWho, evalVal(v, st));
      }
      for (const v of Object.values(b.ask || {})) {
        for (const st of sampleStates) add(bWho, evalVal(v, st));
      }
      for (const fb of b.forbid || []) {
        if (fb.reply) {
          for (const st of sampleStates) add(bWho, evalVal(fb.reply, st));
        }
      }
    }
  }

  // Word explanations spoken by Dr. Miller (RUBICON.EXPLAIN)
  const rubObj = vm.runInContext("typeof RUBICON !== 'undefined' ? RUBICON : null", ctx);
  if (rubObj && rubObj.EXPLAIN) {
    for (const exp of Object.values(rubObj.EXPLAIN)) {
      if (typeof exp === "string" && exp.trim()) {
        harvested.push({ who: "miller", text: exp.trim(), ru: "", note: "короткое объяснение термина", scene: "r1-explain", source: "js/rubicon.js", mode: "main" });
      }
    }
  }

  // Closure-scoped lines in js/rubicon.js (wake, tablet, lift, CHART_NOTES, NIGHT_WHISPER_LINE)
  harvested.push(...extractRubiconClassicClosureLines(rubiconSrc));

  return harvested;
}

function inferVoScene(file, who, text) {
  if (file === "rubicon-poly.js") return "r1-polygraph";
  if (file === "rubicon-lift.js") return "r1-lift";
  if (file === "rubicon-gate.js") return "r1-pocket";
  if (file === "rubicon-ch1.js") {
    const t = String(text || "").toLowerCase();
    if (who === "guard") return "r1-pocket";
    if (t.includes("is your name alex frost") || t.includes("простой вопрос")) return "r1-cold";
    if (t.includes("cameras saw nothing") || t.includes("семьдесят два удара") || t.includes("слепая зона") || t.includes("слепую зону") || t.includes("поручил мне найти")) return "r1-exit";
    if (t.includes("стеклянными этажами")) return "r1-next";
    return "r1-pocket";
  }
  if (file === "rubicon-ch1a.js") {
    if (who === "miller") return "r1-doctor-fresh";
    if (who === "kevin") return "r1-lift-fresh";
    if (who === "vance") return "r1-cold-fresh";
    return "r1-fresh";
  }
  const m = file.match(/rubicon-(ch\d+[a-z0-9-]*)\.js/i);
  return m ? `r-${m[1]}` : "rubicon";
}

function main() {
  const files = discoverRubiconFiles();
  const manifest = readJson(MANIFEST_PATH, {});
  const v2Cache = readJson(CACHE_PATH, {});
  const existingReg = readJson(REGISTRY_PATH, null);
  const legacyV2 = readJson(LEGACY_V2_PATH, null);

  // Index existing metadata (notes, spoken overrides, chapter/scene overrides) so edits are NEVER lost
  const prevByKey = new Map();
  if (legacyV2 && Array.isArray(legacyV2.lines)) {
    for (const l of legacyV2.lines) {
      const mkey = `${l.who}|${normKey(l.text)}`;
      prevByKey.set(mkey, {
        scene: l.scene || "",
        ru: l.ru || "",
        note: l.note || "",
        spoken: l.spoken || "",
      });
    }
  }
  if (existingReg && Array.isArray(existingReg.lines)) {
    for (const l of existingReg.lines) {
      const mkey = l.key || `${l.who}|${normKey(l.text)}`;
      const prev = prevByKey.get(mkey) || {};
      prevByKey.set(mkey, {
        chapter: l.chapter || prev.chapter || "",
        scene: l.scene || prev.scene || "",
        ru: l.ru || prev.ru || "",
        note: l.note || prev.note || "",
        spoken: l.spoken || prev.spoken || "",
        addedAt: l.addedAt || "",
      });
    }
  }

  const harvested = harvestFromVm(files);
  const nowIso = new Date().toISOString();

  // Deduplicate by manifest key (who|normKey(text)); main mode takes precedence over fresh mode
  const byKey = new Map();
  for (const item of harvested) {
    if (!item.who || !item.text) continue;
    // Skip guest (player phrasebook hints) — only track cast voices & alex_ru
    if (item.who === "guest") continue;
    const mkey = `${item.who}|${normKey(item.text)}`;
    const existing = byKey.get(mkey);
    const prev = prevByKey.get(mkey) || {};

    if (!existing) {
      const scene = item.forceScene ? item.scene : prev.scene || item.scene;
      const chapter = prev.chapter || inferChapter(scene, item.source);
      // A cast line written in Cyrillic (Vance's one Russian sentence on the polygraph) is spoken in Russian.
      const cyr = (item.text.match(/[а-яё]/gi) || []).length > item.text.replace(/\s/g, "").length * 0.4;
      const lang = item.who === "mind" || item.who === "alex_ru" || cyr ? "ru" : "en";
      const relUrl = manifest[mkey] || "";
      const fileExists = !!(relUrl && fs.existsSync(path.join(ROOT, relUrl)) && fs.statSync(path.join(ROOT, relUrl)).size > 512);

      byKey.set(mkey, {
        key: mkey,
        chapter,
        scene,
        mode: item.mode,
        sources: [item.source],
        who: item.who,
        voice: DEFAULT_VOICES[item.who] || "",
        lang,
        text: item.text,
        ru: item.ru || prev.ru || "",
        note: prev.note || item.note || "",
        ...(prev.spoken ? { spoken: prev.spoken } : {}),
        status: fileExists ? "ready" : "pending",
        clip: fileExists ? relUrl : "",
        v2_cached: Boolean(v2Cache[mkey]),
        addedAt: prev.addedAt || nowIso,
      });
    } else {
      if (!existing.sources.includes(item.source)) existing.sources.push(item.source);
      if (item.mode === "main") existing.mode = "main";
      if (!existing.ru && item.ru) existing.ru = item.ru;
      if (!existing.note && item.note) existing.note = item.note;
    }
  }

  // Ensure every entry from legacy rubicon_ch1_v2_lines.json is included (in case of dynamic/conditional strings)
  if (legacyV2 && Array.isArray(legacyV2.lines)) {
    for (const l of legacyV2.lines) {
      const mkey = `${l.who}|${normKey(l.text)}`;
      if (byKey.has(mkey)) continue;
      const prev = prevByKey.get(mkey) || {};
      const relUrl = manifest[mkey] || "";
      const fileExists = !!(relUrl && fs.existsSync(path.join(ROOT, relUrl)) && fs.statSync(path.join(ROOT, relUrl)).size > 512);
      byKey.set(mkey, {
        key: mkey,
        chapter: inferChapter(l.scene, ""),
        scene: l.scene || "r1-other",
        mode: "main",
        sources: ["tools/voice/rubicon_ch1_v2_lines.json"],
        who: l.who,
        voice: DEFAULT_VOICES[l.who] || "",
        lang: l.lang || (l.who === "mind" ? "ru" : "en"),
        text: l.text,
        ru: l.ru || "",
        note: prev.note || l.note || "",
        ...(prev.spoken ? { spoken: prev.spoken } : {}),
        status: fileExists ? "ready" : "pending",
        clip: fileExists ? relUrl : "",
        v2_cached: Boolean(v2Cache[mkey]),
        addedAt: prev.addedAt || nowIso,
      });
    }
  }

  // Sort deterministically: main before fresh, chapter, scene, who
  const lines = [...byKey.values()].sort((a, b) => {
    if (a.mode !== b.mode) return a.mode === "main" ? -1 : 1;
    return (
      a.chapter.localeCompare(b.chapter) ||
      a.scene.localeCompare(b.scene) ||
      a.who.localeCompare(b.who) ||
      a.text.localeCompare(b.text)
    );
  });

  // Identify manifest keys not present in any active/fresh scene (excluding guest / * phrasebook / explain)
  const knownKeys = new Set(lines.map((l) => l.key));
  const orphans = [];
  for (const [mkey, relUrl] of Object.entries(manifest)) {
    const who = mkey.split("|")[0];
    if (who === "guest" || who === "*") continue;
    if (!knownKeys.has(mkey)) {
      orphans.push({ key: mkey, clip: relUrl });
    }
  }

  const mainLines = lines.filter((l) => l.mode === "main");
  const freshLines = lines.filter((l) => l.mode === "fresh");
  const mainPending = mainLines.filter((l) => l.status === "pending");
  const freshPending = freshLines.filter((l) => l.status === "pending");
  const mainMissingNotes = mainPending.filter((l) => !l.note.trim());

  const byWho = (arr) => {
    const out = {};
    for (const l of arr) out[l.who] = (out[l.who] || 0) + 1;
    return out;
  };

  const registry = {
    about:
      "Единый авто-реестр всех реплик сезона «Рубикон» (все главы). Обновляется командой: node tools/voice/sync_voice_queue.mjs. Режиссёрские пометки (note) и spoken-переопределения сохраняются между синхронизациями.",
    updatedAt: nowIso,
    scannedFiles: files.map((f) => `js/${f}`),
    voices: DEFAULT_VOICES,
    stats: {
      mainTotal: mainLines.length,
      mainReady: mainLines.length - mainPending.length,
      mainPending: mainPending.length,
      mainPendingByWho: byWho(mainPending),
      freshTotal: freshLines.length,
      freshReady: freshLines.length - freshPending.length,
      freshPending: freshPending.length,
      manifestEntries: Object.keys(manifest).length,
      orphansInManifest: orphans.length,
    },
    lines,
    orphans,
  };

  const pendingDoc = {
    about:
      "Очередь неозвученных реплик основного режима (mode=main). Автоматически формируется из tools/voice/sync_voice_queue.mjs и читается генератором tools/voice/gen_rubicon_ch1_v2_voices.py.",
    updatedAt: nowIso,
    count: mainPending.length,
    byWho: byWho(mainPending),
    missingNotesCount: mainMissingNotes.length,
    lines: mainPending.map(({ key, chapter, scene, who, voice, lang, text, ru, note, sources }) => ({
      key,
      chapter,
      scene,
      who,
      voice,
      lang,
      text,
      ru,
      note,
      sources,
    })),
  };

  writeJson(REGISTRY_PATH, registry);
  writeJson(PENDING_PATH, pendingDoc);

  // Keep legacy rubicon_ch1_v2_lines.json has_clip flags synchronized
  if (legacyV2 && Array.isArray(legacyV2.lines)) {
    legacyV2.voices = legacyV2.voices || {};
    legacyV2.voices.guard = "Charon (офицер Коул, пост охраны)";
    for (const entry of legacyV2.lines) {
      const mkey = `${entry.who}|${normKey(entry.text)}`;
      const rec = byKey.get(mkey);
      entry.has_clip = Boolean(rec && rec.status === "ready");
    }
    fs.writeFileSync(LEGACY_V2_PATH, JSON.stringify(legacyV2, null, 1) + "\n", "utf8");
  }

  if (JSON_OUT) {
    console.log(JSON.stringify(registry.stats, null, 2));
    return;
  }

  console.log("=== Rubicon Voice Registry Sync ===");
  console.log(`Scanned JS files : ${files.join(", ")}`);
  console.log(
    `Main game lines  : ${registry.stats.mainTotal} total | ${registry.stats.mainReady} ready | ${registry.stats.mainPending} pending`
  );
  console.log(
    `Pending by who   : ${Object.entries(registry.stats.mainPendingByWho)
      .map(([k, v]) => `${k}=${v}`)
      .join(", ") || "none"}`
  );
  if (mainMissingNotes.length > 0) {
    console.log(`! Pending lines without director's note: ${mainMissingNotes.length}`);
  }
  const unassigned = mainPending.filter((l) => !l.voice);
  if (unassigned.length > 0) {
    const whoList = [...new Set(unassigned.map((l) => l.who))].join(", ");
    console.log(`! Pending lines with unassigned TTS voice (${whoList}): ${unassigned.length}`);
  }
  console.log(
    `?fresh=1 lines   : ${registry.stats.freshTotal} total | ${registry.stats.freshReady} ready | ${registry.stats.freshPending} pending`
  );
  console.log(`Manifest clips   : ${registry.stats.manifestEntries} (${registry.stats.orphansInManifest} unused/legacy keys)`);
  console.log(`Written          : tools/voice/rubicon_voice_registry.json, tools/voice/pending_lines.json`);
}

main();
