"""Synthesize stylish Neo-Spy Lounge & Heist stereo soundtracks for Iney v2 (Ocean's Eleven / Lupin / Persona vibe)."""
import os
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
    H = 1.0 / (1.0 + (freqs / max(20.0, cutoff_hz)) ** (2 * order))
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


def rhodes_chord(notes, dur, vel=0.18, trem_hz=3.8):
    n = int(round((dur + 0.55) * SR))
    t = np.arange(n) / SR
    l = np.zeros(n)
    r = np.zeros(n)
    for k, m in enumerate(notes):
        f = midi_hz(m)
        # Warm Fender Rhodes tine + fundamental
        mod = 1.45 * np.exp(-t * 9.0) * np.sin(2 * np.pi * f * 2.0 * t)
        s = (
            np.sin(2 * np.pi * f * t + mod * 0.35) * np.exp(-t * 1.45)
            + 0.16 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 8.5)
            + 0.055 * np.sin(2 * np.pi * f * 7.0 * t) * np.exp(-t * 28.0)
        )
        off = int(k * 0.016 * SR)
        mlen = n - off
        pan = -0.38 + 0.76 * (k / max(1, len(notes) - 1))
        if mlen > 0:
            l[off:] += s[:mlen] * (0.5 - 0.32 * pan)
            r[off:] += s[:mlen] * (0.5 + 0.32 * pan)
    # Subtle stereo Rhodes tremolo
    trem_l = 0.86 + 0.14 * np.sin(2 * np.pi * trem_hz * t)
    trem_r = 0.86 + 0.14 * np.sin(2 * np.pi * trem_hz * t + np.pi * 0.8)
    env = np.ones(n)
    na = max(1, int(0.010 * SR))
    nr = max(1, int(0.38 * SR))
    env[:na] = np.linspace(0, 1, na)
    env[-nr:] = np.linspace(1, 0, nr) ** 1.4
    scale = vel / (len(notes) ** 0.5)
    return l * trem_l * env * scale, r * trem_r * env * scale


def upright_bass(midi, dur, vel=0.34, slide_from=None):
    n = int(round((dur + 0.09) * SR))
    t = np.arange(n) / SR
    f1 = midi_hz(midi)
    if slide_from is not None:
        f0 = midi_hz(slide_from)
        f = f1 + (f0 - f1) * np.exp(-t * 24.0)
        ph = 2 * np.pi * np.cumsum(f) / SR
    else:
        ph = 2 * np.pi * f1 * t
    # Pluck transient + warm wood body
    sig = (
        0.84 * np.sin(ph)
        + 0.28 * np.sin(2.0 * ph) * np.exp(-t * 5.2)
        + 0.11 * np.sin(3.0 * ph) * np.exp(-t * 12.0)
    )
    env = np.exp(-t * 2.5)
    na = max(1, int(0.007 * SR))
    nr = max(1, int(0.055 * SR))
    env[:na] *= np.linspace(0, 1, na)
    env[-nr:] *= np.linspace(1, 0, nr)
    out = lowpass_fft(np.tanh(sig * 1.25) * env, 480.0) * vel
    return out, out


def vibe_note(midi, dur, vel=0.14, pan=0.12):
    n = int(round((dur + 0.45) * SR))
    t = np.arange(n) / SR
    f = midi_hz(midi)
    vib = 1.0 + 0.08 * np.sin(2 * np.pi * 5.2 * t)
    s = (
        np.sin(2 * np.pi * f * t) * np.exp(-t * 2.3) * vib
        + 0.22 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 16.0)
    )
    na = max(1, int(0.005 * SR))
    nr = max(1, int(0.24 * SR))
    s[:na] *= np.linspace(0, 1, na)
    s[-nr:] *= np.linspace(1, 0, nr)
    s *= vel
    return s * (0.5 - 0.35 * pan), s * (0.5 + 0.35 * pan)


def kick_soft(vel=0.38):
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    f = 48.0 + 95.0 * np.exp(-t * 36.0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 13.5) * vel
    s[:80] *= np.linspace(0, 1, 80)
    return s, s


def rim_brush(rng, vel=0.16):
    n = int(0.11 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 415.0 * t) * np.exp(-t * 55.0) * 0.55
    click = bandpass_fft(rng.standard_normal(n), 1100, 4600) * np.exp(-t * 38.0) * 0.75
    s = (body + click) * vel
    return s * 0.94, s * 1.06


def brush_hat(rng, open_hat=False, vel=0.075, pan=0.18):
    dur = 0.20 if open_hat else 0.065
    n = int(dur * SR)
    t = np.arange(n) / SR
    decay = 11.0 if open_hat else 46.0
    s = bandpass_fft(rng.standard_normal(n), 5200, 12500) * np.exp(-t * decay) * vel
    return s * (0.5 - 0.3 * pan), s * (0.5 + 0.3 * pan)


