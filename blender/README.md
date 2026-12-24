# Metode Blender

Metode kedua pembuatan animasi, di samping three.js (`engine/`). Karakter 2D tetap digambar kode yang sama (`engine/schar.js`), dunianya dibuat dan dirender Blender Cycles (CPU).

| File | Isi |
|---|---|
| `masjid.py` | Adegan tes teras masjid siang hari, 3 sudut kamera (gambar diam) |
| `chars.cjs` | Karakter 2D jadi PNG transparan |
| `fetch_assets.py` | Unduh tekstur + langit CC0 dari Poly Haven (kalau gagal pakai material buatan) |

Render di GitHub: workflow **Render Blender (tes)**. Hasilnya di artifact `blender-tes` dan di cabang `blender-hasil`.

```
node blender/chars.cjs out/chars
python blender/masjid.py --chars out/chars --assets blender/assets --out out --res 720 --samples 8 --bounces 2
```
