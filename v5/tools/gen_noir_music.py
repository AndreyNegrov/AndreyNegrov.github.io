"""Synthesize atmospheric slightly wistful neo-noir / trip-hop spy soundtrack for Iney v5 (Bourne / Max Payne / Massive Attack mood — zero soap melodrama, zero goofy bongos) and copy verified studio voices."""
import shutil
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
V4_VOICES = ROOT / "v4" / "audio" / "voices"
OUT_AUDIO = ROOT / "v5" / "audio"
OUT_VOICES = OUT_AUDIO / "voices"
OUT_VOICES.mkdir(parents=True, exist_ok=True)

SR = 44100


def write_ogg_stereo(path: Path, left: np.ndarray, right: np.ndarray):
    stereo = np.ascontiguousarray(np.stack([left, right], axis=1), dtype=np.float32)
    peak = float(np.max(np.abs(stereo)))
    if peak > 1e-6:
        stereo *= (0.84 / peak)
    with sf.SoundFile(str(path), mode="w", samplerate=SR, channels=2, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(stereo), 4096):
            f.write(stereo[i:i + 4096])


def lowpass(sig: np.ndarray, cutoff: float) -> np.ndarray:
    freqs = np.fft.rfftfreq(sig.size, d=1.0 / SR)
    spec = np.fft.rfft(sig)
    atten = 1.0 / (1.0 + (freqs / max(40.0, float(cutoff))) ** 4)
    return np.fft.irfft(spec * atten, n=sig.size).astype(np.float32)


def delay_stereo(sig: np.ndarray, delay_l: float, delay_r: float, fb: float = 0.34, mix: float = 0.28):
    n = sig.size
    dl = int(delay_l * SR)
    dr = int(delay_r * SR)
    wl = np.zeros(n, dtype=np.float32)
    wr = np.zeros(n, dtype=np.float32)
    for i in range(n):
        wl[i] = sig[i] + (wl[i - dl] * fb if i >= dl else 0.0)
        wr[i] = sig[i] + (wr[i - dr] * fb if i >= dr else 0.0)
    wl = lowpass(wl, 2100.0)
    wr = lowpass(wr, 1900.0)
    return sig * (1.0 - mix) + wl * mix, sig * (1.0 - mix) + wr * mix


def midi_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def add_note(buf: np.ndarray, start_s: float, dur_s: float, wave: np.ndarray):
    i0 = int(start_s * SR)
    if i0 >= buf.size:
        return
    n = min(wave.size, buf.size - i0)
    if n > 0:
        buf[i0:i0 + n] += wave[:n]


def synth_warm_bass(midi: float, dur: float, amp: float = 0.34) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f = midi_hz(midi)
    sig = 0.72 * np.sin(2 * np.pi * f * t) + 0.24 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.tanh(2.5 * np.sin(2 * np.pi * f * t))
    env = np.minimum(1.0, t / 0.014) * np.exp(-t * 2.1)
    env[-int(0.02 * SR):] *= np.linspace(1.0, 0.0, int(0.02 * SR))
    return lowpass((sig * env * amp).astype(np.float32), 420.0)