def stereo_reverb_light(buf, mix=0.17):
    out = buf.copy()
    taps = [(0.029, 0.32, True), (0.061, 0.24, False), (0.113, 0.17, True), (0.197, 0.11, False)]
    wet_l = np.zeros(buf.shape[1])
    wet_r = np.zeros(buf.shape[1])
    src_l = lowpass_fft(highpass_fft(buf[0], 180), 4800)
    src_r = lowpass_fft(highpass_fft(buf[1], 180), 4800)
    for delay_s, g, swap in taps:
        shift = int(delay_s * SR)
        dl = np.roll(src_r if swap else src_l, shift) * g
        dr = np.roll(src_l if swap else src_r, shift + 17) * g
        wet_l += dl
        wet_r += dr
    out[0] = out[0] * (1.0 - mix * 0.25) + wet_l * mix
    out[1] = out[1] * (1.0 - mix * 0.25) + wet_r * mix
    return out


def write_ogg_chunked(path, buf):
    data = np.ascontiguousarray(buf.T, dtype=np.float32)
    with sf.SoundFile(str(path), mode="w", samplerate=SR, channels=2, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(data), 4096):
            f.write(data[i:i + 4096])


def master_polish(buf, peak=0.86):
    # Soft analog saturation & normalize
    x = np.tanh(buf * 1.18)
    mx = max(1e-6, float(np.max(np.abs(x))))
    return (x / mx * peak).astype(np.float32)


def render_menu_groove():
    """102 BPM Sunlit Spy Lounge Groove (16 bars, D Dorian: Dm9 -> G13 -> Em9 -> A7alt / Bbmaj7 -> A7#5)."""
    rng = np.random.default_rng(2026)
    bpm = 102.0
    beat = 60.0 / bpm
    step = beat / 4.0  # 16th note
    bars = 16
    n_total = int(round(bars * 16 * step * SR))
    buf = np.zeros((2, n_total), dtype=np.float64)

    # 4-bar chord cycle x 4 (with subtle variation on bars 13-16)
    prog = [
        # Bar 0: Dm9 (D3, F4, A4, C5, E5)
        ([50, 60, 64, 65, 69], [(0, 38, 3.5), (6, 38, 1.5), (8, 40, 2.0), (11, 41, 2.5), (14, 43, 1.8)]),
        # Bar 1: G13 (G2, F4, A4, B4, E5)
        ([55, 59, 62, 64, 65], [(0, 43, 3.5), (6, 43, 1.5), (8, 45, 2.5), (12, 40, 2.0), (14, 41, 1.8)]),
        # Bar 2: Cmaj9 (C3, E4, G4, B4, D5)
        ([48, 59, 62, 64, 67], [(0, 36, 3.5), (6, 36, 1.5), (8, 38, 2.5), (12, 40, 2.0), (14, 43, 1.8)]),
        # Bar 3: A7alt / Bbmaj7-A7 turnaround
        ([45, 57, 61, 64, 67], [(0, 34, 3.5), (6, 34, 1.5), (8, 33, 3.5), (12, 37, 2.0), (14, 38, 1.8)]),
    ]

    swing = 0.022 * beat
    for bar in range(bars):
        b0 = bar * 16 * step
        ch_notes, bass_pat = prog[bar % 4]

        # Syncopated Rhodes comping (beats 1, 2.5, 4)
        l, r = rhodes_chord(ch_notes, step * 5.8, vel=0.175)
        add_loop(buf, l, r, b0, n_total)
        l2, r2 = rhodes_chord([n + (12 if i == 0 else 0) for i, n in enumerate(ch_notes)], step * 4.2, vel=0.135)
        add_loop(buf, l2, r2, b0 + 6 * step + swing, n_total)
        if bar % 2 == 1:
            l3, r3 = rhodes_chord(ch_notes, step * 2.6, vel=0.115)
            add_loop(buf, l3, r3, b0 + 13 * step + swing, n_total)

        # Walking upright spy bass
        for st_idx, midi_n, dur_st in bass_pat:
            sw = swing if (st_idx % 2 == 1) else 0.0
            bl, br = upright_bass(midi_n, dur_st * step, vel=0.33)
            add_loop(buf, bl, br, b0 + st_idx * step + sw, n_total)

        # Brushed lounge drums (kick on 1 & 3.5, rimshot on 2 & 4, swung 8th hats)
        for k_st, kv in [(0, 0.36), (10, 0.27), (14, 0.16 if bar % 4 == 3 else 0.0)]:
            if kv > 0:
                kl, kr = kick_soft(kv)
                add_loop(buf, kl, kr, b0 + k_st * step, n_total)
        for r_st in (4, 12):
            rl, rr = rim_brush(rng, vel=0.155)
            add_loop(buf, rl, rr, b0 + r_st * step, n_total)
        for h_st in range(0, 16, 2):
            hl, hr = brush_hat(rng, open_hat=(h_st == 14 and bar % 2 == 1), vel=0.062 if h_st % 4 == 0 else 0.046)
            add_loop(buf, hl, hr, b0 + h_st * step, n_total)
        # Ghost 16th brush
        for g_st in (3, 7, 11, 15):
            if rng.random() < 0.65:
                hl, hr = brush_hat(rng, open_hat=False, vel=0.028, pan=-0.16)
                add_loop(buf, hl, hr, b0 + g_st * step + swing, n_total)

    # Cool Vibraphone Spy Motif on bars 4..7 and 12..15 (Ocean's Eleven / Lupin wink)
    motif = [
        # (bar, step16, midi, dur_steps, pan)
        (4, 0, 74, 3, -0.2), (4, 3, 76, 3, 0.1), (4, 6, 77, 4, 0.25), (4, 12, 72, 4, -0.1),
        (5, 2, 74, 4, 0.15), (5, 8, 71, 6, -0.2),
        (6, 0, 72, 3, -0.15), (6, 3, 74, 3, 0.15), (6, 6, 76, 5, 0.25), (6, 12, 69, 4, -0.1),
        (7, 0, 70, 5, -0.2), (7, 6, 69, 8, 0.15),
        (12, 0, 77, 3, 0.2), (12, 3, 76, 3, -0.1), (12, 6, 74, 4, -0.25), (12, 11, 72, 3, 0.15),
        (13, 0, 74, 5, 0.2), (13, 8, 76, 6, -0.18),
        (14, 0, 79, 3, 0.24), (14, 3, 76, 3, -0.12), (14, 6, 74, 4, -0.22), (14, 12, 72, 4, 0.12),
        (15, 0, 73, 6, -0.18), (15, 8, 74, 7, 0.2),
    ]
    for bar, st_i, m_note, d_st, pan in motif:
        sw = swing if (st_i % 2 == 1) else 0.0
        vl, vr = vibe_note(m_note, d_st * step, vel=0.125, pan=pan)
        add_loop(buf, vl, vr, (bar * 16 + st_i) * step + sw, n_total)

    buf = stereo_reverb_light(buf, mix=0.20)
    out = master_polish(buf, peak=0.84)
    path = OUT_DIR / "menu-groove.ogg"
    write_ogg_chunked(path, out)
    print(f"Wrote {path} ({n_total / SR:.1f}s)")


