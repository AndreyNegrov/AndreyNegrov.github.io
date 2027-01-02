#!/usr/bin/env node
// Автоматически находит Android SDK / NDK / Java и запускает `tauri android <args...>`.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function findAndroidSdk() {
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Android", "Sdk"),
    process.env.USERPROFILE && path.join(process.env.USERPROFILE, "AppData", "Local", "Android", "Sdk")
  ].filter(Boolean);
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  return "";
}

function findNdk(sdk) {
  const candidates = [process.env.NDK_HOME, process.env.ANDROID_NDK_HOME].filter(Boolean);
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  if (!sdk) return "";
  const ndkRoot = path.join(sdk, "ndk");
  if (!fs.existsSync(ndkRoot)) return "";
  const versions = fs.readdirSync(ndkRoot)
    .filter((v) => fs.statSync(path.join(ndkRoot, v)).isDirectory())
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  return versions[0] ? path.join(ndkRoot, versions[0]) : "";
}

const sdk = findAndroidSdk();
const ndk = findNdk(sdk);

if (!sdk) {
  console.error("[android] ANDROID_HOME не найден. Установите Android SDK или задайте переменную ANDROID_HOME.");
  process.exit(1);
}
if (!ndk) {
  console.error(`[android] NDK не найден в ${path.join(sdk, "ndk")}. Установите Android NDK или задайте NDK_HOME.`);
  process.exit(1);
}

const env = {
  ...process.env,
  ANDROID_HOME: sdk,
  ANDROID_SDK_ROOT: sdk,
  NDK_HOME: ndk,
  ANDROID_NDK_HOME: ndk,
  PATH: [
    path.join(sdk, "platform-tools"),
    path.join(sdk, "cmdline-tools", "latest", "bin"),
    process.env.PATH || ""
  ].join(path.delimiter)
};

const args = process.argv.slice(2);
if (!args.length) {
  console.error("Usage: node tools/run_tauri_android.mjs <init|dev|build> [extra tauri args...]");
  process.exit(1);
}

// Перед build/dev всегда собираем свежий dist/
if (args[0] === "build" || args[0] === "dev") {
  const b = spawnSync(process.execPath, [path.join(ROOT, "tools", "build_mobile_dist.mjs")], {
    cwd: ROOT,
    env,
    stdio: "inherit"
  });
  if (b.status !== 0) process.exit(b.status || 1);
}

const tauriBin = path.join(ROOT, "node_modules", ".bin", process.platform === "win32" ? "tauri.cmd" : "tauri");
if (!fs.existsSync(tauriBin)) {
  console.error("[android] @tauri-apps/cli не установлен. Запустите: npm install");
  process.exit(1);
}

console.log(`[android] ANDROID_HOME=${sdk}`);
console.log(`[android] NDK_HOME=${ndk}`);
console.log(`[android] Running: tauri android ${args.join(" ")}`);

const res = spawnSync(tauriBin, ["android", ...args], {
  cwd: ROOT,
  env,
  stdio: "inherit",
  shell: process.platform === "win32"
});

process.exit(res.status ?? 1);
