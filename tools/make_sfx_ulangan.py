#!/usr/bin/env python3
"""SFX prosedural "Ulangan Mendadak" — semua disintesis dengan numpy/scipy, tanpa file audio.
Membaca engine/film/ulangan-timeline.json (dipakai bersama animasi) dan menulis WAV stereo.

    python3 tools/make_sfx_ulangan.py out/sfx.wav
"""
import json, sys, os
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, '..', 'engine', 'film', 'ulangan-timeline.json')))
C, DUR = TL['cues'], TL['duration']
N = int(DUR * SR)
rng = np.random.default_rng(21)
L = np.zeros(N, np.float32)
R = np.zeros(N, np.float32)


def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], btype='band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, btype='low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, btype='high', fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.004, d=0.1):
    t = np.arange(n) / SR
    return (np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4))).astype(np.float32)


def S(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n, np.float32)
    for x in xs:
        o[:len(x)] += x
    return o


def put(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i + len(x) <= 0:
        return
    j0, j1 = max(0, -i), min(len(x), N - i)
    s = x[j0:j1] * g
    L[i + j0:i + j1] += s * np.sqrt((1 - pan) / 2) * 1.41
    R[i + j0:i + j1] += s * np.sqrt((1 + pan) / 2) * 1.41


def sweep(f0, f1, d, wave='sine'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    if wave == 'saw':
        return (2 * ((ph / (2 * np.pi)) % 1) - 1).astype(np.float32)
    return np.sin(ph).astype(np.float32)


# --- suasana ruangan + obrolan murid sebelum guru datang
room = lp(noise(DUR), 400) * 0.012
chat = bp(noise(DUR), 300, 2200) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.1 * np.arange(N) / SR + np.cumsum(rng.standard_normal(N)) * 0.002)) ** 2 * 0.05
chat *= np.clip((C['alert'] - 0.3 - np.arange(N) / SR) / 0.6, 0, 1)
L += (room + chat).astype(np.float32); R += (room + chat).astype(np.float32)

# --- Anto terbangun kaget + kursi berderit
put(bp(noise(0.25), 500, 3000) * env(int(0.25 * SR), 0.02, 0.08), C['alert'] + 0.02, 0.5, -0.2)
put(sweep(300, 900, 0.18) * env(int(0.18 * SR), 0.01, 0.07), C['alert'] + 0.03, 0.12, -0.2)

# --- pintu berderit + klik
d = 0.55
creak = sweep(180, 420, d, 'saw') * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * tt(d)))
creak = bp(creak + noise(d) * 0.15, 400, 1800) * env(int(d * SR), 0.05, 0.4)
put(creak, C['door_open'], 0.35, 0.5)
put(S(lp(noise(0.08), 900) * env(int(0.08 * SR), 0.001, 0.02), sweep(120, 60, 0.08) * 0.6), C['door_open'] - 0.03, 0.5, 0.5)

# --- langkah kaki Bu Ratna (makin dekat makin keras)
t, k = C['step_start'], 0
while t < C['step_end']:
    near = np.clip((t - C['step_start']) / 1.8, 0.15, 1.0)
    thud = S(lp(noise(0.12), 700) * env(int(0.12 * SR), 0.002, 0.03), sweep(110, 55, 0.12) * env(int(0.12 * SR), 0.002, 0.04) * 0.7)
    tap = hp(noise(0.03), 2500) * env(int(0.03 * SR), 0.001, 0.008) * 0.25
    pan = np.clip(0.6 - (t - C['step_start']) / (C['step_end'] - C['step_start']) * 1.2, -0.6, 0.6)
    put(thud, t, 0.55 * near * (1.0 if k % 2 else 0.85), pan)
    put(tap, t, 0.6 * near, pan)
    t += C['step_period']; k += 1

# --- kapur menulis di papan
t = C['chalk_start']
while t < C['chalk_end']:
    seg = 0.05 + rng.random() * 0.09
    n = int(seg * SR)
    s = hp(bp(noise(seg), 1800, 7000), 1500) * (np.sin(np.linspace(0, np.pi, n)) ** 0.6).astype(np.float32)
    put(s, t, 0.22 + rng.random() * 0.12, -0.1)
    t += seg + (0.012 if rng.random() > 0.15 else 0.09)
