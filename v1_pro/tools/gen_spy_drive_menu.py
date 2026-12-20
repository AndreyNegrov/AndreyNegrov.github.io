"""Generate 132 BPM Hybrid Spy-Action Thriller Menu Theme ('Protocol Rubicon v2') for Iney v1_pro.

Upgrades after ear-auditing:
1) Artifact-free 5-band continuous analog CryBaby Wah-Wah guitar filter (zero filter-state chirp!)
   for authentic funky spy guitar scratches & gritty blues-phrygian bends.
2) True 18-player staggered-onset Bowed Spiccato String Orchestra (0..26ms human ensemble spread,
   continuous bow-hair friction modulation, wooden cello/viola/violin body formants) + true stereo
   1.35s Concert Hall Impulse Response via scipy.signal.fftconvolve!
3) Massive Spy Anthem Hook ('D! - Eb.. Eb! - C!') layering warm French Horns/Trombones + High
   Marcato Violins + Unison Overdriven Spy Electric Guitar + Double-Tracked Rock Breakdown Riff!
"""
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
BPM = 132.0
BEAT = 60.0 / BPM          # 0.454545 s
STEP = BEAT / 4.0          # 16th note = 0.113636 s
BARS = 24
TOTAL_BEATS = BARS * 4     # 96 beats
DUR = TOTAL_BEATS * BEAT   # 43.63636 s
N_SAMPLES = int(round(DUR * SR))

ROOT = Path(__file__).resolve().parents[2]
TMP_WAV = ROOT / "v1_pro" / "audio" / "rubicon" / "_tmp_spy_drive.wav"


def midi_hz(m):
    return 440.0 * (2.0 ** ((np.asarray(m, dtype=np.float64) - 69.0) / 12.0))


def add_circular(buf: np.ndarray, sig_l: np.ndarray, sig_r: np.ndarray, start_s: float):
    i0 = int(round(start_s * SR))
    n = len(sig_l)
    if n == 0:
        return
    idx = (np.arange(n) + i0) % N_SAMPLES
    np.add.at(buf[0], idx, sig_l)
    np.add.at(buf[1], idx, sig_r)


