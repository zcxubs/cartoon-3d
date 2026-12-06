#!/usr/bin/env python3
"""Interleaves the two ElevenLabs tracks (narrator+male = finn, female lines = naya) in script order.
Writes film/upacara-timeline.json (final times, word level) and, with a 3rd argument, the mixed voice WAV.
    python3 tools/build_upacara.py [out.wav]
"""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile

R = lambda p: json.load(open(p, encoding='utf-8'))
units = R('engine/film/upacara-units.json')
al = {'finn': R('engine/film/upacara-align-finn.json')['sentences'], 'naya': R('engine/film/upacara-align-naya.json')['sentences']}
src = {'finn': 'assets/audio/upacara-finn.mp3', 'naya': 'assets/audio/upacara-naya.mp3'}
GAP, GAP_VOICE, PAD = 0.26, 0.2, 0.05
EXTRA = {'Lapangan mendadak sunyi total.': 0.7, 'Upacara bubar.': 0.5, 'Layar freeze dengan bunyi dramatis.': 0.0, 'Matahari makin terik.': 0.2, 'Raka berjalan sendirian ke depan lapangan di bawah sorotan semua murid yang menahan tawa.': 0.3}
ctr = {'finn': 0, 'naya': 0}; t = 0.4; prev = None; out = []
for u in units:
    a = al[u['voice']][ctr[u['voice']]]; ctr[u['voice']] += 1
    assert a['text'] == u['text'], (a['text'], u['text'])
    if prev is not None: t += (GAP_VOICE if prev['voice'] != u['voice'] else GAP) + EXTRA.get(prev['text'], 0)
    dur = a['t1'] - a['t0']
    words = [{'w': w['w'], 't0': round(t + w['t0'] - a['t0'], 3), 't1': round(t + w['t1'] - a['t0'], 3)} for w in a['words']]
    out.append({**u, 't0': round(t, 3), 't1': round(t + dur, 3), 's0': a['t0'], 's1': a['t1'], 'words': words}); t += dur; prev = u
total = round(t + 2.2, 3)
json.dump({'duration': total, 'units': out}, open('engine/film/upacara-timeline.json', 'w'), ensure_ascii=False, indent=1)
print(f'timeline: {len(out)} units, {total:.1f}s')
if len(sys.argv) > 1:
    SR = 44100
    pcm = {k: np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-']), dtype=np.int16).astype(np.float32) / 32768 for k, p in src.items()}
    mix = np.zeros(int(total * SR) + SR)
    for o in out:
        a, b = max(0, int((o['s0'] - PAD) * SR)), int((o['s1'] + PAD) * SR); seg = pcm[o['voice']][a:b].copy(); f = int(0.015 * SR)
        seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f); i = int((o['t0'] - PAD) * SR); i = max(0, i); mix[i:i + len(seg)] += seg
    mix = mix[:int(total * SR)]
    # mouth envelope (60 Hz) for lip-sync: smoothed RMS, normalised, little noise floor
    hop = SR // 60; n = len(mix) // hop; rms = np.sqrt(np.convolve(mix ** 2, np.ones(int(0.03 * SR)) / int(0.03 * SR), 'same'))[:n * hop:hop]
    rms = np.convolve(rms, np.ones(2) / 2, 'same'); ref = np.percentile(rms[rms > 0.01], 92) if (rms > 0.01).any() else 1.0
    env = np.clip((rms - 0.012) / max(1e-6, ref - 0.012), 0, 1.2)
    json.dump({'fps': 60, 'env': [round(float(x), 3) for x in env]}, open('engine/film/upacara-mouth.json', 'w'))
    wavfile.write(sys.argv[1], SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16)); print('voice ->', sys.argv[1])
