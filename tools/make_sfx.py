#!/usr/bin/env python3
"""Procedural SFX for the classroom skit. No audio files needed: everything is synthesised with numpy/scipy.
Reads engine/film/timeline.json (shared with the animation), writes a stereo WAV.

    python3 tools/make_sfx.py out/sfx.wav
"""
import json, sys, os
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, '..', 'engine', 'film', 'timeline.json')))
C, DUR = TL['cues'], TL['duration']
N = int(DUR * SR)
rng = np.random.default_rng(7)
mix_l = np.zeros(N, np.float32)
mix_r = np.zeros(N, np.float32)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype='low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype='high', fs=SR, output='sos'), x)


def noise(d):
    return rng.standard_normal(int(d * SR)).astype(np.float32)


def env(n, a=0.005, d=0.1, curve=3.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4) * curve / 3)
    return e.astype(np.float32)


def put(x, t0, gain=1.0, pan=0.0):
    """mix x into the track at t0 seconds. pan -1 (left) .. 1 (right)"""
    i = int(t0 * SR)
    if i >= N or i + len(x) <= 0:
        return
    j0 = max(0, -i)
    j1 = min(len(x), N - i)
    seg = x[j0:j1] * gain
    l = np.sqrt((1 - pan) / 2) * 1.41
    r = np.sqrt((1 + pan) / 2) * 1.41
    mix_l[i + j0:i + j1] += seg * l
    mix_r[i + j0:i + j1] += seg * r


def fade_span(x, t0, t1, g0, g1):
    """gain ramp applied to a full-length array"""
    t = np.arange(len(x)) / SR
    g = np.interp(t, [0, t0, t1, DUR], [g0, g0, g1, g1])
    return x * g.astype(np.float32)


# ---------------------------------------------------------------- building blocks
def thump(f0=90, d=0.18, sweep=0.5):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + sweep * np.exp(-t / 0.03))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d / 4))).astype(np.float32)


def knock(pitch=420):   # wooden ruler on the board: sharp click + short woody resonance
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    click = bp(noise(0.22), 1800, 6000) * np.exp(-t / 0.006)
    body = (np.sin(2 * np.pi * pitch * t) + 0.5 * np.sin(2 * np.pi * pitch * 2.3 * t)) * np.exp(-t / 0.045)
    return (click * 0.9 + body * 0.7).astype(np.float32)


def whoosh(d=0.35, f0=500, f1=3000, shape=1.0):
    n = int(d * SR)
    t = np.linspace(0, 1, n)
    x = noise(d)
    out = np.zeros(n, np.float32)
    # sweep a narrow band by crossfading a few band-passed copies
    centers = np.geomspace(f0, f1, 6)
    for k, c in enumerate(centers):
        b = bp(x, c * 0.75, c * 1.25)
        w = np.exp(-((t - (k + 0.5) / 6) ** 2) / (2 * (0.12 * shape) ** 2))
        out += (b * w).astype(np.float32)
    out *= np.sin(np.pi * t) ** 1.5
    return out / (np.abs(out).max() + 1e-6)


def step(heavy=1.0, squeak=0.0):   # shoe on tile
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    th = thump(70 + 15 * heavy, 0.14, 0.7) * 0.9
    tap = bp(noise(0.16), 900, 3500) * np.exp(-t / 0.012) * 0.5
    out = np.zeros(n, np.float32)
    out[:len(th)] += th
    out += tap.astype(np.float32)
    if squeak:
        f = 1900 + 500 * np.sin(t * 40)
        out += (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03) * 0.12 * squeak).astype(np.float32)
    return out


def chalk_scratch(d=1.25):
    """bandpassed noise in short strokes, loudness following the pen strokes"""
    n = int(d * SR)
    t = np.arange(n) / SR
    x = hp(noise(d), 2500) * 0.6 + bp(noise(d), 1200, 2200) * 0.3
    stroke = 0.5 + 0.5 * np.sin(2 * np.pi * (3.2 * t + 0.9 * np.sin(t * 5.3)))
    stroke = np.clip(stroke * 1.6, 0, 1) ** 1.3
    g = stroke * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.08)
    return (x * g).astype(np.float32)


