#!/usr/bin/env python3
"""Timeline "Bola Masuk Sumur" (15 dtk): cue, caption. Dipakai bersama oleh animasi (engine/desa.js) dan audio (tools/make_audio_desa.py)."""
import json, os
FILM = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'engine', 'film')
cues = dict(kick=2.4, plop1=3.65, kid_run=3.8, tani_in=4.2, ibu_in=4.6, kakek_in=4.5, gather=6.2, poke0=6.9, bucket_down=6.8, bucket_low=8.2, over=8.9, bucket_up=9.2,
            pop=10.3, catch=11.1, walk_back=11.3, kick2=12.4, plop2=13.65, groan=13.7, whip_face=13.5, end=15.0)
subs = [dict(t0=0.2, t1=2.5, text='Sore hari di kampung.', hl='kampung'), dict(t0=3.5, t1=5.1, text='Bolanya masuk sumur!', hl='sumur'),
        dict(t0=5.5, t1=8.7, text='Semua mau bantu.', hl='bantu'), dict(t0=9.5, t1=11.6, text='Dapat!', hl='Dapat'), dict(t0=13.6, t1=15.0, text='Lagi?!', hl='Lagi')]
for s in subs:
    ws = s['text'].split(); n = len(ws); d = (s['t1'] - s['t0'] - 0.3) / max(n, 1)
    s['words'] = [[w, round(s['t0'] + i * d, 3), 1 if w.strip('.,!?').lower() == s['hl'].lower() else 0] for i, w in enumerate(ws)]
json.dump(dict(title='Bola Masuk Sumur', duration=15.0, cues=cues, subs=subs), open(os.path.join(FILM, 'desa-timeline.json'), 'w'), ensure_ascii=False, indent=1)
print('ok')
