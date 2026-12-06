# cartoon-3d

Video pendek 3D bergaya kartun (vertikal 9:16) dirender di GitHub Actions. Isi saat ini: **"Budi disuruh maju"**, 15 detik, kelas SMA Indonesia, subtitle + SFX.

Engine: three.js (karakter rig Mixamo "Xbot" dengan kepala putih bulat), dirender di Chrome headless lalu dirangkai dengan ffmpeg. SFX disintesis dari kode, tanpa file audio.

## Cara render (tanpa install apa pun)

1. Buka tab **Actions** -> **Render video** -> **Run workflow**.
2. Pilih `mode`:
   - `preview`: render 10 still (±1-2 menit). Hasil: artifact `preview` berisi `sheet.jpg`. Pakai ini dulu untuk cek tampilan.
   - `video`: render penuh, dibagi 6 job paralel (±5-8 menit total). Hasil: artifact `budi-maju-ke-depan` berisi `.mp4` (+ `sfx.wav`).
3. Unduh artifact dari halaman run.

Opsi: `width`/`height`/`fps` (default 1080x1920 @30), `ao` (ambient occlusion, lebih halus tapi lebih lambat).

## Struktur

| Path | Fungsi |
|---|---|
| `engine/classroom.js` | Skit: karakter, animasi, kamera, subtitle, `window.frame(t)` |
| `engine/classroom-set.js` | Set kelas (papan tulis, jendela, meja-kursi, bendera, jam, dst.) |
| `engine/classroom-faces.js` | Ekspresi wajah |
| `engine/stickrig.js`, `engine/post.js` | Rig karakter dan post-processing (bokeh, grading) |
| `engine/film/timeline.json` | **Satu sumber waktu**: cue animasi, subtitle (dipakai juga oleh SFX) |
| `engine/render-classroom.cjs` | Render frame lewat Chrome headless (still / video / shard) |
| `tools/make_sfx.py` | Sintesis SFX dari `timeline.json` |
| `scripts/fetch-assets.sh` | Unduh `Xbot.glb` dan font (tidak disimpan di repo) |
| `scripts/assemble.sh` | Frame JPEG + SFX -> MP4 |

## Mengubah isi video

- **Teks subtitle / waktu kejadian:** edit `engine/film/timeline.json` (`subs`, `cues`). SFX otomatis ikut bergeser.
- **Soal di papan dan jawaban Budi:** `drawBoard()` di `engine/classroom-set.js`.
- **Murid-murid:** daftar `SPEC` di `engine/classroom.js` (rambut, kegiatan, posisi bangku).
- Jalankan `preview` lagi setelah mengubah sesuatu.

## Jalankan lokal (opsional)

```bash
cd engine && npm ci && bash ../scripts/fetch-assets.sh
node render-classroom.cjs out/still.mp4 540 960 30 3.4 6.4   # still di detik 3.4 dan 6.4 -> engine/out/
npm run render                                                # video penuh tanpa suara -> engine/out/classroom.mp4
```

Butuh Google Chrome/Chromium (`CHROME=/path/ke/chrome` jika tidak di lokasi standar), Node 22, ffmpeg, dan `pip install numpy scipy` untuk SFX.

## Lisensi aset pihak ketiga

`Xbot.glb` (three.js examples) serta font Anton dan Inter (SIL OFL) diunduh saat build dan tidak disimpan di repo ini.

## Sumber kode

`engine/stickrig.js` dan `engine/post.js` berasal dari [thuann-vn/claude-3d-animated-shorts](https://github.com/thuann-vn/claude-3d-animated-shorts) (MIT, lihat `LICENSE`). Skit kelas, set, SFX, dan workflow render ditulis khusus untuk repo ini.

## Video 2: "Perang Dunia I" (edukasi, 1:49)

Peta 3D (negara diekstrusi dari world-atlas), orang-orang anonim, narasi ElevenLabs + subtitle per kata + SFX tipis. 720x1280, 30 fps.

- Render: Actions -> **Render Perang Dunia I** -> `preview` (contact sheet) atau `video` (8 shard paralel, hasil artifact `perang-dunia-1`).
- Suara: `assets/audio/ww1-voice.mp3`; naskah per kalimat: `engine/film/ww1-script.txt`.
- Sinkron suara-naskah: `python3 tools/align_audio.py assets/audio/ww1-voice.mp3 engine/film/ww1-script.txt engine/film/ww1-timeline.json`.
- Cue visual/SFX: `engine/film/ww1-cues.json`. Adegan: `engine/ww1.js`. SFX: `tools/make_sfx_ww1.py` (volume lewat input `sfx_volume`, 0 = tanpa SFX).
- Catatan: batas negara di peta adalah negara modern (aproksimasi, bukan batas 1914).

## Senin Paling Sial — Part 1 (Upacara)
3D short from two ElevenLabs recordings (`assets/audio/upacara-finn.mp3`, `upacara-naya.mp3`). `engine/upacara.js` + `upacara.html`; timing comes from `tools/align_audio.py` → `tools/build_upacara.py`. Render with Actions → **Render Senin Paling Sial Part 1** (1080x1920, 30 fps, artifact `senin-paling-sial-part1`).