def gulp():
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    f = 260 * np.exp(-t * 7) + 90
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.08)
    x += 0.4 * bp(noise(0.28), 300, 900) * np.exp(-t / 0.05)
    return x.astype(np.float32)


def chair_scrape(d=0.6):
    n = int(d * SR)
    t = np.arange(n) / SR
    x = bp(noise(d), 200, 1400) * 0.6
    f = 120 + 60 * np.sin(t * 28)
    x += 0.35 * (2 * ((np.cumsum(f) / SR) % 1) - 1) * np.exp(-t / 0.3)
    x *= np.minimum(1, t / 0.04) * np.exp(-t / 0.35)
    return x.astype(np.float32)


def heartbeat():
    a = thump(55, 0.16, 0.8)
    b = thump(48, 0.18, 0.8) * 0.75
    out = np.zeros(int(0.5 * SR), np.float32)
    out[:len(a)] += a
    out[int(0.17 * SR):int(0.17 * SR) + len(b)] += b
    return out


def bell(f=1318, d=1.1):
    t = np.arange(int(d * SR)) / SR
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (d * 0.28 / m ** 0.5)) for m, a in [(1, 1), (2.76, 0.45), (5.4, 0.2)])
    return (x * np.minimum(1, t / 0.002)).astype(np.float32)


def record_scratch(d=0.45):
    t = np.arange(int(d * SR)) / SR
    f = 900 * np.exp(-t * 6) + 80
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + bp(noise(d), 800, 5000) * 0.8 * (1 - t / d)
    return (x * np.minimum(1, t / 0.01) * (1 - t / d) ** 0.7).astype(np.float32)


def laugh_voice(dur=1.6, f0=260, syl=0.13, vowel=(800, 1250), n_ha=9):
    n = int(dur * SR)
    out = np.zeros(n, np.float32)
    t0 = 0.0
    for k in range(n_ha):
        d = syl * (0.9 + 0.25 * rng.random())
        m = int(d * SR)
        tt = np.arange(m) / SR
        f = f0 * (1.0 - 0.12 * k / n_ha) * (1 + 0.02 * np.sin(tt * 45)) * (1.15 - 0.15 * tt / d)
        ph = 2 * np.pi * np.cumsum(f) / SR
        saw = sum(np.sin(h * ph) / h for h in range(1, 14))
        sig = bp(saw, vowel[0] * 0.8, vowel[0] * 1.25) * 1.0 + bp(saw, vowel[1] * 0.85, vowel[1] * 1.2) * 0.7 + bp(noise(d), 1500, 5000) * 0.1
        e = np.sin(np.pi * tt / d) ** 1.4
        i = int(t0 * SR)
        if i + m > n:
            break
        out[i:i + m] += (sig[:m] * e).astype(np.float32)
        t0 += d * (1.15 + 0.2 * rng.random()) + 0.012
    g = np.minimum(1, np.arange(n) / (0.03 * SR)) * np.exp(-np.arange(n) / SR / (dur * 0.9))
    return out * g.astype(np.float32)


def crowd_laugh(dur=2.0):
    out = np.zeros(int(dur * SR), np.float32)
    for k in range(11):
        v = laugh_voice(dur=dur - 0.15 * rng.random(), f0=rng.uniform(180, 420), syl=rng.uniform(0.10, 0.16), vowel=(rng.uniform(700, 900), rng.uniform(1100, 1500)), n_ha=int(rng.integers(7, 12)))
        off = int(rng.uniform(0, 0.28) * SR)
        out[off:off + len(v)] += v[:len(out) - off] * rng.uniform(0.5, 1.0)
    out = out / (np.abs(out).max() + 1e-6)
    return out.astype(np.float32)


def pencil_scribble(d=0.5):
    n = int(d * SR)
    t = np.arange(n) / SR
    x = hp(noise(d), 3500) * 0.35 + bp(noise(d), 1800, 3000) * 0.2
    return (x * np.clip(0.5 + 0.8 * np.sin(2 * np.pi * (5 + 2 * rng.random()) * t), 0, 1)).astype(np.float32)


