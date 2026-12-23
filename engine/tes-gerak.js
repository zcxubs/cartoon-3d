// Tes gerak karakter 10 dtk, latar putih: badan kaku miring dari telapak kaki, pindah pose ke pose secara lurus, tahan sebentar.
import { drawChar, CW, CH, OY, FOOT, RAKA, PAK, PHONE, REST } from './qchar.js';
const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 720), HH = +(Q.get('h') || 1280), DUR = 10;
const view = document.createElement('canvas'); view.width = WW; view.height = HH; document.body.appendChild(view); const g = view.getContext('2d');
const lerp = (a, b, k) => a + (b - a) * k, clamp = x => Math.max(0, Math.min(1, x));
const HIP = { e: [300, 870], h: [175, 960] };

// jadwal pose tiap karakter: gerak lurus 0,4-0,85 dtk lalu tahan 0,06-0,2 dtk, arah miring bergantian
function track(seed) {
  let s = seed; const rnd = (a, b) => a + ((s = (s * 16807) % 2147483647) / 2147483647) * (b - a);
  const K = [{ t: 0, lean: 0, big: 1, tilt: 0, turn: 0 }]; let t = 0, side = seed % 2 ? 1 : -1;
  while (t < DUR) {
    t += rnd(0.4, 0.85); side = -side;
    const k = { t, lean: side * rnd(1.2, 2.8), big: rnd(1, 1.045), tilt: rnd(-0.035, 0.035), turn: rnd(-0.28, 0.28) }; K.push(k);
    t += rnd(0.06, 0.2); K.push({ ...k, t });
  }
  return t => { let i = 1; while (i < K.length - 1 && K[i].t < t) i++; const a = K[i - 1], b = K[i], u = clamp((t - a.t) / (b.t - a.t)), o = {}; for (const n of ['lean', 'big', 'tilt', 'turn']) o[n] = lerp(a[n], b[n], u); return o; };
}

const TALK = { R: [[3.8, 5.9], [8.0, 9.6]], D: [[0.8, 3.4], [6.2, 7.6]] };
const chars = [
  { key: 'D', look: PAK, x: 0.27, path: track(11), blink: 0.5, arms: { armL: HIP, armR: PHONE, phone: 'bayar' }, brow: -0.5 },
  { key: 'R', look: RAKA, x: 0.73, path: track(8), blink: 1.6, arms: { armL: REST, armR: REST }, brow: 0.5 },
];
for (const c of chars) { c.cv = document.createElement('canvas'); c.cv.width = CW; c.cv.height = CH; c.cx = c.cv.getContext('2d'); }
const PIVOT = FOOT - OY + 20; // telapak kaki di kanvas karakter

function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, WW, HH);
  const scale = WW * 0.5 / 720, floor = HH * 0.84;
  for (const c of chars) {
    const p = c.path(t), talk = TALK[c.key].find(([a, b]) => t >= a && t < b);
    c.cx.setTransform(1, 0, 0, 1, 0, 0); c.cx.clearRect(0, 0, CW, CH);
    drawChar(c.cx, c.look, { ...c.arms, turn: p.turn, tilt: p.tilt, eyes: 'dot', brow: c.brow, blink: Math.abs(((t + c.blink) % 2.6) - 1.3) < 0.07 ? 1 : 0, mouth: talk ? (Math.floor((t - talk[0]) * 9) % 2 === 0 ? 'o' : 'flat') : 'flat' });
    g.save(); g.translate(c.x * WW, floor); g.rotate(p.lean * Math.PI / 180); g.scale(scale * p.big, scale * p.big); g.drawImage(c.cv, -CW / 2, -PIVOT); g.restore();
  }
}
window.DUR = DUR;
window.frame = t => { render(t); return view.toDataURL('image/jpeg', 0.95); };
render(0); window.ready = true;
