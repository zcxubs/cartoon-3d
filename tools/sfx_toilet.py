# narasi + efek suara ringan (sintesis sendiri) -> engine/audio/toilet-mix.mp3
import json, subprocess, numpy as np
SR = 44100
a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','engine/audio/toilet.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout, np.float32)
L = json.load(open('engine/film/toilet-lines.json')); T = [l['t0'] for l in L['lines']]
out = np.zeros(int(L['duration']*SR)+SR, np.float32); out[:len(a)] = a
rng = np.random.default_rng(3)
def put(t, s, g):
    i = int(t*SR); s = s[:len(out)-i]; out[i:i+len(s)] += (s*g).astype(np.float32)
def tone(f0, f1, d, k):
    t = np.arange(int(d*SR))/SR; f = f0*(f1/f0)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k)
def whoosh(d=0.3):
    n = int(d*SR); x = rng.standard_normal(n); x = np.convolve(x, np.ones(24)/24, 'same'); return x*np.sin(np.linspace(0, np.pi, n))**2
tik = tone(1300, 700, 0.09, 40); thud = tone(150, 60, 0.25, 16); ting = tone(1760, 1760, 0.5, 9); pop = tone(380, 900, 0.1, 22)
for t in [T[7]+2.2, T[37], T[38]+0.3, T[42]+0.9, T[42]+1.5]: put(t, tik, 0.16)
for t in [T[2], T[20]]: put(t, pop, 0.14)
for t in [T[2]-0.1, T[4]-0.1]: put(t, whoosh(), 0.5)
put(T[3]+0.15, whoosh(0.5), 0.35); put(T[8]+0.1, thud, 0.3); put(T[7], thud, 0.2)
for t0 in [T[27]+1.0, T[30]+0.4]:
    for i in range(5): put(t0+i*0.11, whoosh(0.08), 0.22)
put(T[34]+0.95, whoosh(0.25), 0.4); put(T[34]+1.3, ting, 0.1); put(T[43]+1.3, thud, 0.35)
out = np.clip(out[:int(L['duration']*SR)], -1, 1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k','engine/audio/toilet-mix.mp3'], input=out.tobytes(), check=True)
