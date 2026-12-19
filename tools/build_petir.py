#!/usr/bin/env python3
"""Bangun timeline "Petir di Lapangan Upacara" dari audio ElevenLabs.

Input : engine/film/petir-fahri-align.json (tools/align_audio.py, suara cowok = narator + semua tokoh cowok)
        engine/film/petir-audio/fahri.mp3, vey.mp3 (cewek, Bu Ratna: dua ucapan)
Output: engine/film/petir-timeline.json  (cue, caption per kata, jendela bicara, peta audio)
        engine/film/petir-env.json       (envelope volume 100 Hz untuk gerak mulut)

Suara Fahri satu file utuh -> dipotong di jeda setelah kalimat 26 dan 45, disisipi Vey.
Teks Vey (tidak ada STT di sini, jadi ini asumsi dari naskah): edit VEY_A / VEY_B jika beda.
    python3 tools/build_petir.py
"""
import json, os, re, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.join(HERE, '..', 'engine', 'film')
AUD = os.path.join(FILM, 'petir-audio')
S = json.load(open(os.path.join(FILM, 'petir-fahri-align.json')))['sentences']
VEY_A, VEY_B = 'Bagas, turun sekarang.', 'Semuanya masuk ke gedung. Cepat.'
VEY_A_SRC, VEY_B_SRC = (0.70, 2.86), (2.86, 5.25)      # potongan file Vey (dipotong di tengah jeda 2.68-3.04)
VEY_A_SPEECH, VEY_B_SPEECH = (0.88, 2.68), (3.04, 5.02)

def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).decode())
def env100(p):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'])
    x = np.frombuffer(raw, np.float32); n = 160; m = len(x) // n
    e = np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1)); e = e / max(np.percentile(e, 95), 1e-6)
    e = np.convolve(e, np.ones(3) / 3, 'same'); return [round(float(v), 2) for v in np.clip(e, 0, 1.2)]

FAH, VEY = os.path.join(AUD, 'fahri.mp3'), os.path.join(AUD, 'vey.mp3')
F_DUR = dur(FAH)
CUT1 = (S[26]['t1'] + S[27]['t0']) / 2; CUT2 = (S[45]['t1'] + S[46]['t0']) / 2
LA, LB = VEY_A_SRC[1] - VEY_A_SRC[0], VEY_B_SRC[1] - VEY_B_SRC[0]
AT1 = round(CUT1 + 0.04, 3); RES1 = AT1 + LA; SH1 = RES1 - CUT1
AT2 = round(CUT2 + 0.04 + SH1, 3); RES2 = AT2 + LB; SH2 = RES2 - CUT2 - SH1
def sh(i): return 0 if i <= 26 else SH1 if i <= 45 else SH1 + SH2
def vt(i, t): return round(t + sh(i), 3)

HL = {0: 'pagi', 1: 'bendera', 2: 'Panas', 3: 'aturan', 4: 'bubar', 5: 'Slamet', 6: 'kilat', 7: 'menghitung', 8: 'sepuluh', 9: 'pelan', 10: 'Tiga', 11: 'aman',
      12: 'kedua', 13: 'enam', 14: 'Dua', 15: 'Waspada', 16: 'ketiga', 17: 'tiga', 18: 'menggelegar', 19: 'Satu', 20: 'Bahaya', 21: 'peduli', 22: 'bendera',
      23: 'tiga', 24: 'membatalkan', 25: 'langit', 26: 'memanggilnya', 27: 'gerimis', 28: 'gelap', 29: 'tiang', 30: 'hening', 31: 'hening', 32: 'dengung',
      33: 'berdiri', 34: 'Tegak', 35: 'Satu', 36: 'pucat', 37: 'begini', 38: 'sihir', 39: 'listrik', 40: 'tercepat', 41: 'Tiang', 42: 'Pohon', 43: 'sendirian',
      44: 'berdiri', 45: 'berteriak', 46: 'menarik', 47: 'berlari', 48: 'duar', 49: 'menyambar', 50: 'Bagas', 51: 'terdiam', 52: 'berdiri', 53: 'Ingat',
      54: 'masuk', 55: 'pohon', 56: 'logam', 57: 'menit', 58: 'berkata', 59: 'detik'}
def clean(w): return re.sub(r'[^\wÀ-ÿ-]', '', w)
def mk_sub(words, hl, tend, mx=15):
    ws = [(clean(w), t) for w, t in words]
    if len(ws) > 7: ws = ws  # kalimat panjang dipecah oleh pemanggil
    tot = sum(len(w) for w, _ in ws); cut = len(ws)
    if tot > mx and len(ws) > 2:
        best = 1e9
        for k in range(1, len(ws)):
            d = abs(sum(len(w) for w, _ in ws[:k]) - tot / 2)
            if d < best: best, cut = d, k
    rows = [ws] if tot <= mx or len(ws) <= 2 else [ws[:cut], ws[cut:]]
    return dict(t0=round(words[0][1] - 0.05, 3), t1=round(tend + 0.28, 3), lines=[[[w, round(t, 3), 1 if w.lower() == hl.lower() else 0] for w, t in r] for r in rows])

