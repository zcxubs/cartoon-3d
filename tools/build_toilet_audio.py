# potong jeda > 0,2 dtk, percepat 1,15x (nada tetap), dan cocokkan tiap frasa naskah dengan jeda audio asli
import subprocess, numpy as np, json, sys, re
SRC = sys.argv[1]; SR = 44100; TEMPO = 1.15
a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',SRC,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout, np.float32)
hop = SR // 100
e = np.array([np.sqrt(np.mean(a[i:i+hop*2]**2) + 1e-12) for i in range(0, len(a), hop)])
db = 20*np.log10(e); voiced = db > np.percentile(db, 95) - 32
P = []; s = None
for i, v in enumerate(voiced):
    if not v and s is None: s = i
    if v and s is not None:
        if i - s >= 12: P.append((s/100, i/100))
        s = None
dur = len(a)/SR
P = [p for p in P if p[0] > 0.05 and p[1] < dur - 0.05]
# frasa: (pembicara, teks). N = narasi
S = """N|Bang, ikhlas itu harganya berapa sih?
N|Itu pertanyaan gw di depan toilet terminal, gara-gara satu tulisan.
N|Ceritanya gw lagi nunggu bus, terus perut gw mules.
N|Larinya ke toilet belakang.
N|Di pintunya ada kardus, tulisannya gede banget,
N|bayar seikhlasnya.
N|Wah, baik bener.
N|Keluar dari toilet, gw lega, gw masukin gopek ke kotaknya.
N|Baru jalan dua langkah, ada yang nepuk pundak gw.
N|Penjaganya, Bang Jono.
J|Mas, kurang.
R|Kurang berapa, Bang?
J|Lima ribu.
R|Lah, itu tulisannya seikhlasnya.
J|Iya, seikhlasnya lima ribu.
N|Gw bilang,
R|Bang, ikhlasnya gw tuh gopek.
N|Dia jawab,
J|ikhlasnya Mas kekecilan.
N|Baru kali ini gw denger ikhlas ada ukurannya.
N|Antrean di belakang mulai panjang.
N|Gw tanya ke mereka,
R|Pak, ikhlasnya berapa?
P|Seribu.
R|Kalau Ibu?
I|Saya lagi nggak ikhlas, Mas, airnya mati.
N|Satu antrean ketawa semua. Muka Bang Jono merah.
N|Dia ambil spidol, terus nambahin tulisan di bawahnya, minimal dua ribu.
N|Gw bilang,
R|Bang, kalau ada minimalnya, itu namanya harga.
N|Dia coret lagi, ganti jadi seikhlasnya penjaga.
N|Bapak-bapak di belakang nyeletuk,
P|kalau gitu yang bayar Abang aja, kan yang ikhlas Abang.
N|Bang Jono diem lama banget. Keringetnya segede jagung.
N|Akhirnya kardusnya dia balik, terus ditulis ulang,
N|toilet tiga ribu.
R|Nah, gitu dong, Bang, kan jelas.
N|Gw keluarin duit sepuluh ribu, itung-itung sekalian damai.
N|Bang Jono nerima, masukin ke kantong, terus senyum.
N|Gw tungguin kembaliannya.
N|Satu menit, dua menit, dia malah duduk santai sambil ngipas.
R|Bang, kembaliannya mana?
N|Dia nengok, naruh gopek di tangan gw, terus bilang,
J|kembaliannya seikhlasnya saya ya, Mas."""
lines = [l.split('|', 1) for l in S.split('\n')]
# bobot = perkiraan suku kata + jeda tanda baca di dalam frasa
syl = lambda w: max(1, len(re.findall(r'[aiueo]', w.lower()))) if w.upper() != w or len(w) > 2 else 2
W = np.array([sum(syl(w) for w in t.split()) + 1.2*len(re.findall(r'[,.!?](?=\s)', t)) for _, t in lines], float)
speech_total = dur - sum(b-a_ for a_, b in P)
rate = W.sum()/speech_total
cum = lambda t: t - sum(min(t, b) - a_ for a_, b in P if a_ < t)   # waktu bicara s.d. t
mins = [i/100 for i in range(15, len(db)-15) if voiced[i] and db[i] == db[i-12:i+13].min() and not any(x-0.15 < i/100 < y+0.15 for x, y in P)]
cand = [(0.0, 0.0, 0.0)] + sorted([(x, y, y-x) for x, y in P] + [(t, t, -0.15) for t in mins]) + [(dur, dur, 1.0)]
n, m = len(lines), len(cand)
D = np.full((n+1, m), 1e18); bk = np.zeros((n+1, m), int); D[0, 0] = 0
for i in range(1, n+1):
    exp = W[i-1]/rate
    for j in range(1, m):
        for k in range(j-1, -1, -1):
            sp = cum(cand[j][0]) - cum(cand[k][1])
            if sp > exp*2.5 + 2: break
            c = D[i-1, k] + (sp-exp)**2/(0.2+0.1*exp) - 2.2*min(cand[j][2], 0.6)
            if c < D[i, j]: D[i, j] = c; bk[i, j] = k
j = m-1; B = []
for i in range(n, 0, -1):
    k = bk[i, j]; B.append((cand[k][1], cand[j][0])); j = k
B.reverse()
# potong jeda: sisakan maksimal 0,2 dtk
cuts = [(x+0.1, y-0.1) for x, y in P if y-x > 0.2]
keep = []; last = 0
for x, y in cuts: keep.append((last, x)); last = y
keep.append((last, dur))
fade = int(SR*0.006)
parts = []
for x, y in keep:
    s_ = a[int(x*SR):int(y*SR)].copy(); f = min(fade, len(s_)//2)
    if f: s_[:f] *= np.linspace(0, 1, f); s_[-f:] *= np.linspace(1, 0, f)
    parts.append(s_)
out = np.concatenate(parts)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={TEMPO}','-b:a','192k','engine/audio/toilet.mp3'], input=out.astype(np.float32).tobytes(), check=True)
mp = lambda t: (t - sum(min(t, y) - x for x, y in cuts if x < t)) / TEMPO
res = []
for (who, text), (x, y) in zip(lines, B):
    t0, t1 = mp(x), mp(y); ws = text.split(); ww = np.array([syl(w) + (1.0 if w[-1] in ',.!?' else 0) for w in ws], float); c = np.concatenate([[0], np.cumsum(ww)])/ww.sum()
    res.append({'who': who, 'text': text, 't0': round(t0, 3), 't1': round(t1, 3), 'words': [[w, round(t0 + (t1-t0)*c[i], 3)] for i, w in enumerate(ws)]})
total = len(out)/SR/TEMPO
json.dump({'duration': round(total + 1.2, 3), 'lines': res}, open('engine/film/toilet-lines.json', 'w'), ensure_ascii=False, indent=0)
print('dur', round(total, 1), 'rate', round(rate, 2))
for i, l in enumerate(res): print(i, l['who'], l['t0'], l['t1'], round((l['t1']-l['t0'])/(W[i]/rate)*TEMPO, 2), l['text'][:45])
