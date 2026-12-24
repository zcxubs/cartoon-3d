// versi polos (toon) dari schar2.js: tanpa serat/lipatan/gradasi.
// (salinan schar.js untuk tes gang) + tekstur rambut/kain/kulit, noleh 3/4: telinga muncul cuma pas noleh, badan ikut muter.
const INK = '#1b100b', HAIR = '#22130d';
export const CW = 900, CH = 1730, OX = 90, OY = 40, FOOT = 1749;

const OUT = [[480,57],[600,68],[690,95],[780,150],[850,220],[910,300],[950,390],[968,490],[978,600],[978,700],[965,780],[935,870],[880,950],[800,1015],[700,1055],[600,1072],[500,1075],[400,1068],[300,1045],[220,1000],[150,930],[105,850],[75,760],[55,650],[48,550],[55,450],[78,350],[125,260],[200,165],[300,100],[390,66]];
const HC = [513, 560];
const SKIN = OUT.map(p => [HC[0] + (p[0] - HC[0]) * 0.87, HC[1] + (p[1] - HC[1]) * 0.885]);
const MOUTH = [[228,766],[300,775],[400,782],[500,780],[600,768],[714,743],[692,798],[640,865],[580,915],[520,940],[470,943],[410,925],[340,880],[275,825]];
const BOUT = [[320,20],[440,15],[560,20],[670,40],[710,100],[755,180],[800,280],[822,370],[816,470],[813,560],[812,640],[808,730],[790,840],[745,940],[680,1010],[580,1060],[500,1070],[420,1065],[300,1030],[210,965],[150,890],[115,800],[97,700],[93,600],[88,500],[80,430],[78,355],[90,270],[125,180],[170,100],[215,40]];
const BIN = [[320,75],[430,68],[560,70],[660,90],[700,190],[730,300],[745,420],[750,520],[752,620],[746,730],[725,840],[680,920],[600,990],[500,1012],[390,1002],[290,950],[220,870],[180,790],[158,700],[148,600],[143,450],[152,330],[172,220],[205,115]];

