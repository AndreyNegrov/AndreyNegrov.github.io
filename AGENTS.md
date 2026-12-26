# Project Rules — CALLSIGN: INEY (Season «Rubicon»)

## Voice Lines & TTS Queue Workflow

Every time voice lines or hero inner thoughts are added, edited, or removed in `js/rubicon*.js`:

1. **Register lines in code:** In modular chapter files (`js/rubicon-ch*.js`, `js/rubicon-poly.js`, etc.), always define spoken NPC lines via `RubStage.E(who, en, ru, note)` and hero Russian inner thoughts via `RubStage.M(ru, note)` with a concise Russian director's `note` (delivery, pace, pauses).
2. **Sync the registry immediately:** Run:
   ```powershell
   node tools/voice/sync_voice_queue.mjs
   ```
   This scans all `js/rubicon*.js` files, compares against `audio/rubicon/manifest.json` and disk `.ogg` files, preserves all existing director's notes and custom `spoken` overrides, and updates:
   - `tools/voice/rubicon_voice_registry.json` — single source of truth across all chapters (`ready` vs `pending` vs `orphans`),
   - `tools/voice/pending_lines.json` — exact queue of unvoiced `mode: "main"` lines.
3. **Check warnings before committing or generating:**
   - Fill in any missing `note` reported by `sync_voice_queue.mjs`.
   - If a new character (`who`) is introduced, assign their Gemini TTS voice in `DEFAULT_VOICES` (`tools/voice/sync_voice_queue.mjs`) and `VOICES` + `DIRECTOR_HEADERS_25` (`tools/voice/gen_rubicon_ch1_v2_voices.py`).
4. **Generate only pending lines:**
   - Preview queue without spending quota: `python tools/voice/gen_rubicon_ch1_v2_voices.py --dry-run`
   - Generate all pending main lines: `python tools/voice/gen_rubicon_ch1_v2_voices.py`
   - Filter by chapter, scene, or speaker: `--chapter ch2`, `--scene r1-pocket`, `--who guard,kevin`, `--include-fresh`
   - Never re-generate already `ready` lines unless `--force` is explicitly intended. When new clips are saved, the script automatically updates `audio/rubicon/manifest.json`, bumps `manifest.json?v=...` in `js/audio.js`, and re-syncs the registry.

## Audio Safety Notes

- When writing OGG/Vorbis via `soundfile`, always write in `16384`-sample chunks (`sf.SoundFile`) to avoid `libsndfile` crashes on long clips (>15s).
- Verify `.ogg` files programmatically (OggS header, duration, active RMS, silence bounds) rather than loading binary `.ogg` files directly into model context via `read_file`.
