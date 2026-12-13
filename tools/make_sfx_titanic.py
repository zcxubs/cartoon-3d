#!/usr/bin/env python3
"""Sound design for the Titanic short, synthesised from code (no samples). Uses engine/film/titanic-cues.json and the narration timeline.
    python3 tools/make_sfx_titanic.py engine/film/titanic-cues.json engine/film/titanic-timeline.json out/sfx-titanic.wav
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

def horn(t, d=2.4, g=0.8):
    n = int(d * SR); tt = np.arange(n) / SR; vib = 1 + 0.004 * np.sin(2 * np.pi * 5 * tt)
    x = sum(np.sin(2 * np.pi * f * tt * vib) * a for f, a in [(98, 1.0), (147, 0.6), (196, 0.4), (294, 0.15)])
    add(t, lp(x, 900) * np.minimum(1, tt / 0.12) * np.minimum(1, (d - tt) / 0.5) * 0.55, g)

def beep(t, d=0.09, f=820, g=0.35): add(t, np.sin(2 * np.pi * f * np.arange(int(d * SR)) / SR) * np.hanning(int(d * SR)), g)

def groan(t, d=2.6, g=0.9, f0=70, f1=34):
    n = int(d * SR); tt = np.arange(n) / SR; f = f0 * (f1 / f0) ** (tt / d); ph = np.cumsum(f) / SR * 2 * np.pi
    x = (signal.sawtooth(ph) * 0.5 + np.sin(ph * 2.01) * 0.3) * (1 + 0.3 * np.sin(2 * np.pi * 7 * tt)); add(t, lp(x, 400) * np.hanning(n) ** 0.6, g)

def ping(t, f=1800, g=0.35, d=2.2):
    n = int(d * SR); tt = np.arange(n) / SR; add(t, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 2.2), g)

def flare(t, g=0.5):
    d = 1.9; n = int(d * SR); sweep = np.linspace(0, 1, n) ** 0.7
    add(t, bp(noise(d), 1500, 6000) * (1 - sweep) * 0.7 * env(n, 0.05, 1.2), g); add(t + 1.9, bp(noise(0.5), 300, 2500) * env(int(0.5 * SR), 0.003, 0.18), g * 0.9)

# ---- ambience: sea throughout (louder swell), cold wind, deep-sea drone
bed(0.0, 2.7, 200, 1500, 0.07, 0.5); bed(9.8, 16.8, 100, 900, 0.025, 0.4); bed(16.8, 24.6, 200, 1500, 0.07, 0.5)
bed(32.5, 38.0, 150, 1200, 0.06, 0.5); bed(38.0, 41.0, 60, 200, 0.05, 0.3); bed(41.0, 58.6, 150, 1100, 0.06, 0.5); bed(58.6, 67.6, 100, 900, 0.07, 0.6)
bed(67.6, 70.2, 200, 1500, 0.06, 0.5); bed(76.6, DUR, 40, 160, 0.14, 0.6); bed(76.6, DUR, 800, 2500, 0.012, 0.3)
# ---- scene cuts: soft whooshes
for t in [2.65, 9.8, 16.8, 24.6, 32.5, 38.0, 40.95, 45.0, 52.4, 58.6, 67.6, 70.2, 73.3, 76.7]: whoosh(t - 0.15, 0.4, 0.22)
# ---- title cards: soft pop
for t in [0.15, 10.15, 12.85, 17.3, 21.0, 32.7, 36.3, 43.4, 45.05, 47.7, 58.85, 62.2, 67.75, 76.8, 84.55]: pop(t + 0.02, 0.18)
# ---- story
horn(0.0, 2.2, 0.35); horn(cues['horn'], 2.6, 0.9)
for i, t in enumerate(np.arange(3.7, 5.3, 0.11)): click(t, 0.18, 1400 + 40 * i)                                  # timer ticks
pop(7.0, 0.3, 300); boom(9.1, 0.5)
for t in np.arange(13.0, 16.5, 0.35): pop(t, 0.06, 900)                                                         # route dots
for t in [25.75, 26.4]: knock(t, 0.35)
boom(29.6, 0.4); add(30.4, tone(500, 200, 0.4, 0.002, 0.15) * 0.4)                                              # "BUKAN" thud + strike swoosh
for t in cues['telegram']:
    for k, d in enumerate([0.07, 0.07, 0.16, 0.07]): beep(t + 0.05 + sum([0.12, 0.12, 0.12, 0.22][:k]), d)
tc = cues['collision']; add(tc - 0.1, lp(noise(1.2), 500) * np.linspace(0, 1, int(1.2 * SR)) * 0.4, 0.4)
boom(tc, 1.1, 2.4); add(tc, bp(noise(1.6), 300, 3500) * env(int(1.6 * SR), 0.01, 0.6) * (0.6 + 0.4 * np.sin(np.linspace(0, 90, int(1.6 * SR)))), 0.7); rumble(tc + 0.2, 2.8, 0.7)
for i, t in enumerate([tc + 0.4, tc + 0.7, tc + 1.1]): click(t, 0.25, 700 + 100 * i)
for t in cues['flares']: flare(t, 0.35)
for k in range(20): knock(cues['boatStart'] + k * 0.38 + 0.2, 0.18)                                             # davits creaking + boats landing
for k in range(10): add(cues['boatStart'] + k * 0.76, bp(noise(0.5), 900, 2200) * env(int(0.5 * SR), 0.05, 0.2) * np.sin(np.linspace(0, 9, int(0.5 * SR))) ** 2, 0.1)
for t in np.arange(52.6, 55.8, 0.4): pop(t, 0.05, 700)
tf = cues['lightsFlicker']; for_t = cues['lightsOut']
for t in np.arange(tf, for_t, 0.09): click(t, 0.3, 2600)                                                         # lights flickering
boom(for_t, 0.8, 1.2)
groan(cues['sinkStart'] + 0.2, 2.6, 0.5, 60, 38); groan(tf + 0.3, 2.8, 0.9, 80, 36); groan(cues['slide'] - 0.2, 2.2, 1.0, 55, 28)
rumble(cues['slide'], 3.0, 1.1); crash(cues['slide'] + 0.3, 0.7); add(cues['gone'] - 0.2, lp(noise(2.5), 500) * env(int(2.5 * SR), 0.3, 1.0), 0.6)
for t in np.arange(cues['gone'], cues['gone'] + 2.6, 0.18): add(t, bp(noise(0.12), 400, 1500) * env(int(0.12 * SR), 0.003, 0.04), 0.06)   # bubbles
pop(64.4, 0.3, 240); boom(66.4, 0.4)
horn(cues['carpathia'], 2.4, 0.5); pop(70.4, 0.3, 560)
t = cues['survivors']; add(t, bp(noise(1.4), 800, 3500) * np.linspace(0, 1, int(1.4 * SR)) * 0.2, 0.3)
for t in [73.5, 74.1]: knock(t, 0.4)
for t in cues['sonar']: ping(t, 1800, 0.4)
for t in np.arange(77.5, 82.6, 0.35): add(t, bp(noise(0.06), 3000, 6000) * env(int(0.06 * SR), 0.001, 0.015), 0.07)   # depth counter ticks
ping(82.6, 1200, 0.3); add(84.5, tone(110, 440, 3.0, 0.8, 1.2) * 0.4, 0.5); boom(88.3, 0.5, 1.4)

mix = np.tanh(mix * 0.9 / max(1e-6, np.percentile(np.abs(mix), 99.7)) * 0.7)   # gentle limiter
wavfile.write(out, SR, (mix[:int(DUR * SR)] * 0.55 * 32767).astype(np.int16)); print('sfx ->', out, f'{DUR:.1f}s')
