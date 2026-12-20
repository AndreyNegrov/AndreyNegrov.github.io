"""Synthesize crisp Nintendo/storybook-style game SFX and gentle playful background music (48 kHz WAV)."""
from pathlib import Path
import numpy as np
import soundfile as sf

SR = 48000
OUT_DIR = Path(__file__).resolve().parent / "assets" / "sfx"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def midi_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def env_adsr(n: int, a_s: float, d_s: float, s_lvl: float, r_s: float) -> np.ndarray:
    e = np.ones(n, dtype=np.float64) * s_lvl
    na = min(n, max(1, int(a_s * SR)))
    nd = min(n - na, max(1, int(d_s * SR)))
    nr = min(n, max(1, int(r_s * SR)))
    e[:na] = np.linspace(0.0, 1.0, na)
    if nd > 0:
        e[na:na + nd] = np.linspace(1.0, s_lvl, nd)
    if nr > 0:
        e[-nr:] *= np.linspace(1.0, 0.0, nr)
    return e


def save_wav(name: str, sig: np.ndarray, peak: float = 0.85):
    m = float(np.max(np.abs(sig))) + 1e-8
    out = (sig * (peak / m)).astype(np.float32)
    sf.write(str(OUT_DIR / name), out, SR, subtype="PCM_16")


def bell_tone(freq: float, dur: float, amp: float = 1.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = (
        np.sin(2 * np.pi * freq * t) * np.exp(-t * 4.5)
        + 0.45 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 9.0)
        + 0.22 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 14.0)
        + 0.12 * np.sin(2 * np.pi * freq * 4.2 * t) * np.exp(-t * 22.0)
    )
    return s * env_adsr(n, 0.004, 0.05, 0.7, min(0.15, dur * 0.4)) * amp


def marimba_note(freq: float, dur: float, amp: float = 1.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = (
        np.sin(2 * np.pi * freq * t) * np.exp(-t * 7.5)
        + 0.35 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t * 24.0)
        + 0.10 * np.sin(2 * np.pi * freq * 9.2 * t) * np.exp(-t * 45.0)
    )
    return s * env_adsr(n, 0.003, 0.03, 0.6, min(0.08, dur * 0.3)) * amp


