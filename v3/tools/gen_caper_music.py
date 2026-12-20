"""Synthesize dry, swaggering 70s/2000s Spy Caper Funk-Breakbeat soundtrack (David Holmes / Ocean's Eleven / Guy Ritchie vibe)."""
from pathlib import Path
import numpy as np
import soundfile as sf

SR = 44100
OUT_DIR = Path(__file__).resolve().parents[1] / "audio"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def lowpass_fft(x, cutoff_hz, order=2):
    n = len(x)
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    X = np.fft.rfft(x)
    H = 1.0 / (1.0 + (freqs / max(20.0, float(cutoff_hz))) ** (2 * order))
    return np.fft.irfft(X * H, n=n)


def highpass_fft(x, cutoff_hz):
    return x - lowpass_fft(x, cutoff_hz, order=1)


def bandpass_fft(x, lo, hi):
    return lowpass_fft(highpass_fft(x, lo), hi, order=2)


def add_loop(buf, l, r, t0, n_total):
    i0 = int(round(t0 * SR))
    idx = (np.arange(len(l)) + i0) % n_total
    buf[0, idx] += l
    buf[1, idx] += r


def write_ogg(path, buf, peak=0.85):
    x = np.tanh(buf * 1.18)
    mx = max(1e-6, float(np.max(np.abs(x))))
    normed = (x / mx * peak).astype(np.float32)
    data = np.ascontiguousarray(normed.T, dtype=np.float32)
    with sf.SoundFile(str(path), mode="w", samplerate=SR, channels=2, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(data), 4096):
            f.write(data[i:i + 4096])


def dry_pbass(midi, dur, vel=0.38, slide_from=None):
    """Dry flatwound Precision-bass / upright spy funk pluck (zero sub-drone gloom, pure groove!)."""
    n = int(round((dur + 0.06) * SR))
    t = np.arange(n) / SR
    f1 = midi_hz(midi)
    if slide_from is not None:
        f0 = midi_hz(slide_from)
        f = f1 + (f0 - f1) * np.exp(-t * 28.0)
        ph = 2 * np.pi * np.cumsum(f) / SR
    else:
        ph = 2 * np.pi * f1 * t
    # Pick/finger transient + woody harmonics
    sig = (
        0.78 * np.sin(ph)
        + 0.36 * np.sin(2.0 * ph) * np.exp(-t * 6.5)
        + 0.18 * np.sin(3.0 * ph) * np.exp(-t * 14.0)
        + 0.09 * np.sin(4.0 * ph) * np.exp(-t * 26.0)
    )
    env = np.exp(-t * 3.6)
    na = max(1, int(0.004 * SR))
    nr = max(1, int(0.04 * SR))
    env[:na] *= np.linspace(0, 1, na)
    env[-nr:] *= np.linspace(1, 0, nr)
    out = lowpass_fft(np.tanh(sig * 1.35) * env, 720.0) * vel
    return out, out


def hammond_stab(notes, dur, vel=0.15, pan=-0.22):
    """Short, dry, percussive 60s/70s Hammond B3 / Clavinet funk chord stab (Ocean's Eleven style)."""
    n = int(round((dur + 0.08) * SR))
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for m in notes:
        f = midi_hz(m)
        # Drawbars: 16', 8', 4', 2-2/3' + key-clickpercussion harmonic
        sig += (
            0.55 * np.sin(2 * np.pi * f * t)
            + 0.35 * np.sin(2 * np.pi * f * 2.0 * t)
            + 0.22 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 16.0)
            + 0.14 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 8.0)
        )
    # Fast funk gate envelope (no long melodramatic tail!)
    env = np.exp(-t * 4.5)
    na = max(1, int(0.004 * SR))
    nr = max(1, int(0.045 * SR))
    env[:na] *= np.linspace(0, 1, na)
    env[-nr:] *= np.linspace(1, 0, nr)
    out = bandpass_fft(np.tanh(sig * 0.9) * env, 220.0, 3400.0) * (vel / (len(notes) ** 0.5))
    return out * (0.5 - 0.35 * pan), out * (0.5 + 0.35 * pan)


def wah_scratch(rng, vel=0.10, freq=1450.0, pan=0.28):
    """Percussive muted funk guitar 'chank' scratch on off-beats."""
    n = int(0.075 * SR)
    t = np.arange(n) / SR
    raw = rng.standard_normal(n) * 0.65 + np.sin(2 * np.pi * 329.6 * t) * 0.35
    out = bandpass_fft(raw, freq * 0.65, freq * 1.45) * np.exp(-t * 42.0) * vel
    return out * (0.5 - 0.38 * pan), out * (0.5 + 0.38 * pan)


