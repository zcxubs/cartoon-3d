import json,numpy as np,wave,sys
from scipy.signal import butter,lfilter
SR=44100; TL=json.load(open('engine/film/malam-timeline.json')); C=TL['cues']; D=TL['duration']
N=int(D*SR); out=np.zeros(N); rng=np.random.default_rng(5)
def add(t,s,g=1.0):
    i=int(t*SR); s=s[:max(0,N-i)]; out[i:i+len(s)]+=s*g
def env(n,a=0.01,r=0.1):
    e=np.ones(n); na=int(a*SR); nr=int(r*SR); e[:na]=np.linspace(0,1,na); e[-nr:]=np.linspace(1,0,nr); return e
def noise(d,lo=None,hi=None):
    x=rng.standard_normal(int(d*SR))
    if lo and hi: b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band'); x=lfilter(b,a,x)
    return x
def tone(f0,f1,d,g=0.5,sq=False):
    n=int(d*SR); f=np.linspace(f0,f1,n); ph=np.cumsum(f)/SR*2*np.pi; w=np.sin(ph)+(0.4*np.sin(2*ph)); return w*env(n,0.005,d*0.4)*g
# jangkrik
for t in np.arange(0,D,0.42):
    for k in range(3): add(t+k*0.06,np.sin(2*np.pi*4300*np.arange(int(0.04*SR))/SR)*env(int(0.04*SR),0.005,0.02),0.012)
# musik: pad rendah + pluck komedi
for i,t in enumerate(np.arange(0,C['rustle'],0.6)): add(t,tone(110,110,0.5,0.05))
add(C['rustle'],noise(0.5,1500,6000)*env(int(0.5*SR),0.05,0.3),0.12)
add(C['rustle']+0.55,noise(0.3,2000,7000)*env(int(0.3*SR),0.03,0.2),0.1)
add(C['leap']-0.12,tone(900,300,0.15,0.3))
add(C['leap'],tone(250,900,0.25,0.35))   # boing
add(C['leap']+0.05,tone(380,1100,0.35,0.28)) # gasp ~ teriakan
add(C['leap']+0.05,noise(0.4,800,3000)*env(int(0.4*SR),0.02,0.3),0.12)
add(C['land'],noise(0.18,60,300)*env(int(0.18*SR),0.002,0.15),0.9)
add(C['land'],tone(90,50,0.2,0.5))
m=lambda t:(add(t,tone(520,430,0.18,0.3)),add(t+0.2,tone(600,420,0.3,0.3)))
m(C['relief']+0.35)
for t in np.arange(C['relief']+0.6,C['leap2']-0.3,0.3): add(t,tone(330,330,0.12,0.12))
add(C['leap2'],noise(0.3,500,4000)*env(int(0.3*SR),0.05,0.2),0.18); add(C['leap2'],tone(300,800,0.3,0.25))
add(C['land2'],noise(0.15,80,400)*env(int(0.15*SR),0.002,0.12),0.7); add(C['land2'],tone(1100,300,0.25,0.25))
add(C['whip']-0.05,noise(0.35,400,5000)*env(int(0.35*SR),0.12,0.2),0.3)
for k,t in enumerate(np.arange(C['laugh']+0.1,C['accept'],0.22)): add(t,tone(260+30*(k%3),190,0.15,0.15))
for t in np.arange(C['accept'],D-0.3,0.5): add(t,tone(220,220,0.4,0.05)); 
add(C['accept']+0.4,tone(660,880,0.2,0.2))
# meong
add(C['land']+0.5,tone(500,800,0.4,0.2)*(1+0.3*np.sin(np.arange(int(0.4*SR))/SR*40)))
out=np.tanh(out*1.4); out/=max(1e-6,np.abs(out).max())*1.1
w=wave.open('engine/out/malam.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print('ok')
