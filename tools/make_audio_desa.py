#!/usr/bin/env python3
"""Audio "Bola Masuk Sumur" (15 dtk): SFX prosedural + musik pluck pentatonik hangat. python3 tools/make_audio_desa.py out.wav"""
import json, os, sys
import numpy as np
from scipy.signal import butter, lfilter
from scipy.io import wavfile
SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, '..', 'engine', 'film', 'desa-timeline.json'))); C = TL['cues']; DUR = TL['duration']; N = int(DUR * SR)
rng = np.random.default_rng(15)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2):
    b, a = butter(order, f, kind, fs=SR); return lfilter(b, a, x).astype(np.float32)
bp = lambda x, lo, hi: filt(x, 'band', [lo, hi]); lp = lambda x, f: filt(x, 'low', f); hp = lambda x, f: filt(x, 'high', f)
def env(n, a, d): t = np.arange(n) / SR; return (np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4))).astype(np.float32)
def sweep(f0, f1, d):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR).astype(np.float32)
L = np.zeros(N, np.float32); R = np.zeros(N, np.float32)
def put(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[:N - i] * g; L[i:i + len(x)] += x * (1 - max(0, pan)); R[i:i + len(x)] += x * (1 + min(0, pan))
def pluck(f, d=0.5, g=0.3):
    t = tt(d); x = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t / (d * 0.28)) * np.minimum(1, t / 0.004); return (x * g).astype(np.float32)
# musik: marimba/ukulele pentatonik riang, 120 bpm
sc = [392, 440, 523, 587, 659, 784, 880]
mel = [0, 2, 4, 2, 3, 2, 1, 0, 2, 4, 5, 4, 3, 2, 1, 2]
for i in range(int(DUR * 4)):
    t = i * 0.25
    if C['groan'] - 0.1 <= t: continue
    n = mel[i % 16]; put(pluck(sc[n] * (1 if t < 9 else 1.0), 0.45, 0.16), t, 1.0, -0.2 + 0.4 * (i % 2))
    if i % 4 == 0: put(pluck(sc[[0, 2, 1, 0][(i // 4) % 4]] / 2, 0.8, 0.2), t, 1.0)
for i in range(int(DUR * 2)):
    put(lp(noise(0.05), 3000) * env(int(0.05 * SR), 0.001, 0.012) * 0.1, i * 0.5 + 0.25, 1.0)    # shaker
def whoosh(t0, d, g=0.5):
    x = bp(noise(d), 500, 6500) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 2; put(x * 0.6, t0 - d * 0.5, g)
# kamera whip
for t0, d in ((0.3, 0.9), (2.3, 0.45), (3.45, 0.3), (5.1, 0.35), (9.0, 0.4), (11.8, 0.35), (13.35, 0.35), (13.5, 0.28), (14.4, 0.3)): whoosh(t0, d, 0.5)
# bola: pantulan, tendangan, plop, tangkap
for t0 in np.arange(0.25, 2.3, 0.8): put(sweep(210, 110, 0.12) * env(int(0.12 * SR), 0.002, 0.04) * 0.6, t0 + 0.4, 0.8)
for t0 in (C['kick'], C['kick2']):
    put(sweep(180, 70, 0.2) * env(int(0.2 * SR), 0.001, 0.05), t0, 1.0); put(hp(noise(0.08), 2000) * env(int(0.08 * SR), 0.001, 0.02) * 0.4, t0, 1.0)
for t0 in (C['plop1'], C['plop2']):
    put(sweep(520, 160, 0.35) * env(int(0.35 * SR), 0.003, 0.09) * 0.7, t0, 1.0); put(bp(noise(0.6), 300, 2500) * env(int(0.6 * SR), 0.004, 0.14) * 0.45, t0, 1.0)
    put(lp(noise(1.2), 900) * env(int(1.2 * SR), 0.02, 0.4) * 0.12, t0 + 0.2, 1.0)   # gema sumur
# kaget (kid) + stinger
put(sweep(300, 900, 0.18) * env(int(0.18 * SR), 0.002, 0.08) * 0.35, 3.5, 1.0); put(sweep(900, 700, 0.25) * env(int(0.25 * SR), 0.003, 0.1) * 0.25, 3.65, 1.0)
# langkah: tiap orang masuk
def steps(t0, t1, per=0.22, g=0.35):
    t = t0
    while t < t1: put(lp(noise(0.06), 900) * env(int(0.06 * SR), 0.001, 0.016), t, g, rng.random() - 0.5); t += per
steps(C['kid_run'], C['gather'] - 0.5, 0.17, 0.4); steps(C['tani_in'], C['gather'], 0.3, 0.32); steps(C['ibu_in'], C['gather'], 0.3, 0.3); steps(C['kakek_in'], C['gather'] + 0.4, 0.4, 0.22)
# timba: tali berderit turun, naik
t = C['bucket_down']
while t < C['bucket_low']: put(bp(noise(0.09), 1200, 3200) * np.sin(np.linspace(0, np.pi, int(0.09 * SR))) * 0.2, t, 0.8); t += 0.1
put(sweep(250, 140, 0.2) * env(int(0.2 * SR), 0.002, 0.07) * 0.5, C['bucket_low'], 1.0)
t = C['bucket_up']
while t < C['pop']: put(bp(noise(0.08), 900, 2600) * np.sin(np.linspace(0, np.pi, int(0.08 * SR))) * 0.22, t, 0.8); t += 0.085
# hoe menyodok
for t0 in np.arange(C['poke0'], C['over'] - 0.3, 0.97): put(sweep(500, 300, 0.1) * env(int(0.1 * SR), 0.002, 0.03) * 0.4, t0 + 0.25, 0.7)
# oops (Tani kehilangan keseimbangan)
put(sweep(900, 250, 0.7) * env(int(0.7 * SR), 0.005, 0.5) * 0.28, C['over'], 1.0)
# dapat: pop + sorak + ting
put(sweep(300, 1100, 0.15) * env(int(0.15 * SR), 0.002, 0.07) * 0.5, C['pop'], 1.0)
for k, f in enumerate((784, 988, 1175, 1568)): put(pluck(f, 0.6, 0.28), C['catch'] + k * 0.07, 1.0)
for t0 in (C['catch'], C['catch'] + 0.15): put(bp(noise(0.7), 700, 3200) * np.sin(np.linspace(0, np.pi, int(0.7 * SR))) * 0.3, t0, 0.8, rng.random() - 0.5)
# lagi?!: trombon sedih
for k, f in enumerate((294, 277, 262, 233)):
    d = 0.42; tn = tt(d); x = (np.sin(2 * np.pi * f * tn * (1 - 0.02 * tn / d)) + 0.5 * np.sin(4 * np.pi * f * tn)) * np.minimum(1, tn / 0.03) * np.exp(-tn / 0.5) * 0.25; put(lp(x.astype(np.float32), 1800), C['groan'] + k * 0.38, 1.0)
# mix
m = np.max(np.abs(np.stack([L, R]))) + 1e-6; g = 0.9 / m
fi = np.clip(np.arange(N) / SR / 0.2, 0, 1); fo = np.clip((DUR - np.arange(N) / SR) / 0.4, 0, 1)
out = np.stack([L * g * fi * fo, R * g * fi * fo], 1)
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'desa.wav', SR, (np.clip(out, -1, 1) * 32767).astype(np.int16)); print('wrote', DUR)
