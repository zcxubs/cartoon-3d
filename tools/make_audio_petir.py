#!/usr/bin/env python3
"""Audio "Petir di Lapangan Upacara": suara ElevenLabs (Fahri cowok, Vey cewek) + SFX prosedural, mengikuti
engine/film/petir-timeline.json (dibuat oleh tools/build_ulangan_long.py). SFX otomatis menurun saat ada yang bicara.

    python3 tools/make_audio_petir.py out/audio-long.wav
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.join(HERE, '..', 'engine', 'film')
TL = json.load(open(os.path.join(FILM, 'petir-timeline.json')))
C, DUR = TL['cues'], TL['duration']
N = int(DUR * SR)
rng = np.random.default_rng(44)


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
    for x in xs: o[:len(x)] += x
    return o
def sweep(f0, f1, d, wave='sine'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return (2 * ((ph / (2 * np.pi)) % 1) - 1).astype(np.float32) if wave == 'saw' else np.sin(ph).astype(np.float32)


# ---------- suara ----------
def decode(name):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', os.path.join(FILM, 'petir-audio', name + '.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'])
    return np.frombuffer(raw, np.float32).copy()
def level(x, target=0.11):                      # samakan kenyaringan tiap suara (RMS bagian yang bersuara)
    act = x[np.abs(x) > 0.02 * max(np.abs(x).max(), 1e-6)]
    return x * (target / max(np.sqrt((act ** 2).mean()), 1e-6))
SRC = {'fahri': level(decode('fahri')), 'vey': level(decode('vey'), 0.12)}
voice = np.zeros(N, np.float32)
for seg in TL['audio']:
    x = SRC[seg['src']][int(seg['src0'] * SR):int(seg['src1'] * SR)].copy()
    f = int(0.006 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)     # fade pendek agar tidak klik di titik potong
    i = int(seg['at'] * SR); n = min(len(x), N - i); voice[i:i + n] += x[:n]

L = np.zeros(N, np.float32); R = np.zeros(N, np.float32)
def put(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i + len(x) <= 0: return
    j0, j1 = max(0, -i), min(len(x), N - i); s = x[j0:j1] * g
    L[i + j0:i + j1] += s * np.sqrt((1 - pan) / 2) * 1.41; R[i + j0:i + j1] += s * np.sqrt((1 + pan) / 2) * 1.41

# ---------- SFX ----------
SN = TL['sent']; Tt = lambda i: SN[i]['t0']; Ee = lambda i: SN[i]['t1']
a = np.arange(N) / SR
def ramp(t0, t1, v0, v1):
    return np.clip(v0 + (v1 - v0) * (a - t0) / max(t1 - t0, 1e-3), min(v0, v1), max(v0, v1)).astype(np.float32)
quiet = np.ones(N, np.float32)                                   # hening total saat "Lalu, hening" sampai petir menyambar
h0, h1 = C['hush'], C['strike'] - 0.05
quiet *= (1 - np.clip((a - h0) / 0.35, 0, 1) * (a < h1)).astype(np.float32) + (a >= h1) * 1.0
# angin + dengung dunia luar
wind = bp(noise(DUR), 150, 900) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.17 * a + 1)) * 0.05 * ramp(0, C['drizzle'], 0.35, 1.0) * quiet
birds = np.zeros(N, np.float32)
t = 0.6
while t < Tt(6) - 0.5:                                          # jangkrik / serangga panas
    d = 0.5; x = bp(noise(d), 4200, 6500) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * tt(d))) * np.sin(np.linspace(0, np.pi, int(d * SR))); put_i = int(t * SR); birds[put_i:put_i + len(x)] += x[:N - put_i] * 0.02; t += 0.6 + rng.random() * 0.8
L += wind + birds; R += wind + birds
mur = bp(noise(DUR), 250, 1800) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.3 * a)) ** 2 * 0.02 * ramp(0, 1, 1, 1) * (a < Tt(6)).astype(np.float32); L += mur; R += mur
# hujan
rn = hp(lp(noise(DUR), 9000), 1800) * 0.075
rain = rn * (ramp(C['drizzle'], C['drizzle'] + 4, 0.08, 0.55) * (a < C['hush']) + 0.0) * quiet
heavy = rn * 1.8 * ramp(C['strike'], C['strike'] + 2.5, 0.0, 1.0) * (a >= C['strike'])
L += rain + heavy; R += np.roll(rain + heavy, 977)

def thunder(t0, g, d):
    n = int(d * SR); rum = lp(noise(d), 160, 3) * np.exp(-tt(d) / (d * 0.33)) * np.minimum(1, tt(d) / 0.25)
    mid = bp(noise(d), 200, 900) * np.exp(-tt(d) / (d * 0.18)) * np.minimum(1, tt(d) / 0.12) * 0.5
    sub = sweep(60, 28, d) * np.exp(-tt(d) / (d * 0.4)) * 0.8
    put(S(rum * 2.0, mid, sub), t0, g, 0.0)
def crackle(t0, g=0.6):
    put(S(hp(noise(0.12), 2500) * env(int(0.12 * SR), 0.001, 0.03), bp(noise(0.3), 800, 4000) * env(int(0.3 * SR), 0.002, 0.08) * 0.5), t0, g)
for f in (C['flash1'], C['flash2'], C['flash3']): crackle(f, 0.5)
thunder(C['thunder1'], 0.5, 3.0); thunder(C['thunder2'], 0.7, 3.6); thunder(C['thunder3'], 1.15, 4.6)
# detik hitungan (tik) & kartu level
for i in (8, 13, 17):
    for w in TL['count'][str(i)]:
        put(S(sweep(1800, 1200, 0.05) * env(int(0.05 * SR), 0.001, 0.012) * 0.5, bp(noise(0.03), 3000, 7000) * env(int(0.03 * SR), 0.001, 0.008) * 0.2), w, 0.55, 0.2)
for i, notes in ((10, [660, 880]), (14, [740, 740]), (19, [880, 880, 880])):
    for k, f in enumerate(notes):
        d = 0.16; put(sweep(f, f, d) * env(int(d * SR), 0.004, 0.06) * 0.22, Tt(i) + k * 0.17, 0.6)
# bendera naik: tali berdecit
t = Tt(22)
while t < Tt(26):
    put(bp(noise(0.12), 900, 2600) * np.sin(np.linspace(0, np.pi, int(0.12 * SR))) * 0.1, t, 0.5, -0.2); t += 0.62
# kartu "21 hari"
put(S(sweep(130, 60, 0.3) * env(int(0.3 * SR), 0.003, 0.12) * 0.7, bp(noise(0.25), 400, 3000) * env(int(0.25 * SR), 0.002, 0.05) * 0.4), Tt(23), 0.7)
# dengung aneh + listrik statis rambut
hm = (np.sin(2 * np.pi * 118 * a) + 0.5 * np.sin(2 * np.pi * 236 * a) + 0.25 * np.sin(2 * np.pi * 3100 * a * (1 + 0.04 * np.sin(2 * np.pi * 0.7 * a)))).astype(np.float32)
hm *= 0.045 * ramp(C['hum'], C['strike'] - 0.1, 0.0, 1.0) * ((a >= C['hum']) & (a < C['strike'] - 0.05))
L += hm; R += hm
t = C['hair0']
while t < C['strike'] - 0.3:
    put(hp(noise(0.02), 4000) * env(int(0.02 * SR), 0.0005, 0.004), t, 0.5 * (0.4 + 0.6 * (t - C['hair0']) / (C['strike'] - C['hair0'])), rng.random() - 0.5); t += 0.05 + rng.random() * 0.12
# pucat: sting turun
put(lp(sweep(520, 130, 0.9, 'saw') * env(int(0.9 * SR), 0.02, 0.5), 1200) * 0.12, C['pale'], 0.7)
# infografis: whoosh masuk/keluar + ting tiap objek
put(bp(noise(0.5), 400, 6000) * np.sin(np.linspace(0, np.pi, int(0.5 * SR))) ** 2 * 0.35, Tt(39) - 0.1, 0.7)
for i in (40, 41, 42, 43, 44): put(sweep(1500, 2000, 0.12) * env(int(0.12 * SR), 0.002, 0.05) * 0.2, Tt(i), 0.6)
put(bp(noise(0.4), 400, 6000) * np.sin(np.linspace(0, np.pi, int(0.4 * SR))) ** 2 * 0.3, Ee(44) - 0.1, 0.7)
# lari beramai-ramai
def stampede(t0, t1):
    t = t0
    while t < t1:
        for pan in (-0.5, 0.0, 0.5, 0.2):
            put(S(lp(noise(0.1), 800) * env(int(0.1 * SR), 0.002, 0.03), sweep(100, 55, 0.1) * 0.5), t + rng.random() * 0.1, 0.22, pan)
        t += 0.17
stampede(C['pull'] + 0.3, C['strike'] - 0.4)
put(bp(noise(0.3), 500, 4000) * np.sin(np.linspace(0, np.pi, int(0.3 * SR))) ** 2 * 0.3, C['pull'], 0.6)
# sambaran
st = C['strike']
put(S(hp(noise(0.5), 1500) * env(int(0.5 * SR), 0.0005, 0.12), bp(noise(0.9), 200, 5000) * env(int(0.9 * SR), 0.001, 0.2) * 0.8, sweep(90, 30, 1.2) * env(int(1.2 * SR), 0.002, 0.4)), st, 1.3)
thunder(st + 0.05, 1.5, 5.5)
put(sweep(5200, 5200, 2.2) * env(int(2.2 * SR), 0.01, 0.9) * 0.04, st + 0.1, 0.5)                # denging di telinga
# desis asap + kartu tips
put(hp(noise(2.0), 3000) * np.sin(np.linspace(0, np.pi, int(2.0 * SR))) * 0.05, st + 0.4, 0.4)
for i, f in ((53, 880), (54, 988), (55, 440), (56, 440), (57, 784)):
    put(sweep(f, f * (0.7 if f == 440 else 1.25), 0.22) * env(int(0.22 * SR), 0.004, 0.09) * 0.22, Tt(i), 0.6)
thunder(C['last_flash'] + 0.15, 0.55, 4.0); crackle(C['last_flash'], 0.45)
put(lp(noise(3), 300) * np.minimum(1, tt(3) / 1.0) * np.exp(-tt(3) / 1.2) * 0.1, C['end'] - 3.0, 0.5)

# ---------- mix: SFX menurun saat ada suara ----------
vm = np.sqrt(np.convolve(voice ** 2, np.ones(int(0.05 * SR)) / int(0.05 * SR), 'same')); duck = np.clip(vm / 0.08, 0, 1)
duck = np.convolve(duck, np.ones(int(0.12 * SR)) / int(0.12 * SR), 'same'); g = 1 - 0.55 * duck
sfx_l, sfx_r = L * g, R * g
sfx_peak = max(np.abs(sfx_l).max(), np.abs(sfx_r).max(), 1e-6)
sfx_l, sfx_r = np.tanh(sfx_l / sfx_peak * 1.5) * 0.5, np.tanh(sfx_r / sfx_peak * 1.5) * 0.5
vp = max(np.abs(voice).max(), 1e-6); v = voice / vp * 0.85
out = np.stack([v + sfx_l, v + sfx_r], 1); out /= max(np.abs(out).max() / 0.95, 1.0)
os.makedirs(os.path.dirname(os.path.abspath(sys.argv[1])), exist_ok=True)
wavfile.write(sys.argv[1], SR, (out * 32767).astype(np.int16))
print('wrote', sys.argv[1], '%.1fs' % DUR)
