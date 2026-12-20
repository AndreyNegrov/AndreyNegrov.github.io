"""Synthesize dark modern electronic Tech-Espionage soundtrack (Hitman / Mr. Robot / Tenet aesthetic — zero melodrama, zero jazz)."""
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
    H = 1.0 / (1.0 + (freqs / max(18.0, cutoff_hz)) ** (2 * order))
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


def write_ogg(path, buf, peak=0.82):
    x = np.tanh(buf * 1.15)
    mx = max(1e-6, float(np.max(np.abs(x))))
    normed = (x / mx * peak).astype(np.float32)
    data = np.ascontiguousarray(normed.T, dtype=np.float32)
    with sf.SoundFile(str(path), mode="w", samplerate=SR, channels=2, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(data), 4096):
            f.write(data[i:i + 4096])


def moog_sub_pulse(midi, dur, vel=0.38, cutoff=210.0):
    """Deep analog saw/sub bass pulse (Mr. Robot / Hitman)."""
    n = int(round((dur + 0.08) * SR))
    t = np.arange(n) / SR
    f = midi_hz(midi)
    # Detuned dual saw + pure sub sine
    ph1 = (t * f) % 1.0
    ph2 = (t * f * 1.004 + 0.25) % 1.0
    saw1 = 2.0 * ph1 - 1.0
    saw2 = 2.0 * ph2 - 1.0
    sub = np.sin(2 * np.pi * f * t) * 0.95
    raw = sub + 0.45 * (saw1 + saw2)
    # Punchy filter envelope via split lowpass blend
    lp_body = lowpass_fft(raw, cutoff, order=2)
    lp_Transient = lowpass_fft(raw, cutoff * 3.2, order=2) * np.exp(-t * 18.0)
    sig = (lp_body * 0.78 + lp_Transient * 0.42) * np.exp(-t * 2.2)
    na = max(1, int(0.008 * SR))
    nr = max(1, int(0.05 * SR))
    env = np.ones(n)
    env[:na] = np.linspace(0, 1, na)
    env[-nr:] = np.linspace(1, 0, nr)
    out = np.tanh(sig * 1.3) * env * vel
    return out * 0.98, out * 1.02


def dark_pad_drone(notes, dur, vel=0.14):
    """Cold architectural glass & dark analog tension pad (no sweet romance chords — open fifths & minor 2nd tension)."""
    n = int(round(dur * SR))
    t = np.arange(n) / SR
    l = np.zeros(n)
    r = np.zeros(n)
    for k, m in enumerate(notes):
        f = midi_hz(m)
        # Slow detuned analog oscillators
        s1 = np.sin(2 * np.pi * f * t + 0.4 * np.sin(2 * np.pi * 0.18 * t + k))
        ph_saw = (t * f * (1.0 + 0.0025 * (k - 1))) % 1.0
        saw = 2.0 * ph_saw - 1.0
        mod = 0.5 + 0.5 * np.sin(2 * np.pi * (t / dur))
        s2 = lowpass_fft(saw, 380.0, order=2) * (1.0 - mod) + lowpass_fft(saw, 780.0, order=2) * mod
        sig = 0.65 * s1 + 0.35 * s2
        pan = -0.5 + 1.0 * (k / max(1, len(notes) - 1))
        l += sig * (0.5 - 0.35 * pan)
        r += sig * (0.5 + 0.35 * pan)
    # Seamless cosine cross-window at loop edges if used per bar, or smooth swell
    swell = 0.55 + 0.45 * np.sin(np.pi * np.arange(n) / n)
    scale = vel / (len(notes) ** 0.5)
    return l * swell * scale, r * swell * scale