def synth_noir_guitar(midi: float, dur: float, amp: float = 0.17, trem_hz: float = 4.2) -> np.ndarray:
    """Clean smoky baritone electric guitar pluck with gentle analog tremolo (Bourne / Max Payne noir feel)."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f = midi_hz(midi)
    # Karplus-like warm plucked harmonics
    sig = (
        0.64 * np.sin(2 * np.pi * f * t)
        + 0.26 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 2.8)
        + 0.11 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 4.5)
        + 0.05 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 6.5)
    )
    trem = 0.84 + 0.16 * np.sin(2 * np.pi * trem_hz * t)
    env = np.minimum(1.0, t / 0.008) * np.exp(-t * 1.45)
    fade = min(n, int(0.04 * SR))
    env[-fade:] *= np.linspace(1.0, 0.0, fade)
    return lowpass((sig * trem * env * amp).astype(np.float32), 2400.0)


def synth_pad_chord(midis: list[float], dur: float, amp: float = 0.075) -> tuple[np.ndarray, np.ndarray]:
    """Subtle warm analog tape pad (dark minor-9th air, zero cheesy strings)."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    l = np.zeros(n, dtype=np.float32)
    r = np.zeros(n, dtype=np.float32)
    for idx, m in enumerate(midis):
        f = midi_hz(m)
        l += np.sin(2 * np.pi * (f * 0.9985) * t + idx) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
        r += np.sin(2 * np.pi * (f * 1.0015) * t + idx * 1.3) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    att = np.minimum(1.0, t / 0.55)
    rel = np.minimum(1.0, (dur - t) / 0.65)
    env = np.clip(att * rel, 0.0, 1.0) * (amp / max(1, len(midis)))
    return lowpass(l * env, 950.0), lowpass(r * env, 950.0)


def synth_kick(amp: float = 0.42) -> np.ndarray:
    dur = 0.24
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    freq = 46.0 + 92.0 * np.exp(-t * 34.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 13.5)
    return (np.sin(phase) * env * amp).astype(np.float32)


def synth_brush_snare(amp: float = 0.16, rng=None) -> np.ndarray:
    dur = 0.19
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    noise = (rng.standard_normal(n) if rng else np.random.randn(n)).astype(np.float32)
    body = np.sin(2 * np.pi * 172.0 * t) * np.exp(-t * 28.0) * 0.35
    sh = lowpass(noise, 3400.0) * np.exp(-t * 19.0)
    return ((sh + body) * amp).astype(np.float32)


def synth_hat(amp: float = 0.055, open_hat: bool = False, rng=None) -> np.ndarray:
    dur = 0.22 if open_hat else 0.065
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    noise = (rng.standard_normal(n) if rng else np.random.randn(n)).astype(np.float32)
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    spec = np.fft.rfft(noise)
    hp = (freqs / (freqs + 5200.0)) ** 2
    hi = np.fft.irfft(spec * hp, n=n).astype(np.float32)
    env = np.exp(-t * (11.0 if open_hat else 46.0))
    return (hi * env * amp).astype(np.float32)


def make_rain_ambience(n: int, amp: float, rng) -> tuple[np.ndarray, np.ndarray]:
    """Soft rain-on-window-glass texture."""
    nl = lowpass(rng.standard_normal(n).astype(np.float32), 2600.0)
    nr = lowpass(rng.standard_normal(n).astype(np.float32), 2500.0)
    # Remove low rumble below 350 Hz
    for arr in (nl, nr):
        freqs = np.fft.rfftfreq(n, d=1.0 / SR)
        spec = np.fft.rfft(arr)
        spec *= (freqs / (freqs + 420.0))
        arr[:] = np.fft.irfft(spec, n=n).astype(np.float32)
    return nl * amp, nr * amp