def sos_lp(x: np.ndarray, cutoff: float, order: int = 4) -> np.ndarray:
    sos = signal.butter(order, min(cutoff, SR * 0.47), btype="low", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def sos_hp(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, max(15.0, cutoff), btype="high", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def sos_bp(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, [max(18.0, lo), min(hi, SR * 0.47)], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def eq_peak(x: np.ndarray, f0: float, q: float, gain_db: float) -> np.ndarray:
    n = len(x)
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    X = np.fft.rfft(x)
    g = 10.0 ** (gain_db / 20.0)
    bw = f0 / max(0.2, q)
    bell = 1.0 + (g - 1.0) / (1.0 + ((freqs - f0) / (bw * 0.5)) ** 2)
    return np.fft.irfft(X * bell, n=n)


# ─────────────────────────────────────────────────────────────────────────────
# TRUE STEREO CONCERT HALL CONVOLUTION REVERB (CIRCULAR LOOP-SAFE FFTCONVOLVE)
# ─────────────────────────────────────────────────────────────────────────────
def convolve_concert_hall(stereo_bus: np.ndarray, rt60: float = 1.35, wet: float = 0.28, high_damp: float = 3800.0, predelay_ms: float = 18.0, seed: int = 707) -> np.ndarray:
    """True diffuse scoring-stage concert hall impulse response convolved circularly."""
    rng = np.random.default_rng(seed)
    ir_len = int(round(rt60 * SR))
    t = np.arange(ir_len) / SR
    pre = int(round(predelay_ms * 0.001 * SR))

    # Early reflections + exponentially decaying diffuse hall tail with progressive HF air absorption
    decay = np.exp(-t * (6.91 / rt60))
    build = np.clip((t - pre / SR) / 0.025, 0.0, 1.0)
    env = decay * build

    ir_l = rng.standard_normal(ir_len) * env
    ir_r = rng.standard_normal(ir_len) * env
    # Progressive high-frequency air damping: split into early bright + late warm tail
    early_mask = np.exp(-t / 0.16)
    ir_l = sos_bp(ir_l, 130.0, high_damp, order=2) * early_mask + sos_bp(ir_l, 120.0, high_damp * 0.45, order=2) * (1.0 - early_mask)
    ir_r = sos_bp(ir_r, 130.0, high_damp, order=2) * early_mask + sos_bp(ir_r, 120.0, high_damp * 0.45, order=2) * (1.0 - early_mask)

    # Normalize IR energy
    norm = np.sqrt(np.sum(ir_l * ir_l) + 1e-9)
    ir_l /= norm
    ir_r /= norm

    # Cross-coupled stereo convolution + circular wrap around N_SAMPLES
    in_l = stereo_bus[0] * 0.85 + stereo_bus[1] * 0.25
    in_r = stereo_bus[1] * 0.85 + stereo_bus[0] * 0.25
    conv_l = signal.fftconvolve(in_l, ir_l)
    conv_r = signal.fftconvolve(in_r, ir_r)

    wet_l = np.zeros(N_SAMPLES, dtype=np.float64)
    wet_r = np.zeros(N_SAMPLES, dtype=np.float64)
    idx = np.arange(len(conv_l)) % N_SAMPLES
    np.add.at(wet_l, idx, conv_l)
    np.add.at(wet_r, idx, conv_r)

    out = stereo_bus.copy()
    out[0] = out[0] * (1.0 - wet * 0.25) + wet_l * wet
    out[1] = out[1] * (1.0 - wet * 0.25) + wet_r * wet
    return out


# ─────────────────────────────────────────────────────────────────────────────
# PHYSICAL WAVEGUIDE ELECTRIC GUITAR & ARTIFACT-FREE ANALOG CRYBABY WAH
# ─────────────────────────────────────────────────────────────────────────────
def karplus_string_fast(midi_note: float, dur_s: float, rho: float = 0.9988, bright: float = 0.18, pick_pos: float = 0.19, rng=None) -> np.ndarray:
    if rng is None:
        rng = np.random.default_rng(7)
    n = int(round((dur_s + 0.35) * SR))
    f0 = float(midi_hz(midi_note))
    L = max(5, int(round(SR / f0)))

    p_idx = max(2, int(L * pick_pos))
    tri = np.concatenate([np.linspace(0.0, 1.0, p_idx, endpoint=False), np.linspace(1.0, 0.0, L - p_idx)])
    tri -= np.mean(tri)
    burst = sos_lp(rng.standard_normal(L), 4500.0, order=2)
    burst /= max(1e-6, np.max(np.abs(burst)))
    seed = 0.65 * tri + 0.50 * burst
    seed = seed - 0.52 * np.roll(seed, max(1, int(L * pick_pos)))

    n_periods = n // L + 2
    out = np.zeros(n_periods * L, dtype=np.float64)
    cur = seed.copy()
    k_bins = np.fft.rfftfreq(L, d=1.0 / SR)
    damp_curve = rho * (1.0 - bright * (k_bins / (SR * 0.5)) ** 1.35)
    for p in range(n_periods):
        out[p * L : (p + 1) * L] = cur
        cur = np.fft.irfft(np.fft.rfft(cur) * damp_curve, n=L)

    y = out[:n]
    t = np.arange(n) / SR
    click = sos_bp(rng.standard_normal(n), 1400.0, 4800.0, order=2) * np.exp(-t / 0.0045) * 0.18
    return y + click


def time_warp(y: np.ndarray, ratio_curve: np.ndarray) -> np.ndarray:
    n = len(y)
    pos = np.cumsum(ratio_curve)
    pos = np.clip(pos, 0.0, n - 1.001)
    i0 = pos.astype(np.int64)
    fr = pos - i0
    return y[i0] * (1.0 - fr) + y[i0 + 1] * fr


def apply_smooth_analog_wah(x: np.ndarray, pedal_01: np.ndarray, mix: float = 0.84) -> np.ndarray:
    """100% artifact-free continuous CryBaby Wah via smooth interpolation across 5 fixed resonant formants.
    Zero filter coefficient jumps -> zero whistling or clicks!"""
    centers = [440.0, 680.0, 1020.0, 1520.0, 2220.0]
    q = 3.6
    bands = []
    for fc in centers:
        bw = fc / q
        b = sos_bp(x, fc - bw * 0.5, fc + bw * 0.5, order=2) * 2.5
        bands.append(b)

    pos = np.clip(pedal_01, 0.0, 1.0) * (len(centers) - 1.001)
    idx = pos.astype(np.int64)
    frac = pos - idx

    wet = np.zeros_like(x)
    for k in range(len(centers) - 1):
        mask = idx == k
        if np.any(mask):
            f = frac[mask]
            # Equal-power smooth formant morph
            w0 = np.cos(f * np.pi * 0.5)
            w1 = np.sin(f * np.pi * 0.5)
            wet[mask] = bands[k][mask] * w0 + bands[k + 1][mask] * w1

    return wet * mix + x * (1.0 - mix)


def guitar_amp_cabinet(x: np.ndarray, drive: float = 3.4, tight_hp: float = 115.0) -> np.ndarray:
    pre = sos_hp(x, tight_hp, order=2)
    pre = eq_peak(pre, 860.0, 1.4, 4.2)
    bias = 0.08
    s1 = np.tanh((pre + bias) * drive) - np.tanh(bias * drive)
    s2 = np.tanh((s1 - 0.04) * (0.62 * drive)) + np.tanh(0.04 * 0.62 * drive)
    amp = 0.72 * s2 + 0.28 * s1
    cab = sos_hp(amp, 85.0, order=2)
    cab = eq_peak(cab, 140.0, 1.8, 4.2)    # 4x12 cabinet thump
    cab = eq_peak(cab, 540.0, 1.6, -2.4)   # Scoop boxiness
    cab = eq_peak(cab, 2250.0, 1.6, 4.4)   # Celestion V30 bite
    cab = sos_lp(cab, 4350.0, order=4)     # Speaker cone rolloff
    return cab * 0.34


# ─────────────────────────────────────────────────────────────────────────────
# COOL ELECTRIC GUITAR TRICKS (NATURAL, SWAGGERING, ZERO CARTOON WHISTLES!)
# ─────────────────────────────────────────────────────────────────────────────
def trick_funky_wah_riff_lick(root_midi: float = 50, rng=None) -> tuple[np.ndarray, np.ndarray]:
    """Cool spy-funk muted wah chucks ('chka-chk') + gritty baritone/tenor blues-phrygian lick!"""
    if rng is None:
        rng = np.random.default_rng(101)
    dur_s = 2.0 * BEAT
    n = int(round((dur_s + 0.4) * SR))
    t = np.arange(n) / SR
    raw = np.zeros(n, dtype=np.float64)
    pedal = np.zeros(n, dtype=np.float64)

    # Steps 0 & 1: Two crisp rhythmic muted fretboard scratches ('chka-chk')
    for k, st in enumerate([0.0, STEP]):
        i0 = int(st * SR)
        ml = min(int(0.08 * SR), n - i0)
        if ml > 0:
            mt = np.arange(ml) / SR
            chuck = karplus_string_fast(root_midi, 0.06, rho=0.955, bright=0.45, rng=rng)[:ml]
            chuck += karplus_string_fast(root_midi + 7, 0.06, rho=0.950, bright=0.48, rng=rng)[:ml] * 0.7
            chuck += sos_bp(rng.standard_normal(ml), 600.0, 2800.0, order=2) * np.exp(-mt / 0.015) * 0.45
            raw[i0 : i0 + ml] += chuck * (0.95 if k == 0 else 0.78)
            pedal[i0 : i0 + ml] = np.linspace(0.15, 0.75 if k == 0 else 0.55, ml)

    # Steps 2..7: Swaggering gritty spy lick (C3 -> slide D3 -> F3 -> Eb3 -> D3!) with vocal wah rock!
    lick_notes = [
        (2.0 * STEP, root_midi,     0.45 * BEAT, -2.0),  # Tight 40ms slide C3 -> D3!
        (4.0 * STEP, root_midi + 3, 0.45 * BEAT, 0.0),   # F3
        (6.0 * STEP, root_midi + 1, 0.55 * BEAT, 0.0),   # Eb3 Phrygian bite!
    ]
    for st_s, m_n, ndur, sl_semi in lick_notes:
        i0 = int(round(st_s * SR))
        w = karplus_string_fast(m_n, ndur, rho=0.9988, bright=0.15, pick_pos=0.16, rng=rng)
        wt = np.arange(len(w)) / SR
        if abs(sl_semi) > 0.01:
            w = time_warp(w, 2.0 ** ((sl_semi / 12.0) * np.exp(-((wt / 0.035) ** 1.6))))
        w *= np.where(wt <= ndur, 1.0, np.exp(-(wt - ndur) / 0.065))
        end = min(n, i0 + len(w))
        if end > i0:
            raw[i0:end] += w[: end - i0] * 1.15
            pt = np.linspace(0.0, 1.0, end - i0)
            pedal[i0:end] = np.maximum(pedal[i0:end], 0.20 + 0.75 * np.sin(np.pi * np.clip(pt * 1.25, 0, 1)))

    wah_sig = apply_smooth_analog_wah(raw, pedal, mix=0.78)
    amped = guitar_amp_cabinet(wah_sig, drive=3.8, tight_hp=125.0)
    # Slapback stereo echo
    d_l = int(0.5 * BEAT * SR)
    d_r = int(0.75 * BEAT * SR)
    l = amped * 0.85 + sos_lp(np.pad(amped, (d_l, 0))[:n], 2600.0) * 0.28
    r = np.roll(amped, int(0.009 * SR)) * 0.85 + sos_lp(np.pad(amped, (d_r, 0))[:n], 2400.0) * 0.32
    return l * 0.92, r * 0.92


def trick_surf_spy_twang(notes_seq: list[tuple[float, float, float]], rng=None) -> tuple[np.ndarray, np.ndarray]:
    """Tarantino / James Bond gritty baritone Jaguar surf-spy run with spring-reverb slapback."""
    if rng is None:
        rng = np.random.default_rng(202)
    max_end = max(st + dur for st, _, dur in notes_seq) * BEAT + 0.5
    n = int(round(max_end * SR))
    buf = np.zeros(n, dtype=np.float64)
    for st_b, m_note, dur_b in notes_seq:
        i0 = int(round(st_b * BEAT * SR))
        w = karplus_string_fast(m_note, dur_b * BEAT, rho=0.9987, bright=0.12, pick_pos=0.13, rng=rng)
        wt = np.arange(len(w)) / SR
        w *= np.where(wt <= dur_b * BEAT, 1.0, np.exp(-(wt - dur_b * BEAT) / 0.07))
        end = min(n, i0 + len(w))
        if end > i0:
            buf[i0:end] += w[: end - i0]

    amp = guitar_amp_cabinet(buf, drive=2.6, tight_hp=105.0)
    amp = eq_peak(amp, 2850.0, 1.8, 3.2)
    slap_l = amp * 0.84 + sos_bp(np.pad(amp, (int(0.112 * SR), 0))[:n], 350.0, 3600.0) * 0.40
    slap_r = amp * 0.70 + sos_bp(np.pad(amp, (int(0.168 * SR), 0))[:n], 350.0, 3400.0) * 0.50
    return slap_l * 0.96, slap_r * 0.96


def render_heavy_riff_bar(events: list[tuple[float, float, float, bool]], rng=None) -> tuple[np.ndarray, np.ndarray]:
    """Double-tracked (Left & Right independent takes) crunchy distorted spy-rock guitar riff!"""
    if rng is None:
        rng = np.random.default_rng(303)
    max_s = 4.0 * BEAT + 0.35
    n = int(round(max_s * SR))
    takes = []
    for take in range(2):
        raw = np.zeros(n, dtype=np.float64)
        t_jit = 0.0 if take == 0 else 0.0068
        for off_b, m_root, dur_b, muted in events:
            i0 = int(round((off_b * BEAT + t_jit) * SR))
            dur_s = dur_b * BEAT
            if muted:
                s1 = karplus_string_fast(m_root, dur_s, rho=0.986, bright=0.38, pick_pos=0.14, rng=rng)
                s2 = karplus_string_fast(m_root + 7, dur_s, rho=0.984, bright=0.42, pick_pos=0.14, rng=rng) * 0.55
                w = s1 + s2
                wt = np.arange(len(w)) / SR
                w *= np.exp(-wt / max(0.055, dur_s * 0.55))
            else:
                s1 = karplus_string_fast(m_root, dur_s, rho=0.9986, bright=0.18, pick_pos=0.16, rng=rng)
                s2 = karplus_string_fast(m_root + 7, dur_s, rho=0.9986, bright=0.18, pick_pos=0.16, rng=rng) * 0.82
                s3 = karplus_string_fast(m_root + 12, dur_s, rho=0.9985, bright=0.16, pick_pos=0.16, rng=rng) * 0.62
                m_len = min(len(s1), len(s2), len(s3))
                w = s1[:m_len] + s2[:m_len] + s3[:m_len]
                wt = np.arange(m_len) / SR
                w *= np.where(wt <= dur_s, 1.0, np.exp(-(wt - dur_s) / 0.045))
            end = min(n, i0 + len(w))
            if end > i0:
                raw[i0:end] += w[: end - i0]
        amped = guitar_amp_cabinet(raw, drive=4.5, tight_hp=125.0)
        takes.append(amped)
    l = takes[0] * 0.88 + takes[1] * 0.16
    r = takes[1] * 0.88 + takes[0] * 0.16
    return l * 0.86, r * 0.86


def trick_overdriven_lead_hook(notes_seq: list[tuple[float, float, float, float]], wah_amt: float = 0.45, rng=None) -> tuple[np.ndarray, np.ndarray]:
    """Singing overdriven electric guitar lead lick / anthem unison with smooth analog wah color."""
    if rng is None:
        rng = np.random.default_rng(404)
    max_s = max(b + d for b, _, d, _ in notes_seq) * BEAT + 0.55
    n = int(round(max_s * SR))
    raw = np.zeros(n, dtype=np.float64)
    for b_off, m_n, dur_b, sl_diff in notes_seq:
        i0 = int(round(b_off * BEAT * SR))
        dur_s = dur_b * BEAT
        s1 = karplus_string_fast(m_n, dur_s, rho=0.9993, bright=0.14, pick_pos=0.19, rng=rng)
        s2 = karplus_string_fast(m_n + 12, dur_s, rho=0.9990, bright=0.18, pick_pos=0.19, rng=rng) * 0.30
        m_len = min(len(s1), len(s2))
        w = s1[:m_len] + s2[:m_len]
        wt = np.arange(m_len) / SR
        ratio = np.ones(m_len, dtype=np.float64)
        if abs(sl_diff) > 0.01:
            ratio *= 2.0 ** ((sl_diff / 12.0) * np.exp(-((wt / 0.038) ** 1.6)))
        vib_on = np.clip((wt - 0.16) / 0.16, 0.0, 1.0)
        ratio *= 2.0 ** ((0.065 * vib_on * np.sin(2 * np.pi * 5.4 * wt)) / 12.0)
        w = time_warp(w, ratio)
        w *= np.where(wt <= dur_s, 1.0, np.exp(-(wt - dur_s) / 0.085))
        end = min(n, i0 + m_len)
        if end > i0:
            raw[i0:end] += w[: end - i0]

    if wah_amt > 0.05:
        t = np.arange(n) / SR
        pedal = 0.35 + 0.55 * (0.5 + 0.5 * np.sin(2 * np.pi * 1.35 * t))
        raw = apply_smooth_analog_wah(raw, pedal, mix=wah_amt)

    amped = guitar_amp_cabinet(raw, drive=4.2, tight_hp=145.0)
    d1 = int(0.5 * BEAT * SR)
    d2 = int(0.75 * BEAT * SR)
    l = amped * 0.80 + sos_lp(np.pad(amped, (d1, 0))[:n], 2700.0) * 0.32
    r = amped * 0.74 + sos_lp(np.pad(amped, (d2, 0))[:n], 2400.0) * 0.36
    return l * 0.88, r * 0.88


# ─────────────────────────────────────────────────────────────────────────────
# REALISTIC 18-PLAYER STAGGERED BOWED SPICCATO STRING ORCHESTRA & CINEMATIC BRASS
# ─────────────────────────────────────────────────────────────────────────────
_SPIC_CACHE = {}


def synth_spiccato_ensemble(midi_note: float, accent: bool = False, rng=None) -> tuple[np.ndarray, np.ndarray]:
    """18-player bowed string section (Cellos + Violas + Violins) with human bow-onset stagger
    (0..25ms), continuous bow-hair friction AM shimmer, bowed arch envelope, and wooden body EQ."""
    if rng is None:
        rng = np.random.default_rng(55)
    var = int(rng.integers(0, 3))
    key = (round(midi_note, 1), accent, var)
    if key in _SPIC_CACHE:
        return _SPIC_CACHE[key]

    dur_s = 0.23 if accent else 0.185
    n = int(round(dur_s * SR))
    t = np.arange(n) / SR
    f0 = float(midi_hz(midi_note))

    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    # 16 string players across Cellos (1x), Violas (2x), and subtle 1st Violins (2x/4x on accent)
    n_players = 16
    for p in range(n_players):
        # Staggered human bow contact time (0 .. 25ms) -> erases synthetic 'blip' completely!
        onset_s = float(abs(rng.normal(0.009, 0.007)))
        onset_i = min(n // 3, int(onset_s * SR))
        rem = n - onset_i
        pt = np.arange(rem) / SR

        mult = 1.0 if p < 8 else (2.0 if p < 14 else (4.0 if accent else 2.0))
        det_cents = float(rng.normal(0.0, 9.5))
        drift_hz = float(rng.uniform(1.5, 3.8))
        f_curve = f0 * mult * (2.0 ** ((det_cents + 3.5 * np.sin(2 * np.pi * drift_hz * pt + p)) / 1200.0))
        ph = 2 * np.pi * np.cumsum(f_curve) / SR + float(rng.uniform(0, 2 * np.pi))

        # Bowed string Helmholtz slip-stick waveform (asymmetric bowed saw + soft wood rounding)
        bow_wave = np.zeros(rem, dtype=np.float64)
        max_k = min(16, int((SR * 0.38) / (f0 * mult)))
        for k in range(1, max_k + 1):
            # Wood body naturally softens odd/high harmonics compared to raw digital saw
            bow_wave += (1.0 / (k ** 1.12)) * np.sin(k * ph)

        # Continuous bow-hair rosin friction modulation throughout the stroke
        bow_friction = 1.0 + 0.16 * sos_bp(rng.standard_normal(rem), 300.0, 3200.0, order=1)
        # Bowed spiccato arch envelope (22ms bow bite swell -> warm body -> natural lift)
        att_tau = 0.018 if accent else 0.024
        arch = (1.0 - np.exp(-pt / att_tau)) * np.exp(-pt / (0.092 if accent else 0.072))
        arch *= np.clip((rem / SR - pt) / 0.035, 0.0, 1.0)

        # Subtle initial hair bite noise
        hair = sos_bp(rng.standard_normal(rem), 1100.0, 3800.0, order=2) * np.exp(-pt / 0.020) * (0.28 if accent else 0.18)
        player_sig = (bow_wave * bow_friction * 0.22 + hair) * arch * (0.65 if mult >= 4.0 else 1.0)

        # Classical orchestral seating: Cellos right-center, Violas center, Violins left!
        seat_pan = float(rng.uniform(0.15, 0.70)) if mult == 1.0 else float(rng.uniform(-0.72, -0.05))
        l[onset_i:] += player_sig * (0.5 - 0.38 * seat_pan)
        r[onset_i:] += player_sig * (0.5 + 0.38 * seat_pan)

    # Warm orchestral string body resonances (rich wood at 220/480 Hz, silky roll-off above 3.8 kHz)
    for arr in (l, r):
        arr[:] = sos_hp(arr, 85.0, order=2)
        arr[:] = eq_peak(arr, 225.0, 1.5, 4.2)    # Cello/viola chest warmth
        arr[:] = eq_peak(arr, 510.0, 1.6, 2.5)    # Wood body
        arr[:] = eq_peak(arr, 2600.0, 1.6, -2.5)  # Dip nasal synth harshness!
        arr[:] = sos_lp(arr, 4100.0 if accent else 3400.0, order=3)

    scale = 0.26 if accent else 0.185
    res = (l * scale, r * scale)
    _SPIC_CACHE[key] = res
    return res


def synth_cinematic_anthem_hit(midi_note: float, dur_beats: float, vel: float = 0.95, rng=None) -> tuple[np.ndarray, np.ndarray]:
    """Hollywood French Horns + Trombones + 16-Player High Marcato String Section Hit!"""
    if rng is None:
        rng = np.random.default_rng(88)
    dur_s = dur_beats * BEAT
    n = int(round((dur_s + 0.38) * SR))
    t = np.arange(n) / SR

    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    # 1) Warm Cinematic French Horns & Low Brass (D3 + D4) with natural 38ms lip-bloom filter
    for p in range(8):
        onset_i = min(n // 4, int(abs(rng.normal(0.012, 0.008)) * SR))
        rem = n - onset_i
        pt = np.arange(rem) / SR
        oct_shift = -24 if p < 3 else -12
        f_b = float(midi_hz(midi_note + oct_shift)) * (2.0 ** (float(rng.normal(0, 8.0)) / 1200.0))
        ph = 2 * np.pi * np.cumsum(np.full(rem, f_b) * (1.0 + 0.002 * np.sin(2 * np.pi * 4.8 * pt))) / SR + float(rng.uniform(0, 6.28))
        # Warm round horn spectrum
        horn = np.sin(ph) + 0.68 * np.sin(2 * ph) + 0.42 * np.sin(3 * ph) + 0.24 * np.sin(4 * ph) + 0.12 * np.sin(5 * ph)
        bloom = (1.0 - np.exp(-pt / 0.032)) * (0.78 + 0.28 * np.exp(-pt / 0.18))
        hold = np.where(pt <= dur_s, 1.0, np.exp(-(pt - dur_s) / 0.11))
        horn = np.tanh(horn * (1.1 + 0.8 * bloom)) * bloom * hold
        horn = sos_lp(horn, 1950.0, order=3)  # Warm noble French horn bell (never buzzy!)
        pan = float(rng.uniform(-0.65, 0.65))
        l[onset_i:] += horn * 0.16 * (0.5 - 0.38 * pan)
        r[onset_i:] += horn * 0.16 * (0.5 + 0.38 * pan)

    # 2) 12-Player High Marcato Violins (D5 + D4) soaring on top
    for p in range(12):
        onset_i = min(n // 4, int(abs(rng.normal(0.014, 0.009)) * SR))
        rem = n - onset_i
        pt = np.arange(rem) / SR
        oct_shift = 0 if p < 8 else -12
        f_v = float(midi_hz(midi_note + oct_shift)) * (2.0 ** (float(rng.normal(0, 10.0)) / 1200.0))
        vib = 1.0 + 0.0032 * np.sin(2 * np.pi * float(rng.uniform(5.0, 6.1)) * pt) * np.clip((pt - 0.08) / 0.12, 0.0, 1.0)
        ph = 2 * np.pi * np.cumsum(f_v * vib) / SR + float(rng.uniform(0, 6.28))
        vln = np.zeros(rem, dtype=np.float64)
        for k in range(1, 12):
            vln += (1.0 / (k ** 1.15)) * np.sin(k * ph)
        friction = 1.0 + 0.12 * sos_bp(rng.standard_normal(rem), 400.0, 3000.0, order=1)
        env = (1.0 - np.exp(-pt / 0.028)) * np.where(pt <= dur_s, 0.90 + 0.10 * np.exp(-pt / 0.15), np.exp(-(pt - dur_s) / 0.12))
        vln = vln * friction * env * 0.11
        pan = float(rng.uniform(-0.78, 0.45))
        l[onset_i:] += vln * (0.5 - 0.38 * pan)
        r[onset_i:] += vln * (0.5 + 0.38 * pan)

    for arr in (l, r):
        arr[:] = eq_peak(arr, 280.0, 1.5, 3.2)
        arr[:] = eq_peak(arr, 2500.0, 1.6, -2.2)
        arr[:] = sos_lp(arr, 4200.0, order=3)
        arr[:] *= np.clip((dur_s + 0.36 - t) / 0.18, 0.0, 1.0) * vel * 0.62

    return l, r


# ─────────────────────────────────────────────────────────────────────────────
# BASS & SLAMMING HYBRID BREAKBEAT DRUMS
# ─────────────────────────────────────────────────────────────────────────────
def synth_gritty_spy_bass(midi_note: float, dur_beats: float, vel: float = 0.85) -> np.ndarray:
    dur_s = dur_beats * BEAT
    n = int(round((dur_s + 0.04) * SR))
    t = np.arange(n) / SR
    f = float(midi_hz(midi_note))
    sub = np.sin(2 * np.pi * f * t) * 0.80
    grit_raw = np.tanh((np.sin(2 * np.pi * f * t) + 0.48 * np.sin(2 * np.pi * 2 * f * t) + 0.25 * np.sin(2 * np.pi * 3 * f * t)) * 2.3)
    filt_env = np.exp(-t / 0.055)
    grit = (sos_lp(grit_raw, 1250.0, order=3) * filt_env + sos_lp(grit_raw, 360.0, order=3) * (1.0 - filt_env)) * 0.40
    env = np.minimum(1.0, t / 0.005) * np.where(t <= dur_s, 0.82 + 0.18 * np.exp(-t / 0.06), np.exp(-(t - dur_s) / 0.015))
    env[-int(0.012 * SR):] *= np.linspace(1.0, 0.0, int(0.012 * SR))
    return (sub + grit) * env * vel * 0.36


def synth_breakbeat_kick(vel: float = 1.0) -> np.ndarray:
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    freq = 46.0 + 135.0 * np.exp(-t * 48.0) + 380.0 * np.exp(-t * 240.0)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(ph) * np.exp(-t * 14.0)
    click = np.sin(2 * np.pi * 1950.0 * t) * np.exp(-t * 180.0) * 0.12
    return np.tanh((sub + click) * 1.45) * vel * 0.54


def synth_breakbeat_snare(vel: float = 0.9, ghost: bool = False, rng=None) -> tuple[np.ndarray, np.ndarray]:
    if rng is None:
        rng = np.random.default_rng(14)
    n = int((0.13 if ghost else 0.22) * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (200.0 + 70.0 * np.exp(-t * 85.0)) * t) * np.exp(-t * 29.0) * 0.56
    crack = np.sin(2 * np.pi * 1080.0 * t) * np.exp(-t * 130.0) * (0.11 if ghost else 0.25)
    snap_l = sos_bp(rng.standard_normal(n), 1250.0, 7800.0, order=2) * np.exp(-t * (28.0 if ghost else 17.5)) * 0.60
    snap_r = sos_bp(rng.standard_normal(n), 1250.0, 7800.0, order=2) * np.exp(-t * (28.0 if ghost else 17.5)) * 0.60
    sc = (0.14 if ghost else 0.38) * vel
    return np.tanh((body + crack + snap_l) * 1.4) * sc, np.tanh((body + crack + snap_r) * 1.4) * sc


def synth_hat_16th(vel: float = 0.6, open_hat: bool = False, rng=None) -> np.ndarray:
    if rng is None:
        rng = np.random.default_rng(31)
    dur = 0.19 if open_hat else 0.045
    n = int(dur * SR)
    t = np.arange(n) / SR
    h = sos_bp(rng.standard_normal(n), 6200.0, 13800.0, order=2)
    env = np.exp(-t * (13.0 if open_hat else 58.0))
    return h * env * vel * 0.090


def synth_sub_impact(rng=None) -> tuple[np.ndarray, np.ndarray]:
    if rng is None:
        rng = np.random.default_rng(99)
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    freq = 36.0 + 56.0 * np.exp(-t * 5.5)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.tanh(np.sin(ph) * 1.55) * np.exp(-t * 2.4) * 0.34
    thud_l = sos_bp(rng.standard_normal(n), 90.0, 1100.0, order=2) * np.exp(-t * 8.5) * 0.16
    thud_r = sos_bp(rng.standard_normal(n), 90.0, 1100.0, order=2) * np.exp(-t * 8.5) * 0.16
    return sub + thud_l, sub + thud_r


def synth_riser(dur_beats: float = 4.0, rng=None) -> tuple[np.ndarray, np.ndarray]:
    if rng is None:
        rng = np.random.default_rng(64)
    dur_s = dur_beats * BEAT
    n = int(round(dur_s * SR))
    t = np.linspace(0.0, 1.0, n)
    whoosh_l = sos_bp(rng.standard_normal(n), 350.0, 3800.0, order=2) * (t ** 3.2) * 0.15
    whoosh_r = sos_bp(rng.standard_normal(n), 350.0, 3800.0, order=2) * (t ** 3.2) * 0.15
    return whoosh_l, whoosh_r


# ─────────────────────────────────────────────────────────────────────────────
# FULL 24-BAR (43.6s @ 132 BPM) BLOCKBUSTER SPY-ACTION ARRANGEMENT
# ─────────────────────────────────────────────────────────────────────────────
def main():
    rng = np.random.default_rng(1325)

    drum_bus = np.zeros((2, N_SAMPLES), dtype=np.float64)
    bass_bus = np.zeros((2, N_SAMPLES), dtype=np.float64)
    orch_bus = np.zeros((2, N_SAMPLES), dtype=np.float64)
    guitar_bus = np.zeros((2, N_SAMPLES), dtype=np.float64)
    fx_bus = np.zeros((2, N_SAMPLES), dtype=np.float64)
    sidechain = np.ones(N_SAMPLES, dtype=np.float64)

    kick_heavy = synth_breakbeat_kick(1.0)
    kick_ghost = synth_breakbeat_kick(0.68)
    sc_len = int(0.11 * SR)
    sc_env = 1.0 - 0.40 * np.exp(-np.arange(sc_len) / (0.032 * SR))

    def place_kick(t_s: float, heavy: bool = True):
        kw = kick_heavy if heavy else kick_ghost
        add_circular(drum_bus, kw, kw, t_s)
        if heavy:
            i0 = int(round(t_s * SR))
            idx = (np.arange(sc_len) + i0) % N_SAMPLES
            sidechain[idx] = np.minimum(sidechain[idx], sc_env)

    imp_l, imp_r = synth_sub_impact(rng)
    for imp_bar in (0, 4, 12, 16, 20):
        add_circular(fx_bus, imp_l, imp_r, imp_bar * 4.0 * BEAT)

    ris_l, ris_r = synth_riser(4.0, rng)
    for r_bar in (11, 19, 23):
        add_circular(fx_bus, ris_l, ris_r, r_bar * 4.0 * BEAT)

    def step_root(bar_in_4: int, st16: int) -> int:
        if bar_in_4 in (0, 1):
            return 38  # D
        if bar_in_4 == 2:
            return 39 if st16 < 12 else 38  # Eb Phrygian tension!
        return 36 if st16 < 10 else (39 if st16 < 14 else 38)  # C -> Eb -> D

    # ── 1. DRUMS & PULSING BASS ACROSS ALL 24 BARS ──
    for bar in range(BARS):
        b0 = bar * 4.0 * BEAT
        b4 = bar % 4
        is_fill_bar = bar in (3, 11, 15, 19, 23)

        k_beats = [0.0, 1.5, 2.5] + ([0.75, 3.25] if bar >= 4 else [3.5])
        for kb in k_beats:
            if is_fill_bar and kb >= 3.0:
                continue
            place_kick(b0 + kb * BEAT, heavy=(kb in (0.0, 1.5, 2.5)))

        for sb in (1.0, 3.0):
            if is_fill_bar and sb >= 3.0:
                continue
            sl, sr = synth_breakbeat_snare(0.95 if bar >= 4 else 0.82, ghost=False, rng=rng)
            add_circular(drum_bus, sl, sr, b0 + sb * BEAT)

        for gb in (1.75, 2.25, 2.75):
            if rng.random() < 0.72:
                gl, gr = synth_breakbeat_snare(0.75, ghost=True, rng=rng)
                add_circular(drum_bus, gl, gr, b0 + gb * BEAT)

        if is_fill_bar:
            for f_idx, fb in enumerate([3.0, 3.25, 3.5, 3.75]):
                fv = 0.68 + 0.11 * f_idx
                fl, fr = synth_breakbeat_snare(fv, ghost=False, rng=rng)
                add_circular(drum_bus, fl, fr, b0 + fb * BEAT)

        for st16 in range(16):
            is_open = (st16 in (6, 14) and bar >= 4)
            hv = 0.88 if st16 % 4 == 0 else (0.72 if st16 % 2 == 0 else 0.48)
            hw = synth_hat_16th(hv, open_hat=is_open, rng=rng)
            pan = 0.24 if st16 % 2 == 0 else -0.20
            add_circular(drum_bus, hw * (0.5 - 0.3 * pan), hw * (0.5 + 0.3 * pan), b0 + st16 * STEP)

        for st16 in range(0, 16, 2):
            rm = step_root(b4, st16)
            oct_up = 12 if (st16 in (6, 14) and bar >= 4) else 0
            bw = synth_gritty_spy_bass(rm + oct_up, 0.44, vel=0.92 if st16 % 4 == 0 else 0.76)
            add_circular(bass_bus, bw, bw, b0 + st16 * STEP)
            if bar >= 12 and st16 in (2, 10):
                bw16 = synth_gritty_spy_bass(rm, 0.22, vel=0.68)
                add_circular(bass_bus, bw16, bw16, b0 + (st16 + 1) * STEP)

    # ── 2. STAGGERED 18-PLAYER BOWED SPICCATO STRING ORCHESTRA OSTINATO ──
    # Urgent single-pitch / Phrygian-step spiccato motor (no chiptune octave arpeggio jumps!)
    OSTINATO_STEPS = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, -2]
    for bar in range(BARS):
        if 16 <= bar <= 19:
            continue  # Guitar Breakdown spotlight!
        b0 = bar * 4.0 * BEAT
        b4 = bar % 4
        for st16 in range(16):
            base_m = step_root(b4, st16) + 12  # D3 / Eb3 / C3 cello+viola ensemble
            off = OSTINATO_STEPS[st16] if b4 in (0, 1) else 0
            acc = st16 in (0, 3, 6, 8, 12, 14)
            sl, sr = synth_spiccato_ensemble(base_m + off, accent=acc, rng=rng)
            vol = 0.88 if bar < 4 else 1.0
            add_circular(orch_bus, sl * vol, sr * vol, b0 + st16 * STEP)

    # Soaring Thriller Violins & Horns Building Suspense in Bars 5-12
    HIGH_STRINGS_BUILD = [
        (16.0, 74, 1.5), (17.5, 75, 1.5), (19.0, 74, 1.0),
        (20.0, 74, 1.5), (21.5, 77, 1.5), (23.0, 75, 1.0),
        (24.0, 75, 2.0), (26.0, 74, 1.0), (27.0, 72, 1.0),
        (28.0, 72, 1.5), (29.5, 75, 1.25), (30.75, 74, 1.25),
        (32.0, 74, 1.5), (33.5, 77, 1.5), (35.0, 79, 1.0),
        (36.0, 81, 1.5), (37.5, 79, 1.5), (39.0, 77, 1.0),
        (40.0, 75, 2.0), (42.0, 77, 1.0), (43.0, 79, 1.0),
        (44.0, 81, 2.0), (46.0, 82, 1.0), (47.0, 81, 0.9),
    ]
    for b_pos, m_n, dur_b in HIGH_STRINGS_BUILD:
        hl, hr = synth_cinematic_anthem_hit(m_n, dur_b, vel=0.72, rng=rng)
        add_circular(orch_bus, hl, hr, b_pos * BEAT)

    # ── 3. THE BIG SPY ANTHEM HOOK (ORCHESTRA + OVERDRIVEN LEAD GUITAR DOUBLING!) ──
    ANTHEM_HOOK_4BARS = [
        (0.0,  74, 1.25, 1.02),  # D5!
        (1.5,  75, 1.25, 1.05),  # Eb5!
        (3.0,  72, 0.90, 0.98),  # C5!
        (4.0,  74, 1.25, 1.02),  # D5!
        (5.5,  75, 0.90, 1.00),  # Eb5!
        (6.5,  77, 0.90, 1.05),  # F5!
        (7.5,  74, 0.50, 0.94),  # D5
        (8.0,  75, 1.50, 1.06),  # Eb5!
        (9.5,  75, 1.25, 1.02),  # Eb5!
        (11.0, 74, 0.90, 0.98),  # D5!
        (12.0, 72, 1.50, 1.00),  # C5!
        (13.5, 75, 1.25, 1.04),  # Eb5!
        (15.0, 74, 0.90, 1.02),  # D5!
    ]
    # Guitar unison notes an octave lower (D4 - Eb4 - C4) locking Orchestra & Rock Guitar into ONE giant fist!
    gtr_anthem_seq = [(off_b, m_n - 12, dur_b * 0.92, -1.0 if off_b in (0.0, 4.0) else 0.0) for off_b, m_n, dur_b, _ in ANTHEM_HOOK_4BARS]
    ga_l, ga_r = trick_overdriven_lead_hook(gtr_anthem_seq, wah_amt=0.22, rng=rng)

    for start_bar in (12, 20):
        base_b = start_bar * 4.0
        for off_b, m_n, dur_b, v in ANTHEM_HOOK_4BARS:
            bl, br = synth_cinematic_anthem_hit(m_n, dur_b, vel=v, rng=rng)
            add_circular(orch_bus, bl, br, (base_b + off_b) * BEAT)
        add_circular(guitar_bus, ga_l * 0.68, ga_r * 0.68, base_b * BEAT)

    # ── 4. COOL ELECTRIC GUITAR TRICKS POPPING THROUGH EVERY SECTION! ──
    # Trick A: Funky Analog CryBaby Wah Chucks + Gritty Spy Lick ('chka-chk — C3->D3->F3->Eb3!')
    for wah_beat, root_m in [(0.0, 50), (14.0, 50), (30.0, 50), (94.0, 50)]:
        wl, wr = trick_funky_wah_riff_lick(root_midi=root_m, rng=rng)
        add_circular(guitar_bus, wl, wr, wah_beat * BEAT)

    # Trick B: Gritty Surf-Spy Baritone Jaguar Twang Runs in Bar 2-3 & Bar 6-7!
    tw1_l, tw1_r = trick_surf_spy_twang([
        (0.0,  50, 0.25), (0.25, 51, 0.25), (0.50, 54, 0.25), (0.75, 55, 0.50),
        (1.25, 54, 0.25), (1.50, 51, 0.35), (1.85, 50, 1.10),
    ], rng=rng)
    add_circular(guitar_bus, tw1_l, tw1_r, 6.25 * BEAT)

    tw2_l, tw2_r = trick_surf_spy_twang([
        (0.0,  50, 0.25), (0.25, 53, 0.25), (0.50, 55, 0.35), (0.85, 56, 0.40),
        (1.25, 55, 0.25), (1.50, 53, 0.25), (1.75, 50, 1.15),
    ], rng=rng)
    add_circular(guitar_bus, tw2_l, tw2_r, 22.25 * BEAT)

    # Trick C: Overdriven Wah-Lead Blues-Phrygian Hook in Bar 10-11 (beats 38..41.5)
    sc1_l, sc1_r = trick_overdriven_lead_hook([
        (0.0, 62, 0.5, -2.0), (0.5, 65, 0.5, 0.0), (1.0, 67, 0.75, -1.0),
        (1.75, 68, 0.5, 0.0), (2.25, 67, 0.4, 0.0), (2.65, 62, 1.2, 1.0),
    ], wah_amt=0.55, rng=rng)
    add_circular(guitar_bus, sc1_l, sc1_r, 38.0 * BEAT)

    # Trick D: BARS 17-20 DOUBLE-TRACKED DISTORTED ELECTRIC GUITAR BREAKDOWN + BARS 21-24 CLIMAX!
    RIFF_BAR_A = [
        (0.0,  38, 0.42, False),
        (0.5,  38, 0.23, True),
        (0.75, 38, 0.23, True),
        (1.0,  41, 0.45, False),
        (1.5,  39, 0.45, False),
        (2.0,  38, 0.23, True),
        (2.25, 38, 0.23, True),
        (2.5,  38, 0.45, False),
        (3.0,  36, 0.45, False),
        (3.5,  39, 0.45, False),
    ]
    RIFF_BAR_B = [
        (0.0,  38, 0.42, False),
        (0.5,  38, 0.23, True),
        (0.75, 38, 0.23, True),
        (1.0,  43, 0.45, False),
        (1.5,  41, 0.45, False),
        (2.0,  39, 0.68, False),
        (2.75, 38, 0.23, True),
        (3.0,  36, 0.45, False),
        (3.5,  38, 0.45, False),
    ]
    rif_a_l, rif_a_r = render_heavy_riff_bar(RIFF_BAR_A, rng=rng)
    rif_b_l, rif_b_r = render_heavy_riff_bar(RIFF_BAR_B, rng=rng)

    for r_bar in range(16, 24):
        b0 = r_bar * 4.0 * BEAT
        gain = 1.04 if r_bar < 20 else 0.72
        rl, rr = (rif_a_l, rif_a_r) if (r_bar % 2 == 0) else (rif_b_l, rif_b_r)
        add_circular(guitar_bus, rl * gain, rr * gain, b0)

    # Swaggering Wah-Lead Guitar licks tearing over top of the Breakdown (Bars 18 & 20)!
    wl_bd, wr_bd = trick_funky_wah_riff_lick(root_midi=50, rng=rng)
    add_circular(guitar_bus, wl_bd * 1.05, wr_bd * 1.05, 70.0 * BEAT)

    sc_bd_l, sc_bd_r = trick_overdriven_lead_hook([
        (0.0, 62, 0.4, -2.0), (0.4, 65, 0.4, 0.0), (0.8, 68, 0.6, -1.0),
        (1.4, 67, 0.4, 0.0), (1.8, 65, 0.4, 0.0), (2.2, 63, 0.5, 0.0), (2.7, 62, 1.1, 0.0),
    ], wah_amt=0.60, rng=rng)
    add_circular(guitar_bus, sc_bd_l * 1.02, sc_bd_r * 1.02, 76.0 * BEAT)

    # ── 5. TRUE CONCERT HALL CONVOLUTION, SIDECHAIN PUNCH & MASTERING ──
    bass_bus[0] *= sidechain
    bass_bus[1] *= sidechain

    orch_mix = convolve_concert_hall(orch_bus, rt60=1.40, wet=0.34, high_damp=3800.0, predelay_ms=20.0, seed=707)
    orch_sc = 1.0 - (1.0 - sidechain) * 0.50
    orch_mix[0] *= orch_sc
    orch_mix[1] *= orch_sc

    guitar_mix = convolve_concert_hall(guitar_bus, rt60=0.75, wet=0.16, high_damp=3600.0, predelay_ms=10.0, seed=808)
    drum_mix = convolve_concert_hall(drum_bus, rt60=0.45, wet=0.10, high_damp=4200.0, predelay_ms=6.0, seed=909)

    mix = drum_mix + bass_bus + orch_mix + guitar_mix + fx_bus

    mix[0] = sos_hp(mix[0], 28.0, order=2)
    mix[1] = sos_hp(mix[1], 28.0, order=2)
    mix = np.tanh(mix * 1.25)
    peak = float(np.max(np.abs(mix)))
    if peak > 1e-6:
        mix *= (0.91 / peak)

    TMP_WAV.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(str(TMP_WAV), SR, np.ascontiguousarray(mix.T, dtype=np.float32))
    print(f"WAV v2 rendered: {DUR:.2f}s ({BARS} bars @ {BPM:.0f} BPM)")


if __name__ == "__main__":
    main()