def minimal_tech_arp(midi, dur, vel=0.11, pan=0.0):
    """Muted precision synth pulse / sonar pluck (Severance / Deus Ex / Hitman)."""
    n = int(round((dur + 0.18) * SR))
    t = np.arange(n) / SR
    f = midi_hz(midi)
    # Filtered triangle + subtle metallic FM transient
    tri = 2.0 * np.abs(2.0 * ((t * f) % 1.0) - 1.0) - 1.0
    fm = np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t * 32.0) * np.sin(2 * np.pi * f * 2.0 * t))
    sig = lowpass_fft(0.55 * tri + 0.45 * fm, 1350.0, order=2) * np.exp(-t * 9.5)
    na = max(1, int(0.004 * SR))
    sig[:na] *= np.linspace(0, 1, na)
    sig *= vel
    return sig * (0.5 - 0.38 * pan), sig * (0.5 + 0.38 * pan)


def sub_heartbeat_kick(vel=0.42):
    """Deep cinematic thriller sub-thump (42 Hz)."""
    n = int(0.26 * SR)
    t = np.arange(n) / SR
    f = 41.0 + 78.0 * np.exp(-t * 42.0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 11.5) * vel
    s[:64] *= np.linspace(0, 1, 64)
    return s, s


def precision_tick(rng, vel=0.09, freq=3200.0, pan=0.2):
    """Stopwatch / precision tactical metallic micro-click."""
    n = int(0.045 * SR)
    t = np.arange(n) / SR
    click = bandpass_fft(rng.standard_normal(n), freq * 0.75, freq * 1.4) * np.exp(-t * 95.0)
    ping = np.sin(2 * np.pi * freq * 0.5 * t) * np.exp(-t * 110.0) * 0.35
    s = (click + ping) * vel
    return s * (0.5 - 0.4 * pan), s * (0.5 + 0.4 * pan)


def industrial_rim(rng, vel=0.14):
    """Dark muffled tactical snare/rim thud."""
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * 165.0 * t) * np.exp(-t * 34.0) * 0.65
    noise = bandpass_fft(rng.standard_normal(n), 600, 2600) * np.exp(-t * 28.0) * 0.6
    s = lowpass_fft(thud + noise, 2100.0) * vel
    return s * 0.95, s * 1.05


def ping_pong_delay(buf, delay_s, feedback=0.34, mix=0.22):
    n = buf.shape[1]
    shift = int(round(delay_s * SR))
    wet_l = np.zeros(n)
    wet_r = np.zeros(n)
    cur_l = highpass_fft(lowpass_fft(buf[0], 3400), 320)
    cur_r = highpass_fft(lowpass_fft(buf[1], 3400), 320)
    g = 1.0
    for tap in range(1, 5):
        g *= feedback
        if tap % 2 == 1:
            wet_l += np.roll(cur_r, shift * tap) * g
            wet_r += np.roll(cur_l, shift * tap) * g * 0.85
        else:
            wet_l += np.roll(cur_l, shift * tap) * g * 0.85
            wet_r += np.roll(cur_r, shift * tap) * g
    out = buf.copy()
    out[0] += wet_l * mix
    out[1] += wet_r * mix
    return out


