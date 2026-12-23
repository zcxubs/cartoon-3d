# Unduh tekstur + langit CC0 dari Poly Haven (dipakai di GitHub Actions). Gagal = adegan pakai material buatan sendiri.
import json, os, sys, urllib.request
OUT = sys.argv[1] if len(sys.argv) > 1 else 'blender/assets'
TEX = {'tanah': 'dirt_floor', 'kayu': 'weathered_brown_planks', 'tembok': 'yellow_plaster_02'}
SKY = 'kloofendal_48d_partly_cloudy_puresky'
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'cartoon-3d-render'}), timeout=60).read()
def save(url, name):
    open(os.path.join(OUT, name), 'wb').write(get(url)); print('ok', name)
os.makedirs(OUT, exist_ok=True)
for key, slug in TEX.items():
    try:
        f = json.loads(get(f'https://api.polyhaven.com/files/{slug}'))
        for kind, short in (('Diffuse', 'col'), ('nor_gl', 'nor'), ('Rough', 'rgh')):
            if kind in f: save(f[kind]['1k']['jpg']['url'], f'{key}_{short}.jpg')
    except Exception as e: print('gagal', slug, e)
try:
    f = json.loads(get(f'https://api.polyhaven.com/files/{SKY}')); save(f['hdri']['2k']['hdr']['url'], 'langit.hdr')
except Exception as e: print('gagal', SKY, e)
