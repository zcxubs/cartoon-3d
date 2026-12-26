# narasi + suasana & efek suara ringan (sintesis sendiri) -> engine/audio/merantau-mix.mp3
import json, subprocess, numpy as np
SR = 44100
a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','engine/audio/hari1.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout, np.float32)
L = json.load(open('engine/film/hari1-lines.json')); T = [l['t0'] for l in L['lines']]; dur = L['duration'] + 1.8
out = np.zeros(int(dur*SR)+SR, np.float32); out[:len(a)] = a
rng = np.random.default_rng(5)
def put(t, s, g):
    i = int(t*SR); s = s[:len(out)-i]; out[i:i+len(s)] += (s*g).astype(np.float32)
def env(s, f=0.4):
    n = min(int(f*SR), len(s)//2); s = s.copy(); s[:n] *= np.linspace(0,1,n); s[-n:] *= np.linspace(1,0,n); return s
def tone(f0, f1, d, k):
    t = np.arange(int(d*SR))/SR; f = f0*(f1/f0)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k)
def noise(d, k): return np.convolve(rng.standard_normal(int(d*SR)), np.ones(k)/k, 'same')
def env_(s, f): return env(s, f)
def pluck(f, d=0.5, k=7): return tone(f, f, d, k) + 0.4*tone(f*2, f*2, d, k*1.6)
# musik ceria (pizzicato) + bagian manis di akhir
def ceria(t0, t1, g):
    seq = [523, 659, 784, 659, 587, 698, 880, 698, 494, 587, 784, 587, 523, 659, 784, 1047]; bas = [131, 147, 123, 131]
    t, i = t0, 0
    while t < t1:
        put(t, pluck(seq[i%16]), g)
        if i % 4 == 0: put(t, pluck(bas[(i//4)%4], 0.9, 4), g*1.6)
        t += 0.3; i += 1
def manis(t0, t1, g):
    CH = [[262,330,392],[220,262,330],[175,220,262],[196,247,294]]
    t, i = t0, 0
    while t < t1 - 0.8:
        d = min(3.0, t1-t); n = np.arange(int(d*SR))/SR; put(t, env(sum(np.sin(2*np.pi*f*n) for f in CH[i%4])/3, 0.7), g)
        for k, f in enumerate(CH[i%4]): put(t+0.2+k*0.35, pluck(f*2, 1.2, 3), g*0.8)
        t += 2.5; i += 1
ceria(0, T[13], 0.035); ceria(T[17], T[21], 0.03); ceria(T[37], T[39], 0.035)
manis(T[27], T[29], 0.06); manis(T[39], T[41], 0.045); manis(T[41], T[47], 0.055); ceria(T[47], dur, 0.035)
def pop(t, g=0.12): put(t, tone(380, 900, 0.1, 22), g)
for t in [0.15, T[5]+0.4, T[13], T[28]+1.4, T[38], T[39]]: pop(t)
def langkah(t0, t1, g=0.09):
    for t in np.arange(t0, t1, 0.36): put(t, noise(0.06, 14)*np.exp(-np.arange(int(0.06*SR))/SR*60), g)
langkah(0, 1.5); langkah(T[6], T[6]+0.9); langkah(T[11], T[12]+1.3); langkah(T[13], T[13]+1.4); langkah(T[25], T[25]+1.0); langkah(T[39], T[41], 0.07)
# keramaian sekolah
def riuh(t0, t1, g):
    d = t1 - t0
    if d <= 0: return
    n = np.arange(int(d*SR))/SR
    x = noise(d, 30)[:len(n)] - noise(d, 160)[:len(n)]
    m = 0.6 + 0.4*np.sin(2*np.pi*3.1*n)*np.sin(2*np.pi*0.7*n+1)
    put(t0, env(x*m, 0.4), g)
riuh(0, T[2], 0.06); riuh(T[6], T[11], 0.08); riuh(T[21]+1.2, T[26], 0.07); riuh(T[37], T[39], 0.07)
# ketawa: suku kata "ha" bertumpuk
def ha(f, d=0.14):
    n = np.arange(int(d*SR))/SR
    s = sum(np.sin(2*np.pi*f*k*n)/k**0.7 for k in (1,2,3,4,5)) + 1.5*noise(d, 6)[:len(n)]
    return s*np.sin(np.pi*n/d)**0.6
def tawa(t0, d, num, g):
    for _ in range(num):
        t = t0 + rng.random()*0.5; f = 190 + rng.random()*260
        for i in range(int(rng.integers(4, 11))):
            if t > t0 + d: break
            put(t, ha(f*(1-0.02*i)), g); t += 0.15 + rng.random()*0.05
tawa(T[16]+1.0, 1.4, 6, 0.018)
tawa(T[34]+2.0, T[37]-T[34]-2.0, 40, 0.014); tawa(T[34]+2.2, 3.5, 25, 0.016)
tawa(T[37]+1.0, 1.0, 4, 0.012); tawa(T[38]+0.3, 4.2, 14, 0.012)
# jangkrik saat hening
for k in range(5):
    for j in range(3): put(T[34]+0.3+k*0.35+j*0.06, tone(4300, 4300, 0.03, 30), 0.05)
# bel sekolah
def bel(t0, d=1.2):
    n = np.arange(int(d*SR))/SR
    put(t0, env((np.sin(2*np.pi*1150*n)+np.sin(2*np.pi*1730*n)*0.6)*(0.6+0.4*np.sign(np.sin(2*np.pi*22*n))), 0.04), 0.09)
bel(T[21]+0.9); bel(T[39]+0.1, 0.9)
# tepuk pundak, uang, mic, gebrak hati
for k in (0, 0.28, 0.56): put(T[13]+1.55+k, tone(170, 80, 0.1, 30), 0.25)
for t, f in [(T[20]+0.6, 1300), (T[20]+1.45, 1750)]: put(t, pluck(f, 0.35, 10), 0.12)
put(T[25]+0.95, tone(2900, 3100, 0.5, 5), 0.035)
for k in range(5): put(T[27]+1.0+k*0.22, pluck(1047*2**(k*2/12), 0.5, 7), 0.07)
put(T[28]+1.4, tone(600, 90, 0.7, 3), 0.18)
for k in range(3): put(T[24]+2.8+k*0.3, tone(500+k*180, 900+k*180, 0.5, 4), 0.06)
for k in (0, 0.75): put(T[14]-0.4+k, tone(90, 60, 0.12, 25), 0.2)
for k in range(8): put(T[46]+1.4+k*0.2, pluck([784, 988][k%2], 0.3, 10), 0.08)
put(T[47]+2.6, tone(300, 1200, 0.25, 8), 0.1)
put(T[51]+1.9, tone(150, 60, 0.6, 7), 0.35)
out = np.clip(out[:int(dur*SR)], -1, 1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k','engine/audio/hari1-mix.mp3'], input=out.tobytes(), check=True)
print(dur)
