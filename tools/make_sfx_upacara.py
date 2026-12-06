#!/usr/bin/env python3
"""Subtle sound design for Senin Paling Sial part 1 (Upacara), synthesised from code.
    python3 tools/make_sfx_upacara.py engine/film/upacara-timeline.json out/sfx-upacara.wav
"""
import json, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

tl = json.load(open(sys.argv[1])); out = sys.argv[2]; U = tl['units']; u0 = lambda i: U[i]['t0']; u1 = lambda i: U[i]['t1']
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


def step(t, g=0.4): add(t, S(lp(noise(0.1), 500) * env(int(0.1 * SR), 0.002, 0.04), tone(120, 70, 0.08, 0.001, 0.03) * 0.5) * g)
def bell(t, d=3.0, g=0.5):
    n = int(d * SR); tt = np.arange(n) / SR
    add(t, sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(880, 1), (1320, .5), (2210, .3)]) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * tt))) * np.exp(-tt / 1.2) * g * 0.4)
def clang(t, g=0.7): add(t, S(bp(noise(0.5), 800, 4000) * env(int(0.5 * SR), 0.001, 0.12), tone(520, 480, 0.6, 0.001, 0.25) * 0.4, tone(1310, 1290, 0.5, 0.001, 0.15) * 0.25) * g)
def twang(t, g=0.5): add(t, tone(900, 300, 0.3, 0.001, 0.08) * g)
def thud(t, g=0.8): add(t, S(tone(90, 40, 0.3, 0.001, 0.1), lp(noise(0.2), 300) * env(int(0.2 * SR), 0.001, 0.05)) * g)

# ambience
bed(0.0, u1(7), 250, 1400, 0.05)                       # street
bed(u0(7), u1(57), 250, 1600, 0.04, 0.4)               # field crowd
bed(u0(34), u1(47) - 1.0, 3000, 8000, 0.02, 0.2)       # cicadas / heat hiss
# bell at start, gate clangs
bell(0.5, 3.0, 0.7)
for t in [u0(1) + 1.0, u0(3) + 0.3, u0(4) + 0.6]: clang(t, 0.5)
clang(u1(5) - 0.3, 0.9)
# running footsteps
for t in np.arange(u0(2), u0(5), 0.31): step(t, 0.3)
for t in np.arange(u0(6) + 0.2, u0(6) + 1.6, 0.3): step(t, 0.25)
whoosh(u0(5) + 0.5, 0.5, 0.3)
# cuts
for t in [u0(7), u0(18), u0(26), u0(34), u0(57), u0(59)]: whoosh(t - 0.15, 0.4, 0.2)
# crowd reaction / paper hat
pop(u0(13) + 0.6, 0.3, 600)
# field: footsteps of Raka entering, guru patrol
for t in np.arange(u0(8), u1(8), 0.4): step(t, 0.2)
for t in np.arange(u0(18) + 0.3, u1(18), 0.5): step(t, 0.18)
for t in np.arange(u0(26), u1(26), 0.45): step(t, 0.22)
# flag rope creak + singing bed
add(u0(29) + 0.1, bp(noise(3.0), 600, 1600) * (0.5 + 0.5 * np.sin(np.linspace(0, 60, int(3.0 * SR)))) ** 2 * np.hanning(int(3.0 * SR)), 0.12)
# fall + stretcher
thud(u0(36) + 0.9, 0.9); add(u0(36) + 0.95, bp(noise(0.6), 300, 1500) * env(int(0.6 * SR), 0.05, 0.2), 0.15)
for t in np.arange(u0(37), u0(37) + 2.6, 0.5): step(t, 0.2)
# rubber band + peci hit
twang(U[45]['words'][min(4, len(U[45]['words']) - 1)]['t0'], 0.5)
twang(u0(46) + 0.2, 0.4); knock(u0(46) + 0.9, 0.9); pop(u0(46) + 1.0, 0.3, 300)
# sudden silence: duck ambience by adding nothing; gasp
add(u0(48) - 0.05, bp(noise(0.5), 500, 1800) * env(int(0.5 * SR), 0.05, 0.2), 0.15)
# everyone points: whoosh
whoosh(u0(49) + 0.1, 0.35, 0.25)
# reveal at end
for t in np.arange(u1(58) - 3.0, u1(58), 0.55): step(t, 0.2)
boom(u0(61) + 0.1, 0.9); add(u0(61) + 0.1, tone(1000, 80, 1.4, 0.002, 0.6) * 0.15)

mix = np.tanh(mix * 0.9 / max(1e-6, np.percentile(np.abs(mix), 99.7)) * 0.7)
wavfile.write(out, SR, (mix[:int(DUR * SR)] * 0.55 * 32767).astype(np.int16)); print('sfx ->', out, f'{DUR:.1f}s')
