#!/usr/bin/env python3
"""Timeline "Kucing di Bangku" (15 dtk): cue + caption. Dipakai animasi (engine/malam.js) dan audio (tools/make_audio_malam.py)."""
import json, os
FILM = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'engine', 'film')
cues = dict(rustle=2.7, leap=4.0, land=4.55, scare_end=5.4, relief=5.6, leap2=8.0, land2=8.5, laugh=8.7, whip=11.5, accept=13.3, end=15.0)
subs = [dict(t0=0.3, t1=2.4, text='Malam di kampung.', hl='kampung'), dict(t0=2.8, t1=3.9, text='Eh... ada suara.', hl='suara'),
        dict(t0=4.05, t1=5.3, text='AAAAH!', hl='AAAAH!'), dict(t0=5.7, t1=7.6, text='Cuma kucing.', hl='kucing'),
        dict(t0=8.3, t1=9.6, text='Lho?!', hl='Lho?!'), dict(t0=11.0, t1=13.0, text='Jangan gerak, Pak!', hl='gerak,'),
        dict(t0=13.4, t1=15.0, text='Kucingnya betah.', hl='betah.')]
for s in subs:
    ws = s['text'].split(); n = len(ws); d = (s['t1'] - s['t0'] - 0.3) / max(n, 1)
    s['words'] = [[w, round(s['t0'] + i * d, 3), 1 if w.lower() == s['hl'].lower() else 0] for i, w in enumerate(ws)]
json.dump(dict(title='Kucing di Bangku', duration=15.0, cues=cues, subs=subs), open(os.path.join(FILM, 'malam-timeline.json'), 'w'), ensure_ascii=False, indent=1)
print('ok')