# ---------------------------------------------------------------- ambience
# classroom murmur: slowly breathing band-passed noise, hushed from the moment Bu Guru asks
t_all = np.arange(N) / SR
mur = bp(noise(DUR), 180, 1100)
mur *= (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 0.7 * t_all) * np.sin(2 * np.pi * 0.23 * t_all + 1)))
mur = fade_span(mur.astype(np.float32), C['freeze'] - 0.1, C['freeze'] + 0.25, 1.0, 0.08)
mur = fade_span(mur, C['laugh_start'], C['laugh_start'] + 0.1, 1.0, 0.0) if False else mur
put(mur, 0, 0.085, 0.0)
# ceiling fan: soft low hum + faint blade flutter
fan = lp(noise(DUR), 160) * 0.6 + 0.12 * np.sin(2 * np.pi * 55 * t_all)
fan *= 0.8 + 0.2 * np.sin(2 * np.pi * 4.6 * t_all)
put(fan.astype(np.float32), 0, 0.05, 0.3)
# wall clock tick, 1 Hz (quiet, but audible once the room goes silent)
for k in range(int(DUR) + 1):
    tick = bp(noise(0.05), 2500, 6000) * np.exp(-np.arange(int(0.05 * SR)) / SR / 0.006) * (1 if k % 2 == 0 else 0.7)
    put(tick.astype(np.float32), k + 0.37, 0.12 if k >= C['freeze'] else 0.04, 0.8)

# ---------------------------------------------------------------- scene
for t0 in (0.5, 1.1, 2.0):                                   # scribbling pencils before the question
    put(pencil_scribble(0.5), t0, 0.07, -0.5)
for t0 in (0.35, 1.7):
    put(pencil_scribble(0.45), t0, 0.06, 0.6)
put(whoosh(0.45, 700, 2500), C['paper_throw'], 0.12, 0.6)    # paper ball flies
put(bp(noise(0.1), 800, 3000) * env(int(0.1 * SR), 0.001, 0.02) * 0.6, C['paper_hit'], 0.35, -0.3)   # ...and lands on Rudi's head
put(thump(160, 0.1, 0.3) * 0.4, C['paper_hit'], 0.18, -0.3)
put(step(0.5), C['guru_turn'] - 0.05, 0.28, 0.2)             # Bu Guru's heel as she turns
put(step(0.4), C['guru_turn'] + 0.2, 0.22, 0.2)
put(knock(420), C['board_tap1'], 0.65, 0.0)                  # two raps of the ruler: "nomor lima"
put(knock(460), C['board_tap2'], 0.65, 0.0)
put(whoosh(0.25, 1200, 4500), C['board_tap2'] - 0.2, 0.08, 0.0)

# the room freezes: everyone suddenly very busy
put(whoosh(0.5, 3000, 600, 1.2), C['freeze'] - 0.05, 0.06, 0.0)
for k, tt in enumerate((5.0, 5.25, 5.45)):                   # nervous shuffles
    put(bp(noise(0.12), 400, 2000) * env(int(0.12 * SR), 0.01, 0.04) * 0.5, tt, 0.07, [-0.7, 0.6, 0.0][k])

# "Budi." — impact + vertigo drone + heartbeat that quickens until he stands up
put(thump(48, 0.7, 1.2) * 0.9, C['call_budi'], 0.55)
put(whoosh(0.5, 300, 4000, 1.5), C['call_budi'] - 0.1, 0.12)
drone_t = np.arange(int(1.9 * SR)) / SR
drone = np.sin(2 * np.pi * (70 + 18 * drone_t) * drone_t) * 0.35 + np.sin(2 * np.pi * (140 + 50 * drone_t) * drone_t) * 0.12
drone *= np.minimum(1, drone_t / 0.2) * np.minimum(1, (1.9 - drone_t) / 0.3)
put(drone.astype(np.float32), C['call_budi'], 0.22)
hb_t, gap = C['call_budi'] + 0.55, 0.62
while hb_t < C['walk_end'] + 0.4:
    put(heartbeat(), hb_t, 0.42 if hb_t < C['gulp'] else 0.3, 0.0)
    gap = max(0.42, gap - 0.016)
    hb_t += gap