put(hp(noise(0.06), 3000) * env(int(0.06 * SR), 0.001, 0.015), C['chalk_end'] + 0.02, 0.4, -0.1)   # titik terakhir

# --- sepatu berputar
put(S(bp(noise(0.16), 2500, 6000) * np.sin(np.linspace(0, np.pi, int(0.16 * SR))) ** 2 * 0.25, sweep(1400, 1900, 0.16) * 0.03), C['turn'] + 0.05, 0.5, 0.1)

# --- kaget: dentuman + stinger
hit = S(sweep(95, 40, 0.7) * env(int(0.7 * SR), 0.003, 0.22), lp(noise(0.5), 600) * env(int(0.5 * SR), 0.002, 0.1) * 0.6)
put(hit, C['shock'], 0.95)
put(sweep(1500, 700, 0.45, 'saw') * env(int(0.45 * SR), 0.005, 0.2) * 0.22, C['shock'], 0.5)
put(bp(noise(0.4), 800, 5000) * env(int(0.4 * SR), 0.002, 0.06) * 0.35, C['shock'] - 0.02, 0.6)

# --- keringat menetes
for dt, f in ((0, 1900), (0.55, 1700), (1.0, 1500)):
    put(sweep(f, f * 0.5, 0.09) * env(int(0.09 * SR), 0.001, 0.03) * 0.8, C['drip'] + dt, 0.3, -0.05)
    put(sweep(f * 1.5, f * 0.75, 0.05) * env(int(0.05 * SR), 0.001, 0.015) * 0.25, C['drip'] + dt + 0.03, 0.2)

# --- kamera menyapu ke Dito
sw = int(0.4 * SR); whoosh = bp(noise(0.4), 400, 6000) * (np.sin(np.linspace(0, np.pi, sw)) ** 2).astype(np.float32)
put(whoosh, C['whoosh'] - 0.04, 0.5, 0.0)
put(sweep(300, 1100, 0.3) * np.sin(np.linspace(0, np.pi, int(0.3 * SR))) * 0.06, C['whoosh'] - 0.02, 0.4)

# --- Dito menelan ludah, lalu dentuman kedua
put(S(sweep(260, 90, 0.2) * env(int(0.2 * SR), 0.01, 0.09) * 0.7, lp(noise(0.12), 500) * env(int(0.12 * SR), 0.01, 0.04) * 0.4), C['gulp'] + 0.45, 0.6)
put(S(sweep(85, 38, 0.6) * env(int(0.6 * SR), 0.003, 0.2) * 0.85, bp(noise(0.3), 600, 4000) * env(int(0.3 * SR), 0.002, 0.05) * 0.25), C['gulp'], 0.8)

# --- satu per satu murid ambruk
for i in range(8):
    tt0 = C['slump'] + 0.1 + i * C['slump_step'] * 0.9 + 0.25
    put(S(sweep(120, 55, 0.18) * env(int(0.18 * SR), 0.003, 0.06) * 0.6, lp(noise(0.1), 500) * env(int(0.1 * SR), 0.002, 0.03) * 0.4), tt0, 0.55, np.linspace(-0.7, 0.7, 8)[i])

# --- trombon sedih (wah wah wah waaah)
notes = ((13.9, 233, 0.34), (14.25, 220, 0.34), (14.6, 208, 0.34))
for t0, f0, d0 in notes:
    n = sweep(f0 * 1.04, f0, d0, 'saw') * env(int(d0 * SR), 0.03, 0.4)
    put(lp(n, 1100) * 0.11, t0, 1.0, 0.0)
fin = sweep(196, 150, 0.9, 'saw') * (1 + 0.12 * np.sin(2 * np.pi * 5.5 * tt(0.9))) * env(int(0.9 * SR), 0.04, 0.6)
put(lp(fin, 900) * 0.11, 14.95 - 0.0, 1.0, 0.0)

# --- mix, limiter lembut
m = max(np.abs(L).max(), np.abs(R).max(), 1e-6)
out = np.stack([np.tanh(L / m * 1.6) * 0.62, np.tanh(R / m * 1.6) * 0.62], 1)
os.makedirs(os.path.dirname(os.path.abspath(sys.argv[1])), exist_ok=True)
wavfile.write(sys.argv[1], SR, (out * 32767).astype(np.int16))
print('wrote', sys.argv[1], '%.1fs' % DUR)