def render_heist_pulse():
    """116 BPM Tight Spy Heist Groove (8 bars, sleek Mission:Impossible / Ocean's tablet-hack energy)."""
    rng = np.random.default_rng(777)
    bpm = 116.0
    beat = 60.0 / bpm
    step = beat / 4.0
    bars = 8
    n_total = int(round(bars * 16 * step * SR))
    buf = np.zeros((2, n_total), dtype=np.float64)

    # Tight spy ostinato in D minor / Dorian
    bass_riff = [
        (0, 38, 1.8), (3, 38, 1.8), (6, 41, 1.8), (8, 38, 1.8),
        (11, 43, 1.8), (13, 41, 1.5), (14, 40, 1.5)
    ]
    chords = [
        [50, 60, 64, 69],
        [50, 58, 62, 67],
        [50, 60, 65, 69],
        [49, 58, 64, 67],
    ]
    for bar in range(bars):
        b0 = bar * 16 * step
        for st_i, mn, ds in bass_riff:
            shift = -2 if (bar % 4 == 3 and st_i >= 11) else 0
            bl, br = upright_bass(mn + shift, ds * step, vel=0.35)
            add_loop(buf, bl, br, b0 + st_i * step, n_total)

        # Short glassy Rhodes stabs on off-beats
        ch = chords[bar % 4]
        for st_i, v in [(2, 0.13), (6, 0.15), (12, 0.14)]:
            rl, rr = rhodes_chord(ch, step * 1.9, vel=v, trem_hz=5.5)
            add_loop(buf, rl, rr, b0 + st_i * step, n_total)

        # Pulse kick & crisp 16th shaker/hats
        for k_st in (0, 6, 8):
            kl, kr = kick_soft(0.35 if k_st == 0 else 0.25)
            add_loop(buf, kl, kr, b0 + k_st * step, n_total)
        for r_st in (4, 12):
            rl, rr = rim_brush(rng, vel=0.16)
            add_loop(buf, rl, rr, b0 + r_st * step, n_total)
        for h_st in range(16):
            vel = 0.062 if h_st % 4 == 0 else (0.044 if h_st % 2 == 0 else 0.028)
            hl, hr = brush_hat(rng, open_hat=(h_st == 14 and bar % 2 == 1), vel=vel, pan=0.2 if h_st % 2 == 0 else -0.2)
            add_loop(buf, hl, hr, b0 + h_st * step, n_total)

        # Subtle ticking glass marimba pulse on bars 4-7
        if bar >= 4:
            for p_st, pn in [(0, 74), (3, 77), (6, 81), (10, 79), (12, 76)]:
                vl, vr = vibe_note(pn, step * 1.6, vel=0.09, pan=(-0.25 if p_st % 2 == 0 else 0.25))
                add_loop(buf, vl, vr, b0 + p_st * step, n_total)

    buf = stereo_reverb_light(buf, mix=0.16)
    out = master_polish(buf, peak=0.85)
    path = OUT_DIR / "heist-pulse.ogg"
    write_ogg_chunked(path, out)
    print(f"Wrote {path} ({n_total / SR:.1f}s)")


if __name__ == "__main__":
    render_menu_groove()
    render_heist_pulse()
