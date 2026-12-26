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
S = """N|Raka itu nggak pernah nangis.
N|Jatuh dari motor, nggak nangis.
N|Diputusin pacar, cuma bilang,
R|Oh.
N|Tapi hari ini, ada satu benda kecil yang bakal bikin dia kalah.
N|Jam tiga pagi, dapur rumah udah nyala.
N|Ibu lagi masak.
N|Telur balado, orek tempe, sama nasi yang masih ngebul.
N|Raka keluar kamar, mukanya datar.
R|Nggak usah repot, Bu. Di Jakarta banyak makanan.
N|Ibu nggak nengok.
I|Banyak. Tapi yang masak Ibu, ada?
N|Raka diem. Kalah satu kosong.
N|Di teras, Bapak lagi ngelap motor tuanya.
N|Motor itu nggak pernah dilap, kecuali lebaran.
N|Di atas kepala Bapak, ada sangkar burung.
N|Kosong.
N|Padahal di situ biasanya ada perkutut kesayangannya.
N|Tujuh tahun dipelihara, tiap pagi diajak ngobrol, lebih sering daripada Raka.
R|Burungnya mana, Pak?
P|Lagi main,
N|jawab Bapak. Raka ngangguk aja.
N|Dia nggak mikir, burung mana yang main nggak pulang.
N|Jam lima, mereka berangkat.
N|Di jalan, Raka lewat sekolahnya,
N|lewat lapangan tempat dia main bola,
N|lewat warung yang masih nyimpen utangnya.
N|Biasanya semua itu biasa aja.
N|Pagi ini, rasanya kaya pamit satu-satu.
N|Sampai stasiun, Ibu mulai.
I|Jangan telat makan.
R|Iya.
I|Jangan begadang.
R|Iya.
I|Kalau sakit, bilang.
R|Iya, Bu.
I|Kalau nggak punya duit, bilang.
N|Yang ini Raka nggak jawab.
N|Peluit bunyi.
N|Bapak yang dari tadi diem, tiba-tiba ngajak salaman.
N|Di tangannya ada amplop. Lecek, dilipat dua.
P|Buat jaga-jaga.
R|Bapak sendiri gimana?
P|Bapak gampang.
N|Dua kata itu selalu keluar tiap Bapak lagi susah.
N|Kereta mulai jalan.
N|Ibu ikut jalan di samping jendela, mulutnya masih ngomong, suaranya udah nggak kedengeran.
N|Makin lama, jalannya makin cepet.
N|Bapak nggak ikut.
N|Bapak cuma berdiri, tangannya di belakang,
N|makin kecil, makin kecil, terus hilang.
N|Ibu di kursi depan nanya,
T|Nangis, Mas?
N|Raka jawab datar,
R|Kelilipan.
N|Satu jam, sawah.
N|Dua jam, gunung.
N|Tiga jam, perutnya bunyi.
N|Raka buka bekal dari Ibu.
N|Bungkusan daun pisang, masih anget.
N|Dan di bawahnya, ada kertas sobekan buku tulis.
N|Tulisan Ibu. Miring-miring, hurufnya gede.
I|Ka, Ibu nggak berani ngomong di depan kamu.
I|Takut kamu nggak jadi berangkat.
I|Uang di amplop itu dari burung Bapak.
I|Jangan bilang Bapak kalau kamu tahu.
I|Di sana nggak usah buru-buru sukses.
I|Kalau capek, pulang aja.
I|Nasi di rumah masih ada.
N|Raka baca sekali. Terus dia baca lagi.
N|Dia suap nasinya pelan-pelan, dan nasi itu mendadak susah banget ditelen.
N|Air matanya jatuh, pas di atas telur balado.
N|HP-nya bunyi. Ibu.
I|Udah dimakan?
R|Udah, Bu.
I|Enak?
N|Raka nutup mulutnya, nahan suara.
R|Biasa aja.
I|Suaramu kenapa?
R|Sinyal, Bu.
N|Di ujung sana, Ibu diem lama.
I|Iya,
N|katanya pelan.
I|Di sini juga sinyalnya jelek.
N|Malemnya, Raka sampai di Jakarta.
N|Lampunya banyak, orangnya lebih banyak, dan nggak ada satu pun yang nunggu dia.
N|Dia raba kantong celana, mau mastiin satu hal.
N|Belum lima menit turun dari kereta, amplop dari Bapak udah nggak ada.
N|Bersambung."""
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
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={TEMPO}','-b:a','192k','engine/audio/merantau.mp3'], input=out.astype(np.float32).tobytes(), check=True)
mp = lambda t: (t - sum(min(t, y) - x for x, y in cuts if x < t)) / TEMPO
res = []
for (who, text), (x, y) in zip(lines, B):
    t0, t1 = mp(x), mp(y); ws = text.split(); ww = np.array([syl(w) + (1.0 if w[-1] in ',.!?' else 0) for w in ws], float); c = np.concatenate([[0], np.cumsum(ww)])/ww.sum()
    res.append({'who': who, 'text': text, 't0': round(t0, 3), 't1': round(t1, 3), 'words': [[w, round(t0 + (t1-t0)*c[i], 3)] for i, w in enumerate(ws)]})
total = len(out)/SR/TEMPO
json.dump({'duration': round(total + 1.2, 3), 'lines': res}, open('engine/film/merantau-lines.json', 'w'), ensure_ascii=False, indent=0)
print('dur', round(total, 1), 'rate', round(rate, 2))
for i, l in enumerate(res): print(i, l['who'], l['t0'], l['t1'], round((l['t1']-l['t0'])/(W[i]/rate)*TEMPO, 2), l['text'][:45])
