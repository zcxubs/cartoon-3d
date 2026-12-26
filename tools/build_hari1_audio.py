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
S = """N|Ini Raka, umur lima belas tahun,
N|dan hari ini hari pertamanya jadi anak SMA.
N|Seragam putih abu-abunya masih wangi toko, lipatannya aja masih kelihatan.
N|Dari rumah dia udah janji sama diri sendiri,
N|di SMA ini dia bakal jadi cowok yang kalem, keren, dan nggak malu-maluin.
N|Janji itu bertahan sekitar tujuh menit.
N|Begitu lewat gerbang, Raka bengong,
N|karena sekolahnya gede banget,
N|gedungnya empat lantai, muridnya di mana-mana,
N|dan dia nggak tahu kelasnya di sebelah mana.
N|Mau nanya, gengsi.
N|Akhirnya dia naik tangga, pilih pintu yang kelihatannya meyakinkan,
N|masuk, terus duduk paling depan dengan penuh percaya diri.
N|Lima menit kemudian seorang kakak kelas nepuk pundaknya.
K|Dek, ini kelas dua belas.
N|Raka berdiri pelan-pelan.
R|Oh, iya Kak, saya cuma ngetes kursinya.
N|Sampai di kelas yang bener, kursi yang kosong tinggal satu,
N|di sebelah cowok yang senyumnya terlalu ramah.
D|Gw Dimas. Lu punya dua ribu nggak? Besok gw ganti.
N|Kenal belum ada satu menit, duit Raka udah pindah tangan.
N|Belum sempat nagih, bel bunyi, semua murid baru disuruh kumpul di lapangan.
N|Di depan barisan, kakak OSIS pegang mic sambil nyari korban.
O|Kamu, yang mukanya paling tenang. Maju.
N|Padahal muka Raka tenang bukan karena santai, tapi karena nyawanya udah pergi duluan.
N|Dia maju, pegang mic,
N|ratusan mata ngeliatin dia, dari lapangan sampai lantai empat.
N|Di barisan depan ada cewek berhijab yang senyum ke arahnya,
N|namanya Sinta, dan di situ otak Raka resmi berhenti bekerja.
R|Nama saya Raka,
N|katanya. Bagus.
R|Asal sekolah saya dari rumah.
N|Mulai nggak bagus.
R|Cita-cita saya pulang.
N|Satu sekolah hening dua detik, terus meledak ketawa.
N|Kakak OSIS sampai jongkok, Bu Guru pura-pura benerin kacamata,
N|dan Dimas ketawa paling kenceng, pakai acara nunjuk-nunjuk.
N|Sejak detik itu, nggak ada lagi yang manggil dia Raka.
N|Di koridor, di kantin, sampai di parkiran, semua manggil dia Raka Pulang.
N|Pas bel terakhir bunyi, Raka jalan ke gerbang sambil nunduk,
N|ngerasa tiga tahun ke depan udah tamat di hari pertama.
N|Terus ada yang manggil dari belakang.
S|Raka.
N|Bukan Raka Pulang, cuma Raka.
N|Sinta berdiri di situ.
S|Tadi lucu, tapi kamu berani. Besok jangan kabur ya.
N|Raka ngangguk sok kalem, padahal kakinya udah mau joget.
N|Baru aja dia ngerasa SMA nggak seburuk itu, Dimas nongol di sebelahnya.
D|Rak, lima ribu dong. Sekalian sama yang tadi, besok gw ganti.
N|Dan itulah hari pertama Raka,
N|dapet satu julukan, satu temen, satu senyuman,
N|dan satu utang yang nggak bakal pernah dibayar."""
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
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={TEMPO}','-b:a','192k','engine/audio/hari1.mp3'], input=out.astype(np.float32).tobytes(), check=True)
mp = lambda t: (t - sum(min(t, y) - x for x, y in cuts if x < t)) / TEMPO
res = []
for (who, text), (x, y) in zip(lines, B):
    t0, t1 = mp(x), mp(y); ws = text.split(); ww = np.array([syl(w) + (1.0 if w[-1] in ',.!?' else 0) for w in ws], float); c = np.concatenate([[0], np.cumsum(ww)])/ww.sum()
    res.append({'who': who, 'text': text, 't0': round(t0, 3), 't1': round(t1, 3), 'words': [[w, round(t0 + (t1-t0)*c[i], 3)] for i, w in enumerate(ws)]})
total = len(out)/SR/TEMPO
json.dump({'duration': round(total + 1.2, 3), 'lines': res}, open('engine/film/hari1-lines.json', 'w'), ensure_ascii=False, indent=0)
print('dur', round(total, 1), 'rate', round(rate, 2))
for i, l in enumerate(res): print(i, l['who'], l['t0'], l['t1'], round((l['t1']-l['t0'])/(W[i]/rate)*TEMPO, 2), l['text'][:45])
