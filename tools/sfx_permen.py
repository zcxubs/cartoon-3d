# narasi + efek suara ringan (sintesis sendiri) -> engine/audio/permen-mix.mp3
import json, subprocess, numpy as np
SR = 44100
a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','engine/audio/permen.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout, np.float32)
L = json.load(open('engine/film/permen-lines.json')); T = [l['t0'] for l in L['lines']]
out = np.zeros(int(L['duration']*SR)+SR, np.float32); out[:len(a)] = a
rng = np.random.default_rng(3)
def put(t, s, g):
    i = int(t*SR); s = s[:len(out)-i]; out[i:i+len(s)] += (s*g).astype(np.float32)
def tone(f0, f1, d, k):
    t = np.arange(int(d*SR))/SR; f = f0*(f1/f0)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k)
def whoosh(d=0.3):
    n = int(d*SR); x = rng.standard_normal(n); x = np.convolve(x, np.ones(24)/24, 'same'); return x*np.sin(np.linspace(0, np.pi, n))**2
tik = tone(1300, 700, 0.09, 40); thud = tone(150, 60, 0.25, 16); ting = tone(1760, 1760, 0.5, 9); pop = tone(380, 900, 0.1, 22)
for t in [T[1]+0.35, T[1]+1.0, T[3]+0.4, T[4]+1.4, T[35], T[37]+0.8, T[37]+1.3]: put(t, tik, 0.16)
for t in [T[2], T[3], T[3]+1.6, T[4], T[13], T[32]]: put(t, pop, 0.14)
for t in [T[11], T[13]]: put(t-0.1, whoosh(), 0.5)
t = T[11]+0.3
while t < T[12]+3.8: put(t, tik, 0.07); t += 0.3125
put(T[17]+0.3, thud, 0.5); put(T[22], thud, 0.25); put(T[19], ting, 0.09); put(T[12]+4.0, ting, 0.1)
for i in range(16): put(T[31]+i*0.22, tik, 0.07)
out = np.clip(out[:int(L['duration']*SR)], -1, 1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k','engine/audio/permen-mix.mp3'], input=out.tobytes(), check=True)
