#!/usr/bin/env python3
"""Audio "Ulangan Mendadak (panjang)": suara ElevenLabs (Finn cowok, Irma cewek) + SFX prosedural, mengikuti
engine/film/ulangan-long-timeline.json (dibuat oleh tools/build_ulangan_long.py). SFX otomatis menurun saat ada yang bicara.

    python3 tools/make_audio_ulangan_long.py out/audio-long.wav
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.join(HERE, '..', 'engine', 'film')
TL = json.load(open(os.path.join(FILM, 'ulangan-long-timeline.json')))
C, DUR = TL['cues'], TL['duration']
N = int(DUR * SR)
rng = np.random.default_rng(33)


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
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', os.path.join(FILM, 'ulangan-audio', name + '.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'])
    return np.frombuffer(raw, np.float32).copy()
def level(x, target=0.11):                      # samakan kenyaringan tiap suara (RMS bagian yang bersuara)
    act = x[np.abs(x) > 0.02 * max(np.abs(x).max(), 1e-6)]
    return x * (target / max(np.sqrt((act ** 2).mean()), 1e-6))
SRC = {'finn': level(decode('finn')), 'irma': level(decode('irma'), 0.12)}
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
a = np.arange(N) / SR
room = lp(noise(DUR), 400) * 0.012
chat = bp(noise(DUR), 300, 2200) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.1 * a)) ** 2 * 0.045 * np.clip((C['alert'] - 0.2 - a) / 0.6, 0, 1)
L += room + chat; R += room + chat
t = 0.9                                                    # dengkur Anto (pelan) sebelum pintu terbuka
while t < C['alert'] - 0.2:
    d = 0.9; sn = lp(noise(d), 260) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 2 * (0.7 + 0.3 * np.sin(tt(d) * 40)); put(sn.astype(np.float32), t, 0.18, 0.15); t += 2.1
put(bp(noise(0.25), 500, 3000) * env(int(0.25 * SR), 0.02, 0.08), C['alert'] + 0.02, 0.5, 0.0)
creak = bp(sweep(180, 420, 0.7, 'saw') * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * tt(0.7))) + noise(0.7) * 0.15, 400, 1800) * env(int(0.7 * SR), 0.05, 0.5)
put(creak, C['door_open'], 0.4, 0.5)
put(S(lp(noise(0.08), 900) * env(int(0.08 * SR), 0.001, 0.02), sweep(120, 60, 0.08) * 0.6), C['door_open'] - 0.03, 0.5, 0.5)

def steps(t0, t1, period, pan0, pan1, g0=0.15):
    t, k = t0, 0
    while t < t1:
        near = np.clip(g0 + (t - t0) / max(t1 - t0, 1e-3) * (1 - g0), g0, 1.0)
        thud = S(lp(noise(0.12), 700) * env(int(0.12 * SR), 0.002, 0.03), sweep(110, 55, 0.12) * env(int(0.12 * SR), 0.002, 0.04) * 0.7)
        tap = hp(noise(0.03), 2500) * env(int(0.03 * SR), 0.001, 0.008) * 0.25
        pan = pan0 + (pan1 - pan0) * (t - t0) / max(t1 - t0, 1e-3)
        put(thud, t, 0.5 * near * (1.0 if k % 2 else 0.85), pan); put(tap, t, 0.6 * near, pan); t += period; k += 1
steps(C['walk0'] + 0.3, C['walk1'], 0.43, 0.6, -0.2)                       # masuk kelas
steps(C['to_board0'], C['chalk_start'], 0.32, -0.1, -0.3, 0.6)             # ke papan tulis
t = C['chalk_start']
while t < C['chalk_end']:                                                  # kapur
    seg = 0.05 + rng.random() * 0.09; n = int(seg * SR)
    put(hp(bp(noise(seg), 1800, 7000), 1500) * (np.sin(np.linspace(0, np.pi, n)) ** 0.6).astype(np.float32), t, 0.22 + rng.random() * 0.12, -0.1)
    t += seg + (0.012 if rng.random() > 0.15 else 0.09)
put(hp(noise(0.06), 3000) * env(int(0.06 * SR), 0.001, 0.015), C['chalk_end'] + 0.02, 0.4, -0.1)
put(S(bp(noise(0.16), 2500, 6000) * np.sin(np.linspace(0, np.pi, int(0.16 * SR))) ** 2 * 0.25, sweep(1400, 1900, 0.16) * 0.03), C['turn2'] + 0.05, 0.5, 0.1)

def hit(t0, g=0.95):
    put(S(sweep(95, 40, 0.7) * env(int(0.7 * SR), 0.003, 0.22), lp(noise(0.5), 600) * env(int(0.5 * SR), 0.002, 0.1) * 0.6), t0, g)
    put(sweep(1500, 700, 0.45, 'saw') * env(int(0.45 * SR), 0.005, 0.2) * 0.22, t0, 0.5)
    put(bp(noise(0.4), 800, 5000) * env(int(0.4 * SR), 0.002, 0.06) * 0.35, t0 - 0.02, 0.6)
hit(C['ulangan'] - 0.02, 0.8)                                               # kata "Ulangan" di papan
hit(C['shock'], 0.95)                                                       # Raka pucat
for dt, f in ((0, 1900), (0.6, 1700), (1.1, 1500), (1.7, 1800)):            # keringat menetes
    put(sweep(f, f * 0.5, 0.09) * env(int(0.09 * SR), 0.001, 0.03) * 0.8, C['drip'] + dt, 0.3, -0.05)
    put(sweep(f * 1.5, f * 0.75, 0.05) * env(int(0.05 * SR), 0.001, 0.015) * 0.25, C['drip'] + dt + 0.03, 0.2)
sw = int(0.4 * SR)
put(bp(noise(0.4), 400, 6000) * (np.sin(np.linspace(0, np.pi, sw)) ** 2).astype(np.float32), C['whoosh'] - 0.04, 0.5)
put(sweep(300, 1100, 0.3) * np.sin(np.linspace(0, np.pi, int(0.3 * SR))) * 0.06, C['whoosh'] - 0.02, 0.4)
put(S(sweep(260, 90, 0.2) * env(int(0.2 * SR), 0.01, 0.09) * 0.7, lp(noise(0.12), 500) * env(int(0.12 * SR), 0.01, 0.04) * 0.4), C['gulp'] + 0.4, 0.6)   # menelan ludah
hit(C['gulp'], 0.85)                                                        # dentuman setelah "Aku juga lupa"
order = [0, 1, 2, 3, 4, 5, 6, 7]
for i in range(8):                                                          # murid ambruk satu-satu
    put(S(sweep(120, 55, 0.18) * env(int(0.18 * SR), 0.003, 0.06) * 0.6, lp(noise(0.1), 500) * env(int(0.1 * SR), 0.002, 0.03) * 0.4), C['slump'] + 0.25 + i * C['slump_step'] * 0.9, 0.55, np.linspace(-0.7, 0.7, 8)[i])
t_tb = C['slump'] + 1.1                                                     # trombon sedih
for t0, f0, d0 in ((t_tb, 233, 0.4), (t_tb + 0.42, 220, 0.4), (t_tb + 0.84, 208, 0.4)):
    put(lp(sweep(f0 * 1.04, f0, d0, 'saw') * env(int(d0 * SR), 0.03, 0.4), 1100) * 0.11, t0)
put(lp(sweep(196, 150, 1.0, 'saw') * (1 + 0.12 * np.sin(2 * np.pi * 5.5 * tt(1.0))) * env(int(1.0 * SR), 0.04, 0.6), 900) * 0.11, t_tb + 1.28)
put(sweep(2400, 2400, 0.25) * env(int(0.25 * SR), 0.001, 0.08) * 0.05, C['smirk'], 0.5)   # "ting" kecil saat Bu Ratna menyeringai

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