def render_spy_menu():
    """92 BPM Dark Minimal Tech-Espionage Theme (C# minor / Phrygian tension — Hitman 3 / Mr. Robot)."""
    rng = np.random.default_rng(404)
    bpm = 92.0
    beat = 60.0 / bpm
    step = beat / 4.0
    bars = 16
    n_total = int(round(bars * 16 * step * SR))

    drums = np.zeros((2, n_total))
    bass = np.zeros((2, n_total))
    pads = np.zeros((2, n_total))
    arps = np.zeros((2, n_total))

    # Cold tension voicings: open fifths + minor 2nd / b6 suspense (zero romantic jazz 3rds/9ths!)
    # C#2=37, G#3=56, A3=57, D#4=63, E4=64
    bar_harmony = [
        (37, [49, 56, 63]),  # C#5 + D# tension (Hitman signature cluster)
        (37, [49, 56, 64]),  # C#m open
        (33, [45, 52, 56]),  # A5 + G#maj7 dark glass
        (32, [44, 51, 55]),  # G#sus/Phrygian tension
    ]

    # Hypnotic 16th minimal dark-tech ostinato (C#3=49, G#3=56, A3=57, E3=52, D#3=51)
    arp_patterns = [
        [(0, 49), (3, 56), (6, 57), (8, 56), (11, 52), (14, 56)],
        [(0, 49), (3, 56), (6, 60), (8, 56), (11, 51), (14, 52)],
        [(0, 45), (3, 52), (6, 56), (8, 57), (11, 52), (14, 56)],
        [(0, 44), (3, 51), (6, 52), (8, 56), (11, 51), (14, 48)],
    ]

    for bar in range(bars):
        b0 = bar * 16 * step
        root_m, pad_notes = bar_harmony[bar % 4]

        # 1. Atmospheric dark glass drone every 2 bars
        if bar % 2 == 0:
            pl, pr = dark_pad_drone(pad_notes, 32 * step, vel=0.145)
            add_loop(pads, pl, pr, b0, n_total)

        # 2. Deep Moog sub-bass pulse (beats 1, 2.75, 3.5)
        for st_i, dur_s, v, cutoff in [(0, 5.5, 0.40, 175.0), (6, 2.5, 0.28, 155.0), (10, 4.5, 0.34, 195.0)]:
            bl, br = moog_sub_pulse(root_m, dur_s * step, vel=v, cutoff=cutoff)
            add_loop(bass, bl, br, b0 + st_i * step, n_total)

        # 3. Hypnotic muted analog pulse arp (builds subtly after bar 2)
        pat = arp_patterns[bar % 4]
        arp_vel = 0.075 if bar < 4 else 0.105
        for idx, (st_i, mn) in enumerate(pat):
            pan = -0.35 if idx % 2 == 0 else 0.35
            al, ar = minimal_tech_arp(mn + (12 if bar >= 8 and idx == 2 else 0), 1.8 * step, vel=arp_vel, pan=pan)
            add_loop(arps, al, ar, b0 + st_i * step, n_total)

        # 4. Double heartbeat sub-kick + tactical clockwork ticks (enters cleanly)
        for k_st, kv in [(0, 0.42), (3, 0.22), (8, 0.34 if bar >= 4 else 0.0)]:
            if kv > 0:
                kl, kr = sub_heartbeat_kick(kv)
                add_loop(drums, kl, kr, b0 + k_st * step, n_total)

        if bar >= 4:
            rl, rr = industrial_rim(rng, vel=0.13)
            add_loop(drums, rl, rr, b0 + 12 * step, n_total)

        for t_st in range(0, 16, 2):
            tv = 0.068 if t_st % 4 == 0 else 0.042
            tl, tr = precision_tick(rng, vel=tv, freq=3400.0 if t_st % 4 == 0 else 2700.0, pan=0.28 if t_st % 4 == 2 else -0.28)
            add_loop(drums, tl, tr, b0 + t_st * step, n_total)

    arps = ping_pong_delay(arps, delay_s=3 * step, feedback=0.42, mix=0.34)
    pads = ping_pong_delay(pads, delay_s=4 * step, feedback=0.35, mix=0.24)

    mix = drums + bass + pads + arps
    path = OUT_DIR / "spy-menu.ogg"
    write_ogg(path, mix, peak=0.82)
    print(f"Wrote {path} ({n_total / SR:.1f}s)")