put(gulp(), C['gulp'], 0.45, 0.0)
put(chair_scrape(0.6), C['chair_scrape'], 0.38, 0.25)

# the long walk: heavy deliberate steps (alternating sides), squeaky soles, every step landing with the walk cycle
st = C['walk_start'] + 0.1
k = 0
while st < C['walk_end']:
    put(step(1.0, squeak=0.8 if k % 3 == 0 else 0.0), st, 0.55, -0.15 if k % 2 else 0.15)
    st += 0.56
    k += 1
for t0 in (9.0, 9.7, 10.5):                                  # a snicker or two from the back
    put(bp(noise(0.14), 700, 2500) * env(int(0.14 * SR), 0.01, 0.05) * 0.5, t0, 0.07, rng.uniform(-0.8, 0.8))

# chalk
put(chalk_scratch(C['chalk_end'] - C['chalk_start']), C['chalk_start'], 0.4, 0.0)
put(knock(900) * 0.6, C['chalk_start'] - 0.04, 0.3, 0.0)     # chalk tapped to the board
put(knock(900) * 0.6, C['chalk_end'] + 0.02, 0.3, 0.0)

# the reveal: record scratch, bell, then the whole class cracks up
put(record_scratch(0.4), C['boom'] - 0.05, 0.4)
put(bell(1318, 1.2), C['boom'] + 0.12, 0.22)
put(thump(60, 0.5, 1.0) * 0.8, C['boom'] + 0.1, 0.5)
lg = crowd_laugh(DUR - C['laugh_start'] + 0.3)
lg = fade_span(lg, 0, DUR - C['laugh_start'], 1.0, 1.0)
lg *= np.interp(np.arange(len(lg)) / SR, [0, 0.8, 1.3, 2.0, 99], [1, 1, 0.55, 0.3, 0.3]).astype(np.float32)   # laughter ebbs as Bu Guru's stare lands
put(lg, C['laugh_start'], 0.5, 0.0)
put(whoosh(0.3, 400, 3000), 13.52, 0.06, -0.5)               # the pan across the laughing rows
put(whoosh(0.3, 3000, 400), 14.2, 0.05, 0.4)
put(thump(55, 0.5, 1.0) * 0.9, 14.28, 0.4)                   # Bu Guru's deadpan sting
for k in range(6):                                           # crickets for the awkward silence
    cr = np.sin(2 * np.pi * 4300 * (np.arange(int(0.05 * SR)) / SR)) * np.sin(np.pi * np.arange(int(0.05 * SR)) / int(0.05 * SR))
    for j in range(3):
        put(cr.astype(np.float32), 14.45 + k * 0.09 + j * 0.002 * 0, 0.015, 0.7)

# ---------------------------------------------------------------- master
stereo = np.stack([mix_l, mix_r], axis=1)
# gentle room reverb (short convolution) for glue
ir = (noise(0.28) * np.exp(-np.arange(int(0.28 * SR)) / SR / 0.07)).astype(np.float32)
ir[0] = 1.0
wet = np.stack([fftconvolve(stereo[:, c], ir)[:N] for c in range(2)], axis=1)
stereo = stereo * 0.88 + wet * 0.12
stereo = lp(stereo.T, 14000).T
peak = np.abs(stereo).max()
stereo = np.tanh(stereo / peak * 1.25) / np.tanh(1.25) * 0.89                       # soft limiter
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'out', 'sfx.wav')
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
wavfile.write(out, SR, (stereo * 32767).astype(np.int16))
rms = [float(np.sqrt((stereo[int(s * SR):int((s + 1) * SR)] ** 2).mean())) for s in range(int(DUR))]
print('wrote', out, f'{DUR:.1f}s', 'peak', round(float(np.abs(stereo).max()), 3))
print('rms/sec:', ' '.join(f'{r:.3f}' for r in rms))
