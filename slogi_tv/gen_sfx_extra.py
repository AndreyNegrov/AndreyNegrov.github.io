"""Extra playful SFX for the living-Mishka version: whoosh, boing, sparkle, rumble, magic burst, slot pop, firework."""
from pathlib import Path

import numpy as np
import scipy.signal as sig
import soundfile as sf

SR = 44100
OUT = Path(__file__).resolve().parent / "game" / "audio" / "sfx"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def env(n, a, r):
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e


def bell(f, dur, amp=1.0):
    t = np.arange(int(dur * SR)) / SR
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 6)
         + 0.4 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 11)
         + 0.2 * np.sin(2 * np.pi * f * 3.02 * t) * np.exp(-t * 18))
    return s * env(len(t), 0.003, 0.05) * amp


def save(name, x, peak=0.85):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    sf.write(str(OUT / f"{name}.ogg"), x.astype(np.float32), SR, format="OGG", subtype="VORBIS")
    print("sfx", name, f"{len(x) / SR:.2f}s")


def bandnoise(n, lo, hi):
    b, a = sig.butter(2, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return sig.lfilter(b, a, rng.standard_normal(n))


# whoosh: band-passed noise sweeping up then down
n = int(0.55 * SR)
t = np.arange(n) / SR
noise = rng.standard_normal(n)
out = np.zeros(n)
for i in range(0, n, 512):
    u = i / n
    fc = 400 + 2600 * np.sin(np.pi * u)
    b, a = sig.butter(2, [max(80, fc * 0.6) / (SR / 2), min(SR / 2 - 100, fc * 1.4) / (SR / 2)], btype="band")
    seg = sig.lfilter(b, a, noise[i:i + 512])
    out[i:i + 512] = seg
save("whoosh", out * np.sin(np.pi * t / t[-1]) ** 1.5, 0.6)

# boing: springy pitch bend with vibrato
n = int(0.6 * SR)
t = np.arange(n) / SR
f = 180 + 420 * np.exp(-t * 7) + 30 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 3)
ph = 2 * np.pi * np.cumsum(f) / SR
save("boing", (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.exp(-t * 4.5) * env(n, 0.004, 0.08), 0.7)

# sparkle: cascade of tiny high bells
n = int(0.9 * SR)
out = np.zeros(n)
for k in range(9):
    st = int((0.02 + k * 0.07 + rng.uniform(0, 0.03)) * SR)
    b_ = bell(rng.choice([2093, 2349, 2637, 3136, 3520, 4186]), 0.35, 0.5 + 0.5 * rng.random())
    e = min(n, st + len(b_))
    out[st:e] += b_[:e - st]
save("sparkle", out, 0.55)

# rumble: chest shaking — wooden knocks accelerating + low thrum
n = int(0.9 * SR)
t = np.arange(n) / SR
out = 0.25 * bandnoise(n, 60, 260) * (0.4 + 0.6 * t / t[-1])
times, tt, gap = [], 0.0, 0.16
while tt < 0.85:
    times.append(tt)
    tt += gap
    gap = max(0.045, gap * 0.8)
for ti in times:
    st = int(ti * SR)
    m = int(0.06 * SR)
    tk = np.arange(m) / SR
    knock = (np.sin(2 * np.pi * 220 * tk) + 0.6 * np.sin(2 * np.pi * 530 * tk)) * np.exp(-tk * 60)
    e = min(n, st + m)
    out[st:e] += knock[:e - st] * (0.6 + 0.4 * ti)
save("rumble", out, 0.75)

# magic burst: noise swell + bright major arpeggio
n = int(1.4 * SR)
t = np.arange(n) / SR
swell = bandnoise(n, 2000, 9000) * np.exp(-((t - 0.12) ** 2) / 0.004) * 0.5
out = swell.copy()
for k, m in enumerate([72, 76, 79, 84, 88, 91]):
    fq = 440 * 2 ** ((m - 69) / 12)
    st = int((0.1 + k * 0.05) * SR)
    b_ = bell(fq, 1.0, 0.7)
    e = min(n, st + len(b_))
    out[st:e] += b_[:e - st]
save("magic_burst", out, 0.85)

# slot pop: soft high bubble
n = int(0.16 * SR)
t = np.arange(n) / SR
f = 520 + 900 * (t / t[-1]) ** 1.4
save("slot_pop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) * env(n, 0.002, 0.03), 0.6)

# firework: thump + crackle
n = int(1.1 * SR)
t = np.arange(n) / SR
thump = np.sin(2 * np.pi * (90 * t + 60 * np.exp(-t * 20) / 20 * 20)) * np.exp(-t * 9)
crackle = np.zeros(n)
for _ in range(60):
    st = int(rng.uniform(0.15, 1.0) * SR)
    m = int(0.012 * SR)
    e = min(n, st + m)
    crackle[st:e] += rng.standard_normal(e - st) * np.exp(-np.arange(e - st) / (0.003 * SR)) * rng.uniform(0.2, 0.7)
save("firework", thump * 0.8 + crackle, 0.75)

# boop: gentle "not quite" sound for wrong answers (descending, soft, not scary)
n = int(0.5 * SR)
t = np.arange(n) / SR
f = 420 * (1 - 0.35 * t / t[-1])
save("boop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * env(n, 0.01, 0.1), 0.55)