def spy_twang_guitar(midi, dur, vel=0.16, pan=0.22):
    """Low baritone spy-surf / Guy Ritchie guitar riff note (clean twang, zero cheese)."""
    n = int(round((dur + 0.16) * SR))
    t = np.arange(n) / SR
    f = midi_hz(midi)
    # Plucked string harmonics (odd + even with bright attack)
    sig = np.zeros(n)
    for h_idx, amp, dec in [(1, 0.75, 3.2), (2, 0.42, 6.0), (3, 0.28, 10.0), (4, 0.16, 16.0), (5, 0.09, 24.0)]:
        sig += amp * np.sin(2 * np.pi * f * h_idx * t) * np.exp(-t * dec)
    na = max(1, int(0.003 * SR))
    sig[:na] *= np.linspace(0, 1, na)
    out = lowpass_fft(np.tanh(sig * 1.25), 2900.0) * vel
    return out * (0.5 - 0.35 * pan), out * (0.5 + 0.35 * pan)


def dry_funk_kick(vel=0.44):
    """Punchy dry 70s breakbeat kick (tight 62Hz punch, not boomy EDM sub)."""
    n = int(0.17 * SR)
    t = np.arange(n) / SR
    f = 56.0 + 115.0 * np.exp(-t * 48.0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.tanh(np.sin(ph) * 1.2) * np.exp(-t * 18.0) * vel
    s[:48] *= np.linspace(0, 1, 48)
    return s, s


def crisp_break_snare(rng, vel=0.26):
    """Tight dry funk breakbeat snare (crisp crack + ghost-note friendly)."""
    n = int(0.13 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (195.0 + 70.0 * np.exp(-t * 60.0)) * t) * np.exp(-t * 34.0) * 0.62
    wires = bandpass_fft(rng.standard_normal(n), 1100.0, 6800.0) * np.exp(-t * 28.0) * 0.72
    s = (body + wires) * vel
    return s * 0.96, s * 1.04


def tight_hat(rng, open_h=False, vel=0.08, pan=-0.18):
    dur = 0.16 if open_h else 0.05
    n = int(dur * SR)
    t = np.arange(n) / SR
    dec = 14.0 if open_h else 58.0
    s = bandpass_fft(rng.standard_normal(n), 5800.0, 13200.0) * np.exp(-t * dec) * vel
    return s * (0.5 - 0.32 * pan), s * (0.5 + 0.32 * pan)


def bongo_hit(high=True, vel=0.11, pan=0.32):
    """Classic Ocean's Eleven / 60s caper dry bongo accent."""
    n = int(0.11 * SR)
    t = np.arange(n) / SR
    base = 340.0 if high else 235.0
    f = base + 90.0 * np.exp(-t * 70.0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sin(ph) + 0.25 * np.sin(2.1 * ph) * np.exp(-t * 50.0)) * np.exp(-t * 28.0) * vel
    s[:32] *= np.linspace(0, 1, 32)
    return s * (0.5 - 0.38 * pan), s * (0.5 + 0.38 * pan)


def render_caper_menu():
    """106 BPM Swaggering Ocean's Eleven / Guy Ritchie Dry Funk-Breakbeat Caper Groove in E Dorian/Blues."""
    rng = np.random.default_rng(11)
    bpm = 106.0
    beat = 60.0 / bpm
    step = beat / 4.0
    bars = 16
    n_total = int(round(bars * 16 * step * SR))
    buf = np.zeros((2, n_total))
    sw = 0.018 * beat  # Tight funk pocket swing

    # Iconic swaggering E minor / Dorian spy funk bassline (E1=28/E2=40, G2=43, A2=45, Bb2=46, B2=47, D2=38)
    riff_a = [
        (0, 40, 2.5, None), (3, 40, 1.5, None), (6, 43, 2.0, None), (8, 45, 2.2, None),
        (11, 46, 1.4, 45), (12, 45, 1.8, None), (14, 43, 1.8, None)
    ]
    riff_b = [
        (0, 40, 2.5, None), (3, 40, 1.5, None), (6, 47, 2.0, None), (8, 45, 2.2, None),
        (11, 43, 1.8, None), (14, 38, 1.9, None)
    ]
    riff_turn = [
        (0, 45, 2.5, None), (3, 45, 1.5, None), (6, 48, 2.0, None), (8, 47, 2.5, None),
        (11, 45, 1.8, None), (13, 43, 1.4, None), (14, 38, 1.8, None)
    ]

    # Em7 / E7#9 ("Hendrix/Caper" chord) & A13 funk organ stabs
    stab_e = [52, 55, 59, 62, 67]   # Em9/7 crisp voicing
    stab_a = [52, 57, 61, 64, 66]   # A13 Dorian funk stab

    for bar in range(bars):
        b0 = bar * 16 * step
        riff = riff_turn if (bar % 4 == 3) else (riff_a if bar % 2 == 0 else riff_b)

        # 1. Swaggering P-Bass
        for st_i, mn, ds, sl in riff:
            s_off = sw if (st_i % 2 == 1) else 0.0
            bl, br = dry_pbass(mn, ds * step, vel=0.39, slide_from=sl)
            add_loop(buf, bl, br, b0 + st_i * step + s_off, n_total)

        # 2. Dry Funk Breakbeat Drums (Kick on 1, 2-and-a, 3-and; Snare crack on 2 & 4 + ghost notes on 7, 9, 15!)
        for k_st, kv in [(0, 0.44), (7, 0.24), (10, 0.38), (14, 0.20 if bar % 4 == 3 else 0.0)]:
            if kv > 0:
                s_off = sw if (k_st % 2 == 1) else 0.0
                kl, kr = dry_funk_kick(kv)
                add_loop(buf, kl, kr, b0 + k_st * step + s_off, n_total)

        for s_st, sv in [(4, 0.27), (9, 0.085), (12, 0.28), (15, 0.095)]:
            s_off = sw if (s_st % 2 == 1) else 0.0
            sl, sr = crisp_break_snare(rng, vel=sv)
            add_loop(buf, sl, sr, b0 + s_st * step + s_off, n_total)

        for h_st in range(16):
            s_off = sw if (h_st % 2 == 1) else 0.0
            is_open = (h_st == 6 and bar % 2 == 1)
            hv = 0.082 if h_st % 4 == 0 else (0.056 if h_st % 2 == 0 else 0.032)
            hl, hr = tight_hat(rng, open_h=is_open, vel=hv)
            add_loop(buf, hl, hr, b0 + h_st * step + s_off, n_total)

        # Subtle bongo percussive pocket
        for bg_st, hi, bv in [(2, True, 0.08), (11, False, 0.095), (13, True, 0.075)]:
            s_off = sw if (bg_st % 2 == 1) else 0.0
            gl, gr = bongo_hit(high=hi, vel=bv)
            add_loop(buf, gl, gr, b0 + bg_st * step + s_off, n_total)

        # 3. Short dry Hammond stabs & wah guitar scratch (enters bar 2)
        if bar >= 2:
            ch = stab_a if (bar % 4 == 3) else stab_e
            for o_st, odur, ov in [(2, 1.4, 0.13), (12, 1.8, 0.145)]:
                ol, or_ = hammond_stab(ch, odur * step, vel=ov)
                add_loop(buf, ol, or_, b0 + o_st * step, n_total)
            for w_st, wf in [(6, 1350.0), (14, 1750.0)]:
                wl, wr = wah_scratch(rng, vel=0.095, freq=wf)
                add_loop(buf, wl, wr, b0 + w_st * step, n_total)

    # 4. Cool Guy-Ritchie Baritone Spy Guitar Hook on bars 4..7 and 12..15
    hook = [
        (4, 0, 52, 2.5), (4, 3, 55, 2.0), (4, 6, 57, 3.0), (4, 10, 58, 1.5), (4, 12, 57, 3.0),
        (5, 0, 55, 2.5), (5, 4, 52, 5.0), (5, 12, 50, 3.0),
        (6, 0, 52, 2.5), (6, 3, 55, 2.0), (6, 6, 59, 3.5), (6, 11, 57, 2.0), (6, 14, 55, 2.0),
        (7, 0, 57, 3.5), (7, 6, 55, 2.5), (7, 10, 52, 5.0),
        (12, 0, 64, 2.5), (12, 3, 62, 2.0), (12, 6, 59, 3.0), (12, 10, 58, 1.5), (12, 12, 57, 3.0),
        (13, 0, 55, 2.5), (13, 4, 52, 5.0), (13, 12, 55, 3.0),
        (14, 0, 57, 2.5), (14, 3, 58, 1.5), (14, 6, 57, 2.5), (14, 10, 55, 2.5), (14, 13, 52, 2.5),
        (15, 0, 50, 3.5), (15, 6, 52, 8.0),
    ]
    for bar, st_i, mn, ds in hook:
        s_off = sw if (st_i % 2 == 1) else 0.0
        gl, gr = spy_twang_guitar(mn, ds * step, vel=0.155, pan=0.2)
        add_loop(buf, gl, gr, (bar * 16 + st_i) * step + s_off, n_total)

    path = OUT_DIR / "caper-menu.ogg"
    write_ogg(path, buf, peak=0.84)
    print(f"Wrote {path} ({n_total / SR:.1f}s)")


def render_caper_room():
    """96 BPM Cool Stripped-Back Detective Bass & Brushed Breakbeat Pocket for Clinic Room & Banter."""
    rng = np.random.default_rng(22)
    bpm = 96.0
    beat = 60.0 / bpm
    step = beat / 4.0
    bars = 8
    n_total = int(round(bars * 16 * step * SR))
    buf = np.zeros((2, n_total))
    sw = 0.02 * beat

    bass_bars = [
        [(0, 40, 3.0), (6, 43, 2.0), (8, 45, 3.0), (14, 43, 1.8)],
        [(0, 40, 3.0), (6, 47, 2.0), (8, 45, 3.0), (14, 38, 1.8)],
        [(0, 40, 3.0), (6, 43, 2.0), (8, 46, 2.0), (11, 45, 3.0)],
        [(0, 43, 3.0), (6, 42, 2.0), (8, 40, 4.0), (14, 38, 1.8)],
    ]
    for bar in range(bars):
        b0 = bar * 16 * step
        for st_i, mn, ds in bass_bars[bar % 4]:
            s_off = sw if (st_i % 2 == 1) else 0.0
            bl, br = dry_pbass(mn, ds * step, vel=0.31)
            add_loop(buf, bl, br, b0 + st_i * step + s_off, n_total)

        for k_st, kv in [(0, 0.32), (10, 0.25)]:
            kl, kr = dry_funk_kick(kv)
            add_loop(buf, kl, kr, b0 + k_st * step, n_total)
        for s_st, sv in [(4, 0.16), (12, 0.17), (15, 0.06)]:
            s_off = sw if (s_st % 2 == 1) else 0.0
            sl, sr = crisp_break_snare(rng, vel=sv)
            add_loop(buf, sl, sr, b0 + s_st * step + s_off, n_total)
        for h_st in range(0, 16, 2):
            hl, hr = tight_hat(rng, open_h=False, vel=0.048 if h_st % 4 == 0 else 0.032)
            add_loop(buf, hl, hr, b0 + h_st * step, n_total)
        if bar % 2 == 1:
            ol, or_ = hammond_stab([52, 55, 59, 62], 1.3 * step, vel=0.085)
            add_loop(buf, ol, or_, b0 + 12 * step, n_total)

    path = OUT_DIR / "caper-room.ogg"
    write_ogg(path, buf, peak=0.72)
    print(f"Wrote {path} ({n_total / SR:.1f}s)")


def render_caper_heist():
    """124 BPM Fast Ocean's Eleven Bongo-Breakbeat & Spy Bass Drive for the 42-second Tablet Wipe!"""
    rng = np.random.default_rng(33)
    bpm = 124.0
    beat = 60.0 / bpm
    step = beat / 4.0
    bars = 8
    n_total = int(round(bars * 16 * step * SR))
    buf = np.zeros((2, n_total))

    riff = [(0, 40, 1.8), (3, 40, 1.5), (6, 43, 1.8), (8, 45, 1.8), (11, 46, 1.4), (12, 45, 1.6), (14, 43, 1.5)]
    for bar in range(bars):
        b0 = bar * 16 * step
        shift = 2 if bar % 4 == 3 else 0
        for st_i, mn, ds in riff:
            bl, br = dry_pbass(mn + shift, ds * step, vel=0.38)
            add_loop(buf, bl, br, b0 + st_i * step, n_total)

        for k_st in (0, 6, 10):
            kl, kr = dry_funk_kick(0.42 if k_st == 0 else 0.32)
            add_loop(buf, kl, kr, b0 + k_st * step, n_total)
        for s_st, sv in [(4, 0.26), (7, 0.09), (9, 0.09), (12, 0.27), (15, 0.10)]:
            sl, sr = crisp_break_snare(rng, vel=sv)
            add_loop(buf, sl, sr, b0 + s_st * step, n_total)
        for h_st in range(16):
            hl, hr = tight_hat(rng, open_h=(h_st == 14 and bar % 2 == 1), vel=0.072 if h_st % 2 == 0 else 0.042)
            add_loop(buf, hl, hr, b0 + h_st * step, n_total)
        for bg_st, hi in [(2, True), (5, True), (11, False), (13, True)]:
            gl, gr = bongo_hit(high=hi, vel=0.105)
            add_loop(buf, gl, gr, b0 + bg_st * step, n_total)
        if bar % 2 == 0:
            ol, or_ = hammond_stab([52, 55, 59, 63], 1.2 * step, vel=0.12)
            add_loop(buf, ol, or_, b0 + 2 * step, n_total)

    path = OUT_DIR / "caper-heist.ogg"
    write_ogg(path, buf, peak=0.85)
    print(f"Wrote {path} ({n_total / SR:.1f}s)")


if __name__ == "__main__":
    render_caper_menu()
    render_caper_room()
    render_caper_heist()
