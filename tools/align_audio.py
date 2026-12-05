#!/usr/bin/env python3
"""Aligns a narration MP3 with its script (one sentence per line) without any speech model.

1. ffmpeg silencedetect -> speech segments separated by pauses.
2. Dynamic programming picks, for every sentence boundary, the pause whose position best matches the sentence's
   expected share of speech (length measured in *spoken* Indonesian: digits are expanded to words) and prefers long pauses.
3. Words inside a sentence get times proportional to their spoken length, respecting the short pauses (commas) inside it.

    python3 tools/align_audio.py assets/audio/ww1-voice.mp3 engine/film/ww1-script.txt engine/film/ww1-timeline.json
"""
import json, re, subprocess, sys

audio, script, out = sys.argv[1:4]
NOISE_DB, MIN_SIL = -35, 0.10

U = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']


def terbilang(n):
    if n < 10: return U[n]
    if n == 10: return 'sepuluh'
    if n == 11: return 'sebelas'
    if n < 20: return U[n - 10] + ' belas'
    if n < 100: return U[n // 10] + ' puluh' + (' ' + U[n % 10] if n % 10 else '')
    if n < 200: return 'seratus' + (' ' + terbilang(n - 100) if n > 100 else '')
    if n < 1000: return U[n // 100] + ' ratus' + (' ' + terbilang(n % 100) if n % 100 else '')
    if n < 2000: return 'seribu' + (' ' + terbilang(n - 1000) if n > 1000 else '')
    return U[n // 1000] + ' ribu' + (' ' + terbilang(n % 1000) if n % 1000 else '')


def spoken(word):
    w = re.sub(r'[^\wÀ-ÿ-]', '', word)
    if w.isdigit(): return terbilang(int(w))
    if w == 'I': return 'satu'
    return w


def weight(word):
    return max(2, len(spoken(word).replace(' ', '')) + 1)


# ---- 1. speech segments
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio]).decode())
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', audio, '-af', f'silencedetect=noise={NOISE_DB}dB:d={MIN_SIL}', '-f', 'null', '-'], capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
sil = []
for i, s in enumerate(starts):
    e = ends[i] if i < len(ends) else dur
    sil.append((max(0, s), e))
seg, cur = [], 0.0
for s, e in sil:
    if s - cur > 0.05: seg.append((cur, s))
    cur = e
if dur - cur > 0.05: seg.append((cur, dur))
M = len(seg)
gap = [seg[k + 1][0] - seg[k][1] for k in range(M - 1)]
cum = []
acc = 0.0
for s, e in seg:
    acc += e - s
    cum.append(acc)
total_speech = acc

# ---- 2. sentence boundaries by DP
sents = [l.strip() for l in open(script, encoding='utf-8') if l.strip()]
W = [sum(weight(w) for w in s.split()) for s in sents]
S = len(sents)
cw = []
a = 0
for w in W:
    a += w
    cw.append(a)
exp = [cw[i] / cw[-1] * total_speech for i in range(S - 1)]
INF = 1e18
# a sentence boundary must sit in a real pause (commas are shorter); relax only if there are not enough long pauses
MIN_B = 0.27
while sum(1 for g in gap if g >= MIN_B) < S - 1 and MIN_B > 0.1: MIN_B -= 0.02
bad = lambda k: 0 if gap[k] >= MIN_B else 400.0
dp = [[INF] * (M - 1) for _ in range(S - 1)]
bk = [[-1] * (M - 1) for _ in range(S - 1)]
for k in range(M - 1):
    dp[0][k] = (cum[k] - exp[0]) ** 2 - 4.0 * min(gap[k], 0.7) + bad(k)
for i in range(1, S - 1):
    best, bi = INF, -1
    for k in range(i, M - 1):
        kp = k - 1
        if dp[i - 1][kp] < best: best, bi = dp[i - 1][kp], kp
        if best < INF:
            dp[i][k] = best + (cum[k] - exp[i]) ** 2 - 4.0 * min(gap[k], 0.7) + bad(k)
            bk[i][k] = bi
k = min(range(S - 2, M - 1), key=lambda j: dp[S - 2][j])
cuts = [k]
for i in range(S - 2, 0, -1):
    k = bk[i][k]
    cuts.append(k)
cuts = cuts[::-1]                      # cut j = index of the segment that ENDS sentence j

# ---- 3. words
res = []
prev = -1
for i, text in enumerate(sents):
    last = cuts[i] if i < S - 1 else M - 1
    segs = seg[prev + 1:last + 1]
    prev = last
    words = text.split()
    ww = [weight(w) for w in words]
    tot = sum(ww)
    sp_total = sum(e - s for s, e in segs)

    def real(off):                    # speech-time offset -> real time (skips pauses inside the sentence)
        for s, e in segs:
            d = e - s
            if off <= d + 1e-9: return s + off
            off -= d
        return segs[-1][1]
    pos, wl = 0.0, []
    for w, x in zip(words, ww):
        a0, a1 = pos / tot * sp_total, (pos + x) / tot * sp_total
        wl.append({'w': w, 't0': round(real(a0), 3), 't1': round(real(a1), 3)})
        pos += x
    res.append({'i': i, 'text': text, 't0': round(segs[0][0], 3), 't1': round(segs[-1][1], 3), 'words': wl})

json.dump({'duration': round(dur, 3), 'sentences': res}, open(out, 'w'), ensure_ascii=False, indent=1)
print(f'duration {dur:.2f}s, speech segments {M}, sentences {S}, min boundary pause {MIN_B:.2f}s')
rates = [W[i] / max(0.2, r['t1'] - r['t0']) for i, r in enumerate(res)]
med = sorted(rates)[len(rates) // 2]
for i, r in enumerate(res):
    d = r['t1'] - r['t0']
    flag = '  <-- check' if abs(rates[i] / med - 1) > 0.35 else ''
    print(f"{i:2d} {r['t0']:7.2f} -> {r['t1']:7.2f} ({d:5.2f}s, rate x{rates[i] / med:4.2f}){flag}  {r['text'][:60]}")
