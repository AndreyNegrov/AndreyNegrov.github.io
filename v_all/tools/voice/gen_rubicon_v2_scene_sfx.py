"""Generate bespoke studio-grade Foley & UI SFX for the 3 reworked Chapter 1 scenes in v_all:
  - r1-lift (Stop-frame): lift-jolt, lift-hold-lock, lift-badge-scan, lift-key-beep, lift-release
  - r1-pocket (Cole's crossword): gate-word-open, gate-word-tile, gate-word-miss, gate-word-solved,
                                  gate-pocket-miss, gate-sleeve-rustle
  - r1-polygraph (Memory test): poly-cards-deal, poly-cards-fan, poly-card-pick, poly-card-reveal,
                                poly-list-start, poly-thump, poly-thump-heavy, poly-bite, poly-pen-draw

Reuses DSP utilities and chunked OGG/Vorbis writer from gen_rubicon_sound_design.py.
Run: python tools/voice/gen_rubicon_v2_scene_sfx.py
"""
from pathlib import Path
import numpy as np
import soundfile as sf

from gen_rubicon_sound_design import (
    OUT_SFX,
    SR,
    brown_noise,
    fade_edges,
    fft_bp,
    fft_hp,
    fft_lp,
    make_single_lub,
    pink_noise,
    place,
    stone_reverb_stereo,
    synth_fabric_rustle,
    write_ogg,
)


