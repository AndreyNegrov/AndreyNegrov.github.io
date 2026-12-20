"""Generate 'Blind Spot' (Option 3) Double-Guitar Neo-Noir Menu Theme for Iney v1_pro.

Musical Architecture (92 BPM, E Dorian, 20 bars = 52.17s seamless circular loop):
- Guitar 1 (Foreground, intimate): Close-miked fingerpicked steel-string acoustic guitar
  using fractional-delay Karplus-Strong physical string waveguides + spruce/rosewood body
  resonator bank, real open-string guitar voicings (Em9 -> Cmaj9 -> Aadd9 -> Dsus2/Bm11),
  and subtle human micro-timing.
- Guitar 2 (Call & Response -> Climax): True physical-waveguide electric guitar (nickel-wound
  string waveguide + optical studio compressor + neck pickup comb + Class-A tube saturation
  + 1x12 Fender speaker cabinet + stereo dotted-8th analog tape delay & lush plate reverb),
  featuring crisp plectrum attacks, rare authentic fret slides, and two-string double-stops
  in Act III.
- Rhythm Section: Deep warm roundwound P-bass + tight organic neo-noir drums (soft punchy
  kick, warm floor-tom pickup, ghosted cross-stick/snare, velvety shaker) + analog pad & rain.
"""
from pathlib import Path
import numpy as np
import soundfile as sf

SR = 44100
BPM = 92.0
BEAT = 60.0 / BPM          # 0.652174 s
STEP = BEAT / 4.0          # 16th note = 0.163043 s
BARS = 20
TOTAL_BEATS = BARS * 4
DUR = TOTAL_BEATS * BEAT   # ~52.174 s
N_SAMPLES = int(round(DUR * SR))

ROOT = Path(__file__).resolve().parents[2]
OUT_PATH = ROOT / "v1_pro" / "audio" / "rubicon" / "noir-menu.ogg"
BAK_PATH = ROOT / "v1_pro" / "audio" / "rubicon" / "noir-menu-prev.ogg"


def midi_hz(m):
    return 440.0 * (2.0 ** ((np.asarray(m, dtype=np.float64) - 69.0) / 12.0))


def add_circular(buf: np.ndarray, sig_l: np.ndarray, sig_r: np.ndarray, start_s: float):
    """Add stereo signal into circular loop buffer so reverb/string tails wrap seamlessly."""
    i0 = int(round(start_s * SR))
    n = len(sig_l)
    if n == 0:
        return
    idx = (np.arange(n) + i0) % N_SAMPLES
    np.add.at(buf[0], idx, sig_l)
    np.add.at(buf[1], idx, sig_r)


