#!/usr/bin/env node
// Собирает чистую папку dist/ только из активных файлов игры (без prev/, old/, slogi_tv/, v*/ и кэшей TTS).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");

const ROOT_FILES = [
  "index.html",
  "styles.css",
  "night.css",
  "night-play.css",
  "office.css",
  "game.css",
  "arcade.css",
  "rubicon.css",
  "noir-prod.css",
  "rubicon-ch1.css",
  "rubicon-lift.css",
  "rubicon-gate.css",
  "rubicon-poly.css",
  "mobile.css"
];

const ASSET_DIRS = [
  "js",
  "fonts",
  "art/rubicon",
  "art/office",
  "audio/rubicon",
  "audio/office"
];

const SKIP_BASENAMES = new Set([
  ".gemini_tts_cache.json",
  ".v2_tts_cache.json",
  ".DS_Store",
  "Thumbs.db"
]);

let totalFiles = 0;
let totalBytes = 0;

function copyFileClean(src, dst) {
  const base = path.basename(src);
  if (SKIP_BASENAMES.has(base) || base.endsWith(".bak") || base.endsWith(".tmp")) return;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  const st = fs.statSync(src);
  totalFiles += 1;
  totalBytes += st.size;
}

function copyDirClean(srcDir, dstDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dst = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyDirClean(src, dst);
    } else if (entry.isFile()) {
      copyFileClean(src, dst);
    }
  }
}

console.log("[build:dist] Cleaning dist/...");
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

for (const rel of ROOT_FILES) {
  const src = path.join(ROOT, rel);
  if (fs.existsSync(src)) {
    copyFileClean(src, path.join(DIST, rel));
  } else {
    console.warn(`[build:dist] Missing root file: ${rel}`);
  }
}

for (const relDir of ASSET_DIRS) {
  const beforeBytes = totalBytes;
  const beforeFiles = totalFiles;
  copyDirClean(path.join(ROOT, relDir), path.join(DIST, relDir));
  const mb = ((totalBytes - beforeBytes) / (1024 * 1024)).toFixed(2);
  console.log(`[build:dist]  + ${relDir.padEnd(16)} ${String(totalFiles - beforeFiles).padStart(4)} files  (${mb} MB)`);
}

console.log(`[build:dist] Done: ${totalFiles} files, ${(totalBytes / (1024 * 1024)).toFixed(2)} MB -> dist/`);