def build_menu_track():
    """86 BPM trip-hop noir (D minor -> Bb maj7 -> G min9 -> A7sus4): cool, lonely, magnetic."""
    rng = np.random.default_rng(501)
    bpm = 86.0
    beat = 60.0 / bpm
    bars = 8
    dur = bars * 4 * beat
    n = int(dur * SR)
    drums = np.zeros(n, dtype=np.float32)
    bass = np.zeros(n, dtype=np.float32)
    gtr = np.zeros(n, dtype=np.float32)
    pad_l = np.zeros(n, dtype=np.float32)
    pad_r = np.zeros(n, dtype=np.float32)

    chords = [
        (38, [50, 53, 57, 60]),  # Dm7
        (34, [46, 50, 53, 57]),  # Bbmaj7
        (31, [43, 46, 50, 53]),  # Gm7
        (33, [45, 50, 52, 55]),  # A7sus4 -> C#
    ]
    kick = synth_kick(0.42)
    snare = synth_brush_snare(0.17, rng)

    # Wistful sparse baritone guitar motif (notes in D natural minor)
    melody = [
        (0.0, 62, 1.8), (1.5, 60, 1.4), (2.5, 57, 2.2),
        (4.5, 58, 1.6), (6.0, 57, 1.2), (7.0, 53, 2.0),
        (8.5, 55, 1.8), (10.0, 53, 1.4), (11.0, 50, 2.4),
        (13.0, 52, 1.5), (14.5, 50, 2.2),
    ]

    for bar in range(bars):
        b0 = bar * 4 * beat
        root_m, pad_m = chords[bar % 4]
        pl, pr = synth_pad_chord(pad_m, 4 * beat, amp=0.085)
        add_note(pad_l, b0, 4 * beat, pl)
        add_note(pad_r, b0, 4 * beat, pr)

        # Trip-hop drum groove (Massive Attack Teardrop / Bourne pulse)
        for k_pos in [0.0, 1.75, 2.5]:
            add_note(drums, b0 + k_pos * beat, 0.25, kick)
        for s_pos in [1.0, 3.0]:
            add_note(drums, b0 + s_pos * beat, 0.2, snare)
        for h_step in range(8):
            add_note(drums, b0 + h_step * 0.5 * beat, 0.08, synth_hat(0.045 if h_step % 2 == 0 else 0.03, h_step == 7, rng))

        # Deep pulsing bass
        add_note(bass, b0 + 0.0 * beat, 1.6 * beat, synth_warm_bass(root_m, 1.6 * beat, 0.35))
        add_note(bass, b0 + 1.75 * beat, 0.7 * beat, synth_warm_bass(root_m, 0.7 * beat, 0.26))
        add_note(bass, b0 + 2.5 * beat, 1.4 * beat, synth_warm_bass(root_m + (7 if bar % 2 == 0 else 0), 1.4 * beat, 0.30))

    for cycle in range(2):
        c0 = cycle * 16 * beat
        for pos, note_m, ndur in melody:
            add_note(gtr, c0 + pos * beat, ndur * beat, synth_noir_guitar(note_m, ndur * beat, 0.18))

    gl, gr = delay_stereo(gtr, beat * 0.75, beat * 1.0, fb=0.38, mix=0.34)
    rl, rr = make_rain_ambience(n, 0.020, rng)
    left = drums + bass + pad_l + gl + rl
    right = drums + bass + pad_r + gr + rr
    write_ogg_stereo(OUT_AUDIO / "noir-menu.ogg", left, right)
    print(f"Saved noir-menu.ogg ({dur:.1f}s)")