subs, lines = [], []
def add_sub_chunks(words, hl, tend, maxw=6):
    chunks = [words[i:i + maxw] for i in range(0, len(words), maxw)] if len(words) > maxw + 2 else [words]
    for k, ch in enumerate(chunks):
        te = chunks[k + 1][0][1] - 0.03 if k + 1 < len(chunks) else tend
        subs.append(mk_sub(ch, hl if any(clean(w).lower() == hl.lower() for w, _ in ch) else '', te))
for i, s in enumerate(S):
    words = [(w['w'], vt(i, w['t0'])) for w in s['words']]
    if i in (8, 13, 17):      # hitungan: satu kata per tampilan besar sudah ada di animasi, caption tetap rapi
        pass
    add_sub_chunks(words, HL[i], vt(i, s['t1']))
    if i in (8, 13, 17, 59, 10, 14, 19, 7):
        lines.append(dict(who='slamet', t0=vt(i, s['t0']), t1=vt(i, s['t1']), env='fahri', src0=s['t0']))
    if i in (27, 37):
        lines.append(dict(who='bagas', t0=vt(i, s['t0']), t1=vt(i, s['t1']), env='fahri', src0=s['t0']))
    for tag, idx, at, src, sp, txt, hl in (('A', 26, AT1, VEY_A_SRC, VEY_A_SPEECH, VEY_A, 'turun'), ('B', 45, AT2, VEY_B_SRC, VEY_B_SPEECH, VEY_B, 'Cepat')):
        if i != idx: continue
        a0, a1 = at + sp[0] - src[0], at + sp[1] - src[0]
        iw = txt.split(); wl = [len(w) + 1 for w in iw]; tot = sum(wl); pos = 0; irw = []
        for w, x in zip(iw, wl): irw.append((w, a0 + (a1 - a0) * pos / tot)); pos += x
        add_sub_chunks(irw, hl, a1); lines.append(dict(who='ratna', t0=round(a0, 3), t1=round(a1, 3), env='vey', src0=sp[0]))
subs.sort(key=lambda s: s['t0'])
for a, b in zip(subs, subs[1:]): a['t1'] = round(min(a['t1'], b['t0'] - 0.02), 3)

sv = lambda i, k='t0': vt(i, S[i][k])
DURATION = round(sv(59, 't1') + 1.6, 2)
sent = [dict(t0=sv(i), t1=sv(i, 't1')) for i in range(len(S))]
count = {str(i): [vt(i, w['t0']) for w in S[i]['words']] for i in (8, 13, 17)}
rl = [l for l in lines if l['who'] == 'ratna']
cues = dict(
    flash1=round(sv(6) + 0.15, 2), flash2=round(sv(12) + 0.12, 2), flash3=round(sv(16) + 0.12, 2),
    thunder1=round(sv(9) - 0.12, 2), thunder2=round(sv(13, 't1') + 0.08, 2), thunder3=round(sv(17, 't1') + 0.08, 2),
    drizzle=sv(28), hush=sv(30) - 0.2, hum=sv(32) - 0.1, hair0=sv(33), hair1=sv(36) - 0.1, pale=sv(36), info0=sv(39), info1=sv(45) - 0.05,
    shout=sv(45), pull=sv(46) + 0.05, run=sv(47) - 0.1, strike=round(sv(48, 't1') - 0.1, 2), scorch=sv(50), soot=sv(51), tips0=sv(53), tips1=sv(58),
    gaze=sv(58), last_flash=round(sv(59) - 0.35, 2), vey1_t0=rl[0]['t0'], vey1_t1=rl[0]['t1'], vey2_t0=rl[1]['t0'], vey2_t1=rl[1]['t1'], end=DURATION)
audio = [dict(src='fahri', src0=0.0, src1=round(CUT1, 3), at=0.0), dict(src='vey', src0=VEY_A_SRC[0], src1=VEY_A_SRC[1], at=AT1),
         dict(src='fahri', src0=round(CUT1, 3), src1=round(CUT2, 3), at=round(RES1, 3)), dict(src='vey', src0=VEY_B_SRC[0], src1=VEY_B_SRC[1], at=AT2),
         dict(src='fahri', src0=round(CUT2, 3), src1=round(F_DUR, 3), at=round(RES2, 3))]
json.dump(dict(title='Petir di Lapangan Upacara', duration=DURATION, cues=cues, sent=sent, count=count, subs=subs, lines=lines, audio=audio),
          open(os.path.join(FILM, 'petir-timeline.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(dict(fahri=env100(FAH), vey=env100(VEY)), open(os.path.join(FILM, 'petir-env.json'), 'w'))
print('duration', DURATION, 'SH1', round(SH1, 3), 'SH2', round(SH2, 3)); print(json.dumps(cues))