const K = 0.55, T = p => [540 + (p[0] - 513) * K, 115 + (p[1] - 57) * K];
const B = p => [540 + (p[0] - 445) * 0.47, 620 + (p[1] - 15) * 0.47];
function curve(g, P, M) {
  const Q = P.map(M), n = Q.length; g.beginPath(); g.moveTo(...Q[0]);
  for (let i = 0; i < n; i++) { const a = Q[(i - 1 + n) % n], b = Q[i], c = Q[(i + 1) % n], d = Q[(i + 2) % n]; g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  g.closePath();
}
const path = (g, P, M) => { g.beginPath(); P.map(M).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); };
const poly = (g, P, M, c) => { path(g, P, M); g.closePath(); g.fillStyle = c; g.fill(); };
const line = (g, P, M, w, c = INK) => { path(g, P, M); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const dot = (g, x, y, r, c = INK) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
const mix = (a, b, k) => a + (b - a) * k;

function arm(g, s, A) {
  // A: {e:[x,y], h:[x,y]} relatif ke tengah badan (x positif = keluar dari badan)
  const P = p => [540 + s * p[0], p[1]], S = P([146, 741]), E = P(A.e), H = P(A.h);
  g.strokeStyle = INK; g.lineWidth = 18; g.lineCap = 'round';
  g.beginPath(); g.moveTo(...S); g.bezierCurveTo(mix(S[0], E[0], 0.8), mix(S[1], E[1], 0.55), E[0], E[1], H[0], H[1]); g.stroke();
  dot(g, H[0], H[1], 25);
}
export const REST = { e: [232, 893], h: [226, 1036] };
export const lerpArm = (a, b, k) => ({ e: [mix(a.e[0], b.e[0], k), mix(a.e[1], b.e[1], k)], h: [mix(a.h[0], b.h[0], k), mix(a.h[1], b.h[1], k)] });

// L = tampilan tetap, S = keadaan frame: {turn, blink, eyes, mouth, armL, armR, walk, walkAmt, brow}
// pola acak tetap (tidak berubah antar frame)
const h1 = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
function weave(g, n, x0, y0, w, h) { return; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.13)' : 'rgba(30,0,0,0.13)'; g.fillRect(x0 + h1(i) * w, y0 + h1(i + 999) * h, 3, 9); } }
function folds(g, list, M) { return; for (const [a, c, b] of list) { g.beginPath(); g.moveTo(...M(a)); g.quadraticCurveTo(...M(c), ...M(b)); g.lineWidth = 11; g.strokeStyle = 'rgba(40,0,10,0.24)'; g.stroke(); g.beginPath(); g.moveTo(...M([a[0], a[1] - 22])); g.quadraticCurveTo(...M([c[0], c[1] - 22]), ...M([b[0], b[1] - 22])); g.lineWidth = 7; g.strokeStyle = 'rgba(255,235,220,0.18)'; g.stroke(); } }
function skinShade(g, face, turn) { return; g.save(); curve(g, face, T); g.clip(); const [cx, cy] = T([513 + turn * 170, 540]); const r = g.createRadialGradient(cx, cy - 20, 60, cx, cy, 320); r.addColorStop(0, 'rgba(255,240,215,0.22)'); r.addColorStop(0.55, 'rgba(255,220,190,0)'); r.addColorStop(1, 'rgba(150,60,30,0.34)'); g.fillStyle = r; g.fillRect(0, 0, 1100, 800); for (const x of [260, 690]) { const [px, py] = T([x + turn * 170, 745]); const b = g.createRadialGradient(px, py, 0, px, py, 48); b.addColorStop(0, 'rgba(230,90,70,0.3)'); b.addColorStop(1, 'rgba(230,90,70,0)'); g.fillStyle = b; g.fillRect(px - 50, py - 50, 100, 100); } g.restore(); }
function strands(g, turn, col) { return; g.lineWidth = 4; for (let i = 0; i < 90; i++) { const u = h1(i), x = 40 + u * 950, bend = (x - 470 - turn * 200) * 0.35; g.beginPath(); g.moveTo(...T([470 + turn * 150 + (x - 470) * 0.3, 40 + h1(i + 50) * 120])); g.quadraticCurveTo(...T([x, 170 + h1(i + 7) * 90]), ...T([x + bend, 420 + h1(i + 13) * 260])); g.strokeStyle = i % 3 ? 'rgba(150,100,70,0.34)' : 'rgba(0,0,0,0.5)'; g.stroke(); } }

export function drawChar(g, L, S) {
  const turn = S.turn || 0, A = Math.abs(turn), blink = S.blink || 0;
  g.save(); g.translate(-OX, -OY); g.lineJoin = 'round'; g.lineCap = 'round';
  // kaki + telapak (+ sandal / sepatu bot, satu kaki bisa diangkat)
  for (const s of [-1, 1]) {
    const ph = (S.walk || 0) + (s > 0 ? Math.PI : 0), amt = S.walkAmt || 0, up2 = s > 0 ? (S.lift || 0) : 0;
    const fx = 540 + s * 66 + Math.sin(ph) * 62 * amt + up2 * 70, fy = 1720 - Math.max(0, Math.cos(ph)) * 55 * amt - up2 * 230;
    if (up2 > 0.02) line(g, [[540 + s * 62, 1086], [540 + s * 70 + up2 * 140, 1400 - up2 * 90], [fx, fy]], p => p, 18);
    else line(g, [[540 + s * 62, 1086], [fx, fy]], p => p, 18);
    const sd = s > 0 ? S.shoeL : S.shoeR;
    if (S.boots) { g.beginPath(); g.roundRect(fx - 34, fy - 130, 68, 140, 20); g.fillStyle = '#e8b923'; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(fx + s * 22, fy + 8, 56, 27, 0, 0, 7); g.fill(); g.stroke(); }
    else { g.beginPath(); g.ellipse(fx + s * 14, fy + 6, 40, 23, s * 0.08, 0, 7); g.fillStyle = INK; g.fill();
      if (sd) { g.beginPath(); g.roundRect(fx + s * 16 - 62, fy + 17, 124, 30, 15); g.fillStyle = sd; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(fx + s * 16 - 34, fy + 16); g.lineTo(fx + s * 16, fy - 14); g.lineTo(fx + s * 16 + 34, fy + 16); g.lineWidth = 15; g.strokeStyle = sd; g.stroke(); } }
  }
  // badan
  g.fillStyle = INK; curve(g, BOUT, B); g.fill();
  g.save(); curve(g, BIN, B); g.clip();
  const q = turn * 95;
  poly(g, [[0,0],[900,0],[900,1100],[0,1100]], B, L.shirt);
  if (L.stripes) for (let x = 120; x < 800; x += 62) line(g, [[x + q, 30], [x + 40 + q, 800]], B, 11, L.stripes);
  if (L.collar) { poly(g, [[345 + q, 55], [450 + q, 150], [330 + q, 175]], B, L.collar); poly(g, [[555 + q, 55], [450 + q, 150], [570 + q, 175]], B, L.collar); line(g, [[450 + q, 150], [455 + q, 800]], B, 6); for (const y of [240, 370, 500, 630]) dot(g, ...B([452 + q, y]), 7, '#efe6d2'); }
  else { g.beginPath(); g.ellipse(...B([445 + q, 62]), 62, 40, 0, 0, Math.PI); g.lineWidth = 10; g.strokeStyle = L.neck; g.stroke(); }
  poly(g, [[0,790],[230,782],[450,790],[720,776],[900,772],[900,1100],[0,1100]], B, L.pants);
  if (L.sarong) { for (let x = 170; x < 760; x += 110) line(g, [[x, 790], [x, 1060]], B, 7, L.sarong); line(g, [[100, 900], [800, 890]], B, 7, L.sarong); }
  line(g, [[130, 794], [450, 788], [760, 774]], B, 9);
  if (L.flowers) for (let i = 0; i < 22; i++) { const x = 170 + (i * 137) % 560, y = 160 + (i * 211) % 820; for (let k = 0; k < 4; k++) dot(g, ...B([x + Math.cos(k * 1.57) * 20, y + Math.sin(k * 1.57) * 20]), 7, L.flowers); dot(g, ...B([x, y]), 5, '#f6d24a'); }
  // tekstur kain, lipatan, bayangan samping badan
  weave(g, 2600, 270, 620, 560, 500);
  folds(g, [[[150, 420], [260, 470], [330, 560]], [[760, 380], [660, 470], [590, 500]], [[180, 720], [330, 690], [470, 730]], [[520, 860], [600, 930], [640, 1040]]], B);
  { const x0 = B([90, 0])[0], x1 = B([820, 0])[0], gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, `rgba(30,0,20,${turn > 0 ? 0.42 : 0.22})`); gr.addColorStop(0.3 + turn * 0.12, 'rgba(30,0,20,0)'); gr.addColorStop(0.7 + turn * 0.12, 'rgba(255,220,170,0)'); gr.addColorStop(1, `rgba(30,0,20,${turn < 0 ? 0.36 : 0.1})`); g.fillStyle = gr; g.fillRect(0, 0, 1100, 1800); }
  g.restore();
  const aL = S.armL || REST, aR = S.armR || REST;
  const up = a => a.h[1] < 700;
  if (S.phone) { g.save(); g.translate(540, 865); g.rotate(-0.04); g.beginPath(); g.roundRect(-62, -108, 124, 216, 18); g.fillStyle = '#16161c'; g.fill(); g.fillStyle = '#f4f6f8'; g.fillRect(-52, -92, 104, 182); g.fillStyle = S.phone === 'ok' ? '#22a05a' : '#2f6fe0'; g.fillRect(-52, -92, 104, 40); g.fillStyle = '#c4c8d0'; for (let i = 0; i < 4; i++) g.fillRect(-40, -34 + i * 24, 80, 9); g.fillStyle = S.phone === 'ok' ? '#22a05a' : '#f08a1c'; g.fillRect(-40, 62, 80, 22); g.restore(); }
  if (!up(aL)) arm(g, -1, aL); if (!up(aR)) arm(g, 1, aR);
  // kepala
  g.save(); g.translate(540, 660); g.rotate(turn * 0.045 + (S.tilt || 0)); g.translate(-540, -660);
  g.fillStyle = HAIR; curve(g, OUT, T); g.fill();
  g.fillStyle = L.skin; curve(g, SKIN, T); g.fill();
  if (!L.hijab) skinShade(g, SKIN, turn);
  if (L.hijab) {
    g.fillStyle = L.hijab; curve(g, OUT, T); g.fill();
    const face = SKIN.map(p => [HC[0] + (p[0] - HC[0]) * (0.86 - 0.06 * A) + turn * 170, HC[1] + (p[1] - HC[1]) * 0.84 + 55]);
    { g.save(); curve(g, OUT, T); g.clip(); weave(g, 1800, 280, 110, 520, 520); folds(g, [[[120, 380], [190, 200], [420, 100]], [[900, 420], [850, 250], [660, 110]], [[140, 780], [300, 1010], [520, 1040]], [[880, 800], [800, 960], [650, 1030]]].map(f => f.map(p => [p[0] - turn * 40, p[1]])), T); g.restore(); }
    g.fillStyle = L.skin; curve(g, face, T); g.fill(); skinShade(g, face, turn); g.lineWidth = 8; g.strokeStyle = INK; curve(g, face, T); g.stroke();
    g.lineWidth = 30 * K; g.strokeStyle = INK; curve(g, OUT, T); g.stroke();
  } else {
  // rambut: hanya bagian atas, sisi belakang tumbuh lebih banyak saat noleh
  const shift = p => { const w = Math.min(1, Math.max(0, (p[0] - 120) / 800)), back = turn > 0 ? 1 - w : w; return [p[0] + turn * (50 + 190 * back), p[1]]; };
  g.save(); curve(g, OUT, T); g.clip();
  const inner = [[905,690],[855,590],[795,450],[750,368],[650,338],[555,275],[500,270],[430,282],[330,355],[215,402],[170,455],[140,560],[118,690]].map(shift);
  poly(g, [[-100,720], [-100,-100], [1150,-100], [1150,720], ...inner], T, (L.hair || HAIR));
  path(g, [[-100,720], [-100,-100], [1150,-100], [1150,720], ...inner], T); g.closePath(); g.clip(); strands(g, turn, L.hair || HAIR);
  g.restore();
  g.lineWidth = 60 * K; g.strokeStyle = (L.hair || HAIR); curve(g, OUT.map(p => [HC[0] + (p[0] - HC[0]) * 0.94, HC[1] + (p[1] - HC[1]) * 0.945]), T); g.stroke();
  if (L.cap) { g.save(); curve(g, OUT, T); g.clip(); poly(g, [[0,0],[1040,0],[1040,330],[780,285],[500,262],[240,290],[0,345]], T, L.cap); g.restore(); const c = turn * 110; g.beginPath(); g.moveTo(...T([190 + c, 300])); g.quadraticCurveTo(...T([500 + c, 215]), ...T([850 + c, 300])); g.quadraticCurveTo(...T([520 + c, 395]), ...T([190 + c, 300])); g.fillStyle = L.cap; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); }
  if (L.peci) { g.save(); curve(g, OUT, T); g.clip(); poly(g, [[0,0],[1040,0],[1040,300],[760,268],[500,250],[250,272],[0,310]], T, '#14141c'); g.restore(); line(g, [[120,285],[330,252],[520,240],[720,252],[912,292]], T, 10, '#3a3a4a'); }
  }
  if (!L.hijab && A > 0.25) { const s = turn > 0 ? -1 : 1, [x, y] = T([513 + s * (430 - (A - 0.25) * 300), 665]); g.beginPath(); g.ellipse(x, y, 42, 54, s * 0.15, 0, 7); g.fillStyle = L.skin; g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x - s * 6, y + 4, 22, s > 0 ? -1.9 : -1.25, s > 0 ? 1.9 : 4.4, s < 0 && false); g.lineWidth = 8; g.strokeStyle = 'rgba(120,60,35,0.85)'; g.stroke(); }
  const F = p => [p[0] + turn * 170 * ((p[0] - 467) * turn > 0 ? 1 - 0.3 * Math.min(1, Math.abs(p[0] - 467) / 220) : 1), p[1]];
  // alis (brow: -1 marah .. 1 heran)
  const br = S.brow || 0;
  for (const [a, c, b, s] of [[[238,418],[318,364],[400,404],-1],[[515,398],[590,352],[674,408],1]]) {
    const inY = -br * 34, outY = br < 0 ? br * 8 : -br * 20;
    const p0 = F([a[0], a[1] + (s < 0 ? outY : inY)]), pc = F([c[0], c[1] - Math.max(0, br) * 26 + Math.max(0, -br) * 16]), p1 = F([b[0], b[1] + (s < 0 ? inY : outY)]);
    g.beginPath(); g.moveTo(...T(p0)); g.quadraticCurveTo(...T(pc), ...T(p1)); g.lineWidth = 36 * K; g.strokeStyle = HAIR; g.stroke();
  }
  // mata
  const eyes = S.eyes || 'dot';
  for (const e of [[340,620],[594,610]]) {
    const far = (e[0] - 467) * turn > 0 ? 1 - 0.3 * A : 1, [x, y] = T(F(e));
    if (eyes === 'happy' || blink > 0.8) { g.beginPath(); g.moveTo(x - 26 * far, y + 8); g.quadraticCurveTo(x, y + (eyes === 'happy' ? -26 : 12), x + 26 * far, y + 8); g.lineWidth = 14; g.strokeStyle = '#3a1f12'; g.stroke(); }
    else if (eyes === 'wide') { g.beginPath(); g.ellipse(x, y, 36 * far, 40, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); dot(g, x + turn * 8, y, 12 * far); }
    else { g.beginPath(); g.ellipse(x, y, 37 * K * far, 62 * K * (1 - blink), 0, 0, 7); g.fillStyle = '#3a1f12'; g.fill(); }
  }
  if (L.glasses) { g.lineWidth = 9; g.strokeStyle = INK; for (const e of [[340,620],[594,610]]) { const [x, y] = T(F(e)); g.beginPath(); g.ellipse(x, y, 46, 46, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(T(F([340,620]))[0] + 46, T(F([340,620]))[1] - 6); g.lineTo(T(F([594,610]))[0] - 46, T(F([594,610]))[1] - 6); g.stroke(); }
  if (S.sweat) { const [x, y] = T([855 + turn * 60, 470]); g.beginPath(); g.moveTo(x, y - 46); g.quadraticCurveTo(x + 34, y + 12, x, y + 20); g.quadraticCurveTo(x - 34, y + 12, x, y - 46); g.fillStyle = '#8fd4f4'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  if (L.stubble) for (let i = 0; i < 40; i++) dot(g, ...T([330 + (i * 97) % 360 + turn * 170, 975 + (i * 53) % 55 - Math.abs(((i * 97) % 360) - 180) * 0.25]), 3.5, '#6a5040');
  if (L.stache) { const sx = turn * 170 * K, [x, y] = T([471, 735]); g.beginPath(); g.moveTo(x + sx, y - 12); g.bezierCurveTo(x + sx + 40, y - 26, x + sx + 78, y - 2, x + sx + 92, y + 20); g.bezierCurveTo(x + sx + 55, y + 12, x + sx + 25, y + 14, x + sx, y + 6); g.bezierCurveTo(x + sx - 25, y + 14, x + sx - 55, y + 12, x + sx - 92, y + 20); g.bezierCurveTo(x + sx - 78, y - 2, x + sx - 40, y - 26, x + sx, y - 12); g.fillStyle = HAIR; g.fill(); }
  // mulut
  const mouth = S.mouth || 'smile';
  g.save(); g.translate(turn * 170 * K, L.stache ? 16 : 0); const [mx, my] = T([471, 830]); g.translate(mx, my); g.scale(1 - 0.14 * A, 1); g.translate(-mx, -my);
  g.strokeStyle = INK; g.lineWidth = 17;
  if (mouth === 'grin') {
    g.fillStyle = HAIR; curve(g, MOUTH, T); g.fill();
    for (const t of [[[278,798],[316,798],[318,830]],[[330,806],[378,808],[378,830],[332,830]],[[392,810],[440,810],[440,830],[392,830]],[[452,809],[501,809],[501,827],[452,827]],[[513,805],[562,802],[563,822],[514,826]],[[574,798],[620,793],[622,815],[575,820]],[[634,790],[672,782],[638,818]]]) poly(g, t, T, '#fff');
  } else if (mouth === 'smile') { g.beginPath(); g.moveTo(mx - 72, my - 12); g.quadraticCurveTo(mx, my + 52, mx + 76, my - 18); g.stroke(); }
  else if (mouth === 'o') { g.beginPath(); g.ellipse(mx, my + 10, 30, 40, 0, 0, 7); g.fillStyle = '#4a1418'; g.fill(); g.lineWidth = 13; g.stroke(); }
  else { g.beginPath(); g.moveTo(mx - 45, my + 8); g.lineTo(mx + 45, my + 3); g.stroke(); }
  g.restore(); g.restore();
  if (up(aL)) arm(g, -1, aL); if (up(aR)) arm(g, 1, aR);
  g.restore();
}

export const RAKA = { skin: '#ecc89c', shirt: '#d8332f', neck: '#9c1f1f', pants: '#3c5f93' };
export const PAK = { skin: '#d9a675', shirt: '#8a4f2a', stripes: '#c98d52', collar: '#a86a3a', pants: '#2f6a52', sarong: '#8fc3a2', peci: true, stache: true };
export const PHONE = { e: [215, 900], h: [62, 930] };
export const SARI = { skin: '#eec19a', shirt: '#a8385a', neck: '#6d2038', pants: '#a8385a', flowers: '#f4cdd8', hijab: '#2f7f74' };
export const DEDI = { skin: '#c89064', shirt: '#24242c', collar: '#3a3a46', pants: '#3a3f55', cap: '#1d1d24', stubble: true };
export const RT = { skin: '#d3a074', shirt: '#2f5f9e', stripes: '#6f97cc', collar: '#3f70ad', pants: '#3b3b44', glasses: true, stache: true, hair: '#9a9aa2' };
export const WARGA1 = { skin: '#e0ac7e', shirt: '#e9a52e', neck: '#a8701a', pants: '#56617a', hijab: '#7a4a9c', flowers: '#f8d890' };
export const WARGA2 = { skin: '#c98f62', shirt: '#4f9a54', neck: '#2f6a34', pants: '#4a3a30', hair: '#1a1210' };
