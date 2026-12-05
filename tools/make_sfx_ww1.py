#!/usr/bin/env python3
"""Subtle sound design for the WWI short, synthesised from code (no samples). Reads film/ww1-cues.json and the same scene/card times as engine/ww1.js.
    python3 tools/make_sfx_ww1.py engine/film/ww1-cues.json engine/film/ww1-timeline.json out/sfx-ww1.wav
"""
import json, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

cues = json.load(open(sys.argv[1])); tl = json.load(open(sys.argv[2])); out = sys.argv[3]
SR = 44100; DUR = tl['duration']; N = int(DUR * SR) + SR
mix = np.zeros(N); rng = np.random.default_rng(7)
T = lambda x: int(x * SR)

def add(t, sig, g=1.0):
    i = T(t)
    if i >= N: return
    sig = sig[:N - i]; mix[i:i + len(sig)] += sig * g

def S(*a):
    m = max(len(x) for x in a); o = np.zeros(m)
    for x in a: o[:len(x)] += x
    return o

def noise(d): return rng.standard_normal(int(d * SR))
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / d)
def tone(f0, f1, d, a=0.003, dec=0.15):
    n = int(d * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, a, dec)

def whoosh(t, d=0.5, g=0.5, up=True):
    n = int(d * SR); x = noise(d); k = np.linspace(0, 1, n); c = (400 + 3000 * (k if up else 1 - k)) / (SR / 2)
    y = np.zeros(n); blk = 256
    for i in range(0, n, blk):
        f = float(np.clip(c[i], 0.01, 0.95)); y[i:i + blk] = signal.sosfilt(signal.butter(2, f, 'low', output='sos'), x[i:i + blk])
    add(t, y * np.sin(np.pi * k) ** 1.5 * g)

def shot(t, g=1.0):
    n = int(1.6 * SR); x = noise(1.6)
    crack = hp(x, 1500) * env(n, 0.001, 0.035)
    thump = tone(160, 45, 0.5, 0.001, 0.12)
    tail = lp(x, 900) * env(n, 0.004, 0.45) * 0.35
    echo = np.zeros(n); echo[T(0.11):] = (lp(x, 1500) * env(n, 0.002, 0.3))[:n - T(0.11)] * 0.2
    add(t, S(crack * 0.9, thump * 0.9, tail, echo) * g)

def boom(t, g=1.0, d=1.8):
    n = int(d * SR); x = noise(d)
    add(t, S(tone(110, 32, d, 0.002, 0.45) * 1.2, lp(x, 500) * env(n, 0.003, 0.5) * 0.9, hp(x, 2500) * env(n, 0.001, 0.05) * 0.4) * g)

def click(t, g=0.5, f=1800):
    n = int(0.05 * SR); x = bp(noise(0.05), f * 0.7, f * 1.4) * env(n, 0.0005, 0.01); add(t, S(x * g, tone(f * 0.6, f * 0.3, 0.05, 0.0005, 0.012) * g * 0.6))

def pop(t, g=0.25, f=720): add(t, tone(f, f * 1.9, 0.13, 0.002, 0.05) * g)

def knock(t, g=0.8):
    add(t, S(tone(210, 90, 0.18, 0.001, 0.05), bp(noise(0.12), 700, 2500) * env(int(0.12 * SR), 0.0005, 0.02) * 0.6) * g)

def bed(t0, t1, lo, hi, g, wob=0.3):
    d = t1 - t0; n = int(d * SR); x = bp(noise(d), lo, hi); tt = np.arange(n) / SR
    m = 1 + wob * np.sin(2 * np.pi * 0.23 * tt + rng.uniform(0, 6)) * np.sin(2 * np.pi * 0.07 * tt + 1)
    fade = np.minimum(1, np.minimum(tt / 0.6, (d - tt) / 0.6)); add(t0, x * m * fade, g)

def rumble(t, d=2.0, g=1.0):
    n = int(d * SR); x = lp(noise(d), 260, 3) * env(n, 0.05, d * 0.35); add(t, x * 3 * g)

