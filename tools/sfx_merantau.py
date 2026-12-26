# narasi + suasana & efek suara ringan (sintesis sendiri) -> engine/audio/merantau-mix.mp3
import json, subprocess, numpy as np
SR = 44100
a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','engine/audio/merantau.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout, np.float32)
L = json.load(open('engine/film/merantau-lines.json')); T = [l['t0'] for l in L['lines']]; dur = L['duration'] + 1.8
out = np.zeros(int(dur*SR)+SR, np.float32); out[:len(a)] = a
rng = np.random.default_rng(5)
def put(t, s, g):
    i = int(t*SR); s = s[:len(out)-i]; out[i:i+len(s)] += (s*g).astype(np.float32)
def env(s, f=0.4):
    n = min(int(f*SR), len(s)//2); s = s.copy(); s[:n] *= np.linspace(0,1,n); s[-n:] *= np.linspace(1,0,n); return s
def tone(f0, f1, d, k):
    t = np.arange(int(d*SR))/SR; f = f0*(f1/f0)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k)
def noise(d, k): return np.convolve(rng.standard_normal(int(d*SR)), np.ones(k)/k, 'same')
# musik: akor pad lembut, masuk di bagian sedih
def pad(freqs, d):
    t = np.arange(int(d*SR))/SR; s = sum(np.sin(2*np.pi*f*t) + 0.3*np.sin(2*np.pi*f*2.003*t) for f in freqs)/len(freqs); return env(s, 1.2)
CH = [[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,196,246.9]]
def music(t0, t1, g):
    t, i = t0, 0
    while t < t1 - 1:
        d = min(4.2, t1-t); put(t, pad(CH[i%4], d), g); t += 3.4; i += 1
def piano(t0, t1, g):
    seq = [440,523.3,659.3,523.3,349.2,440,523.3,440,392,493.9,587.3,493.9,329.6,392,493.9,392]
    t, i = t0, 0
    while t < t1:
        put(t, tone(seq[i%16], seq[i%16], 1.3, 3.2), g); t += 0.85; i += 1
music(T[23], T[29], 0.035); music(T[45], T[51], 0.055); piano(T[45], T[51], 0.05)
music(T[62], T[84], 0.05); piano(T[62], T[84], 0.045); music(T[86], dur, 0.04)
# jangkrik dini hari
for t in np.arange(0.2, T[29]-2, 0.9):
    if T[5] <= t < T[13]: continue
    for k in range(3): put(t+k*0.06, tone(4300, 4300, 0.03, 30), 0.012)
# masakan mendesis
put(T[5], env(noise(T[13]-T[5], 3)), 0.02)
# motor
t = np.arange(int((T[29]-T[23])*SR))/SR; put(T[23], env(np.sign(np.sin(2*np.pi*(62+6*np.sin(t*2.1))*t))*0.5 + noise(len(t)/SR, 40)[:len(t)], 0.5), 0.022)
# peluit + kereta
for k in (0, 0.42): put(T[38]+0.25+k, env(tone(2300, 2350, 0.34, 2), 0.03), 0.09)
def clack(t0, t1, g):
    for t in np.arange(t0, t1, 0.72):
        for k in (0, 0.14): put(t+k, tone(120, 70, 0.12, 30) + noise(0.12, 6)*np.exp(-np.arange(int(0.12*SR))/SR*40), g)
    put(t0, env(noise(t1-t0, 60), 1.0), g*0.35)
clack(T[45], T[51], 0.12); clack(T[51], T[62], 0.07); clack(T[69], T[73], 0.04)
# HP getar
for k in (0, 0.45): put(T[72]+k, env(np.sin(2*np.pi*160*np.arange(int(0.3*SR))/SR), 0.02), 0.09)
# hujan + kota
put(T[84], env(noise(dur-T[84], 4), 0.6), 0.05)
for t, f in [(T[84]+0.8, 420), (T[85]+2.0, 510)]: put(t, env(tone(f, f, 0.35, 1), 0.03), 0.04)
put(T[87]+1.6, tone(90, 45, 1.0, 4), 0.35); put(T[88], tone(150, 60, 0.6, 7), 0.35)
for t in [0.15, T[5], T[29], T[84]]: put(t, tone(380, 900, 0.1, 22), 0.1)
out = np.clip(out[:int(dur*SR)], -1, 1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k','engine/audio/merantau-mix.mp3'], input=out.tobytes(), check=True)
print(dur)