def build_room_track():
    """78 BPM intimate rainy clinic noir under dialogue — soft rain, deep sub pulse, sparse warm guitar."""
    rng = np.random.default_rng(502)
    bpm = 78.0
    beat = 60.0 / bpm
    bars = 8
    dur = bars * 4 * beat
    n = int(dur * SR)
    drums = np.zeros(n, dtype=np.float32)
    bass = np.zeros(n, dtype=np.float32)
    gtr = np.zeros(n, dtype=np.float32)
    pad_l = np.zeros(n, dtype=np.float32)
    pad_r = np.zeros(n, dtype=np.float32)

    chords = [
        (36, [48, 51, 55, 58]),  # Cm7
        (32, [44, 48, 51, 55]),  # Abmaj7
        (38, [46, 50, 53, 58]),  # Bb6
        (31, [43, 46, 50, 55]),  # Gm7
    ]
    kick = synth_kick(0.32)
    snare = synth_brush_snare(0.11, rng)

    for bar in range(bars):
        b0 = bar * 4 * beat
        root_m, pad_m = chords[bar % 4]
        pl, pr = synth_pad_chord(pad_m, 4 * beat, amp=0.068)
        add_note(pad_l, b0, 4 * beat, pl)
        add_note(pad_r, b0, 4 * beat, pr)

        add_note(drums, b0 + 0.0 * beat, 0.25, kick)
        add_note(drums, b0 + 2.5 * beat, 0.25, kick * 0.78)
        add_note(drums, b0 + 1.0 * beat, 0.2, snare)
        add_note(drums, b0 + 3.0 * beat, 0.2, snare)
        for h_step in range(4):
            add_note(drums, b0 + h_step * beat, 0.08, synth_hat(0.028, False, rng))

        add_note(bass, b0, 2.2 * beat, synth_warm_bass(root_m, 2.2 * beat, 0.28))
        add_note(bass, b0 + 2.5 * beat, 1.4 * beat, synth_warm_bass(root_m, 1.4 * beat, 0.22))

        if bar % 2 == 0:
            add_note(gtr, b0 + 0.5 * beat, 2.2 * beat, synth_noir_guitar(pad_m[2], 2.2 * beat, 0.12))
            add_note(gtr, b0 + 2.75 * beat, 1.5 * beat, synth_noir_guitar(pad_m[1], 1.5 * beat, 0.10))

    gl, gr = delay_stereo(gtr, beat * 0.75, beat * 1.125, fb=0.40, mix=0.36)
    rl, rr = make_rain_ambience(n, 0.024, rng)
    write_ogg_stereo(OUT_AUDIO / "noir-room.ogg", drums + bass + pad_l + gl + rl, drums + bass + pad_r + gr + rr)
    print(f"Saved noir-room.ogg ({dur:.1f}s)")


def build_heist_track():
    """116 BPM taut Bourne-style undercover pulse for the 40-second tablet wipe."""
    rng = np.random.default_rng(503)
    bpm = 116.0
    beat = 60.0 / bpm
    bars = 8
    dur = bars * 4 * beat
    n = int(dur * SR)
    drums = np.zeros(n, dtype=np.float32)
    bass = np.zeros(n, dtype=np.float32)
    gtr = np.zeros(n, dtype=np.float32)

    kick = synth_kick(0.44)
    snare = synth_brush_snare(0.18, rng)
    roots = [38, 38, 34, 33]

    for bar in range(bars):
        b0 = bar * 4 * beat
        rm = roots[bar % 4]
        for k_pos in [0.0, 1.5, 2.5]:
            add_note(drums, b0 + k_pos * beat, 0.24, kick)
        for s_pos in [1.0, 3.0]:
            add_note(drums, b0 + s_pos * beat, 0.2, snare)
        for s16 in range(16):
            add_note(drums, b0 + s16 * 0.25 * beat, 0.06, synth_hat(0.045 if s16 % 2 == 0 else 0.025, False, rng))
        for e8 in range(8):
            add_note(bass, b0 + e8 * 0.5 * beat, 0.42 * beat, synth_warm_bass(rm + (12 if e8 in (3, 7) else 0), 0.42 * beat, 0.30))
        add_note(gtr, b0 + 0.0 * beat, 1.2 * beat, synth_noir_guitar(rm + 24, 1.2 * beat, 0.13))
        add_note(gtr, b0 + 2.0 * beat, 1.5 * beat, synth_noir_guitar(rm + 22, 1.5 * beat, 0.12))

    gl, gr = delay_stereo(gtr, beat * 0.5, beat * 0.75, fb=0.32, mix=0.28)
    write_ogg_stereo(OUT_AUDIO / "noir-heist.ogg", drums + bass + gl, drums + bass + gr)
    print(f"Saved noir-heist.ogg ({dur:.1f}s)")


def main():
    if V4_VOICES.exists():
        for p in V4_VOICES.iterdir():
            if p.is_file():
                shutil.copy2(p, OUT_VOICES / p.name)
        print("Copied all verified voices from v4 -> v5")

    build_menu_track()
    build_room_track()
    build_heist_track()
    print("ALL V5 NOIR AUDIO READY")


if __name__ == "__main__":
    main()
