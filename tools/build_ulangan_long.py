#!/usr/bin/env python3
"""Bangun timeline "Ulangan Mendadak (panjang)" dari audio ElevenLabs.

Input : engine/film/ulangan-finn-align.json  (hasil tools/align_audio.py untuk suara cowok)
        engine/film/ulangan-audio/finn.mp3 (cowok) dan irma.mp3 (cewek, Bu Ratna)
Output: engine/film/ulangan-long-timeline.json (cue, caption per kata, jendela bicara, peta audio)
        engine/film/ulangan-long-env.json      (envelope volume 100 Hz untuk gerak mulut)

Suara cowok satu file utuh, jadi dipotong di jeda antara kalimat 3 dan 4 lalu disisipi suara Irma.
    python3 tools/build_ulangan_long.py
"""
import json, os, re, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.join(HERE, '..', 'engine', 'film')
AUD = os.path.join(FILM, 'ulangan-audio')
al = json.load(open(os.path.join(FILM, 'ulangan-finn-align.json')))
S = al['sentences']

def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).decode())
def speech_bounds(p):
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'silencedetect=noise=-35dB:d=0.10', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    d = dur(p); a = en[0] if st and st[0] < 0.01 and en else 0.0; b = st[-1] if st and st[-1] > d - 0.6 else d
    return a, b
def env100(p):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'])
    x = np.frombuffer(raw, np.float32); n = 160; m = len(x) // n
    e = np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1)); e = e / max(np.percentile(e, 95), 1e-6)
    e = np.convolve(e, np.ones(3) / 3, 'same'); return [round(float(v), 2) for v in np.clip(e, 0, 1.2)]

FINN, IRMA = os.path.join(AUD, 'finn.mp3'), os.path.join(AUD, 'irma.mp3')
F_DUR, I_DUR = dur(FINN), dur(IRMA)
i0, i1 = speech_bounds(IRMA)
CUT = (S[3]['t1'] + S[4]['t0']) / 2                 # titik potong suara cowok (di tengah jeda)
IRMA_AT = round(CUT + 0.05, 3)                      # file Irma mulai
RESUME = IRMA_AT + I_DUR                            # suara cowok lanjut
SHIFT = RESUME - CUT                                # geser waktu kalimat 4..12
def vt(i, t): return round(t + (SHIFT if i >= 4 else 0), 3)

HL = ['tenang', 'tenang', 'terbuka', 'kertas', 'papan', 'Ulangan', 'pucat', 'lupa', 'Mati', 'Dito', 'siap', 'lupa', 'siap']
def clean(w): return re.sub(r'[^\wÀ-ÿ-]', '', w)
def mk_sub(words, hl, tend):
    ws = [(clean(w), t) for w, t in words]
    tot = sum(len(w) for w, _ in ws); acc = 0; cut = len(ws)
    if tot > 17 and len(ws) > 2:
        best = 1e9
        for k in range(1, len(ws)):
            d = abs(sum(len(w) for w, _ in ws[:k]) - tot / 2)
            if d < best: best, cut = d, k
    rows = [ws] if tot <= 17 or len(ws) <= 2 else [ws[:cut], ws[cut:]]
    return dict(t0=round(words[0][1] - 0.05, 3), t1=round(tend + 0.28, 3), lines=[[[w, round(t, 3), 1 if w.lower() == hl.lower() else 0] for w, t in r] for r in rows])

subs, lines = [], []
for i, s in enumerate(S):
    words = [(w['w'], vt(i, w['t0'])) for w in s['words']]
    subs.append(mk_sub(words, HL[i], vt(i, s['t1'])))
    if i in (8, 11):
        lines.append(dict(who='raka' if i == 8 else 'dito', t0=vt(i, s['t0']), t1=vt(i, s['t1']), env='finn', src0=s['t0']))
    if i == 3:   # sisipkan Bu Ratna setelah kalimat 3
        a0, a1 = IRMA_AT + i0, IRMA_AT + i1
        iw = 'Keluarkan selembar kertas'.split(); wl = [len(w) + 1 for w in iw]; tot = sum(wl); pos = 0; irw = []
        for w, x in zip(iw, wl):
            irw.append((w, a0 + (a1 - a0) * pos / tot)); pos += x
        subs.append(mk_sub(irw, 'kertas', a1)); lines.append(dict(who='ratna', t0=round(a0, 3), t1=round(a1, 3), env='irma', src0=i0))
subs.sort(key=lambda s: s['t0'])
for a, b in zip(subs, subs[1:]): a['t1'] = round(min(a['t1'], b['t0'] - 0.02), 3)

sv = lambda i, k='t0': vt(i, S[i][k])
DURATION = round(vt(12, S[12]['t1']) + 0.95, 2)
cues = dict(
    zzz_start=sv(1), alert=round(sv(2) + 0.7, 2), door_open=round(sv(2) + 0.88, 2),
    walk0=round(sv(3) - 1.1, 2), walk1=round(sv(3) + 2.3, 2),                       # Bu Ratna masuk sampai depan kelas
    face=round(sv(3) + 1.9, 2), say0=round(IRMA_AT + i0, 3), say1=round(IRMA_AT + i1, 3),
    to_board0=round(RESUME - 0.1, 2), chalk_start=round(sv(4) + 0.6, 2), chalk_end=round(sv(4) + 2.2, 2),
    turn2=round(sv(5) - 0.0, 2), ulangan=sv(5), shock=round(sv(6) + 0.08, 2), drip=round(sv(7) + 0.05, 2),
    raka_say0=lines[1]['t0'], raka_say1=lines[1]['t1'], whoosh=round(sv(9) + 0.55, 2),
    dito_cocky=round(sv(9) + 1.15, 2), dito_shock=round(sv(11) - 0.15, 2), dito_say0=lines[2]['t0'], dito_say1=lines[2]['t1'],
    gulp=round(sv(11, 't1') + 0.08, 2), slump=round(sv(12) + 0.05, 2), slump_step=0.1, smirk=round(sv(12, 't1') - 0.6, 2), papers=round(IRMA_AT + i0 + 0.9, 2), end=DURATION)
audio = [dict(src='finn', src0=0.0, src1=round(CUT, 3), at=0.0), dict(src='irma', src0=0.0, src1=round(I_DUR, 3), at=IRMA_AT),
         dict(src='finn', src0=round(CUT, 3), src1=round(F_DUR, 3), at=round(RESUME, 3))]
json.dump(dict(title='Ulangan Mendadak (panjang)', duration=DURATION, cues=cues, subs=subs, lines=lines, audio=audio, shift=round(SHIFT, 3)),
          open(os.path.join(FILM, 'ulangan-long-timeline.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(dict(finn=env100(FINN), irma=env100(IRMA)), open(os.path.join(FILM, 'ulangan-long-env.json'), 'w'))
print('duration', DURATION, 'shift', round(SHIFT, 3), 'irma at', IRMA_AT, 'speech', round(IRMA_AT + i0, 2), '-', round(IRMA_AT + i1, 2))
print(json.dumps(cues))
for s in subs: print(round(s['t0'], 2), round(s['t1'], 2), ' / '.join(' '.join(w for w, _, _ in r) for r in s['lines']))