def fft_lowpass(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    n = len(x)
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    X = np.fft.rfft(x)
    H = 1.0 / (1.0 + (freqs / max(20.0, float(cutoff))) ** (2 * order))
    return np.fft.irfft(X * H, n=n)


def fft_highpass(x: np.ndarray, cutoff: float, order: int = 1) -> np.ndarray:
    return x - fft_lowpass(x, cutoff, order=order)


def fft_bandpass(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    return fft_lowpass(fft_highpass(x, lo, order=1), hi, order=order)


def biquad_peaking_fft(x: np.ndarray, f0: float, q: float, gain_db: float) -> np.ndarray:
    """Fast frequency-domain parametric EQ bell for acoustic body & speaker cabinet resonances."""
    n = len(x)
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    X = np.fft.rfft(x)
    g = 10.0 ** (gain_db / 20.0)
    bw = f0 / max(0.2, q)
    bell = 1.0 + (g - 1.0) / (1.0 + ((freqs - f0) / (bw * 0.5)) ** 2)
    return np.fft.irfft(X * bell, n=n)


def run_karplus_waveguide(init_wave: np.ndarray, delay_int: int, ap_c: float, rho: float, bright: float, n: int) -> np.ndarray:
    """Core fractional-delay physical string waveguide loop."""
    y = np.zeros(n, dtype=np.float64)
    L = delay_int + 1
    buf = np.zeros(L, dtype=np.float64)
    buf[:L] = init_wave[:L]

    write_idx = 0
    prev_lp = 0.0
    ap_x1 = 0.0
    ap_y1 = 0.0
    one_m_b = 1.0 - bright

    for i in range(n):
        read_a = write_idx + 1
        if read_a >= L:
            read_a -= L
        read_b = read_a + 1
        if read_b >= L:
            read_b -= L

        lp = one_m_b * buf[read_b] + bright * prev_lp
        prev_lp = lp

        ap_y = ap_c * (lp - ap_y1) + ap_x1
        ap_x1 = lp
        ap_y1 = ap_y

        val = rho * ap_y
        buf[write_idx] = val
        y[i] = val
        write_idx = read_a

    return y


def time_warp_pitch(y: np.ndarray, ratio_curve: np.ndarray) -> np.ndarray:
    """Resample physical waveguide output by instantaneous pitch ratio curve (fret slides & vibrato)."""
    n = len(y)
    warped_pos = np.cumsum(ratio_curve)
    warped_pos = np.clip(warped_pos, 0.0, n - 1.001)
    i_lo = warped_pos.astype(np.int64)
    f_rem = warped_pos - i_lo
    return y[i_lo] * (1.0 - f_rem) + y[i_lo + 1] * f_rem


# ─────────────────────────────────────────────────────────────────────────────
# 1. PHYSICAL-MODELED FINGERPICKED ACOUSTIC GUITAR (KARPLUS-STRONG + WOOD BODY)
# ─────────────────────────────────────────────────────────────────────────────
_ACOUSTIC_CACHE = {}


def pluck_acoustic_string(
    midi_note: float,
    dur_s: float,
    vel: float = 0.75,
    thumb: bool = False,
    rng: np.random.Generator = None,
    slide_semitones: float = 0.0,
) -> tuple[np.ndarray, np.ndarray]:
    """Extended Karplus-Strong string waveguide with pluck-position comb & spruce body formants."""
    if rng is None:
        rng = np.random.default_rng(42)

    variant = int(rng.integers(0, 3))
    key = (round(midi_note, 2), round(dur_s, 2), round(vel, 2), thumb, round(slide_semitones, 1), variant)
    if key in _ACOUSTIC_CACHE:
        return _ACOUSTIC_CACHE[key]

    n = int(round((dur_s + 0.45) * SR))
    f0 = float(midi_hz(midi_note))
    period = SR / f0
    delay_int = max(4, int(np.floor(period - 0.5)))
    frac = period - 0.5 - delay_int
    ap_c = (1.0 - frac) / (1.0 + frac)

    exc_len = delay_int + 2
    pos = 0.24 if thumb else 0.17
    p_idx = max(2, int(exc_len * pos))
    tri = np.concatenate([
        np.linspace(0.0, 1.0, p_idx, endpoint=False),
        np.linspace(1.0, 0.0, exc_len - p_idx),
    ])
    tri -= np.mean(tri)

    noise = rng.standard_normal(exc_len)
    cutoff_exc = (1500.0 + 1800.0 * vel) if thumb else (2600.0 + 3200.0 * vel)
    noise = fft_lowpass(noise, cutoff_exc, order=2)
    noise /= max(1e-6, np.max(np.abs(noise)))

    init_wave = 0.62 * tri + 0.48 * noise
    comb_shift = max(1, int(delay_int * pos))
    init_wave = init_wave - 0.55 * np.roll(init_wave, comb_shift)

    is_wound = midi_note <= 55
    rho = 0.9968 if is_wound else 0.9974
    bright = (0.36 if thumb else 0.26) if is_wound else (0.20 + 0.08 * (1.0 - vel))

    y = run_karplus_waveguide(init_wave, delay_int, ap_c, rho, bright, n)

    if abs(slide_semitones) > 1e-3:
        t = np.arange(n) / SR
        ratio = 2.0 ** ((slide_semitones / 12.0) * np.exp(-t / 0.045))
        y = time_warp_pitch(y, ratio)

    t = np.arange(n) / SR
    thump_f = 102.0 if thumb else 145.0
    thump = np.sin(2 * np.pi * thump_f * t) * np.exp(-t * 42.0) * (0.09 if thumb else 0.04)
    y = y + thump

    y = fft_highpass(y, 72.0, order=1)
    y = biquad_peaking_fft(y, 104.0, 2.6, 4.5)
    y = biquad_peaking_fft(y, 215.0, 2.2, 3.8)
    y = biquad_peaking_fft(y, 430.0, 2.5, 2.4)
    y = biquad_peaking_fft(y, 820.0, 2.0, -2.2)
    y = biquad_peaking_fft(y, 2850.0, 1.6, 2.5)
    y = fft_lowpass(y, 7600.0, order=2)

    env = np.ones(n, dtype=np.float64)
    att = max(1, int(0.0025 * SR))
    rel = max(1, int(0.28 * SR))
    env[:att] = np.linspace(0.0, 1.0, att)
    env[-rel:] = np.linspace(1.0, 0.0, rel) ** 1.5
    y *= env * vel * 0.28

    str_spread = np.clip((midi_note - 45.0) / 24.0, -0.3, 1.0)
    pan = -0.24 + 0.16 * str_spread
    haas = int(0.00045 * SR)
    sig_l = y * (0.56 - 0.30 * pan)
    sig_r = np.pad(y, (haas, 0))[:n] * (0.44 + 0.30 * pan)
    _ACOUSTIC_CACHE[key] = (sig_l, sig_r)
    return sig_l, sig_r


# ─────────────────────────────────────────────────────────────────────────────
# 2. PHYSICAL-WAVEGUIDE TUBE ELECTRIC GUITAR (REAL PLUCKED STRING + TUBE AMP)
# ─────────────────────────────────────────────────────────────────────────────
def pluck_electric_string_raw(
    midi_note: float,
    dur_s: float,
    vel: float = 0.78,
    slide_from: float = None,
    vib_semi: float = 0.045,
    rng: np.random.Generator = None,
) -> np.ndarray:
    """Single nickel-wound electric guitar string using real Karplus-Strong waveguide
    with ultra-high magnetic sustain, neck+bridge dual-pickup comb, crisp plectrum attack,
    optional tight 48ms fret slide, and subtle organic wrist vibrato."""
    if rng is None:
        rng = np.random.default_rng(77)

    # Extra buffer length in case pitch warps upward slightly
    n_gen = int(round((dur_s + 0.95) * SR * 1.12))
    n_out = int(round((dur_s + 0.65) * SR))
    f0 = float(midi_hz(midi_note))
    period = SR / f0
    delay_int = max(4, int(np.floor(period - 0.5)))
    frac = period - 0.5 - delay_int
    ap_c = (1.0 - frac) / (1.0 + frac)

    # Plectrum pluck profile at 0.21 string length (sweet spot between bridge bite & neck warmth)
    exc_len = delay_int + 2
    pos = 0.21
    p_idx = max(2, int(exc_len * pos))
    tri = np.concatenate([
        np.linspace(0.0, 1.0, p_idx, endpoint=False),
        np.linspace(1.0, 0.0, exc_len - p_idx),
    ])
    tri -= np.mean(tri)

    noise = fft_lowpass(rng.standard_normal(exc_len), 3600.0 + 2400.0 * vel, order=2)
    noise /= max(1e-6, np.max(np.abs(noise)))

    init_wave = 0.68 * tri + 0.44 * noise
    # Pluck comb
    init_wave = init_wave - 0.48 * np.roll(init_wave, max(1, int(delay_int * pos)))

    # Solid-body electric guitar has much lower acoustic energy loss -> long singing sustain!
    rho = 0.99925 if midi_note >= 60 else 0.99905
    bright = 0.16 + 0.06 * (1.0 - vel)

    y = run_karplus_waveguide(init_wave, delay_int, ap_c, rho, bright, n_gen)

    # Magnetic neck pickup comb reflection (simulates Jazzmaster/Strat neck pickup sensing point)
    neck_shift = max(1, int(period * 0.24))
    y = y + 0.52 * np.roll(y, neck_shift)

    # Tight, authentic guitarist fret slide (45ms snap onto fret!) + subtle ±4.5-cent wrist vibrato
    t_out = np.arange(n_out, dtype=np.float64) / SR
    ratio = np.ones(n_out, dtype=np.float64)
    if slide_from is not None:
        semi_diff = float(slide_from - midi_note)
        # Fast S-curve fret slide finishing cleanly in ~52ms (zero theremin/meow!)
        slide_env = np.exp(-((t_out / 0.038) ** 1.6))
        ratio *= 2.0 ** ((semi_diff / 12.0) * slide_env)

    if vib_semi > 0.0:
        vib_on = np.clip((t_out - 0.26) / 0.25, 0.0, 1.0) ** 1.5
        vib = np.sin(2 * np.pi * 5.0 * t_out)
        ratio *= 2.0 ** ((vib_semi * vib_on * vib) / 12.0)

    y = time_warp_pitch(y, ratio)[:n_out]

    # Subtle plectrum attack click on wound/plain steel string (first 6ms)
    pick_click = fft_bandpass(rng.standard_normal(n_out), 1400.0, 4400.0, order=2) * np.exp(-t_out / 0.0045) * 0.08 * vel
    y = y + pick_click

    # Studio optical compressor (LA-2A style O(N) cumsum RMS leveling so the plucked note blooms!)
    rms_win = max(2, int(0.025 * SR))
    pad_l = rms_win // 2
    pad_r = rms_win - pad_l
    y_pad = np.pad(y * y, (pad_l, pad_r), mode="edge")
    csum = np.cumsum(np.insert(y_pad, 0, 0.0))
    sq = (csum[rms_win : rms_win + n_out] - csum[:n_out]) / rms_win
    rms = np.sqrt(np.maximum(1e-8, sq))
    comp_gain = 1.0 / (0.30 + 1.40 * rms)
    y = y * np.minimum(3.3, comp_gain) * 0.30

    # Natural finger-mute release after dur_s
    hold = np.where(t_out <= dur_s, 1.0, np.exp(-(t_out - dur_s) / 0.14))
    rel = np.clip((dur_s + 0.55 - t_out) / 0.45, 0.0, 1.0) ** 1.4
    att = np.minimum(1.0, t_out / 0.002)
    return y * att * hold * rel * vel


def amp_electric_guitar(
    notes: list[float],
    dur_s: float,
    vel: float = 0.78,
    drive: float = 1.35,
    slide_from: float = None,
    vib_semi: float = 0.045,
    strum_gap_s: float = 0.018,
    rng: np.random.Generator = None,
) -> np.ndarray:
    """Pluck one or more electric strings (single note or double-stop chord) through shared
    warm Class-A Fender tube preamp & 1x12 open-back guitar speaker cabinet."""
    if rng is None:
        rng = np.random.default_rng(77)

    if isinstance(notes, (int, float)):
        notes = [float(notes)]

    n_out = int(round((dur_s + 0.70) * SR))
    raw_sum = np.zeros(n_out, dtype=np.float64)

    for idx, m_n in enumerate(notes):
        sl = (slide_from - (notes[0] - m_n)) if (slide_from is not None and idx == len(notes) - 1) else (slide_from if len(notes) == 1 else None)
        s_wave = pluck_electric_string_raw(m_n, dur_s, vel=vel * (0.94 if idx < len(notes) - 1 else 1.0), slide_from=sl, vib_semi=vib_semi, rng=rng)
        off = int(idx * strum_gap_s * SR)
        end = min(n_out, off + len(s_wave))
        if end > off:
            raw_sum[off:end] += s_wave[: end - off] / (len(notes) ** 0.42)

    # Warm Class-A Tube Preamp (asymmetric soft-clipping for sweet even 2nd harmonics)
    bias = 0.08 * drive
    driven = np.tanh((raw_sum + bias) * drive) - np.tanh(bias * drive)
    if drive > 1.7:
        # Creamy warm tube overdrive stage (Bluesbreaker / Fender Tweed edge)
        driven = 0.68 * np.tanh(driven * 1.35) + 0.32 * driven

    # 1x12 Fender Deluxe Guitar Speaker Cabinet Resonance & Cone Roll-Off
    cab = fft_highpass(driven, 95.0, order=1)
    cab = biquad_peaking_fft(cab, 150.0, 1.7, 3.4)    # Warm open-back cabinet resonance
    cab = biquad_peaking_fft(cab, 420.0, 1.8, 2.0)    # Woody lower-mid body
    cab = biquad_peaking_fft(cab, 780.0, 1.5, -2.0)   # Clean Fender scoop
    cab = biquad_peaking_fft(cab, 2250.0, 1.5, 3.8)   # Singing vocal pick & string presence
    cab = fft_lowpass(cab, 4350.0, order=3)           # Natural speaker cone roll-off

    cab *= 0.54 / (0.65 + 0.35 * min(drive, 2.5))
    return cab


# ─────────────────────────────────────────────────────────────────────────────
# 3. WARM ROUNDWOUND ELECTRIC BASS, ORGANIC DRUMS & ANALOG ATMOSPHERE
# ─────────────────────────────────────────────────────────────────────────────
def synth_pbass(midi_note: float, dur_s: float, vel: float = 0.75, slide_to: float = None) -> np.ndarray:
    """Warm fingerstyle Fender Precision bass with subtle fret-growl and sub weight."""
    n = int(round((dur_s + 0.12) * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f0 = float(midi_hz(midi_note))
    if slide_to is not None:
        f1 = float(midi_hz(slide_to))
        g = np.clip((t - dur_s * 0.62) / max(0.04, dur_s * 0.30), 0.0, 1.0)
        f_inst = f0 * ((f1 / f0) ** (g * g * (3 - 2 * g)))
    else:
        f_inst = np.full(n, f0)
    ph = 2 * np.pi * np.cumsum(f_inst) / SR
    sig = (
        0.76 * np.sin(ph)
        + 0.28 * np.sin(2 * ph + 0.3) * np.exp(-t * 2.8)
        + 0.14 * np.sin(3 * ph + 0.7) * np.exp(-t * 5.2)
        + 0.06 * np.sin(4 * ph) * np.exp(-t * 8.5)
    )
    sig = np.tanh(sig * 1.35)
    env = np.minimum(1.0, t / 0.011) * np.exp(-t * 1.45)
    rel = max(1, int(0.07 * SR))
    env[-rel:] *= np.linspace(1.0, 0.0, rel)
    out = fft_lowpass(sig * env, 560.0, order=2)
    return out * vel * 0.38


def synth_kick(vel: float = 0.8) -> np.ndarray:
    n = int(0.28 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    freq = 47.0 + 96.0 * np.exp(-t * 36.0)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    body = np.sin(ph) * np.exp(-t * 12.5)
    beater = np.sin(2 * np.pi * 1350.0 * t) * np.exp(-t * 115.0) * 0.08
    return np.tanh((body + beater) * 1.2) * vel * 0.46


def synth_floor_tom(pitch_hz: float = 88.0, vel: float = 0.65) -> np.ndarray:
    """Warm damped floor-tom fill for organic drum transition into Bar 5 & Bar 13."""
    n = int(0.34 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    freq = pitch_hz + 38.0 * np.exp(-t * 24.0)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    body = (np.sin(ph) + 0.18 * np.sin(1.58 * ph) * np.exp(-t * 18.0)) * np.exp(-t * 9.5)
    stick = np.sin(2 * np.pi * 920.0 * t) * np.exp(-t * 95.0) * 0.10
    return np.tanh((body + stick) * 1.15) * vel * 0.34


def synth_snare_rim(vel: float = 0.7, ghost: bool = False, rng: np.random.Generator = None) -> tuple[np.ndarray, np.ndarray]:
    if rng is None:
        rng = np.random.default_rng(19)
    n = int((0.16 if ghost else 0.24) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    shell = np.sin(2 * np.pi * (186.0 + 45.0 * np.exp(-t * 60.0)) * t) * np.exp(-t * 26.0) * 0.46
    rim = np.sin(2 * np.pi * 890.0 * t) * np.exp(-t * 95.0) * (0.14 if ghost else 0.26)
    wires_l = fft_bandpass(rng.standard_normal(n), 1100.0, 5600.0, order=1) * np.exp(-t * (26.0 if ghost else 16.5)) * 0.40
    wires_r = fft_bandpass(rng.standard_normal(n), 1100.0, 5600.0, order=1) * np.exp(-t * (26.0 if ghost else 16.5)) * 0.40
    scale = (0.13 if ghost else 0.26) * vel
    return np.tanh((shell + rim + wires_l) * 1.2) * scale, np.tanh((shell + rim + wires_r) * 1.2) * scale


def synth_shaker_hat(vel: float = 0.5, open_hat: bool = False, rng: np.random.Generator = None) -> np.ndarray:
    if rng is None:
        rng = np.random.default_rng(23)
    dur = 0.24 if open_hat else 0.058
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    noise = fft_bandpass(rng.standard_normal(n), 5200.0, 12200.0, order=2)
    if open_hat:
        env = np.minimum(1.0, t / 0.006) * np.exp(-t * 10.5)
    else:
        env = (np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.4) * np.exp(-t * 22.0)
    return noise * env * vel * 0.072


def synth_warm_pad(midis: list[float], dur_s: float, amp: float = 0.062) -> tuple[np.ndarray, np.ndarray]:
    n = int(round((dur_s + 0.9) * SR))
    t = np.arange(n, dtype=np.float64) / SR
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)
    for idx, m in enumerate(midis):
        f = float(midi_hz(m))
        lfo_l = 1.0 + 0.0018 * np.sin(2 * np.pi * (0.35 + 0.07 * idx) * t + idx)
        lfo_r = 1.0 + 0.0018 * np.cos(2 * np.pi * (0.38 + 0.06 * idx) * t + idx * 1.4)
        ph_l = 2 * np.pi * np.cumsum(f * 0.9988 * lfo_l) / SR
        ph_r = 2 * np.pi * np.cumsum(f * 1.0012 * lfo_r) / SR
        w_l = np.sin(ph_l) + 0.32 * np.sin(2 * ph_l) + 0.12 * np.sin(3 * ph_l)
        w_r = np.sin(ph_r) + 0.32 * np.sin(2 * ph_r) + 0.12 * np.sin(3 * ph_r)
        l += w_l * (0.62 if idx % 2 == 0 else 0.38)
        r += w_r * (0.38 if idx % 2 == 0 else 0.62)
    att = np.minimum(1.0, t / 0.75)
    rel = np.minimum(1.0, (dur_s + 0.9 - t) / 0.85)
    env = (np.clip(att * rel, 0.0, 1.0) ** 1.3) * (amp / max(1, len(midis)))
    return fft_lowpass(l * env, 1100.0, order=2), fft_lowpass(r * env, 1100.0, order=2)


# ─────────────────────────────────────────────────────────────────────────────
# 4. CIRCULAR STEREO TAPE DELAY & LUSH STUDIO PLATE REVERB (SEAMLESS LOOP)
# ─────────────────────────────────────────────────────────────────────────────
def apply_circular_tape_delay(mono_bus: np.ndarray, delay_l_s: float, delay_r_s: float, fb: float = 0.35, wet: float = 0.34) -> tuple[np.ndarray, np.ndarray]:
    dl = int(round(delay_l_s * SR))
    dr = int(round(delay_r_s * SR))
    wet_l = np.zeros(N_SAMPLES, dtype=np.float64)
    wet_r = np.zeros(N_SAMPLES, dtype=np.float64)
    tap = mono_bus.copy()
    for bounce in range(1, 7):
        gain = fb ** (bounce - 1)
        tap = fft_bandpass(tap, 230.0, max(1050.0, 2700.0 - bounce * 260.0), order=1)
        if bounce % 2 == 1:
            wet_l += np.roll(tap, bounce * dl) * gain
            wet_r += np.roll(tap, bounce * dr) * (gain * 0.82)
        else:
            wet_r += np.roll(tap, bounce * dl) * gain
            wet_l += np.roll(tap, bounce * dr) * (gain * 0.82)
    dry_l = mono_bus * 0.44
    dry_r = mono_bus * 0.58
    return dry_l + wet_l * wet, dry_r + wet_r * wet


def apply_circular_reverb(stereo_bus: np.ndarray, wet: float = 0.24, cutoff: float = 3400.0) -> np.ndarray:
    taps_l = [(0.023, 0.32), (0.047, 0.27), (0.079, 0.22), (0.127, 0.17), (0.193, 0.12), (0.281, 0.08), (0.389, 0.05)]
    taps_r = [(0.029, 0.32), (0.053, 0.27), (0.089, 0.22), (0.139, 0.17), (0.211, 0.12), (0.307, 0.08), (0.419, 0.05)]
    rl = np.zeros(N_SAMPLES, dtype=np.float64)
    rr = np.zeros(N_SAMPLES, dtype=np.float64)
    for dt, g in taps_l:
        s = int(dt * SR)
        rl += np.roll(stereo_bus[0], s) * g + np.roll(stereo_bus[1], s + int(0.011 * SR)) * (g * 0.38)
    for dt, g in taps_r:
        s = int(dt * SR)
        rr += np.roll(stereo_bus[1], s) * g + np.roll(stereo_bus[0], s + int(0.013 * SR)) * (g * 0.38)
    rl = fft_bandpass(rl, 160.0, cutoff, order=1)
    rr = fft_bandpass(rr, 160.0, cutoff, order=1)
    out = stereo_bus.copy()
    out[0] += rl * wet
    out[1] += rr * wet
    return out


# ─────────────────────────────────────────────────────────────────────────────
# 5. FULL 20-BAR ARRANGEMENT: INTIMATE INTRO -> GROOVE & CALL/RESPONSE -> CLIMAX
# ─────────────────────────────────────────────────────────────────────────────
def main():
    rng = np.random.default_rng(2026)

    acoustic_bus = np.zeros((2, N_SAMPLES), dtype=np.float64)
    elec_clean_mono = np.zeros(N_SAMPLES, dtype=np.float64)
    elec_lead_mono = np.zeros(N_SAMPLES, dtype=np.float64)
    bass_bus = np.zeros((2, N_SAMPLES), dtype=np.float64)
    drum_bus = np.zeros((2, N_SAMPLES), dtype=np.float64)
    pad_bus = np.zeros((2, N_SAMPLES), dtype=np.float64)

    VOICINGS = {
        "Em9":   (40, 47, 55, 59, 66),  # E2, B2, G3, B3, F#4
        "Cmaj9": (48, 52, 55, 62, 64),  # C3, E3, G3, D4, E4
        "Aadd9": (45, 52, 59, 61, 64),  # A2, E3, B3, C#4, E4 (Dorian lift!)
        "Dsus2": (50, 57, 62, 64, 66),  # D3, A3, D4, E4, F#4
        "Bm11":  (47, 54, 57, 62, 64),  # B2, F#3, A3, D4, E4
    }

    PICK_FULL = [
        (0,  0, 1.8, 0.86, True),
        (0,  3, 1.1, 0.66, False),
        (2,  2, 0.9, 0.56, False),
        (3,  4, 1.4, 0.78, False),
        (4,  1, 1.2, 0.64, True),
        (6,  3, 1.0, 0.68, False),
        (8,  0, 1.6, 0.78, True),
        (9,  2, 0.8, 0.54, False),
        (10, 4, 1.4, 0.80, False),
        (12, 1, 1.1, 0.62, True),
        (14, 3, 1.0, 0.70, False),
        (15, 2, 0.7, 0.50, False),
    ]

    PICK_BRIDGE = [
        (0,  0, 2.2, 0.82, True),
        (2,  2, 1.2, 0.58, False),
        (3,  4, 1.8, 0.75, False),
        (6,  3, 1.4, 0.64, False),
        (8,  1, 1.8, 0.70, True),
        (10, 4, 1.6, 0.74, False),
        (14, 3, 1.2, 0.60, False),
    ]

    def bar_chord_at(bar_idx: int, step16: int) -> str:
        if bar_idx == 18:
            return "Em9"
        if bar_idx == 19:
            return "Aadd9" if step16 < 8 else "Bm11"
        c = bar_idx % 4
        if c == 0:
            return "Em9"
        if c == 1:
            return "Cmaj9"
        if c == 2:
            return "Aadd9"
        return "Dsus2" if step16 < 8 else "Bm11"

    # ── 1. Close Fingerpicked Acoustic Guitar ──
    for bar in range(BARS):
        b0 = bar * 4.0 * BEAT
        pattern = PICK_BRIDGE if bar >= 18 else PICK_FULL
        dyn = 0.96 if bar < 4 else (1.02 if bar < 12 else (1.06 if bar < 18 else 0.94))
        for st16, s_idx, dur_b, vel, is_thumb in pattern:
            ch_name = bar_chord_at(bar, st16)
            midi_n = VOICINGS[ch_name][s_idx]
            swing = (0.07 * STEP) if (st16 % 2 == 1) else 0.0
            jitter = float(rng.uniform(-0.004, 0.004)) if st16 > 0 else 0.0
            t_note = b0 + st16 * STEP + swing + jitter
            sl = -2.0 if (st16 == 3 and ch_name in ("Em9", "Aadd9") and bar % 2 == 0) else 0.0
            al, ar = pluck_acoustic_string(midi_n, dur_b * BEAT, vel=min(1.0, vel * dyn), thumb=is_thumb, rng=rng, slide_semitones=sl)
            add_circular(acoustic_bus, al, ar, t_note)

    # ── 2. Atmospheric Electric Guitar (Warm Jazzmaster/Tele Baritone-Tenor Register!) ──
    # Crisp real plucked waveguide strings! Most notes cleanly picked; rare 1-2 semitone tight fret slides.
    # Format: (beat_global, notes_or_double_stop, dur_beats, vel, slide_from, drive)
    ELEC_CALLS = [
        # Act I (Bars 1-4): Atmospheric distant guitar answers with lush spring/tape echo
        (5.5,  [55, 64], 2.4, 0.72, None, 1.25),  # Bar 2 (Cmaj9): Warm rolled sixth G3 + E4
        (10.0, 61,       1.4, 0.74, 59,   1.28),  # Bar 3 (Aadd9): Tight fret slide B3 -> C#4!
        (11.5, 64,       2.2, 0.72, None, 1.28),  # Clean picked E4 ringing into Bar 4
        (14.5, [54, 62], 1.5, 0.66, None, 1.25),  # Bar 4: Warm F#3 + D4 sixth sigh

        # Act II (Bars 5-12, beats 16..48): Memorable, woody, vocal-register electric hook!
        # Phrase A (Bars 5-8)
        (16.5, 59,       1.0, 0.80, None, 1.42),  # Bar 5 (Em9): B3
        (17.5, 64,       1.4, 0.84, 62,   1.45),  # Tight slide D4 -> E4
        (19.0, 66,       1.0, 0.80, None, 1.42),  # F#4
        (20.0, 67,       2.3, 0.86, None, 1.48),  # Bar 6 (Cmaj9): Clean picked G4 rings!
        (22.5, 64,       1.4, 0.76, None, 1.40),  # E4
        (24.5, 64,       1.0, 0.80, None, 1.45),  # Bar 7 (Aadd9): E4
        (25.5, 69,       1.9, 0.88, 67,   1.52),  # Slide G4 -> A4
        (27.5, 66,       0.9, 0.78, None, 1.45),  # F#4
        (28.5, 61,       1.5, 0.84, None, 1.48),  # C#4 Dorian anchor
        (30.0, [57, 66], 2.0, 0.82, None, 1.45),  # Bar 8 (Dsus2->Bm11): Rolled sixth A3 + F#4!

        # Phrase A' (Bars 9-12: Climbing higher with confident groove)
        (32.5, 64,       1.0, 0.82, None, 1.48),  # Bar 9 (Em9): E4
        (33.5, 67,       1.4, 0.85, None, 1.50),  # G4
        (35.0, 71,       2.4, 0.90, 69,   1.58),  # Tight slide A4 -> B4 soaring into Bar 10 (Cmaj9)!
        (37.5, 67,       1.2, 0.78, None, 1.48),  # G4
        (39.0, 64,       1.0, 0.76, None, 1.45),  # E4
        (40.5, 69,       1.5, 0.86, None, 1.55),  # Bar 11 (Aadd9): Clean picked A4
        (42.0, 73,       2.0, 0.92, 71,   1.62),  # Slide B4 -> C#5! (Bright inspiring Dorian peak)
        (44.0, 71,       1.8, 0.86, None, 1.55),  # Bar 12 (Dsus2): Clean picked B4
        (46.0, [59, 66], 1.8, 0.84, None, 1.55),  # Bm11 double-stop B3 + F#4
    ]

    for b_pos, notes_m, dur_b, vel, sl_from, drv in ELEC_CALLS:
        w = amp_electric_guitar(notes_m, dur_b * BEAT, vel=vel, drive=drv, slide_from=sl_from, vib_semi=0.045, rng=rng)
        i0 = int(round(b_pos * BEAT * SR))
        idx = (np.arange(len(w)) + i0) % N_SAMPLES
        np.add.at(elec_clean_mono, idx, w)

    # ── 3. Act III Climax Electric Guitar: Warm Tube Overdrive + Two-String Double-Stops (Bars 13-20) ──
    ELEC_CLIMAX = [
        # Bar 13 (Em9): Expressive warm tube-driven double-stops & picked anthem melody!
        (48.0, [64, 71], 2.2, 0.92, 69,   1.95),  # Rolled power/sixth chord sliding into E4 + B4!
        (50.5, 74,       1.4, 0.90, None, 1.92),  # Clean picked D5
        # Bar 14 (Cmaj9)
        (52.0, [64, 72], 2.0, 0.90, None, 1.90),  # Warm double-stop E4 + C5 (sweet Cmaj9 color!)
        (54.0, 71,       1.8, 0.86, None, 1.85),  # B4
        # Bar 15 (Aadd9 — Dorian goosebump moment!)
        (56.0, [61, 69], 2.2, 0.94, 67,   1.98),  # Rolled sixth C#4 + A4!
        (58.5, 73,       1.5, 0.90, None, 1.92),  # Clean picked C#5
        # Bar 16 (Dsus2 -> Bm11)
        (60.0, [62, 69], 1.9, 0.90, None, 1.88),  # D4 + A4 open fifth ring
        (62.0, [59, 66], 2.0, 0.86, None, 1.82),  # B3 + F#4 warm resolution
        # Bar 17-18 (Em9 -> Cmaj9 emotional landing)
        (64.5, 67,       1.5, 0.84, 66,   1.72),  # Tight fret slide F#4 -> G4
        (66.0, 64,       1.8, 0.82, None, 1.65),  # E4
        (68.0, [55, 64], 2.4, 0.84, None, 1.60),  # G3 + E4 warm sixth over Cmaj9
        (70.5, 62,       1.5, 0.78, None, 1.50),  # D4
        # Bar 19-20 (Breathing atmospheric turnaround back into Bar 1 acoustic intro)
        (72.5, [52, 59], 3.0, 0.74, None, 1.35),  # Deep warm E3 + B3 ringing into mist
        (76.5, [57, 64], 3.2, 0.68, None, 1.28),  # A3 + E4 floating seamlessly across loop seam!
    ]

    for b_pos, notes_m, dur_b, vel, sl_from, drv in ELEC_CLIMAX:
        w = amp_electric_guitar(notes_m, dur_b * BEAT, vel=vel, drive=drv, slide_from=sl_from, vib_semi=0.055, strum_gap_s=0.022, rng=rng)
        i0 = int(round(b_pos * BEAT * SR))
        idx = (np.arange(len(w)) + i0) % N_SAMPLES
        np.add.at(elec_lead_mono, idx, w)

    # ── 4. Warm Analog Pad Swells ──
    PAD_VOICINGS = {
        "Em9":   [52, 59, 62, 66, 67],
        "Cmaj9": [48, 55, 59, 62, 64],
        "Aadd9": [45, 52, 57, 61, 64],
        "Dsus2": [50, 57, 62, 64],
        "Bm11":  [47, 54, 57, 62],
    }
    for bar in range(BARS):
        b0 = bar * 4.0 * BEAT
        amp = 0.026 if bar < 4 else (0.045 if bar < 12 else (0.064 if bar < 18 else 0.034))
        c1 = bar_chord_at(bar, 0)
        c2 = bar_chord_at(bar, 8)
        if c1 == c2:
            pl, pr = synth_warm_pad(PAD_VOICINGS[c1], 4.0 * BEAT, amp=amp)
            add_circular(pad_bus, pl, pr, b0)
        else:
            pl1, pr1 = synth_warm_pad(PAD_VOICINGS[c1], 2.0 * BEAT, amp=amp)
            pl2, pr2 = synth_warm_pad(PAD_VOICINGS[c2], 2.0 * BEAT, amp=amp)
            add_circular(pad_bus, pl1, pr1, b0)
            add_circular(pad_bus, pl2, pr2, b0 + 2.0 * BEAT)

    # ── 5. Deep Melodic P-Bass & Live Neo-Noir Drum Groove ──
    BASS_ROOTS = {"Em9": 40, "Cmaj9": 36, "Aadd9": 33, "Dsus2": 38, "Bm11": 35}
    kick_main = synth_kick(0.84)
    kick_soft = synth_kick(0.60)

    # Organic live floor-tom & cross-stick pickup into Bar 5 (beat 15.0..15.75) & Bar 13 (beat 47.0..47.75)
    tom_hi = synth_floor_tom(108.0, 0.68)
    tom_lo = synth_floor_tom(82.0, 0.80)
    add_circular(drum_bus, tom_hi * 0.6, tom_hi * 0.4, 15.0 * BEAT)
    add_circular(drum_bus, tom_lo * 0.4, tom_lo * 0.6, 15.5 * BEAT)
    add_circular(drum_bus, tom_hi * 0.65, tom_hi * 0.45, 47.0 * BEAT)
    add_circular(drum_bus, tom_lo * 0.45, tom_lo * 0.65, 47.5 * BEAT)

    for bar in range(BARS):
        b0 = bar * 4.0 * BEAT
        c_first = bar_chord_at(bar, 0)
        c_second = bar_chord_at(bar, 8)
        r1 = BASS_ROOTS[c_first]
        r2 = BASS_ROOTS[c_second]

        if bar < 4:
            sub = synth_pbass(r1, 3.2 * BEAT, vel=0.46)
            add_circular(bass_bus, sub, sub, b0)
            continue

        if bar >= 18:
            add_circular(drum_bus, kick_soft, kick_soft, b0)
            add_circular(drum_bus, kick_soft * 0.7, kick_soft * 0.7, b0 + 2.5 * BEAT)
            sl, sr = synth_snare_rim(0.45, ghost=True, rng=rng)
            add_circular(drum_bus, sl, sr, b0 + 2.0 * BEAT)
            b_wave1 = synth_pbass(r1, 2.0 * BEAT, vel=0.58)
            b_wave2 = synth_pbass(r2, 2.0 * BEAT, vel=0.54, slide_to=40 if bar == 19 else None)
            add_circular(bass_bus, b_wave1, b_wave1, b0)
            add_circular(bass_bus, b_wave2, b_wave2, b0 + 2.0 * BEAT)
            continue

        is_climax = bar >= 12
        b_vel = 0.82 if is_climax else 0.74

        if c_first == c_second:
            notes = [
                (0.0,  r1,      1.45, b_vel, None),
                (1.5,  r1,      0.45, b_vel * 0.72, None),
                (2.5,  r1 + 7,  0.90, b_vel * 0.86, r1 + 12 if is_climax and bar % 2 == 0 else None),
                (3.5,  r1 + 5 if bar % 4 == 2 else r1 + 7, 0.48, b_vel * 0.76, None),
            ]
        else:
            notes = [
                (0.0,  r1,      1.45, b_vel, None),
                (1.5,  r1 + 7,  0.45, b_vel * 0.74, None),
                (2.0,  r2,      1.40, b_vel * 0.92, None),
                (3.5,  r2 + 5,  0.48, b_vel * 0.80, 40),
            ]
        for off_b, m_b, dur_b, v_b, sl_to in notes:
            bw = synth_pbass(m_b, dur_b * BEAT, vel=v_b, slide_to=sl_to)
            add_circular(bass_bus, bw, bw, b0 + off_b * BEAT)

        k_positions = [0.0, 2.5] + ([1.75, 3.5] if is_climax else [1.75])
        for kp in k_positions:
            kw = kick_main if kp in (0.0, 2.5) else kick_soft * 0.78
            add_circular(drum_bus, kw, kw, b0 + kp * BEAT)

        for sp in (1.0, 3.0):
            sl, sr = synth_snare_rim(0.84 if is_climax else 0.72, ghost=False, rng=rng)
            add_circular(drum_bus, sl, sr, b0 + sp * BEAT)
        for gp in (2.25, 3.75):
            if rng.random() < 0.78:
                gl, gr = synth_snare_rim(0.55, ghost=True, rng=rng)
                add_circular(drum_bus, gl, gr, b0 + gp * BEAT + 0.05 * STEP)

        for st16 in range(16):
            if not is_climax and st16 % 2 == 1 and st16 not in (7, 15):
                continue
            swing = (0.07 * STEP) if (st16 % 2 == 1) else 0.0
            is_open = (st16 == 14 and bar % 2 == 1)
            hv = 0.68 if st16 % 4 == 2 else (0.48 if st16 % 2 == 0 else 0.28)
            hw = synth_shaker_hat(hv * (1.08 if is_climax else 0.92), open_hat=is_open, rng=rng)
            pan = 0.20 if st16 % 2 == 0 else -0.16
            add_circular(drum_bus, hw * (0.5 - 0.3 * pan), hw * (0.5 + 0.3 * pan), b0 + st16 * STEP + swing)

    # ── Soft Rain-on-Glass Stereo Texture ──
    rain_l = fft_bandpass(rng.standard_normal(N_SAMPLES), 380.0, 2200.0, order=2) * 0.012
    rain_r = fft_bandpass(rng.standard_normal(N_SAMPLES), 380.0, 2150.0, order=2) * 0.012
    rain_mod = 0.82 + 0.18 * np.sin(2 * np.pi * np.arange(N_SAMPLES) / N_SAMPLES * 3.0)
    rain_bus = np.stack([rain_l * rain_mod, rain_r * rain_mod], axis=0)

    # ── Spatial Mixing & Mastering ──
    acoustic_mix = apply_circular_reverb(acoustic_bus, wet=0.20, cutoff=4200.0)

    elec_clean_l, elec_clean_r = apply_circular_tape_delay(elec_clean_mono, BEAT * 0.75, BEAT * 1.0, fb=0.36, wet=0.35)
    elec_lead_l, elec_lead_r = apply_circular_tape_delay(elec_lead_mono, BEAT * 0.75, BEAT * 0.5, fb=0.32, wet=0.28)
    elec_stereo = np.stack([elec_clean_l + elec_lead_l, elec_clean_r + elec_lead_r], axis=0)
    elec_mix = apply_circular_reverb(elec_stereo, wet=0.30, cutoff=3200.0)

    drum_mix = apply_circular_reverb(drum_bus, wet=0.11, cutoff=3000.0)
    pad_mix = apply_circular_reverb(pad_bus, wet=0.30, cutoff=1800.0)

    mix = acoustic_mix + elec_mix + bass_bus + drum_mix + pad_mix + rain_bus

    mix = np.tanh(mix * 1.08)
    peak = float(np.max(np.abs(mix)))
    if peak > 1e-6:
        mix *= (0.88 / peak)

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    stereo_out = np.ascontiguousarray(mix.T, dtype=np.float32)
    with sf.SoundFile(str(OUT_PATH), mode="w", samplerate=SR, channels=2, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(stereo_out), 4096):
            f.write(stereo_out[i : i + 4096])

    print(f"Rendered {OUT_PATH.name}: {DUR:.2f}s ({BARS} bars @ {BPM:.0f} BPM), size={OUT_PATH.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