def render_suite_ambient():
    """Restrained, intelligent atmospheric thriller underscore for Clinic Room & Dialogue (never fights voices)."""
    rng = np.random.default_rng(505)
    bpm = 80.0
    beat = 60.0 / bpm
    step = beat / 4.0
    bars = 8
    n_total = int(round(bars * 16 * step * SR))
    buf = np.zeros((2, n_total))

    voicings = [
        (37, [49, 56, 64]),
        (35, [47, 54, 61]),
        (33, [45, 52, 59]),
        (37, [49, 56, 63]),
    ]
    for bar in range(bars):
        b0 = bar * 16 * step
        root_m, notes = voicings[bar % 4]
        if bar % 2 == 0:
            pl, pr = dark_pad_drone(notes, 32 * step, vel=0.13)
            add_loop(buf, pl, pr, b0, n_total)
        bl, br = moog_sub_pulse(root_m, 8 * step, vel=0.22, cutoff=130.0)
        add_loop(buf, bl, br, b0, n_total)
        # Ultra-subtle sonar pulse on beat 1 & 3.5
        for st_i, mn in [(2, notes[1]), (11, notes[2])]:
            al, ar = minimal_tech_arp(mn, 2.5 * step, vel=0.055, pan=-0.3 if st_i == 2 else 0.3)
            add_loop(buf, al, ar, b0 + st_i * step, n_total)
        for t_st in (0, 8):
            tl, tr = precision_tick(rng, vel=0.032, freq=2600.0, pan=0.15)
            add_loop(buf, tl, tr, b0 + t_st * step, n_total)

    buf = ping_pong_delay(buf, delay_s=3 * step, feedback=0.4, mix=0.28)
    path = OUT_DIR / "suite-ambient.ogg"
    write_ogg(path, buf, peak=0.68)
    print(f"Wrote {path} ({n_total / SR:.1f}s)")


def render_heist_clock():
    """122 BPM Tenet / Bourne Precision Stopwatch Heist Pulse for the 45-second Terminal Override."""
    rng = np.random.default_rng(606)
    bpm = 122.0
    beat = 60.0 / bpm
    step = beat / 4.0
    bars = 8
    n_total = int(round(bars * 16 * step * SR))

    drums = np.zeros((2, n_total))
    bass = np.zeros((2, n_total))
    syn = np.zeros((2, n_total))

    roots = [37, 37, 33, 32, 37, 37, 38, 32]
    for bar in range(bars):
        b0 = bar * 16 * step
        r_m = roots[bar]
        # Driving 16th muted analog bass pulse
        for st_i in (0, 2, 3, 6, 8, 10, 11, 14):
            acc = st_i in (0, 6, 10)
            bl, br = moog_sub_pulse(r_m + (12 if st_i == 14 else 0), 1.4 * step, vel=0.36 if acc else 0.22, cutoff=240.0 if acc else 170.0)
            add_loop(bass, bl, br, b0 + st_i * step, n_total)

        # Stopwatch 16th ticks + low heartbeat kick
        for k_st in (0, 6, 10):
            kl, kr = sub_heartbeat_kick(0.40 if k_st == 0 else 0.28)
            add_loop(drums, kl, kr, b0 + k_st * step, n_total)
        for r_st in (4, 12):
            rl, rr = industrial_rim(rng, vel=0.15)
            add_loop(drums, rl, rr, b0 + r_st * step, n_total)
        for t_st in range(16):
            tv = 0.075 if t_st % 4 == 0 else (0.048 if t_st % 2 == 0 else 0.028)
            tl, tr = precision_tick(rng, vel=tv, freq=3800.0 if t_st % 4 == 0 else 2900.0, pan=0.3 if t_st % 2 == 0 else -0.3)
            add_loop(drums, tl, tr, b0 + t_st * step, n_total)

        # Tension minor-2nd sonar pulse
        for st_i, mn in [(0, 61), (3, 63), (6, 64), (10, 63), (12, 56)]:
            al, ar = minimal_tech_arp(mn, 1.3 * step, vel=0.09, pan=-0.35 if st_i % 2 == 0 else 0.35)
            add_loop(syn, al, ar, b0 + st_i * step, n_total)

    syn = ping_pong_delay(syn, delay_s=3 * step, feedback=0.38, mix=0.3)
    mix = drums + bass + syn
    path = OUT_DIR / "heist-clock.ogg"
    write_ogg(path, mix, peak=0.84)
    print(f"Wrote {path} ({n_total / SR:.1f}s)")


if __name__ == "__main__":
    render_spy_menu()
    render_suite_ambient()
    render_heist_clock()