def build_all():
    # 1. Cartoon bubble pop (letter appearance)
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    f_curve = 260.0 + 520.0 * (t / 0.18) ** 1.6
    phase = 2 * np.pi * np.cumsum(f_curve) / SR
    pop = np.sin(phase) * np.exp(-t * 14.0) * env_adsr(n, 0.003, 0.02, 0.8, 0.05)
    save_wav("pop.wav", pop, 0.80)

    # 2. Playful rising xylophone steps (letter M running toward vowel)
    scale = [60, 62, 64, 65, 67, 69, 71, 72]  # C major upward run
    run_len = int(1.15 * SR)
    run_buf = np.zeros(run_len)
    for i, m in enumerate(scale):
        st = int(i * 0.11 * SR)
        tone = marimba_note(midi_hz(m), 0.24, amp=0.6 + 0.05 * i)
        end = min(run_len, st + len(tone))
        run_buf[st:end] += tone[:end - st]
    save_wav("run_steps.wav", run_buf, 0.78)

    # 3. Magical syllable merge sparkle chord (M + A -> MA!)
    merge_len = int(0.95 * SR)
    merge_buf = np.zeros(merge_len)
    for i, m in enumerate([67, 71, 74, 79, 83]):
        st = int(i * 0.035 * SR)
        tone = bell_tone(midi_hz(m), 0.75, amp=0.75)
        end = min(merge_len, st + len(tone))
        merge_buf[st:end] += tone[:end - st]
    save_wav("merge_chime.wav", merge_buf, 0.82)

    # 4. Crisp "ГОВОРИ!" game cue (two bright ascending chimes: Sol -> Do!)
    cue_len = int(0.65 * SR)
    cue_buf = np.zeros(cue_len)
    t1 = bell_tone(midi_hz(79), 0.25, 0.8)
    t2 = bell_tone(midi_hz(84), 0.45, 1.0)
    cue_buf[:len(t1)] += t1
    st2 = int(0.13 * SR)
    cue_buf[st2:st2 + len(t2)] += t2
    save_wav("govori_cue.wav", cue_buf, 0.85)

    # 5. Soft woodblock/kalimba tick for the interactive voice meter
    tick = marimba_note(midi_hz(76), 0.12, 0.8)
    save_wav("tick.wav", tick, 0.65)
    tick_hi = marimba_note(midi_hz(81), 0.14, 0.9)
    save_wav("tick_hi.wav", tick_hi, 0.72)

    # 6. Treasure chest unlock + star fanfare!
    fan_len = int(1.45 * SR)
    fan_buf = np.zeros(fan_len)
    notes = [(0.00, 72, 0.22), (0.11, 76, 0.22), (0.22, 79, 0.25), (0.34, 84, 0.95)]
    for st_s, m, d in notes:
        st = int(st_s * SR)
        tone = bell_tone(midi_hz(m), d, 0.9) + 0.5 * marimba_note(midi_hz(m - 12), d, 0.7)
        end = min(fan_len, st + len(tone))
        fan_buf[st:end] += tone[:end - st]
    # Shimmering fairy dust arpeggio on top
    for j, sm in enumerate([88, 91, 96, 98, 100]):
        st = int((0.40 + j * 0.055) * SR)
        sp = bell_tone(midi_hz(sm), 0.45, 0.28)
        end = min(fan_len, st + len(sp))
        fan_buf[st:end] += sp[:end - st]
    save_wav("chest_open.wav", fan_buf, 0.88)

    # 7. Grand Victory Finale fanfare (3 stars + Golden Cup!)
    vic_len = int(2.6 * SR)
    vic_buf = np.zeros(vic_len)
    v_notes = [
        (0.00, [60, 67, 72], 0.22),
        (0.16, [60, 67, 76], 0.22),
        (0.32, [65, 69, 77], 0.22),
        (0.48, [67, 71, 79], 0.28),
        (0.72, [60, 67, 72, 76, 79, 84], 1.75),
    ]
    for st_s, chord, d in v_notes:
        st = int(st_s * SR)
        for cm in chord:
            tone = bell_tone(midi_hz(cm), d, 0.65) + 0.35 * marimba_note(midi_hz(cm), d, 0.5)
            end = min(vic_len, st + len(tone))
            vic_buf[st:end] += tone[:end - st]
    save_wav("victory_fanfare.wav", vic_buf, 0.88)

    # 8. Gentle cheerful fairy-tale loopable background music (90s, C major, 108 BPM)
    dur_bgm = 90.0
    bgm = np.zeros(int(dur_bgm * SR))
    beat = 60.0 / 108.0
    prog = [
        (60, [64, 67, 72]),  # C
        (57, [64, 69, 72]),  # Am
        (53, [65, 69, 72]),  # F
        (55, [62, 67, 71]),  # G
    ]
    melody_pat = [72, 76, 79, 76, 77, 76, 74, 72, 69, 72, 76, 74, 72, -1, 67, -1]
    t_cur = 0.0
    bar = 0
    while t_cur < dur_bgm - 2.0:
        bass_m, chord = prog[bar % 4]
        # Bouncy pizzicato bass on beats 1 and 3
        for b_off in [0.0, 2.0 * beat]:
            st = int((t_cur + b_off) * SR)
            bn = marimba_note(midi_hz(bass_m - 12), 0.35, 0.45)
            end = min(len(bgm), st + len(bn))
            bgm[st:end] += bn[:end - st]
        # Light ukulele/kalimba offbeat chords on beats 2 and 4
        for c_off in [1.0 * beat, 3.0 * beat]:
            st = int((t_cur + c_off) * SR)
            for cm in chord:
                cn = marimba_note(midi_hz(cm), 0.22, 0.18)
                end = min(len(bgm), st + len(cn))
                bgm[st:end] += cn[:end - st]
        # Gentle music-box melody every half-beat
        for step_i in range(4):
            m_note = melody_pat[(bar * 4 + step_i) % len(melody_pat)]
            if m_note > 0:
                st = int((t_cur + step_i * beat) * SR)
                mn = bell_tone(midi_hz(m_note), 0.38, 0.16)
                end = min(len(bgm), st + len(mn))
                bgm[st:end] += mn[:end - st]
        t_cur += 4.0 * beat
        bar += 1
    save_wav("bgm_loop.wav", bgm, 0.55)
    print("SFX & BGM synthesized ->", OUT_DIR)


if __name__ == "__main__":
    build_all()
