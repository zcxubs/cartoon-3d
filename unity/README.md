# Metode Unity (tes)

Metode ketiga, di samping three.js (`engine/`) dan Blender (`blender/`). Adegan dibuat dari kode (`Assets/Editor/Render.cs`) dan dirender di GitHub Actions lewat GameCI. Karakter 2D digambar dari `engine/schar.js`.

Butuh 3 secret di repo ini (Settings > Secrets and variables > Actions):

| Nama | Isi |
|---|---|
| `UNITY_LICENSE` | seluruh isi file `Unity_lic.ulf` |
| `UNITY_EMAIL` | email akun Unity |
| `UNITY_PASSWORD` | password akun Unity |

Hasil: artifact `unity-tes` dan cabang `unity-hasil`.
