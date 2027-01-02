"""Studio-grade procedural sound design generator for CALLSIGN: INEY — Rubicon Ch.1 'Alien Voice'.

Generates:
  1. Bespoke modern dark score layers (zero jazz/retro/cartoon, phone-audible 150-250Hz overtones):
       audio/rubicon/rubicon-gate-drone.ogg
       audio/rubicon/rubicon-poly-drone.ogg
  2. Bespoke seamless stereo scene ambiences:
       audio/rubicon/amb/amb-*.ogg
  3. Physical Foley, organic heartbeat variations, spikes, heat, vault slam, and matte corporate UI SFX:
       audio/rubicon/sfx/*.ogg

Run: python tools/voice/gen_rubicon_sound_design.py
"""
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
OUT_ROOT = ROOT / "audio" / "rubicon"
OUT_AMB = OUT_ROOT / "amb"
OUT_SFX = OUT_ROOT / "sfx"
OUT_AMB.mkdir(parents=True, exist_ok=True)
OUT_SFX.mkdir(parents=True, exist_ok=True)

SR = 44100


# ─────────────────────── DSP UTILITIES ───────────────────────

def fft_lp(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    n = len(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    H = 1.0 / np.sqrt(1.0 + (freqs / max(15.0, float(cutoff))) ** (2 * order))
    return np.fft.irfft(np.fft.rfft(x) * H, n=n).astype(np.float32)


def fft_hp(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    n = len(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    with np.errstate(divide="ignore"):
        ratio = np.where(freqs > 1e-6, float(cutoff) / freqs, 1e9)
    H = 1.0 / np.sqrt(1.0 + ratio ** (2 * order))
    H[0] = 0.0
    return np.fft.irfft(np.fft.rfft(x) * H, n=n).astype(np.float32)


def fft_bp(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    return fft_lp(fft_hp(x, lo, order=order), hi, order=order)


def fft_peak(x: np.ndarray, f0: float, bw: float, gain_db: float) -> np.ndarray:
    n = len(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    g = 10.0 ** (gain_db / 20.0) - 1.0
    bell = np.exp(-0.5 * ((freqs - f0) / max(10.0, bw)) ** 2)
    return np.fft.irfft(np.fft.rfft(x) * (1.0 + g * bell), n=n).astype(np.float32)


def pink_noise(n: int, rng: np.random.Generator) -> np.ndarray:
    w = rng.standard_normal(n).astype(np.float64)
    X = np.fft.rfft(w)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    with np.errstate(divide="ignore"):
        scale = np.where(freqs > 1.0, 1.0 / np.sqrt(np.maximum(freqs, 1.0)), 1.0)
    scale[0] = 0.0
    y = np.fft.irfft(X * scale, n=n)
    y /= max(float(np.std(y)), 1e-9)
    return y.astype(np.float32)


def brown_noise(n: int, rng: np.random.Generator) -> np.ndarray:
    w = rng.standard_normal(n).astype(np.float64)
    X = np.fft.rfft(w)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    with np.errstate(divide="ignore"):
        scale = np.where(freqs > 8.0, 1.0 / np.maximum(freqs, 8.0), 1.0 / 8.0)
    scale[0] = 0.0
    y = np.fft.irfft(X * scale, n=n)
    y /= max(float(np.std(y)), 1e-9)
    return y.astype(np.float32)


def env_ad(n: int, attack_s: float, decay_pow: float = 1.0) -> np.ndarray:
    t = np.arange(n, dtype=np.float32) / SR
    a = np.clip(t / max(1e-4, attack_s), 0.0, 1.0)
    rel = np.clip(1.0 - t / max(1e-4, n / SR), 0.0, 1.0) ** decay_pow
    return (a * rel).astype(np.float32)


def fade_edges(x: np.ndarray, fi_s: float = 0.004, fo_s: float = 0.015) -> np.ndarray:
    y = x.copy()
    fi = min(len(y) // 3, max(1, int(fi_s * SR)))
    fo = min(len(y) // 3, max(1, int(fo_s * SR)))
    ri = np.linspace(0.0, 1.0, fi, dtype=np.float32)
    ro = np.linspace(1.0, 0.0, fo, dtype=np.float32)
    if y.ndim == 2:
        y[:fi] *= ri[:, None]
        y[-fo:] *= ro[:, None]
    else:
        y[:fi] *= ri
        y[-fo:] *= ro
    return y


def make_loop_seamless(stereo: np.ndarray, xfade_s: float = 1.8) -> np.ndarray:
    """Equal-power circular crossfade so a stereo buffer loops with zero seam."""
    xf = min(stereo.shape[0] // 4, int(xfade_s * SR))
    body = stereo.shape[0] - xf
    out = np.zeros((body, 2), dtype=np.float32)
    p = np.linspace(0.0, 1.0, xf, dtype=np.float32)[:, None]
    a = np.sin(p * np.pi * 0.5)
    b = np.cos(p * np.pi * 0.5)
    out[:xf] = stereo[:xf] * a + stereo[body:] * b
    out[xf:] = stereo[xf:body]
    return out


def stone_reverb_stereo(mono: np.ndarray, rt60: float = 0.72, wet: float = 0.28, lp_hz: float = 3600.0, seed: int = 11) -> np.ndarray:
    """Physically convincing cold stone-and-glass hall reverb via FFT convolution."""
    rng = np.random.default_rng(seed)
    ir_len = int((rt60 + 0.15) * SR)
    t = np.arange(ir_len, dtype=np.float32) / SR
    decay = np.exp(-6.9077 * t / max(0.08, rt60))
    # Early reflections + diffuse cold tail
    ir_l = rng.standard_normal(ir_len).astype(np.float32) * decay * 0.16
    ir_r = rng.standard_normal(ir_len).astype(np.float32) * decay * 0.16
    # Suppress pre-delay noise before 10 ms
    pre = int(0.011 * SR)
    ir_l[:pre] = 0.0
    ir_r[:pre] = 0.0
    # Crisp early reflections
    for dt_ms, gl, gr in [(12.5, 0.42, 0.25), (19.2, 0.22, 0.38), (28.4, 0.30, 0.26), (41.0, 0.20, 0.24), (56.5, 0.15, 0.14)]:
        idx = int(dt_ms * 0.001 * SR)
        if idx < ir_len:
            ir_l[idx] += gl
            ir_r[idx] += gr
    ir_l = fft_lp(ir_l, lp_hz, order=1)
    ir_r = fft_lp(ir_r, lp_hz, order=1)
    # Normalize IR energy
    ir_norm = np.sqrt(np.sum(ir_l ** 2) + 1e-9)
    ir_l /= ir_norm
    ir_r /= ir_norm

    n_out = len(mono) + ir_len
    n_fft = 1 << int(np.ceil(np.log2(n_out)))
    X = np.fft.rfft(mono, n=n_fft)
    wl = np.fft.irfft(X * np.fft.rfft(ir_l, n=n_fft), n=n_fft)[:n_out]
    wr = np.fft.irfft(X * np.fft.rfft(ir_r, n=n_fft), n=n_fft)[:n_out]
    dry = np.zeros(n_out, dtype=np.float32)
    dry[:len(mono)] = mono
    out = np.stack([dry + wl * wet, dry + wr * wet], axis=1).astype(np.float32)
    return out


def write_ogg(path: Path, data: np.ndarray, target_rms_db: float | None = None, max_peak: float = 0.88):
    arr = np.asarray(data, dtype=np.float32)
    if arr.ndim == 1:
        arr = np.stack([arr, arr], axis=1)
    arr = np.nan_to_num(arr, nan=0.0, posinf=0.0, neginf=0.0)
    if target_rms_db is not None:
        rms = float(np.sqrt(np.mean(arr ** 2)))
        if rms > 1e-7:
            want = 10.0 ** (target_rms_db / 20.0)
            arr = arr * (want / rms)
    peak = float(np.max(np.abs(arr)))
    if peak > max_peak:
        # Soft saturation limiting for clean peaks
        arr = np.tanh(arr * (max_peak / peak) * 1.06) / np.tanh(1.06) * max_peak
    arr = np.ascontiguousarray(arr, dtype=np.float32)
    tmp = path.with_suffix(".tmp.ogg")
    with sf.SoundFile(str(tmp), mode="w", samplerate=SR, channels=arr.shape[1], format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(arr), 16384):
            f.write(arr[i:i + 16384])
    tmp.replace(path)
    dur = len(arr) / SR
    rms_db = 20.0 * np.log10(max(float(np.sqrt(np.mean(arr ** 2))), 1e-9))
    pk_db = 20.0 * np.log10(max(float(np.max(np.abs(arr))), 1e-9))
    print(f"  ✓ {path.relative_to(OUT_ROOT)!s:36s} {dur:5.2f}s | RMS {rms_db:5.1f} dB | peak {pk_db:5.1f} dB")


def place(buf: np.ndarray, sig: np.ndarray, start_s: float, gain: float = 1.0):
    i0 = int(round(start_s * SR))
    if i0 < 0 or i0 >= len(buf):
        return
    n = min(len(sig), len(buf) - i0)
    if buf.ndim == 2 and sig.ndim == 1:
        buf[i0:i0 + n, 0] += sig[:n] * gain
        buf[i0:i0 + n, 1] += sig[:n] * gain
    else:
        buf[i0:i0 + n] += sig[:n] * gain


# ─────────────────────── 1. BESPOKE MUSIC DRONES ───────────────────────

def build_gate_drone():
    """4.5 Security Gate — cold architectural low drone, ZERO rhythm, phone-audible 150-250Hz overtones."""
    rng = np.random.default_rng(101)
    dur = 32.0
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    # Exact loop-locked LFOs (integer cycles over 32s)
    lfo1 = 0.5 + 0.5 * np.sin(2 * np.pi * (1.0 / dur) * t)
    lfo2 = 0.5 + 0.5 * np.sin(2 * np.pi * (2.0 / dur) * t + 1.1)
    lfo3 = 0.5 + 0.5 * np.sin(2 * np.pi * (3.0 / dur) * t + 2.4)

    # Fundamental D1 (36.71 Hz) + D2 (73.42 Hz) + A2 (110 Hz) + phone-critical D3 (146.83 Hz) + A3 (220 Hz)
    def bowed_voice(f0, detune_hz, phase0):
        # Integer-cycle detune so loop stays seamless!
        k_cyc = max(1, round(abs(detune_hz) * dur))
        df = np.sign(detune_hz) * (k_cyc / dur) if detune_hz != 0 else 0.0
        f_exact = round(f0 * dur) / dur
        ph = 2 * np.pi * (f_exact + df) * t + phase0
        # Slight warm bowed-cello harmonic richness
        return (np.sin(ph) * 0.72 + np.sin(2 * ph) * 0.22 + np.sin(3 * ph) * 0.06)

    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    # Sub + low-mid core (audible both on studio monitors & tiny phone speakers via 147Hz & 220Hz!)
    sub = bowed_voice(55.0, 0.0, 0.0) * 0.42 + bowed_voice(73.42, 0.0, 0.4) * 0.34
    body_l = bowed_voice(146.83, -0.06, 0.2) * (0.28 + 0.09 * lfo1) + bowed_voice(220.0, +0.09, 1.3) * (0.20 + 0.08 * lfo2)
    body_r = bowed_voice(146.83, +0.06, 0.7) * (0.28 + 0.09 * (1 - lfo1)) + bowed_voice(220.0, -0.09, 2.1) * (0.20 + 0.08 * (1 - lfo2))

    # Cold tension minor-2nd/9th glass shimmer far behind (E4=329.6, F4=349.2, A4=440 — super quiet!)
    glass_l = (bowed_voice(329.63, -0.09, 0.5) * 0.055 * (0.4 + 0.6 * lfo3)
               + bowed_voice(440.0, +0.06, 1.9) * 0.045 * (0.3 + 0.7 * lfo2))
    glass_r = (bowed_voice(349.23, +0.06, 1.1) * 0.040 * (0.3 + 0.7 * lfo1)
               + bowed_voice(440.0, -0.06, 0.3) * 0.045 * (0.4 + 0.6 * (1 - lfo3)))

    # Subtle filtered cold air texture moving gently in stereo
    air_l = fft_bp(pink_noise(n, rng), 180.0, 620.0, order=2) * (0.045 + 0.02 * lfo2)
    air_r = fft_bp(pink_noise(n, rng), 180.0, 620.0, order=2) * (0.045 + 0.02 * (1 - lfo2))

    l = sub + body_l + glass_l + air_l
    r = sub + body_r + glass_r + air_r

    # Gentle warm saturation and dark modern top-cut
    l = fft_lp(np.tanh(l * 0.9).astype(np.float32), 1400.0, order=2)
    r = fft_lp(np.tanh(r * 0.9).astype(np.float32), 1400.0, order=2)
    stereo = make_loop_seamless(np.stack([l, r], axis=1), xfade_s=2.0)
    write_ogg(OUT_ROOT / "rubicon-gate-drone.ogg", stereo, target_rms_db=-20.5, max_peak=0.72)


def build_poly_drone():
    """4.6 Polygraph — barely audible claustrophobic dark low tone, yields completely to heart & Vance."""
    rng = np.random.default_rng(102)
    dur = 32.0
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    lfo1 = 0.5 + 0.5 * np.sin(2 * np.pi * (1.0 / dur) * t)
    lfo2 = 0.5 + 0.5 * np.sin(2 * np.pi * (2.0 / dur) * t + 0.8)

    def tone_exact(f0, cyc_off, ph0):
        f = round(f0 * dur) / dur + cyc_off / dur
        return np.sin(2 * np.pi * f * t + ph0)

    # Dark C#1 / G#1 / C#2 / G#2 (69.3 Hz, 138.6 Hz, 207.65 Hz) — strong 150-240Hz body for phone speakers!
    sub = tone_exact(69.30, 0, 0.0) * 0.45 + tone_exact(103.83, 0, 0.5) * 0.25
    mid_l = tone_exact(138.59, -1, 0.3) * (0.34 + 0.08 * lfo1) + tone_exact(207.65, +2, 1.1) * (0.24 + 0.06 * lfo2)
    mid_r = tone_exact(138.59, +1, 1.4) * (0.34 + 0.08 * (1 - lfo1)) + tone_exact(207.65, -2, 2.2) * (0.24 + 0.06 * (1 - lfo2))
    # Subtle dark fifth tension (219 Hz / D3 faint rubbing pressure — psychological unease, zero melody)
    rub_l = tone_exact(218.0, +1, 0.2) * 0.055 * lfo2
    rub_r = tone_exact(218.0, -1, 1.8) * 0.055 * (1 - lfo2)

    air_l = fft_bp(brown_noise(n, rng), 90.0, 320.0, order=2) * 0.06
    air_r = fft_bp(brown_noise(n, rng), 90.0, 320.0, order=2) * 0.06

    l = fft_lp(np.tanh((sub + mid_l + rub_l + air_l) * 0.95).astype(np.float32), 680.0, order=2)
    r = fft_lp(np.tanh((sub + mid_r + rub_r + air_r) * 0.95).astype(np.float32), 680.0, order=2)
    stereo = make_loop_seamless(np.stack([l, r], axis=1), xfade_s=2.0)
    write_ogg(OUT_ROOT / "rubicon-poly-drone.ogg", stereo, target_rms_db=-22.5, max_peak=0.65)


# ─────────────────────── 2. BESPOKE SCENE AMBIENCES ───────────────────────

def build_ambiences():
    # 2.1 Clinic corridor behind closed door (r1-tablet)
    rng = np.random.default_rng(201)
    dur = 26.0
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    hvac_l = fft_bp(brown_noise(n, rng), 45.0, 260.0, order=2) * 0.45 + fft_bp(pink_noise(n, rng), 260.0, 820.0, order=2) * 0.14
    hvac_r = fft_bp(brown_noise(n, rng), 45.0, 260.0, order=2) * 0.45 + fft_bp(pink_noise(n, rng), 260.0, 820.0, order=2) * 0.14
    bed = np.stack([hvac_l, hvac_r], axis=1)

    # Distant muffled medical cart rolling past around t=5..10s
    cart_len = int(4.8 * SR)
    ct = np.arange(cart_len, dtype=np.float32) / SR
    cart_env = np.sin(np.pi * ct / 4.8) ** 1.6
    rattle = fft_bp(pink_noise(cart_len, rng), 140.0, 520.0, order=2) * (0.7 + 0.3 * np.sin(2 * np.pi * 11.5 * ct))
    squeak = np.sin(2 * np.pi * (860.0 + 40.0 * np.sin(2 * np.pi * 2.2 * ct)) * ct) * 0.015 * (np.sin(2 * np.pi * 1.4 * ct) > 0.3)
    cart_m = fft_lp((rattle * 0.25 + squeak) * cart_env, 620.0)
    pan_c = np.linspace(0.25, 0.75, cart_len, dtype=np.float32)
    place(bed, np.stack([cart_m * (1 - pan_c), cart_m * pan_c], axis=1), 4.5, gain=0.9)

    # Distant muffled footsteps behind door (t=13.5..17.5s)
    for k in range(7):
        st_len = int(0.16 * SR)
        step = fft_lp(brown_noise(st_len, rng) * env_ad(st_len, 0.008, 3.2), 240.0) * (0.42 if k % 2 == 0 else 0.34)
        p = 0.7 - k * 0.06
        place(bed, np.stack([step * (1 - p), step * p], axis=1), 13.5 + k * 0.56, gain=0.75)

    # Distant muffled nurse desk murmur behind door (t=19.2..22.8s)
    mur_len = int(3.4 * SR)
    mt = np.arange(mur_len, dtype=np.float32) / SR
    syl = np.maximum(0.0, np.sin(2 * np.pi * 3.1 * mt) * np.sin(2 * np.pi * 0.7 * mt + 0.4))
    mur = fft_bp(pink_noise(mur_len, rng), 180.0, 460.0, order=2) * syl * 0.24
    place(bed, np.stack([mur * 0.65, mur * 0.35], axis=1), 19.0, gain=0.7)

    write_ogg(OUT_AMB / "amb-clinic-corridor.ogg", make_loop_seamless(bed, 2.0), target_rms_db=-29.0, max_peak=0.55)

    # 2.2 Elevator cab (r1-lift) — modern traction motor hum + clean vent, zero rain
    rng = np.random.default_rng(202)
    dur = 18.0
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f1 = round(60.0 * dur) / dur
    motor = (0.42 * np.sin(2 * np.pi * f1 * t)
             + 0.22 * np.sin(2 * np.pi * 2 * f1 * t + 0.3)
             + 0.14 * np.sin(2 * np.pi * 3 * f1 * t + 0.9)
             + 0.06 * np.sin(2 * np.pi * 4 * f1 * t)).astype(np.float32)
    vent_l = fft_bp(pink_noise(n, rng), 280.0, 1850.0, order=2) * 0.18 + fft_lp(brown_noise(n, rng), 160.0) * 0.35
    vent_r = fft_bp(pink_noise(n, rng), 280.0, 1850.0, order=2) * 0.18 + fft_lp(brown_noise(n, rng), 160.0) * 0.35
    cab = np.stack([motor * 0.35 + vent_l, motor * 0.35 + vent_r], axis=1)
    write_ogg(OUT_AMB / "amb-lift-cab.ogg", make_loop_seamless(cab, 1.8), target_rms_db=-29.5, max_peak=0.55)

    # 2.3 Floor 7 office hallway air + faint glass facade rain (enters when elevator doors open!)
    rng = np.random.default_rng(203)
    dur = 14.0
    n = int(dur * SR)
    fl_l = fft_bp(pink_noise(n, rng), 220.0, 3400.0, order=1) * 0.25 + fft_lp(brown_noise(n, rng), 220.0) * 0.28
    fl_r = fft_bp(pink_noise(n, rng), 220.0, 3400.0, order=1) * 0.25 + fft_lp(brown_noise(n, rng), 220.0) * 0.28
    # Faint open-office HVAC & subtle distant rain hiss
    rain_hiss_l = fft_bp(pink_noise(n, rng), 1200.0, 5200.0, order=2) * 0.12
    rain_hiss_r = fft_bp(pink_noise(n, rng), 1200.0, 5200.0, order=2) * 0.12
    floor7 = np.stack([fl_l + rain_hiss_l, fl_r + rain_hiss_r], axis=1)
    write_ogg(OUT_AMB / "amb-lift-floor7.ogg", make_loop_seamless(floor7, 1.6), target_rms_db=-27.5, max_peak=0.55)

    # 2.4 Security Gate Hall (r1-pocket) — stone & glass spacious lobby, water cooler hum, monitor hum, distant elevator
    rng = np.random.default_rng(204)
    dur = 26.0
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # Architectural large atrium room tone
    air_l = fft_bp(pink_noise(n, rng), 120.0, 2400.0, order=2) * 0.14 + fft_lp(brown_noise(n, rng), 140.0) * 0.34
    air_r = fft_bp(pink_noise(n, rng), 120.0, 2400.0, order=2) * 0.14 + fft_lp(brown_noise(n, rng), 140.0) * 0.34
    # Water cooler compressor hum slightly left (120Hz + 240Hz + 360Hz, super clean & realistic)
    fc = round(120.0 * dur) / dur
    cooler = (0.16 * np.sin(2 * np.pi * fc * t) + 0.09 * np.sin(2 * np.pi * 2 * fc * t + 0.4)
              + 0.03 * np.sin(2 * np.pi * 3 * fc * t)).astype(np.float32)
    # Faint monitor power supply hum slightly right
    fm = round(180.0 * dur) / dur
    mon_hum = (0.045 * np.sin(2 * np.pi * fm * t)).astype(np.float32)
    hall = np.stack([air_l + cooler * 0.8 + mon_hum * 0.25, air_r + cooler * 0.45 + mon_hum * 0.75], axis=1)
    # One very faint distant water cooler bubble glug around t=9s and t=20s
    for bt in (9.2, 20.6):
        bl = int(0.18 * SR)
        tt = np.arange(bl, dtype=np.float32) / SR
        f_bub = 240.0 + 360.0 * (tt / 0.18) ** 1.4
        bub = np.sin(2 * np.pi * np.cumsum(f_bub) / SR) * np.sin(np.pi * tt / 0.18) ** 2 * 0.065
        place(hall, np.stack([bub * 0.85, bub * 0.45], axis=1), bt)
    write_ogg(OUT_AMB / "amb-gate-hall.ogg", make_loop_seamless(hall, 2.0), target_rms_db=-30.0, max_peak=0.50)

    # 2.5 Polygraph dead office (r1-polygraph) — carpet, acoustic panels, thick-glass low rain rumble
    rng = np.random.default_rng(205)
    dur = 22.0
    n = int(dur * SR)
    # Ultra-damped dead room floor + deep muffled distant rain behind thick glass (LP 230 Hz!)
    pl = fft_lp(brown_noise(n, rng), 180.0, order=2) * 0.36 + fft_bp(pink_noise(n, rng), 120.0, 420.0, order=2) * 0.08
    pr = fft_lp(brown_noise(n, rng), 180.0, order=2) * 0.36 + fft_bp(pink_noise(n, rng), 120.0, 420.0, order=2) * 0.08
    write_ogg(OUT_AMB / "amb-poly-room.ogg", make_loop_seamless(np.stack([pl, pr], axis=1), 2.0), target_rms_db=-34.5, max_peak=0.35)

    # 2.6 Cold open dry room (r1-cold) — bone-dry silent room without rain
    rng = np.random.default_rng(206)
    dur = 16.0
    n = int(dur * SR)
    cl = fft_bp(brown_noise(n, rng), 55.0, 260.0, order=2) * 0.25
    cr = fft_bp(brown_noise(n, rng), 55.0, 260.0, order=2) * 0.25
    write_ogg(OUT_AMB / "amb-cold-room.ogg", make_loop_seamless(np.stack([cl, cr], axis=1), 1.6), target_rms_db=-39.0, max_peak=0.25)

    # 2.7 Basement Level B1 teaser (r1-next) — deep chiller hum, concrete ventilation, echoing water drips
    rng = np.random.default_rng(207)
    dur = 26.0
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    fb = round(55.0 * dur) / dur
    chiller = (0.38 * np.sin(2 * np.pi * fb * t)
               + 0.24 * np.sin(2 * np.pi * 2 * fb * t + 0.4)
               + 0.16 * np.sin(2 * np.pi * 3 * fb * t + 1.1)
               + 0.10 * np.sin(2 * np.pi * 4 * fb * t)).astype(np.float32)
    duct_l = fft_bp(brown_noise(n, rng), 45.0, 340.0, order=2) * 0.40 + fft_bp(pink_noise(n, rng), 340.0, 1400.0, order=2) * 0.10
    duct_r = fft_bp(brown_noise(n, rng), 45.0, 340.0, order=2) * 0.40 + fft_bp(pink_noise(n, rng), 340.0, 1400.0, order=2) * 0.10
    b1 = np.stack([chiller * 0.32 + duct_l, chiller * 0.32 + duct_r], axis=1)
    # Realistic echoing concrete water drips!
    for dt_s, base_f, pan in [(2.8, 1280.0, 0.28), (7.9, 1520.0, 0.72), (14.4, 1140.0, 0.35), (19.6, 1390.0, 0.68), (22.8, 1210.0, 0.42)]:
        dl = int(0.055 * SR)
        tt = np.arange(dl, dtype=np.float32) / SR
        f_sw = base_f * (1.0 + 0.95 * (tt / 0.055) ** 1.3)
        drip = np.sin(2 * np.pi * np.cumsum(f_sw) / SR) * env_ad(dl, 0.002, 2.8) * 0.22
        drip_st = stone_reverb_stereo(drip, rt60=1.25, wet=0.58, lp_hz=2800.0, seed=int(base_f))
        drip_st[:, 0] *= (1.2 - pan * 0.6)
        drip_st[:, 1] *= (0.6 + pan * 0.6)
        place(b1, drip_st, dt_s, gain=0.85)
    write_ogg(OUT_AMB / "amb-basement-b1.ogg", make_loop_seamless(b1, 2.0), target_rms_db=-26.5, max_peak=0.65)


# ─────────────────────── 3. HEARTBEAT, SPIKE, HEAT ───────────────────────

def make_single_lub(sr: int, f_hi: float, f_lo: float, dur: float, overtone_mix: float, lp_hz: float, rng: np.random.Generator) -> np.ndarray:
    n = int(dur * sr)
    t = np.arange(n, dtype=np.float32) / sr
    freq = f_lo + (f_hi - f_lo) * np.exp(-t * 26.0)
    ph = 2 * np.pi * np.cumsum(freq) / sr
    sub = np.sin(ph)
    # Phone-audible warm chest harmonics (150-240 Hz!)
    harm = np.sin(2.0 * ph + 0.2) * 0.52 + np.sin(3.0 * ph + 0.5) * 0.28
    # Organic tissue thump noise puff
    tissue = fft_bp(brown_noise(n, rng), 45.0, 260.0, order=2) * 0.28
    env = np.clip(t / 0.011, 0.0, 1.0) * np.exp(-t * (13.0 if dur > 0.18 else 19.0))
    sig = (sub * 0.85 + harm * overtone_mix + tissue * 0.45) * env
    sig = np.tanh(sig * 1.35)
    return fft_lp(sig.astype(np.float32), lp_hz, order=2)


def build_heartbeats():
    """3.1 Heartbeat — 3 organic variations per zone (soft <=86, mid 86-110, hot >110 with dry click)."""
    for zone, params in [
        ("soft", dict(f1=(64, 34), f2=(82, 46), dub_gain=0.18, dub_dt=0.22, ov=0.45, lp=215.0, click=0.0, rms=-19.0)),
        ("mid",  dict(f1=(74, 38), f2=(96, 52), dub_gain=0.58, dub_dt=0.185, ov=0.68, lp=360.0, click=0.0, rms=-15.5)),
        ("hot",  dict(f1=(82, 42), f2=(108, 56), dub_gain=0.72, dub_dt=0.155, ov=0.85, lp=560.0, click=0.22, rms=-13.2)),
    ]:
        for idx in range(1, 4):
            rng = np.random.default_rng(300 + idx * 17 + len(zone) * 31)
            j_p = 1.0 + rng.uniform(-0.035, 0.035)
            j_dt = params["dub_dt"] + rng.uniform(-0.008, 0.008)
            buf = np.zeros(int(0.50 * SR), dtype=np.float32)
            s1 = make_single_lub(SR, params["f1"][0] * j_p, params["f1"][1] * j_p, 0.22, params["ov"], params["lp"], rng)
            s2 = make_single_lub(SR, params["f2"][0] * j_p, params["f2"][1] * j_p, 0.16, params["ov"] * 1.1, params["lp"] * 1.15, rng)
            place(buf, s1, 0.004, 1.0)
            place(buf, s2, 0.004 + j_dt, params["dub_gain"])
            if params["click"] > 0:
                # Dry sensor/nerve micro-click above 110 BPM threshold
                cl_n = int(0.014 * SR)
                cl = fft_bp(rng.standard_normal(cl_n).astype(np.float32), 2300.0, 3900.0, order=2) * env_ad(cl_n, 0.0008, 4.5)
                place(buf, cl, 0.004, params["click"] * rng.uniform(0.88, 1.12))
            buf = fade_edges(buf, 0.003, 0.025)
            write_ogg(OUT_SFX / f"hb-{zone}-{idx}.ogg", buf, target_rms_db=params["rms"], max_peak=0.88)


def build_spikes_and_heat():
    """3.5 Spike (skipped-beat dip + 2 rapid heavy beats) & 3.6 Heat (dull thud + electrical static)."""
    # Spikes (normal & heavy for poly.name / cold.spike)
    for name, heavy in [("spike.ogg", False), ("spike-heavy.ogg", True)]:
        rng = np.random.default_rng(350 if not heavy else 351)
        dur = 0.72 if not heavy else 0.84
        buf = np.zeros(int(dur * SR), dtype=np.float32)
        # Brief low-end vacuum suck-in (0.00 -> 0.11s)
        suck_n = int(0.11 * SR)
        ts = np.arange(suck_n, dtype=np.float32) / SR
        suck = fft_bp(brown_noise(suck_n, rng), 40.0, 210.0, order=2) * (ts / 0.11) ** 2 * 0.25
        place(buf, suck, 0.0)
        # Two rapid heavy heartbeats (0.12s and 0.29s)
        scale = 1.18 if heavy else 1.0
        b1 = make_single_lub(SR, 88.0, 36.0, 0.20, 0.92, 620.0, rng)
        b2 = make_single_lub(SR, 98.0, 42.0, 0.24, 0.96, 680.0, rng)
        place(buf, b1, 0.115, 1.0 * scale)
        place(buf, b2, 0.275, 1.12 * scale)
        # Crisp dry redline click on both beats
        for t_cl, g_cl in [(0.115, 0.26), (0.275, 0.34)]:
            cn = int(0.016 * SR)
            cl = fft_bp(rng.standard_normal(cn).astype(np.float32), 2200.0, 4400.0, order=2) * env_ad(cn, 0.0007, 4.0)
            place(buf, cl, t_cl, g_cl * scale)
        # Brief tense ear-ring tail on heavy spike
        if heavy:
            tn = int(0.55 * SR)
            tt = np.arange(tn, dtype=np.float32) / SR
            ring = np.sin(2 * np.pi * 5680.0 * tt) * np.clip(tt / 0.04, 0, 1) * np.exp(-tt * 4.5) * 0.032
            place(buf, ring, 0.275)
        write_ogg(OUT_SFX / name, fade_edges(buf, 0.003, 0.04), target_rms_db=-12.0 if heavy else -13.8, max_peak=0.90)

    # Heat / Засветка (low/mid/high): dull chest push + short electric static rustle ("they noticed you")
    for lvl, dur, thud_g, stat_g, rms in [
        ("low",  0.34, 0.55, 0.22, -19.5),
        ("mid",  0.42, 0.85, 0.42, -15.5),
        ("high", 0.54, 1.15, 0.72, -12.0),
    ]:
        rng = np.random.default_rng(360 + len(lvl))
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        # Deep dull physical push (56->30 Hz + 175 Hz overtone for phones)
        f_th = 30.0 + 38.0 * np.exp(-t * 22.0)
        ph = 2 * np.pi * np.cumsum(f_th) / SR
        thud = (np.sin(ph) * 0.75 + np.sin(3.0 * ph) * 0.42) * np.clip(t / 0.006, 0, 1) * np.exp(-t * 10.5) * thud_g
        thud = fft_lp(thud, 320.0, order=2)
        # Short crisp electrical static / camera-sensor micro-crackle
        sn = int(min(dur * 0.7, 0.26) * SR)
        st = np.arange(sn, dtype=np.float32) / SR
        raw = rng.standard_normal(sn).astype(np.float32)
        crackle = raw * (np.abs(raw) > 1.25).astype(np.float32)
        static = fft_bp(raw * 0.55 + crackle * 0.85, 2600.0, 7400.0, order=2) * np.clip(st / 0.004, 0, 1) * np.exp(-st * 16.0) * stat_g * 0.35
        l = thud.copy()
        r = thud.copy()
        l[:sn] += static * 1.05
        r[:sn] += np.roll(static, 29) * 0.95
        write_ogg(OUT_SFX / f"heat-{lvl}.ogg", fade_edges(np.stack([l, r], axis=1), 0.003, 0.03), target_rms_db=rms, max_peak=0.90)

    # Cold open title impact ("Часом ранее"): one distant low resonant thud blooming smoothly
    rng = np.random.default_rng(370)
    n = int(2.6 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f_ct = 44.0 + 28.0 * np.exp(-t * 10.0)
    ph = 2 * np.pi * np.cumsum(f_ct) / SR
    core = (np.sin(ph) * 0.75 + np.sin(3.0 * ph) * 0.30 + np.sin(4.0 * ph) * 0.14) * np.clip(t / 0.018, 0, 1) * np.exp(-t * 1.65)
    air = fft_lp(brown_noise(n, rng), 260.0) * np.clip(t / 0.04, 0, 1) * np.exp(-t * 1.2) * 0.25
    ct_st = stone_reverb_stereo(fft_lp((core + air).astype(np.float32), 420.0), rt60=1.8, wet=0.45, lp_hz=650.0, seed=371)[:n]
    write_ogg(OUT_SFX / "cold-title.ogg", fade_edges(ct_st, 0.005, 0.25), target_rms_db=-16.5, max_peak=0.85)


# ─────────────────────── 4. SCENE FOLEY (DOCTOR, TABLET, LIFT, GATE, POLY, EXIT) ───────────────────────

def build_doctor_tablet_lift_sfx():
    # 4.2 Doctor Miller footsteps & door closing
    rng = np.random.default_rng(401)
    n = int(3.4 * SR)
    buf = np.zeros(n, dtype=np.float32)
    # Rolling chair pushback (0.05..0.55s)
    cn = int(0.48 * SR)
    chair = fft_bp(brown_noise(cn, rng), 90.0, 480.0, order=2) * env_ad(cn, 0.05, 1.5) * 0.45
    place(buf, chair, 0.04)
    # 5 footsteps receding across clinic floor
    for k in range(5):
        sn = int(0.14 * SR)
        g = 0.65 * (0.82 ** k)
        heel = fft_lp(brown_noise(sn, rng) * env_ad(sn, 0.005, 3.8), 380.0 - k * 30) * 0.8
        sole = fft_bp(pink_noise(sn, rng) * env_ad(sn, 0.012, 3.0), 400.0, 1400.0) * 0.25
        place(buf, heel + sole, 0.58 + k * 0.42, gain=g)
    # Clinic door latch & muffled close (2.78s)
    dn = int(0.28 * SR)
    latch = fft_bp(rng.standard_normal(int(0.03 * SR)).astype(np.float32), 1400.0, 3800.0) * env_ad(int(0.03 * SR), 0.001, 4.0) * 0.35
    thud = fft_lp(brown_noise(dn, rng) * env_ad(dn, 0.006, 3.5), 210.0) * 0.95
    place(buf, latch, 2.74)
    place(buf, thud, 2.80)
    write_ogg(OUT_SFX / "doc-steps-door.ogg", stone_reverb_stereo(buf, rt60=0.42, wet=0.22, lp_hz=2600.0, seed=402), target_rms_db=-20.0, max_peak=0.78)

    # 4.3 Clinic approaching footsteps behind door (mid & near)
    for label, lp_c, rms_t, seed in [("clinic-step-mid.ogg", 290.0, -23.0, 403), ("clinic-step-near.ogg", 440.0, -18.5, 404)]:
        rng = np.random.default_rng(seed)
        sn = int(0.18 * SR)
        step = fft_lp(brown_noise(sn, rng) * env_ad(sn, 0.007, 3.4), lp_c)
        write_ogg(OUT_SFX / label, fade_edges(step, 0.003, 0.02), target_rms_db=rms_t, max_peak=0.75)

    # 4.3 Tablet UI: wake, lock (dull matte denial), granted (soft low Level 4 open), wiped (dry click into void), msgpush
    # tab-wake
    n = int(0.24 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f_w = 290.0 + 145.0 * (1.0 - np.exp(-t * 18.0))
    wake = (np.sin(2 * np.pi * np.cumsum(f_w) / SR) * 0.65 + np.sin(4 * np.pi * np.cumsum(f_w) / SR) * 0.15) * env_ad(n, 0.015, 2.2)
    write_ogg(OUT_SFX / "tab-wake.ogg", fade_edges(wake, 0.004, 0.03), target_rms_db=-21.0, max_peak=0.65)

    # tab-lock (dull matte refusal, NOT buzzer)
    rng = np.random.default_rng(405)
    n = int(0.24 * SR)
    buf = np.zeros(n, dtype=np.float32)
    for dt_s, f0, g in [(0.0, 175.0, 1.0), (0.078, 142.0, 0.85)]:
        ln = int(0.085 * SR)
        lt = np.arange(ln, dtype=np.float32) / SR
        k = (np.sin(2 * np.pi * f0 * lt) * 0.72 + np.sin(2 * np.pi * f0 * 1.48 * lt) * 0.18) * np.exp(-lt * 34.0)
        tap = fft_bp(pink_noise(ln, rng), 300.0, 1100.0) * np.exp(-lt * 55.0) * 0.25
        place(buf, k + tap, dt_s, g)
    write_ogg(OUT_SFX / "tab-lock.ogg", fade_edges(fft_lp(buf, 1100.0), 0.002, 0.02), target_rms_db=-18.5, max_peak=0.72)

    # tab-granted (single soft low modern "open" tone)
    n = int(0.58 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    gr = (np.sin(2 * np.pi * 293.66 * t) * 0.74
          + np.sin(2 * np.pi * 440.0 * t) * 0.22 * np.exp(-t * 3.5)
          + np.sin(2 * np.pi * 146.83 * t) * 0.30) * np.clip(t / 0.012, 0, 1) * np.exp(-t * 4.8)
    write_ogg(OUT_SFX / "tab-granted.ogg", fade_edges(gr, 0.004, 0.06), target_rms_db=-19.0, max_peak=0.70)

    # tab-wiped (short dry crisp click into emptiness — NO victory!)
    rng = np.random.default_rng(406)
    n = int(0.065 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    click = fft_bp(rng.standard_normal(n).astype(np.float32), 1400.0, 4800.0) * np.exp(-t * 140.0) * 0.7
    body = np.sin(2 * np.pi * 240.0 * t) * np.exp(-t * 95.0) * 0.45
    write_ogg(OUT_SFX / "tab-wiped.ogg", fade_edges(click + body, 0.001, 0.01), target_rms_db=-17.5, max_peak=0.75)

    # tab-msgpush (modern muted corporate phone vibrate + cold single glass ping)
    n = int(0.68 * SR)
    buf = np.zeros(n, dtype=np.float32)
    for k in range(2):
        vn = int(0.11 * SR)
        vt = np.arange(vn, dtype=np.float32) / SR
        vib = (np.sin(2 * np.pi * 152.0 * vt) * 0.65 + np.sin(2 * np.pi * 228.0 * vt) * 0.35) * np.sin(np.pi * vt / 0.11) ** 0.7
        place(buf, fft_lp(vib, 480.0), 0.01 + k * 0.17, 0.68)
    pn = int(0.36 * SR)
    pt = np.arange(pn, dtype=np.float32) / SR
    ping = (np.sin(2 * np.pi * 659.25 * pt) * 0.55 + np.sin(2 * np.pi * 987.77 * pt) * 0.18 * np.exp(-pt * 8.0)) * np.clip(pt / 0.006, 0, 1) * np.exp(-pt * 7.5)
    place(buf, ping, 0.24, 0.55)
    write_ogg(OUT_SFX / "tab-msgpush.ogg", fade_edges(buf, 0.003, 0.04), target_rms_db=-17.5, max_peak=0.75)

    # 4.4 Lift floor soft tone + brushed-steel doors open/close
    n = int(0.36 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    fl = (np.sin(2 * np.pi * 523.25 * t) * 0.62
          + np.sin(2 * np.pi * 1046.5 * t) * 0.12 * np.exp(-t * 14.0)
          + np.sin(2 * np.pi * 261.63 * t) * 0.18) * np.clip(t / 0.008, 0, 1) * np.exp(-t * 8.5)
    write_ogg(OUT_SFX / "lift-floor.ogg", fade_edges(fl, 0.003, 0.04), target_rms_db=-22.0, max_peak=0.60)

    for label, opening, seed in [("lift-doors-open.ogg", True, 410), ("lift-doors-close.ogg", False, 411)]:
        rng = np.random.default_rng(seed)
        dur = 1.15
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        # Smooth brushed-steel track glide + hydraulic air
        glide_env = np.maximum(0.0, np.sin(np.pi * np.clip((t - 0.08) / 0.92, 0.0, 1.0))) ** 1.1
        track = fft_bp(pink_noise(n, rng), 180.0, 1450.0, order=2) * glide_env * 0.38
        motor = (np.sin(2 * np.pi * (118.0 + (22.0 if opening else -18.0) * t) * t) * 0.22
                 + np.sin(2 * np.pi * 236.0 * t) * 0.08) * glide_env
        buf = track + motor
        # Mechanical unlatch at start (open) or damped thud latch at end (close)
        kn = int(0.09 * SR)
        clunk = fft_lp(brown_noise(kn, rng) * env_ad(kn, 0.003, 3.6), 340.0) * 0.85
        metal = fft_bp(rng.standard_normal(int(0.03 * SR)).astype(np.float32), 1200.0, 3400.0) * env_ad(int(0.03 * SR), 0.001, 4.0) * 0.25
        if opening:
            place(buf, clunk, 0.02, 0.7)
            place(buf, metal, 0.02, 0.6)
        else:
            place(buf, clunk, 0.97, 1.0)
            place(buf, metal, 0.99, 0.5)
        write_ogg(OUT_SFX / label, fade_edges(stone_reverb_stereo(buf, rt60=0.35, wet=0.18, lp_hz=2400.0, seed=seed), 0.005, 0.05), target_rms_db=-20.5, max_peak=0.75)


def synth_fabric_rustle(dur: float, rng: np.random.Generator, hi_hz: float = 2800.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    mod = 0.55 + 0.45 * np.sin(2 * np.pi * (4.5 + 2.5 * t) * t)
    n1 = fft_bp(pink_noise(n, rng), 320.0, hi_hz, order=2) * mod * np.sin(np.pi * t / dur) ** 0.8
    return n1.astype(np.float32)


def synth_crinkle(dur: float, rng: np.random.Generator, foil: bool = False, density: int = 18) -> np.ndarray:
    """Realistic paper (wet thermal receipt) or aluminum-foil blister pack crinkle from micro-bursts."""
    n = int(dur * SR)
    buf = np.zeros(n, dtype=np.float32)
    lo, hi = (2600.0, 9800.0) if foil else (950.0, 4200.0)
    for _ in range(density):
        pos = rng.uniform(0.02, max(0.04, dur - 0.05))
        bn = int(rng.uniform(0.008, 0.028 if not foil else 0.016) * SR)
        raw = rng.standard_normal(bn).astype(np.float32)
        burst = fft_bp(raw, lo * rng.uniform(0.8, 1.25), hi * rng.uniform(0.85, 1.1), order=2) * env_ad(bn, 0.001, 2.8)
        if foil:
            # High metallic snap partial
            bt = np.arange(bn, dtype=np.float32) / SR
            burst += np.sin(2 * np.pi * rng.uniform(4200, 7800) * bt) * np.exp(-bt * 160.0) * 0.22
        place(buf, burst, pos, gain=rng.uniform(0.4, 1.0))
    return buf


def synth_keys_jingle(dur: float, rng: np.random.Generator, count: int = 6) -> np.ndarray:
    """Realistic metallic keys & plastic fob clink using inharmonic modal partials."""
    n = int(dur * SR)
    buf = np.zeros(n, dtype=np.float32)
    for k in range(count):
        pos = 0.02 + k * (dur - 0.09) / max(1, count) + rng.uniform(-0.012, 0.012)
        kn = int(0.075 * SR)
        t = np.arange(kn, dtype=np.float32) / SR
        sig = np.zeros(kn, dtype=np.float32)
        # Inharmonic brass/nickel key resonance cluster
        for f0 in [3420.0, 4890.0, 6210.0, 7980.0, 9450.0]:
            f = f0 * rng.uniform(0.95, 1.05)
            sig += np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t * rng.uniform(35.0, 75.0)) * rng.uniform(0.15, 0.35)
        sig += fft_bp(rng.standard_normal(kn).astype(np.float32), 3500.0, 9000.0) * np.exp(-t * 180.0) * 0.25
        place(buf, sig, max(0.0, pos), gain=rng.uniform(0.55, 1.0))
    return buf


def build_gate_sfx():
    """4.5 Security Gate — stone footsteps, 5 pocket pulls, 5 tray drops, fist holds, bin, distraction, clear."""
    # Stone hall footsteps (4 steps stopping at Cole's desk)
    rng = np.random.default_rng(450)
    n = int(2.2 * SR)
    buf = np.zeros(n, dtype=np.float32)
    for k in range(4):
        sn = int(0.13 * SR)
        heel = fft_lp(brown_noise(sn, rng) * env_ad(sn, 0.003, 4.2), 420.0) * 0.9
        tap = fft_bp(rng.standard_normal(int(0.025 * SR)).astype(np.float32), 900.0, 3200.0) * env_ad(int(0.025 * SR), 0.001, 4.5) * 0.42
        place(buf, heel, 0.08 + k * 0.46, gain=0.82 if k < 3 else 0.95)
        place(buf, tap, 0.08 + k * 0.46, gain=0.75 if k < 3 else 0.9)
    write_ogg(OUT_SFX / "gate-steps.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.88, wet=0.38, lp_hz=4200.0, seed=451), 0.004, 0.12), target_rms_db=-19.5, max_peak=0.80)

    # ── POCKET PULLS (unique sound BEFORE item is even seen!) ──
    # badge: jacket fabric + flat PVC card + lanyard clip
    rng = np.random.default_rng(452)
    buf = np.zeros(int(0.52 * SR), dtype=np.float32)
    place(buf, synth_fabric_rustle(0.32, rng, 2400.0), 0.0, 0.65)
    cn = int(0.045 * SR); ct = np.arange(cn, dtype=np.float32) / SR
    pvc = (np.sin(2 * np.pi * 1150 * ct) * 0.4 + fft_bp(rng.standard_normal(cn).astype(np.float32), 1400, 4600) * 0.6) * np.exp(-ct * 85.0)
    place(buf, pvc, 0.22, 0.72)
    place(buf, synth_keys_jingle(0.14, rng, count=2), 0.26, 0.32)
    write_ogg(OUT_SFX / "pocket-badge.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.65, wet=0.22, seed=452), 0.003, 0.05), target_rms_db=-18.5, max_peak=0.78)

    # phone: fabric + solid heavy aluminum/glass body slide
    rng = np.random.default_rng(453)
    buf = np.zeros(int(0.55 * SR), dtype=np.float32)
    place(buf, synth_fabric_rustle(0.38, rng, 2000.0), 0.0, 0.75)
    pn = int(0.06 * SR); pt = np.arange(pn, dtype=np.float32) / SR
    body = (np.sin(2 * np.pi * 420 * pt) * 0.45 + np.sin(2 * np.pi * 1980 * pt) * 0.22) * np.exp(-pt * 65.0)
    place(buf, body, 0.24, 0.62)
    write_ogg(OUT_SFX / "pocket-phone.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.65, wet=0.22, seed=453), 0.003, 0.05), target_rms_db=-18.5, max_peak=0.78)

    # keys: jeans pocket fabric + short crisp metallic key jingle
    rng = np.random.default_rng(454)
    buf = np.zeros(int(0.56 * SR), dtype=np.float32)
    place(buf, synth_fabric_rustle(0.30, rng, 1900.0), 0.0, 0.62)
    place(buf, synth_keys_jingle(0.36, rng, count=6), 0.12, 0.95)
    write_ogg(OUT_SFX / "pocket-keys.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.75, wet=0.28, lp_hz=5500.0, seed=454), 0.003, 0.06), target_rms_db=-18.0, max_peak=0.80)

    # receipt: quieter — soft fabric + damp crumpled thermal paper
    rng = np.random.default_rng(455)
    buf = np.zeros(int(0.52 * SR), dtype=np.float32)
    place(buf, synth_fabric_rustle(0.28, rng, 1700.0), 0.0, 0.45)
    place(buf, fft_lp(synth_crinkle(0.36, rng, foil=False, density=14), 3400.0), 0.12, 0.65)
    write_ogg(OUT_SFX / "pocket-receipt.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.55, wet=0.16, seed=455), 0.003, 0.05), target_rms_db=-23.5, max_peak=0.62)

    # blister: quieter — soft fabric + crisp subtle foil pack crackle
    rng = np.random.default_rng(456)
    buf = np.zeros(int(0.50 * SR), dtype=np.float32)
    place(buf, synth_fabric_rustle(0.25, rng, 1800.0), 0.0, 0.40)
    place(buf, synth_crinkle(0.32, rng, foil=True, density=12), 0.14, 0.62)
    write_ogg(OUT_SFX / "pocket-blister.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.55, wet=0.18, seed=456), 0.003, 0.05), target_rms_db=-23.0, max_peak=0.62)

    # ── TRAY DROPS (dry, close, loud in quiet hall + short stone echo; receipt & blister eerily near-silent!) ──
    # tray-badge
    rng = np.random.default_rng(460)
    buf = np.zeros(int(0.38 * SR), dtype=np.float32)
    for dt_s, f_b, g in [(0.01, 680.0, 1.0), (0.062, 740.0, 0.42), (0.095, 810.0, 0.18)]:
        bn = int(0.045 * SR); bt = np.arange(bn, dtype=np.float32) / SR
        clack = (np.sin(2 * np.pi * f_b * bt) * 0.45 + np.sin(2 * np.pi * f_b * 2.35 * bt) * 0.25
                 + fft_bp(rng.standard_normal(bn).astype(np.float32), 900, 4800) * 0.55) * np.exp(-bt * 95.0)
        place(buf, clack, dt_s, g)
    write_ogg(OUT_SFX / "tray-badge.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.82, wet=0.34, lp_hz=4500.0, seed=460), 0.002, 0.08), target_rms_db=-16.5, max_peak=0.84)

    # tray-phone (heavy glass/metal slab hitting rigid plastic tray)
    rng = np.random.default_rng(461)
    buf = np.zeros(int(0.42 * SR), dtype=np.float32)
    for dt_s, g in [(0.01, 1.0), (0.052, 0.35)]:
        bn = int(0.08 * SR); bt = np.arange(bn, dtype=np.float32) / SR
        thud = (np.sin(2 * np.pi * 240.0 * bt) * 0.65 + np.sin(2 * np.pi * 510.0 * bt) * 0.35
                + fft_bp(rng.standard_normal(bn).astype(np.float32), 450, 3200) * 0.45) * np.exp(-bt * 65.0)
        place(buf, thud, dt_s, g)
    write_ogg(OUT_SFX / "tray-phone.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.85, wet=0.35, lp_hz=4200.0, seed=461), 0.002, 0.08), target_rms_db=-15.5, max_peak=0.86)

    # tray-keys (sharp metallic clatter into plastic tray)
    rng = np.random.default_rng(462)
    buf = np.zeros(int(0.48 * SR), dtype=np.float32)
    bn = int(0.06 * SR); bt = np.arange(bn, dtype=np.float32) / SR
    fob = (np.sin(2 * np.pi * 380 * bt) * 0.55 + fft_bp(rng.standard_normal(bn).astype(np.float32), 700, 3600) * 0.5) * np.exp(-bt * 70.0)
    place(buf, fob, 0.01, 0.85)
    place(buf, synth_keys_jingle(0.32, rng, count=8), 0.012, 1.0)
    write_ogg(OUT_SFX / "tray-keys.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.90, wet=0.36, lp_hz=6000.0, seed=462), 0.002, 0.10), target_rms_db=-15.8, max_peak=0.86)

    # tray-receipt (eerily almost silent!)
    rng = np.random.default_rng(463)
    buf = fft_lp(synth_crinkle(0.22, rng, foil=False, density=6), 2800.0)
    write_ogg(OUT_SFX / "tray-receipt.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.55, wet=0.18, seed=463), 0.003, 0.04), target_rms_db=-28.5, max_peak=0.38)

    # tray-blister (eerily soft tiny foil-plastic touch!)
    rng = np.random.default_rng(464)
    buf = synth_crinkle(0.20, rng, foil=True, density=5)
    write_ogg(OUT_SFX / "tray-blister.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.55, wet=0.20, seed=464), 0.003, 0.04), target_rms_db=-27.5, max_peak=0.40)

    # ── HOLD IN FIST (crushed paper/foil + close tense breath of hero) ──
    for item, foil, seed in [("receipt", False, 465), ("blister", True, 466)]:
        rng = np.random.default_rng(seed)
        buf = np.zeros(int(0.68 * SR), dtype=np.float32)
        place(buf, synth_crinkle(0.32, rng, foil=foil, density=22), 0.02, 0.95)
        # Close subtle tense breath through nose/teeth
        bn = int(0.45 * SR); bt = np.arange(bn, dtype=np.float32) / SR
        breath = (fft_bp(pink_noise(bn, rng), 700.0, 2600.0, order=2) * 0.65
                  + fft_bp(pink_noise(bn, rng), 2600.0, 5400.0, order=2) * 0.25) * np.sin(np.pi * bt / 0.45) ** 1.3
        place(buf, breath, 0.18, 0.42)
        write_ogg(OUT_SFX / f"hold-{item}.ogg", fade_edges(buf, 0.004, 0.05), target_rms_db=-20.5, max_peak=0.72)

    # ── BIN OK / WARN / CAUGHT / FOUND ──
    for item, foil, seed in [("receipt", False, 467), ("blister", True, 468)]:
        rng = np.random.default_rng(seed)
        buf = np.zeros(int(0.42 * SR), dtype=np.float32)
        # Quiet drop hitting plastic trash liner
        place(buf, synth_crinkle(0.26, rng, foil=foil, density=9), 0.04, 0.72)
        liner = fft_bp(pink_noise(int(0.18 * SR), rng), 400.0, 2200.0) * env_ad(int(0.18 * SR), 0.015, 2.2) * 0.35
        place(buf, liner, 0.14, 0.55)
        write_ogg(OUT_SFX / f"bin-ok-{item}.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.55, wet=0.18, seed=seed), 0.004, 0.05), target_rms_db=-23.5, max_peak=0.58)

    # bin-warn (startled fist-crunch freezing suddenly)
    rng = np.random.default_rng(469)
    buf = synth_crinkle(0.16, rng, foil=True, density=14) * env_ad(int(0.16 * SR), 0.004, 1.8)
    write_ogg(OUT_SFX / "bin-warn.ogg", fade_edges(buf, 0.002, 0.015), target_rms_db=-20.0, max_peak=0.70)

    # bin-caught (too-loud crinkle + plastic rim knock, instantly cut dead)
    rng = np.random.default_rng(470)
    buf = np.zeros(int(0.28 * SR), dtype=np.float32)
    place(buf, synth_crinkle(0.22, rng, foil=True, density=24), 0.0, 1.0)
    kn = int(0.06 * SR); kt = np.arange(kn, dtype=np.float32) / SR
    rim = (np.sin(2 * np.pi * 310 * kt) * 0.7 + fft_bp(rng.standard_normal(kn).astype(np.float32), 600, 2400) * 0.5) * np.exp(-kt * 60.0)
    place(buf, rim, 0.09, 0.95)
    write_ogg(OUT_SFX / "bin-caught.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.72, wet=0.30, seed=470), 0.002, 0.04), target_rms_db=-15.5, max_peak=0.86)

    # gate-found (uncomfortably close-mic unfolding of crumpled paper & foil!)
    rng = np.random.default_rng(471)
    buf = np.zeros(int(0.88 * SR), dtype=np.float32)
    place(buf, synth_crinkle(0.76, rng, foil=False, density=36), 0.04, 0.95)
    place(buf, synth_crinkle(0.66, rng, foil=True, density=22), 0.12, 0.65)
    write_ogg(OUT_SFX / "gate-found.ogg", fade_edges(buf, 0.005, 0.06), target_rms_db=-16.5, max_peak=0.84)

    # gate-clear (heavy electromagnetic door lock click-buzz + heavy door unlatching)
    rng = np.random.default_rng(472)
    buf = np.zeros(int(0.95 * SR), dtype=np.float32)
    # 120Hz electromagnetic solenoid buzz (0.04..0.22s)
    zn = int(0.18 * SR); zt = np.arange(zn, dtype=np.float32) / SR
    buzz = (np.sin(2 * np.pi * 120 * zt) * 0.5 + np.sin(2 * np.pi * 240 * zt) * 0.35 + np.sin(2 * np.pi * 360 * zt) * 0.20) * env_ad(zn, 0.004, 0.5)
    place(buf, buzz, 0.04, 0.45)
    # Heavy steel bolt release clunk (0.04s & 0.21s)
    for dt_s, g in [(0.035, 0.9), (0.21, 1.0)]:
        cn = int(0.08 * SR); ct = np.arange(cn, dtype=np.float32) / SR
        clunk = (np.sin(2 * np.pi * (190 - 80 * ct / 0.08) * ct) * 0.65
                 + fft_bp(rng.standard_normal(cn).astype(np.float32), 700, 3800) * 0.55) * np.exp(-ct * 55.0)
        place(buf, clunk, dt_s, g)
    # Heavy door opening air swoosh (0.28..0.85s)
    sw = fft_bp(brown_noise(int(0.55 * SR), rng), 80.0, 520.0) * env_ad(int(0.55 * SR), 0.08, 1.5) * 0.48
    place(buf, sw, 0.28)
    write_ogg(OUT_SFX / "gate-clear.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.78, wet=0.30, seed=472), 0.003, 0.08), target_rms_db=-16.8, max_peak=0.84)

    # cole-chair-creak (turning back cue!)
    rng = np.random.default_rng(473)
    cn = int(0.46 * SR); ct = np.arange(cn, dtype=np.float32) / SR
    # Stick-slip leather/hinge creak pulses
    f_cr = 185.0 + 95.0 * np.sin(2 * np.pi * 3.8 * ct)
    creak = np.tanh(2.4 * np.sin(2 * np.pi * np.cumsum(f_cr) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 16.0 * ct))
    creak = fft_bp(creak.astype(np.float32), 180.0, 1400.0, order=2) * np.sin(np.pi * ct / 0.46) ** 1.2
    write_ogg(OUT_SFX / "cole-chair-creak.ogg", fade_edges(stone_reverb_stereo(creak, rt60=0.65, wet=0.25, seed=473), 0.005, 0.05), target_rms_db=-19.5, max_peak=0.76)

    # cole-water-pour (8.0s continuous realistic water stream pouring into a paper cup, pitch slowly rising!)
    rng = np.random.default_rng(474)
    dur = 8.0
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    # Broadband liquid stream + rising cup-cavity resonant bandpass!
    base_stream = fft_bp(pink_noise(n, rng), 900.0, 5800.0, order=2) * 0.45
    # Chunked rising resonance (cup filling up from 420 Hz -> 1480 Hz!)
    res_sig = np.zeros(n, dtype=np.float32)
    win = int(0.25 * SR)
    hop = win // 2
    hann = np.hanning(win).astype(np.float32)
    raw_w = pink_noise(n, rng)
    for i in range(0, n - win, hop):
        prog = i / n
        f_cav = 420.0 + 1060.0 * (prog ** 1.35)
        seg = raw_w[i:i + win] * hann
        seg_f = fft_bp(seg, f_cav * 0.78, f_cav * 1.28, order=2)
        res_sig[i:i + win] += seg_f * (0.75 + 0.35 * prog)
    # Tiny rapid splash micro-droplets
    drops = np.zeros(n, dtype=np.float32)
    for _ in range(160):
        pos = rng.uniform(0.1, dur - 0.1)
        dn = int(0.018 * SR); dt = np.arange(dn, dtype=np.float32) / SR
        f0 = rng.uniform(1100, 3200)
        d = np.sin(2 * np.pi * f0 * (1.0 + 0.5 * dt / 0.018) * dt) * env_ad(dn, 0.001, 2.5) * 0.14
        place(drops, d, pos)
    pour = base_stream * 0.5 + res_sig * 0.95 + drops
    # Water cooler tap lever click right at start
    cl = fft_bp(rng.standard_normal(int(0.025 * SR)).astype(np.float32), 1200, 4200) * env_ad(int(0.025 * SR), 0.001, 4.0) * 0.7
    place(pour, cl, 0.01)
    write_ogg(OUT_SFX / "cole-water-pour.ogg", fade_edges(stone_reverb_stereo(pour, rt60=0.65, wet=0.22, seed=474), 0.01, 0.08), target_rms_db=-20.5, max_peak=0.72)

    # cole-key-tap (single crisp realistic corporate office keyboard stroke for Cole & Miller)
    rng = np.random.default_rng(475)
    kn = int(0.042 * SR); kt = np.arange(kn, dtype=np.float32) / SR
    key = (fft_bp(rng.standard_normal(kn).astype(np.float32), 1800, 6200) * np.exp(-kt * 165.0) * 0.65
           + np.sin(2 * np.pi * 620 * kt) * np.exp(-kt * 115.0) * 0.35)
    write_ogg(OUT_SFX / "cole-key-tap.ogg", fade_edges(key, 0.0005, 0.006), target_rms_db=-20.0, max_peak=0.70)


def build_poly_and_exit_sfx():
    """4.6 Polygraph Foley & 4.7 Corridor/Camera/Vault Slam."""
    # poly-door-close (heavy office door closing & sealing hall like a lid)
    rng = np.random.default_rng(501)
    n = int(0.68 * SR)
    buf = np.zeros(n, dtype=np.float32)
    sw = fft_lp(brown_noise(int(0.24 * SR), rng), 320.0) * env_ad(int(0.24 * SR), 0.04, 1.6) * 0.35
    place(buf, sw, 0.0)
    tn = int(0.32 * SR); tt = np.arange(tn, dtype=np.float32) / SR
    thud = (np.sin(2 * np.pi * (88 - 44 * (1 - np.exp(-tt * 18))) * tt) * 0.85
            + np.sin(2 * np.pi * 176 * tt) * 0.35 * np.exp(-tt * 22)
            + fft_lp(brown_noise(tn, rng), 240.0) * 0.55) * np.exp(-tt * 12.0)
    latch = fft_bp(rng.standard_normal(int(0.025 * SR)).astype(np.float32), 1300, 4200) * env_ad(int(0.025 * SR), 0.001, 4.0) * 0.45
    place(buf, thud, 0.20, 1.0)
    place(buf, latch, 0.215, 0.85)
    write_ogg(OUT_SFX / "poly-door-close.ogg", fade_edges(buf, 0.003, 0.05), target_rms_db=-16.5, max_peak=0.86)

    # poly-chair (taut leather chair taking weight)
    rng = np.random.default_rng(502)
    cn = int(0.75 * SR); ct = np.arange(cn, dtype=np.float32) / SR
    # Warm low leather compression + short damped leather creak
    f_l = 125.0 + 48.0 * np.sin(2 * np.pi * 2.6 * ct)
    leather = np.tanh(2.0 * np.sin(2 * np.pi * np.cumsum(f_l) / SR)) * (0.4 + 0.6 * np.sin(2 * np.pi * 12.5 * ct))
    leather = fft_bp(leather.astype(np.float32), 110.0, 950.0, order=2) * np.sin(np.pi * ct / 0.75) ** 1.4
    weight = fft_lp(brown_noise(cn, rng), 180.0) * np.sin(np.pi * ct / 0.75) ** 1.2 * 0.45
    write_ogg(OUT_SFX / "poly-chair.ogg", fade_edges(leather * 0.65 + weight * 0.55, 0.01, 0.08), target_rms_db=-22.5, max_peak=0.62)

    # poly-sensor (soft plastic clip snap onto finger + polygraph monitor relay click + quiet boot hum)
    rng = np.random.default_rng(503)
    n = int(0.62 * SR)
    buf = np.zeros(n, dtype=np.float32)
    # Soft plastic finger-clip clamp (0.02s)
    cn = int(0.032 * SR); ct = np.arange(cn, dtype=np.float32) / SR
    clip = (fft_bp(rng.standard_normal(cn).astype(np.float32), 1400, 5200) * 0.65
            + np.sin(2 * np.pi * 920 * ct) * 0.35) * np.exp(-ct * 120.0)
    place(buf, clip, 0.02, 0.9)
    # Subtle second settle click (0.075s)
    place(buf, clip * 0.4, 0.075, 0.55)
    # Monitor relay click + clean low warm CRT/sensor power bloom (0.18s)
    mn = int(0.38 * SR); mt = np.arange(mn, dtype=np.float32) / SR
    mon = (np.sin(2 * np.pi * 220.0 * mt) * 0.32 + np.sin(2 * np.pi * 330.0 * mt) * 0.14) * np.clip(mt / 0.03, 0, 1) * np.exp(-mt * 5.2)
    place(buf, mon, 0.18, 0.75)
    write_ogg(OUT_SFX / "poly-sensor.ogg", fade_edges(buf, 0.002, 0.05), target_rms_db=-19.5, max_peak=0.75)

    # poly-pen-desk (weighted metal/resin pen set down flat on wood desk — before poly.nudge level 2!)
    rng = np.random.default_rng(504)
    n = int(0.32 * SR)
    buf = np.zeros(n, dtype=np.float32)
    for dt_s, f0, g in [(0.01, 980.0, 1.0), (0.048, 1140.0, 0.42), (0.076, 1220.0, 0.16)]:
        pn = int(0.035 * SR); pt = np.arange(pn, dtype=np.float32) / SR
        tap = (np.sin(2 * np.pi * f0 * pt) * 0.45 + np.sin(2 * np.pi * 340.0 * pt) * 0.35
               + fft_bp(rng.standard_normal(pn).astype(np.float32), 1200, 5500) * 0.55) * np.exp(-pt * 115.0)
        place(buf, tap, dt_s, g)
    write_ogg(OUT_SFX / "poly-pen-desk.ogg", fade_edges(buf, 0.001, 0.03), target_rms_db=-17.0, max_peak=0.82)

    # poly-options (barely audible subtle air shift)
    rng = np.random.default_rng(505)
    n = int(0.18 * SR); t = np.arange(n, dtype=np.float32) / SR
    air = fft_bp(pink_noise(n, rng), 320.0, 1800.0) * np.sin(np.pi * t / 0.18) ** 1.4
    write_ogg(OUT_SFX / "poly-options.ogg", fade_edges(air, 0.01, 0.03), target_rms_db=-32.0, max_peak=0.25)

    # poly-lock-fail (heavy magnetic bolt locking door shut on poly.fail)
    rng = np.random.default_rng(506)
    n = int(0.45 * SR)
    buf = np.zeros(n, dtype=np.float32)
    for dt_s, f0, g in [(0.01, 210.0, 0.9), (0.085, 145.0, 1.0)]:
        ln = int(0.09 * SR); lt = np.arange(ln, dtype=np.float32) / SR
        bolt = (np.sin(2 * np.pi * f0 * lt) * 0.65 + np.sin(2 * np.pi * f0 * 2.7 * lt) * 0.25
                + fft_bp(rng.standard_normal(ln).astype(np.float32), 900, 4600) * 0.55) * np.exp(-lt * 52.0)
        place(buf, bolt, dt_s, g)
    write_ogg(OUT_SFX / "poly-lock-fail.ogg", fade_edges(buf, 0.002, 0.04), target_rms_db=-14.5, max_peak=0.88)

    # 4.7 exit-door-breath (office door closes behind Alex + first real human relief inhale/exhale!)
    rng = np.random.default_rng(510)
    n = int(2.6 * SR)
    buf = np.zeros(n, dtype=np.float32)
    # Heavy door closing behind (0.05s)
    dn = int(0.28 * SR); dt = np.arange(dn, dtype=np.float32) / SR
    door = (np.sin(2 * np.pi * (82 - 38 * (1 - np.exp(-dt * 16))) * dt) * 0.8 + fft_lp(brown_noise(dn, rng), 230.0) * 0.5) * np.exp(-dt * 11.0)
    latch = fft_bp(rng.standard_normal(int(0.022 * SR)).astype(np.float32), 1400, 4200) * env_ad(int(0.022 * SR), 0.001, 4.0) * 0.4
    place(buf, door, 0.05, 0.85)
    place(buf, latch, 0.065, 0.7)
    # Deep shaky human inhale (0.48..1.25s) + long relief exhale (1.35..2.45s)
    in_n = int(0.76 * SR); it = np.arange(in_n, dtype=np.float32) / SR
    inhale = (fft_bp(pink_noise(in_n, rng), 550.0, 2200.0, order=2) * 0.55
              + fft_bp(pink_noise(in_n, rng), 2200.0, 4800.0, order=2) * 0.25) * np.sin(np.pi * it / 0.76) ** 1.3
    ex_n = int(1.12 * SR); et = np.arange(ex_n, dtype=np.float32) / SR
    exhale = (fft_bp(pink_noise(ex_n, rng), 280.0, 1250.0, order=2) * 0.75
              + fft_bp(pink_noise(ex_n, rng), 1250.0, 3100.0, order=2) * 0.28) * np.clip(et / 0.14, 0, 1) * np.exp(-et * 2.6)
    place(buf, inhale, 0.48, 0.42)
    place(buf, exhale, 1.34, 0.52)
    write_ogg(OUT_SFX / "exit-door-breath.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.75, wet=0.22, seed=510), 0.004, 0.10), target_rms_db=-20.5, max_peak=0.78)

    # 4.7 exit-cam-servo (miniature dome security camera motorized stepper pan/tilt + red LED relay click)
    rng = np.random.default_rng(511)
    n = int(0.68 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    # Stepper motor pan whir (0.04..0.46s): subtle pitch ramp up -> steady -> down
    m_env = np.clip((t - 0.04) / 0.05, 0, 1) * np.clip((0.47 - t) / 0.06, 0, 1)
    f_step = 410.0 + 160.0 * np.sin(np.pi * np.clip((t - 0.04) / 0.43, 0, 1))
    ph = 2 * np.pi * np.cumsum(f_step) / SR
    servo = (np.sin(ph) * 0.35 + np.sin(2 * ph) * 0.25 + np.sin(3 * ph) * 0.18 + np.sin(5 * ph) * 0.10) * m_env
    gears = fft_bp(pink_noise(n, rng), 1100.0, 4200.0, order=2) * m_env * 0.35
    buf = (servo * 0.55 + gears * 0.55).astype(np.float32)
    # Crisp relay micro-click as red LED locks on (0.48s)
    rn = int(0.022 * SR); rt = np.arange(rn, dtype=np.float32) / SR
    relay = (fft_bp(rng.standard_normal(rn).astype(np.float32), 2600, 7200) * 0.8 + np.sin(2 * np.pi * 3400 * rt) * 0.25) * np.exp(-rt * 180.0)
    place(buf, relay, 0.48, 0.85)
    write_ogg(OUT_SFX / "exit-cam-servo.ogg", fade_edges(stone_reverb_stereo(buf, rt60=0.65, wet=0.22, seed=511), 0.004, 0.06), target_rms_db=-18.5, max_peak=0.80)

    # 4.7 exit-slam (THE SINGLE LOUDEST SOUND OF CHAPTER 1: heavy dry steel vault door slam + corridor tail)
    rng = np.random.default_rng(512)
    n = int(2.8 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    # 1. Massive steel frame impact sub (95Hz -> 34Hz) + strong 170-240Hz phone-audible punch!
    f_sub = 34.0 + 78.0 * np.exp(-t * 28.0)
    ph_s = 2 * np.pi * np.cumsum(f_sub) / SR
    sub = (np.sin(ph_s) * 0.90 + np.sin(3.0 * ph_s) * 0.50 + np.sin(4.0 * ph_s) * 0.28) * np.clip(t / 0.0025, 0, 1) * np.exp(-t * 4.8)
    # 2. Dry heavy metallic steel-plate resonance (inharmonic low-mid clang, damped — NOT a musical drum!)
    metal = np.zeros(n, dtype=np.float32)
    for fm, dec, g in [(142.0, 9.5, 0.36), (218.0, 12.0, 0.34), (311.0, 15.0, 0.24), (487.0, 22.0, 0.16), (824.0, 32.0, 0.10)]:
        metal += np.sin(2 * np.pi * fm * t) * np.exp(-t * dec) * g
    # 3. Sharp physical slam transient burst + heavy bolt latching 45ms after impact
    imp = fft_bp(rng.standard_normal(n).astype(np.float32), 120.0, 3800.0, order=1) * np.exp(-t * 58.0) * 0.95
    bolt_n = int(0.09 * SR); bt = np.arange(bolt_n, dtype=np.float32) / SR
    bolt = (np.sin(2 * np.pi * 280.0 * bt) * 0.5 + fft_bp(rng.standard_normal(bolt_n).astype(np.float32), 900, 4800) * 0.65) * np.exp(-bt * 65.0)
    mono = np.tanh((sub * 1.1 + metal * 0.85 + imp * 0.95) * 1.35).astype(np.float32)
    place(mono, bolt, 0.045, 0.72)
    # Tight dark concrete/glass corridor decay tail (dissolving cleanly into rain)
    slam_st = stone_reverb_stereo(mono, rt60=1.55, wet=0.36, lp_hz=2200.0, seed=512)[:n]
    write_ogg(OUT_SFX / "exit-slam.ogg", fade_edges(slam_st, 0.001, 0.22), target_rms_db=-10.5, max_peak=0.94)


# ─────────────────────── 5. MODERN MATTE CORPORATE UI SFX ───────────────────────

def build_ui_sfx():
    """Replace all synthesized quiz/cartoon stubs with restrained, matte, expensive Rubicon UI audio."""
    # ui-click: precision 18ms matte glass/titanium micro-click
    rng = np.random.default_rng(601)
    n = int(0.032 * SR); t = np.arange(n, dtype=np.float32) / SR
    c = (fft_bp(rng.standard_normal(n).astype(np.float32), 1800, 5200) * 0.55 + np.sin(2 * np.pi * 1180 * t) * 0.35) * np.exp(-t * 210.0)
    write_ogg(OUT_SFX / "ui-click.ogg", fade_edges(c, 0.0005, 0.005), target_rms_db=-21.0, max_peak=0.62)

    # ui-pop: soft low-mid damped tactile tap (NO cartoon bubble!)
    rng = np.random.default_rng(602)
    n = int(0.055 * SR); t = np.arange(n, dtype=np.float32) / SR
    p = (np.sin(2 * np.pi * (240 + 90 * np.exp(-t * 90)) * t) * 0.65
         + fft_bp(rng.standard_normal(n).astype(np.float32), 700, 2600) * 0.30) * np.exp(-t * 85.0)
    write_ogg(OUT_SFX / "ui-pop.ogg", fade_edges(p, 0.001, 0.008), target_rms_db=-21.5, max_peak=0.60)

    # ui-tick: clean matte mechanical micro-tick
    rng = np.random.default_rng(603)
    n = int(0.025 * SR); t = np.arange(n, dtype=np.float32) / SR
    tk = (fft_bp(rng.standard_normal(n).astype(np.float32), 2400, 6400) * 0.7 + np.sin(2 * np.pi * 1650 * t) * 0.25) * np.exp(-t * 240.0)
    write_ogg(OUT_SFX / "ui-tick.ogg", fade_edges(tk, 0.0005, 0.004), target_rms_db=-22.0, max_peak=0.58)

    # ui-ok: restrained, non-victory matte confirmation (low clean glass double pulse)
    n = int(0.18 * SR)
    buf = np.zeros(n, dtype=np.float32)
    for dt_s, f0, g in [(0.0, 329.63, 0.65), (0.055, 392.0, 0.72)]:
        bn = int(0.11 * SR); bt = np.arange(bn, dtype=np.float32) / SR
        s = (np.sin(2 * np.pi * f0 * bt) * 0.8 + np.sin(2 * np.pi * f0 * 2 * bt) * 0.12) * np.clip(bt / 0.004, 0, 1) * np.exp(-bt * 28.0)
        place(buf, s, dt_s, g)
    write_ogg(OUT_SFX / "ui-ok.ogg", fade_edges(buf, 0.002, 0.02), target_rms_db=-21.5, max_peak=0.62)

    # ui-note: soft matte debrief/log click (used for debrief rows & notes instead of arcade chime)
    rng = np.random.default_rng(604)
    n = int(0.065 * SR); t = np.arange(n, dtype=np.float32) / SR
    nt = (np.sin(2 * np.pi * 440.0 * t) * 0.45 + fft_bp(rng.standard_normal(n).astype(np.float32), 1100, 3200) * 0.35) * np.exp(-t * 72.0)
    write_ogg(OUT_SFX / "ui-note.ogg", fade_edges(nt, 0.001, 0.01), target_rms_db=-22.5, max_peak=0.58)

    # ui-stamp: realistic damped physical clinic rubber stamp on paper
    rng = np.random.default_rng(605)
    n = int(0.22 * SR); t = np.arange(n, dtype=np.float32) / SR
    st = (np.sin(2 * np.pi * (120 * np.exp(-t * 24) + 52) * t) * 0.65
          + fft_bp(brown_noise(n, rng), 110, 750) * 0.60
          + fft_bp(pink_noise(n, rng), 900, 2800) * 0.25 * np.exp(-t * 60)) * np.exp(-t * 24.0)
    write_ogg(OUT_SFX / "ui-stamp.ogg", fade_edges(st, 0.002, 0.02), target_rms_db=-17.5, max_peak=0.80)

    # ui-drawer: subtle fabric/folder slide
    rng = np.random.default_rng(606)
    dr = synth_fabric_rustle(0.22, rng, 1900.0)
    write_ogg(OUT_SFX / "ui-drawer.ogg", fade_edges(dr, 0.005, 0.03), target_rms_db=-22.5, max_peak=0.58)

    # ui-callpick: sleek modern corporate encrypted video-call connect tone
    n = int(0.28 * SR)
    buf = np.zeros(n, dtype=np.float32)
    for dt_s, f0, g in [(0.0, 392.0, 0.55), (0.065, 523.25, 0.65)]:
        bn = int(0.18 * SR); bt = np.arange(bn, dtype=np.float32) / SR
        s = (np.sin(2 * np.pi * f0 * bt) * 0.78 + np.sin(2 * np.pi * f0 * 2 * bt) * 0.14 * np.exp(-bt * 12)) * np.clip(bt / 0.005, 0, 1) * np.exp(-bt * 16.0)
        place(buf, s, dt_s, g)
    write_ogg(OUT_SFX / "ui-callpick.ogg", fade_edges(buf, 0.002, 0.03), target_rms_db=-20.0, max_peak=0.68)

    # ui-wake-ring: 4.1 soft glassy corporate tablet video-call signal (NOT telephone trill, calm & insistent!)
    n = int(1.65 * SR)
    buf = np.zeros(n, dtype=np.float32)
    # Clean frosted glass 3-note modern corporate chime (D5 -> A4 -> E5, silky pure glass partials)
    for dt_s, f0, dur_n, g in [(0.02, 587.33, 0.62, 0.70), (0.20, 440.00, 0.58, 0.58), (0.40, 659.25, 0.95, 0.78)]:
        bn = int(dur_n * SR); bt = np.arange(bn, dtype=np.float32) / SR
        tone = (np.sin(2 * np.pi * f0 * bt) * 0.74
                + np.sin(2 * np.pi * f0 * 2.0 * bt) * 0.18 * np.exp(-bt * 6.5)
                + np.sin(2 * np.pi * f0 * 3.0 * bt) * 0.06 * np.exp(-bt * 14.0)) * np.clip(bt / 0.012, 0, 1) * np.exp(-bt * 4.2)
        place(buf, tone, dt_s, g)
    ring_st = stone_reverb_stereo(buf, rt60=0.48, wet=0.22, lp_hz=3200.0, seed=607)[:n]
    write_ogg(OUT_SFX / "ui-wake-ring.ogg", fade_edges(ring_st, 0.004, 0.08), target_rms_db=-20.0, max_peak=0.72)


def main():
    print("=== 1. Building Bespoke Rubicon Music Drones ===")
    build_gate_drone()
    build_poly_drone()
    print("\n=== 2. Building Bespoke Scene Ambiences ===")
    build_ambiences()
    print("\n=== 3. Building Organic Heartbeats, Spikes & Heat ===")
    build_heartbeats()
    build_spikes_and_heat()
    print("\n=== 4. Building Scene Foley (Doctor, Tablet, Lift, Gate, Poly, Exit) ===")
    build_doctor_tablet_lift_sfx()
    build_gate_sfx()
    build_poly_and_exit_sfx()
    print("\n=== 5. Building Modern Matte Corporate UI SFX ===")
    build_ui_sfx()
    print("\nALL RUBICON SOUND DESIGN ASSETS GENERATED!")


if __name__ == "__main__":
    main()