def build_lift_v2_sfx():
    print("\n=== 1. Lift 'Stop-Frame' SFX ===")

    # 1.1 lift-jolt.ogg: heavy emergency brake grab + vertical cabin drop thud + steel cable shudder
    rng = np.random.default_rng(701)
    n = int(1.35 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f_sub = 30.0 + 62.0 * np.exp(-t * 19.0)
    ph = 2 * np.pi * np.cumsum(f_sub) / SR
    thud = (np.sin(ph) * 0.9 + np.sin(2.0 * ph) * 0.42 + np.sin(3.0 * ph) * 0.22) * np.clip(t / 0.004, 0, 1) * np.exp(-t * 5.2)
    clamp = np.zeros(n, dtype=np.float32)
    for fm, dec, g in [(135.0, 8.5, 0.34), (228.0, 11.0, 0.30), (382.0, 16.0, 0.22), (610.0, 22.0, 0.14)]:
        clamp += np.sin(2 * np.pi * fm * t) * np.exp(-t * dec) * g
    rattle = fft_bp(pink_noise(n, rng), 180.0, 2200.0, order=2) * np.exp(-t * 6.5) * (0.45 + 0.35 * np.sin(2 * np.pi * 17.0 * t))
    # Secondary cabin sway knock 0.24s later
    sn = int(0.32 * SR); st = np.arange(sn, dtype=np.float32) / SR
    sway = (np.sin(2 * np.pi * (48.0 + 30.0 * np.exp(-st * 22.0)) * st) * 0.65 + fft_bp(brown_noise(sn, rng), 90, 620) * 0.55) * np.exp(-st * 9.0)
    buf = np.tanh((thud * 0.95 + clamp * 0.72 + rattle * 0.55) * 1.25).astype(np.float32)
    place(buf, sway, 0.24, 0.55)
    write_ogg(OUT_SFX / "lift-jolt.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.45, wet=0.22, lp_hz=2600.0, seed=701)[:n], 0.002, 0.14), target_rms_db=-14.0, max_peak=0.90)

    # 1.2 lift-hold-lock.ogg: matte security-hold relay + muted corporate double low pulse (no sirens)
    rng = np.random.default_rng(702)
    n = int(0.62 * SR)
    buf = np.zeros(n, dtype=np.float32)
    rn = int(0.035 * SR); rt = np.arange(rn, dtype=np.float32) / SR
    relay = (fft_bp(rng.standard_normal(rn).astype(np.float32), 1400, 4800) * 0.75 + np.sin(2 * np.pi * 290 * rt) * 0.45) * np.exp(-rt * 115.0)
    place(buf, relay, 0.01, 0.85)
    for dt_s, f0 in [(0.08, 220.0), (0.26, 185.0)]:
        bn = int(0.16 * SR); bt = np.arange(bn, dtype=np.float32) / SR
        tone = (np.sin(2 * np.pi * f0 * bt) * 0.72 + np.sin(2 * np.pi * f0 * 2.0 * bt) * 0.18 * np.exp(-bt * 12)) * np.clip(bt / 0.008, 0, 1) * np.exp(-bt * 15.0)
        place(buf, tone, dt_s, 0.65)
    write_ogg(OUT_SFX / "lift-hold-lock.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.32, wet=0.18, seed=702)[:n], 0.002, 0.05), target_rms_db=-18.5, max_peak=0.76)

    # 1.3 lift-badge-scan.ogg: plastic RFID card tap against steel panel + clean NFC beep
    rng = np.random.default_rng(703)
    n = int(0.42 * SR)
    buf = np.zeros(n, dtype=np.float32)
    tn = int(0.03 * SR); tt = np.arange(tn, dtype=np.float32) / SR
    tap = (fft_bp(rng.standard_normal(tn).astype(np.float32), 1200, 5200) * 0.72 + np.sin(2 * np.pi * 540 * tt) * 0.38) * np.exp(-tt * 150.0)
    place(buf, tap, 0.01, 0.82)
    for dt_s, f0, g in [(0.11, 880.0, 0.48), (0.18, 1174.66, 0.58)]:
        bn = int(0.12 * SR); bt = np.arange(bn, dtype=np.float32) / SR
        ch = (np.sin(2 * np.pi * f0 * bt) * 0.82 + np.sin(2 * np.pi * f0 * 2 * bt) * 0.10) * np.clip(bt / 0.004, 0, 1) * np.exp(-bt * 24.0)
        place(buf, ch, dt_s, g)
    write_ogg(OUT_SFX / "lift-badge-scan.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.28, wet=0.16, seed=703)[:n], 0.001, 0.03), target_rms_db=-19.0, max_peak=0.74)

    # 1.4 lift-key-beep.ogg: brushed-steel elevator keypad press (crisp tactile click + soft low confirmation tone)
    rng = np.random.default_rng(704)
    n = int(0.085 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    click = (fft_bp(rng.standard_normal(n).astype(np.float32), 1900, 6200) * 0.65 + np.sin(2 * np.pi * 1450 * t) * 0.25) * np.exp(-t * 175.0)
    pip = np.sin(2 * np.pi * 660.0 * t) * np.clip(t / 0.003, 0, 1) * np.exp(-t * 48.0) * 0.45
    write_ogg(OUT_SFX / "lift-key-beep.ogg", fade_edges((click + pip).astype(np.float32), 0.0005, 0.008), target_rms_db=-20.5, max_peak=0.66)

    # 1.5 lift-release.ogg: electromechanical brake unclamping + smooth motor re-engagement hum
    rng = np.random.default_rng(705)
    n = int(1.15 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    clunk_n = int(0.14 * SR); ct = np.arange(clunk_n, dtype=np.float32) / SR
    clunk = (np.sin(2 * np.pi * (160 + 90 * np.exp(-ct * 35)) * ct) * 0.68
             + fft_bp(rng.standard_normal(clunk_n).astype(np.float32), 450, 2900) * 0.55) * np.exp(-ct * 32.0)
    # Soft matte confirmation tone + smooth rising cabin motor hum
    f_hum = 56.0 + 36.0 * (1.0 - np.exp(-np.maximum(0.0, t - 0.16) * 2.8))
    ph_h = 2 * np.pi * np.cumsum(f_hum) / SR
    hum_env = np.clip((t - 0.16) / 0.18, 0, 1) * np.clip((1.15 - t) / 0.28, 0, 1)
    hum = (np.sin(ph_h) * 0.52 + np.sin(2 * ph_h) * 0.28 + np.sin(3 * ph_h) * 0.14
           + fft_bp(brown_noise(n, rng), 80, 460) * 0.28) * hum_env
    buf = hum.astype(np.float32)
    place(buf, clunk, 0.02, 0.90)
    # Subtle warm release chime (E4 -> B4)
    for dt_s, f0, g in [(0.09, 329.63, 0.36), (0.17, 493.88, 0.42)]:
        bn = int(0.24 * SR); bt = np.arange(bn, dtype=np.float32) / SR
        ch = np.sin(2 * np.pi * f0 * bt) * np.clip(bt / 0.006, 0, 1) * np.exp(-bt * 11.0)
        place(buf, ch, dt_s, g)
    write_ogg(OUT_SFX / "lift-release.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.40, wet=0.20, seed=705)[:n], 0.002, 0.12), target_rms_db=-17.5, max_peak=0.80)


def build_gate_v2_sfx():
    print("\n=== 2. Guard Post 'Cole's Crossword' SFX ===")

    # 2.1 gate-word-open.ogg: quiet mouse click + soft restrained matte newspaper/grid tone
    rng = np.random.default_rng(711)
    n = int(0.24 * SR)
    buf = np.zeros(n, dtype=np.float32)
    mn = int(0.024 * SR); mt = np.arange(mn, dtype=np.float32) / SR
    mclick = (fft_bp(rng.standard_normal(mn).astype(np.float32), 2200, 6800) * 0.72 + np.sin(2 * np.pi * 1750 * mt) * 0.22) * np.exp(-mt * 210.0)
    place(buf, mclick, 0.005, 0.75)
    tn = int(0.18 * SR); tt = np.arange(tn, dtype=np.float32) / SR
    soft = (np.sin(2 * np.pi * 523.25 * tt) * 0.55 + np.sin(2 * np.pi * 659.25 * tt) * 0.35) * np.clip(tt / 0.008, 0, 1) * np.exp(-tt * 17.0)
    place(buf, soft, 0.035, 0.48)
    write_ogg(OUT_SFX / "gate-word-open.ogg", fade_edges(buf, 0.001, 0.025), target_rms_db=-21.5, max_peak=0.60)

    # 2.2 gate-word-tile.ogg: ultra-short dry mechanical keycap click
    rng = np.random.default_rng(712)
    n = int(0.038 * SR); t = np.arange(n, dtype=np.float32) / SR
    key = (fft_bp(rng.standard_normal(n).astype(np.float32), 1800, 5600) * 0.70
           + np.sin(2 * np.pi * 920 * t) * 0.30 * np.exp(-t * 160)
           + fft_bp(pink_noise(n, rng), 350, 1200) * 0.32) * np.exp(-t * 165.0)
    write_ogg(OUT_SFX / "gate-word-tile.ogg", fade_edges(key, 0.0005, 0.005), target_rms_db=-20.5, max_peak=0.65)

    # 2.3 gate-word-miss.ogg: dull damped low thud ("тук"), zero siren / buzzer
    rng = np.random.default_rng(713)
    n = int(0.14 * SR); t = np.arange(n, dtype=np.float32) / SR
    thud = (np.sin(2 * np.pi * (145 * np.exp(-t * 24) + 72) * t) * 0.78
            + fft_bp(brown_noise(n, rng), 120, 680) * 0.42) * np.clip(t / 0.003, 0, 1) * np.exp(-t * 28.0)
    write_ogg(OUT_SFX / "gate-word-miss.ogg", fade_edges(thud, 0.001, 0.015), target_rms_db=-20.0, max_peak=0.68)

    # 2.4 gate-word-solved.ogg: warm short restrained chord + brisk burst of 6 office keyboard keystrokes (Cole typing!)
    rng = np.random.default_rng(714)
    n = int(1.05 * SR)
    buf = np.zeros(n, dtype=np.float32)
    # Warm matte triad (D4 + F#4 + A4, very restrained, not game-show)
    cn = int(0.34 * SR); ct = np.arange(cn, dtype=np.float32) / SR
    chord = (np.sin(2 * np.pi * 293.66 * ct) * 0.45
             + np.sin(2 * np.pi * 369.99 * ct) * 0.34
             + np.sin(2 * np.pi * 440.00 * ct) * 0.30) * np.clip(ct / 0.012, 0, 1) * np.exp(-ct * 7.8)
    place(buf, chord, 0.01, 0.55)
    # Cole typing the word on his desk keyboard (6 slightly uneven natural keystrokes + Enter)
    times = [0.18, 0.29, 0.39, 0.51, 0.62, 0.74, 0.87]
    for idx, ts in enumerate(times):
        kn = int(0.042 * SR); kt = np.arange(kn, dtype=np.float32) / SR
        is_enter = (idx == len(times) - 1)
        f_hi = 4200 if is_enter else 5400 + rng.uniform(-500, 500)
        f_body = 240 if is_enter else 680 + rng.uniform(-90, 90)
        k = (fft_bp(rng.standard_normal(kn).astype(np.float32), 1400, f_hi) * 0.68
             + np.sin(2 * np.pi * f_body * kt) * (0.48 if is_enter else 0.26)) * np.exp(-kt * (120 if is_enter else 175))
        place(buf, k, ts, 0.95 if is_enter else rng.uniform(0.68, 0.88))
    write_ogg(OUT_SFX / "gate-word-solved.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.55, wet=0.22, lp_hz=3200, seed=714)[:n], 0.002, 0.05), target_rms_db=-19.0, max_peak=0.75)

    # 2.5 gate-pocket-miss.ogg: brief jacket pocket fabric rustle, zero penalty
    rng = np.random.default_rng(715)
    rustle = synth_fabric_rustle(0.24, rng, 2100.0)
    write_ogg(OUT_SFX / "gate-pocket-miss.ogg", fade_edges(rustle, 0.008, 0.035), target_rms_db=-22.5, max_peak=0.55)

    # 2.6 gate-sleeve-rustle.ogg: quiet controlled exhale + soft sleeve cuff brush (sleight of hand clear)
    rng = np.random.default_rng(716)
    n = int(0.58 * SR); t = np.arange(n, dtype=np.float32) / SR
    buf = np.zeros(n, dtype=np.float32)
    slv = synth_fabric_rustle(0.26, rng, 2400.0)
    place(buf, slv, 0.02, 0.72)
    ex_n = int(0.42 * SR); et = np.arange(ex_n, dtype=np.float32) / SR
    exh = fft_bp(pink_noise(ex_n, rng), 300, 1400, order=2) * np.clip(et / 0.06, 0, 1) * np.exp(-et * 5.2)
    place(buf, exh, 0.14, 0.48)
    write_ogg(OUT_SFX / "gate-sleeve-rustle.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.48, wet=0.18, seed=716)[:n], 0.005, 0.05), target_rms_db=-21.5, max_peak=0.62)


def build_poly_v3_sfx():
    print("\n=== 3. Polygraph 'Memory Test' SFX ===")

    # 3.1 poly-cards-deal.ogg: dry crisp card deck placed & squared on matte desk
    rng = np.random.default_rng(721)
    n = int(0.52 * SR)
    buf = np.zeros(n, dtype=np.float32)
    # Soft box/deck slide on wood + dry cardboard square-up
    sn = int(0.22 * SR); st = np.arange(sn, dtype=np.float32) / SR
    slide = fft_bp(pink_noise(sn, rng), 900, 4400, order=2) * np.clip(st / 0.03, 0, 1) * np.exp(-st * 8.5)
    place(buf, slide, 0.02, 0.75)
    for dt_s, g in [(0.24, 0.80), (0.33, 0.65)]:
        cn = int(0.055 * SR); ct = np.arange(cn, dtype=np.float32) / SR
        tap = (fft_bp(rng.standard_normal(cn).astype(np.float32), 650, 3400) * 0.7 + np.sin(2 * np.pi * 190 * ct) * 0.35) * np.exp(-ct * 95.0)
        place(buf, tap, dt_s, g)
    write_ogg(OUT_SFX / "poly-cards-deal.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.22, wet=0.12, seed=721)[:n], 0.002, 0.04), target_rms_db=-20.0, max_peak=0.72)

    # 3.2 poly-cards-fan.ogg: 4 staggered dry playing cards fanned across the table
    rng = np.random.default_rng(722)
    n = int(0.68 * SR)
    buf = np.zeros(n, dtype=np.float32)
    for idx, dt_s in enumerate([0.03, 0.15, 0.27, 0.39]):
        cn = int(0.14 * SR); ct = np.arange(cn, dtype=np.float32) / SR
        lo = 1100 + idx * 120
        hi = 4600 + idx * 200
        flick = (fft_bp(pink_noise(cn, rng), lo, hi, order=2) * np.clip(ct / 0.015, 0, 1) * np.exp(-ct * 22.0)
                 + fft_bp(rng.standard_normal(cn).astype(np.float32), 2000, 6200) * np.exp(-ct * 110.0) * 0.35)
        place(buf, flick, dt_s, 0.80 + idx * 0.05)
    write_ogg(OUT_SFX / "poly-cards-fan.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.20, wet=0.12, seed=722)[:n], 0.002, 0.05), target_rms_db=-20.0, max_peak=0.72)

    # 3.3 poly-card-pick.ogg: single soft cardboard lift/snap
    rng = np.random.default_rng(723)
    n = int(0.14 * SR); t = np.arange(n, dtype=np.float32) / SR
    card = (fft_bp(pink_noise(n, rng), 1300, 5200, order=2) * np.clip(t / 0.008, 0, 1) * np.exp(-t * 32.0)
            + fft_bp(rng.standard_normal(n).astype(np.float32), 2200, 6400) * np.exp(-t * 140.0) * 0.42)
    write_ogg(OUT_SFX / "poly-card-pick.ogg", fade_edges(card, 0.001, 0.02), target_rms_db=-20.5, max_peak=0.68)

    # 3.4 poly-card-reveal.ogg: firm card flip-snap down onto desk
    rng = np.random.default_rng(724)
    n = int(0.24 * SR); t = np.arange(n, dtype=np.float32) / SR
    buf = np.zeros(n, dtype=np.float32)
    air = fft_bp(pink_noise(int(0.08 * SR), rng), 900, 3600) * np.exp(-np.arange(int(0.08 * SR), dtype=np.float32) / SR * 28.0)
    place(buf, air, 0.005, 0.50)
    sn = int(0.12 * SR); st = np.arange(sn, dtype=np.float32) / SR
    snap = (fft_bp(rng.standard_normal(sn).astype(np.float32), 1400, 5800) * 0.78
            + np.sin(2 * np.pi * (260 * np.exp(-st * 45) + 120) * st) * 0.42) * np.exp(-st * 75.0)
    place(buf, snap, 0.065, 0.95)
    write_ogg(OUT_SFX / "poly-card-reveal.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.22, wet=0.12, seed=724)[:n], 0.001, 0.03), target_rms_db=-18.5, max_peak=0.78)

    # 3.5 poly-list-start.ogg: stylus landing on graph paper + subtle damped stepper motor paper feed
    rng = np.random.default_rng(725)
    n = int(0.55 * SR); t = np.arange(n, dtype=np.float32) / SR
    buf = np.zeros(n, dtype=np.float32)
    # Stylus click on paper
    cn = int(0.03 * SR); ct = np.arange(cn, dtype=np.float32) / SR
    drop = (fft_bp(rng.standard_normal(cn).astype(np.float32), 2000, 6200) * 0.65 + np.sin(2 * np.pi * 840 * ct) * 0.30) * np.exp(-ct * 165.0)
    place(buf, drop, 0.015, 0.78)
    # Quiet paper feed motor hum + micro-paper grain
    env = np.clip((t - 0.05) / 0.06, 0, 1) * np.clip((0.55 - t) / 0.14, 0, 1)
    motor = (np.sin(2 * np.pi * 138.0 * t) * 0.25 + np.sin(2 * np.pi * 276.0 * t) * 0.14
             + fft_bp(pink_noise(n, rng), 1100, 3800) * 0.28) * env
    buf += motor.astype(np.float32)
    write_ogg(OUT_SFX / "poly-list-start.ogg", fade_edges(buf, 0.002, 0.06), target_rms_db=-22.0, max_peak=0.58)

    # 3.6 poly-thump.ogg & poly-thump-heavy.ogg: SIGNATURE SOUND — heavy muffled "inside-the-head" recognition thump!
    # Zero sharp attack, deep organic chest/head low-end + phone-audible 155-185Hz body
    for fname, f_hi, f_lo, rms_db, pk_lim, seed in [
        ("poly-thump.ogg", 94.0, 44.0, -14.5, 0.88, 726),
        ("poly-thump-heavy.ogg", 104.0, 40.0, -11.8, 0.94, 727),
    ]:
        rng = np.random.default_rng(seed)
        n = int(0.62 * SR); t = np.arange(n, dtype=np.float32) / SR
        lub = make_single_lub(SR, f_hi=f_hi, f_lo=f_lo, dur=0.44, overtone_mix=0.42, lp_hz=230.0, rng=rng)
        # Soft non-click attack (14ms ramp) so it feels genuinely internal, never percussive/drum-like
        atk = np.clip(np.arange(len(lub), dtype=np.float32) / (0.014 * SR), 0, 1)
        lub = lub * atk
        # Add subtle inner-ear pressure whoosh (low-passed brown noise)
        press = fft_lp(brown_noise(n, rng), 140.0, order=2) * np.clip(t / 0.03, 0, 1) * np.exp(-t * 6.5) * 0.38
        buf = press.astype(np.float32)
        place(buf, lub, 0.01, 1.0)
        write_ogg(OUT_SFX / fname, fade_edges(buf, 0.004, 0.08), target_rms_db=rms_db, max_peak=pk_lim)

    # 3.7 poly-bite.ogg: tiny barely-audible damp teeth click + sharp dry pen scratch upward on graph paper
    rng = np.random.default_rng(728)
    n = int(0.32 * SR); t = np.arange(n, dtype=np.float32) / SR
    buf = np.zeros(n, dtype=np.float32)
    # Damp teeth click (quiet, very brief, close/dry)
    tn = int(0.018 * SR); tt = np.arange(tn, dtype=np.float32) / SR
    bite = (fft_bp(rng.standard_normal(tn).astype(np.float32), 2400, 6800) * 0.60 + np.sin(2 * np.pi * 1620 * tt) * 0.24) * np.exp(-tt * 260.0)
    place(buf, bite, 0.01, 0.55)
    # Sharp dry pen scratch sweeping up (0.06..0.24s)
    pn = int(0.19 * SR); pt = np.arange(pn, dtype=np.float32) / SR
    f_scr = 1400.0 + 1900.0 * (pt / 0.19) ** 1.2
    ph = 2 * np.pi * np.cumsum(f_scr) / SR
    scratch = (fft_bp(pink_noise(pn, rng), 1800, 6200, order=2) * 0.72 + np.sin(ph) * 0.18) * np.clip(pt / 0.012, 0, 1) * np.exp(-pt * 11.0)
    place(buf, scratch, 0.055, 0.92)
    write_ogg(OUT_SFX / "poly-bite.ogg", fade_edges(buf, 0.001, 0.025), target_rms_db=-19.0, max_peak=0.74)

    # 3.8 poly-pen-draw.ogg: subtle dry ink stylus glide across paper for plain/calm "No."
    rng = np.random.default_rng(729)
    n = int(0.16 * SR); t = np.arange(n, dtype=np.float32) / SR
    draw = fft_bp(pink_noise(n, rng), 1500, 4800, order=2) * np.clip(t / 0.015, 0, 1) * np.exp(-t * 16.0)
    write_ogg(OUT_SFX / "poly-pen-draw.ogg", fade_edges(draw, 0.002, 0.02), target_rms_db=-23.5, max_peak=0.50)


def main():
    build_lift_v2_sfx()
    build_gate_v2_sfx()
    build_poly_v3_sfx()
    print("\nALL V2 SCENE SFX GENERATED!")


if __name__ == "__main__":
    main()