def crash(t, g=1.0):
    n = int(1.4 * SR); x = noise(1.4)
    add(t, S(lp(x, 700) * env(n, 0.002, 0.35) * 0.9, bp(x, 1200, 5000) * env(n, 0.001, 0.12) * 0.5, tone(90, 40, 0.6, 0.001, 0.2) * 0.8) * g)

# ---- ambience
bed(0.0, 5.7, 250, 1400, 0.05)               # street crowd
bed(5.6, 10.6, 120, 700, 0.06, 0.6)          # cemetery wind
bed(44.9, 54.8, 250, 1400, 0.05)
bed(84.8, 91.2, 2500, 9000, 0.035, 0.1)      # rain
bed(84.8, 91.2, 60, 220, 0.12, 0.7)          # distant guns
bed(91.1, 98.4, 200, 900, 0.025)             # forest
bed(103.7, DUR, 150, 700, 0.03, 0.5)

# ---- scene cuts: soft whooshes
for t in [5.65, 10.55, 19.0, 22.05, 24.95, 27.8, 31.7, 44.9, 54.75, 62.05, 78.4, 84.8, 91.1, 98.35, 103.7]: whoosh(t - 0.18, 0.4, 0.22)

# ---- title cards: soft pop
for t in [0.0, 3.5, 10.7, 12.8, 15.2, 19.2, 22.3, 25.2, 28.0, 31.9, 34.1, 37.5, 41.5, 54.9, 59.2, 62.2, 66.6, 71.0, 75.8, 78.6, 81.3, 85.0, 91.2, 98.5, 103.8]: pop(t + 0.02, 0.2)

# ---- story
for k in ('bang1', 'bang2'): shot(cues[k], 0.9)
for t in [cues['bang1'] + 0.15, cues['bang2'] + 0.15]: add(t, bp(noise(0.5), 500, 1800) * env(int(0.5 * SR), 0.05, 0.2), 0.12)   # crowd gasp
pop(13.4, 0.35, 520)                                                       # marker on Sarajevo
for k in range(6):
    t = 25.4 + k * 0.38; knock(t, 0.35)                                    # crates stacking
for t in np.arange(25.3, 27.7, 0.5): add(t, lp(noise(0.12), 400) * env(int(0.12 * SR), 0.003, 0.05), 0.5)   # marching
for t in [35.4, 36.0, 36.8, 38.7, 39.1, 40.7]: pop(t, 0.3, 480)
add(55.4, bp(noise(1.2), 300, 2000) * np.linspace(0, 1, int(1.2 * SR)) * 0.3, 0.2)
boom(59.3, 0.7)
add(cues['dominoPush'] - 0.05, tone(300, 120, 0.12, 0.002, 0.05) * 0.4)
for i, t in enumerate([cues['dominoPush']] + cues['dominoes']):
    knock(t + 0.55, 0.9); click(t + 0.6, 0.5, 1500 + 150 * i)
for t in [79.0, 80.0]: pop(t, 0.2, 380)
pop(81.4, 0.3, 560)
for t in cues['explosions']: boom(t, 0.8)
for i, t in enumerate(cues['explosions']): rumble(t + 0.1, 1.5, 0.35)
t = cues['sign']; n = int(1.8 * SR); add(t, bp(noise(1.8), 2500, 7000) * (0.5 + 0.5 * np.sin(np.linspace(0, 40, n))) ** 2 * np.hanning(n), 0.1)
for t in [97.55, 97.8]: add(t, bp(noise(1.0), 400, 2500) * env(int(1.0 * SR), 0.1, 0.5), 0.14)   # relieved cheer
for t in cues['empires']: crash(t, 0.8)
t = cues['bullet']; add(t, S(tone(2400, 1800, 0.9, 0.001, 0.3) * 0.5, tone(3600, 3000, 0.6, 0.001, 0.2) * 0.2)); knock(t - 0.05, 0.4)
add(cues['wobble'], lp(noise(1.6), 300) * np.hanning(int(1.6 * SR)), 0.5)

mix = np.tanh(mix * 0.9 / max(1e-6, np.percentile(np.abs(mix), 99.7)) * 0.7)   # gentle limiter, quiet
wavfile.write(out, SR, (mix[:int(DUR * SR)] * 0.55 * 32767).astype(np.int16)); print('sfx ->', out, f'{DUR:.1f}s')
