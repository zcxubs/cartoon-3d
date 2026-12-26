// schar.js (tanpa telinga) + ekspresi gaya referensi.
// (salinan qchar.js untuk video Sandal: + angkat satu kaki, sandal/sepatu bot di kaki; + hijab, daster, topi, kacamata, uban, HP di dada)
// Karakter 2D gaya yang disetujui (badan-baru.html): kepala + badan dari titik kontur, digambar ulang tiap frame.
// Noleh: tanpa telinga; rambut hanya di bagian atas, bawahnya kulit + outline.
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
export const EKSPRESI = {
  dot: { eye: 'lid', brow: [-3, -3] }, melek: { eye: 'dot', brow: [0, 2] }, males: { eye: 'lid', brow: [-10, -10], low: true }, datar: { eye: 'lid', brow: [-3, -3] },
  sinis: { eye: 'sinis', brow: [-14, 8] }, marah: { eye: 'sinis', brow: [-20, 16] }, sedih: { eye: 'dot', brow: [18, -10] },
  happy: { eye: 'happy', brow: [8, 6] }, merem: { eye: 'merem', brow: [4, 4] }, jepit: { eye: 'jepit', brow: [14, -8] }, wide: { eye: 'wide', brow: [20, 14] },
};

// tampak samping (menghadap kanan; S.side = -1 untuk menghadap kiri)
function drawSide(g, L, S) {
  g.save(); g.translate(-OX, -OY); g.lineJoin = 'round'; g.lineCap = 'round';
  if (S.side < 0) { g.translate(1080, 0); g.scale(-1, 1); }
  const amt = S.walkAmt || 0, ph = S.walk || 0, kaki = '#1b100b';
  const shape = (d, fill, lw = 18) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(p); } return p; };
  // kaki: paha + betis dengan lutut menekuk, telapak menghadap depan
  const leg = (p, hipx) => { const sw = Math.sin(p) * amt, angkat = Math.max(0, Math.cos(p)) * amt;
    const fx = hipx + sw * 170, fy = 1720 - angkat * 95, kx = (hipx + fx) / 2 + 12 + angkat * 75, ky = 1405 - angkat * 45;
    line(g, [[hipx, 1080], [kx, ky], [fx, fy]], q => q, 19, kaki); g.beginPath(); g.ellipse(fx + 24, fy + 6, 50, 23, 0, 0, 7); g.fillStyle = kaki; g.fill(); };
  const arm1 = (p, dx) => { const sw = -Math.sin(p) * amt, hx = 540 + dx + sw * 150, hy = 1030 - Math.abs(sw) * 35; g.beginPath(); g.moveTo(536 + dx, 745); g.quadraticCurveTo(505 + dx + sw * 40, 905, hx, hy); g.lineWidth = 19; g.strokeStyle = INK; g.stroke(); dot(g, hx, hy, 26); };
  arm1(ph + Math.PI, 14); leg(ph + Math.PI, 562); leg(ph, 522);
  // ransel di punggung
  if (S.bag) shape('M470 672 C380 668 318 720 316 830 C314 930 350 985 468 985 Z', '#2f2f36', 16);
  // badan
  const body = 'M505 630 C560 622 612 660 636 760 C668 860 680 950 660 1030 C640 1108 590 1125 530 1122 C460 1120 420 1085 418 990 C416 880 430 760 448 700 C462 650 478 634 505 630 Z';
  g.save(); g.clip(new Path2D(body)); g.fillStyle = L.shirt; g.fillRect(300, 560, 500, 620); g.fillStyle = L.pants; g.fillRect(300, 975, 500, 200);
  if (L.sma) { g.beginPath(); g.moveTo(596, 690); g.quadraticCurveTo(652, 790, 650, 905); g.lineTo(622, 932); g.quadraticCurveTo(618, 800, 574, 706); g.closePath(); g.fillStyle = L.tie || '#7b838f'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#22222a'; g.fillRect(300, 962, 500, 30); g.fillStyle = '#e8c25a'; g.fillRect(640, 960, 40, 34); }
  g.restore(); shape(body, null, 22);
  if (S.bag) for (const [w, c] of [[44, INK], [24, '#3a3a44']]) line(g, [[512, 648], [566, 720], [558, 860], [470, 950]], q => q, w, c);
  arm1(ph, -8);
  // kepala dari samping (tanpa telinga)
  g.save(); g.translate(540, 660); g.rotate(S.tilt || 0); g.translate(-540, -660);
  const head = 'M540 112 C665 110 748 180 774 280 C792 345 790 395 796 440 C830 468 836 496 800 508 C806 560 790 616 732 646 C676 676 600 680 520 672 C385 660 292 566 290 408 C288 240 392 114 540 112 Z';
  shape(head, L.skin, 0); g.save(); g.clip(new Path2D(head));
  shape('M200 40 L860 40 L860 268 C790 270 716 252 664 224 C648 290 604 326 548 346 C500 366 476 410 456 456 C424 524 372 568 290 596 L200 600 Z', L.hair || HAIR, 0); g.restore();
  shape(head, null, 24);
  const eyes = S.eyes || 'dot', ex = 706, ey = 420;
  const EX = EKSPRESI[eyes] || EKSPRESI.dot;
  g.beginPath(); g.moveTo(ex - 40, ey - 56 - EX.brow[1] * 0.6); g.lineTo(ex + 46, ey - 62 - EX.brow[0] * 0.6); g.lineWidth = 20; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 13;
  if (eyes === 'happy') { g.beginPath(); g.moveTo(ex - 22, ey + 8); g.quadraticCurveTo(ex, ey - 24, ex + 22, ey + 8); g.stroke(); }
  else if (eyes === 'merem' || (S.blink || 0) > 0.8) { g.beginPath(); g.moveTo(ex - 24, ey - 4); g.quadraticCurveTo(ex, ey + 14, ex + 24, ey - 4); g.stroke(); }
  else if (eyes === 'wide') { g.beginPath(); g.ellipse(ex, ey, 30, 38, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.stroke(); dot(g, ex + 8, ey, 10); }
  else if (EX.eye === 'dot') dot(g, ex + 4, ey, 19);
  else { g.save(); g.beginPath(); g.rect(ex - 40, ey - 4, 90, 60); g.clip(); dot(g, ex + 4, ey - 3, 23); g.restore(); g.beginPath(); g.moveTo(ex - 28, ey - 4); g.lineTo(ex + 34, ey - 4); g.lineWidth = 14; g.stroke(); }
  const mouth = S.mouth || 'flat', mx = 718, my = 562; g.lineWidth = 12; g.strokeStyle = INK;
  if (mouth === 'open' || mouth === 'grin') shape('M678 550 Q722 560 762 548 Q746 600 714 604 Q688 596 678 550 Z', '#4a0f1c', 10);
  else if (mouth === 'o') { g.beginPath(); g.ellipse(mx + 18, my + 8, 15, 22, 0, 0, 7); g.fillStyle = '#4a0f1c'; g.fill(); g.stroke(); }
  else if (mouth === 'smile') { g.beginPath(); g.moveTo(mx - 30, my - 6); g.quadraticCurveTo(mx + 6, my + 24, mx + 40, my - 4); g.stroke(); }
  else { g.beginPath(); g.moveTo(mx - 20, my + 4); g.lineTo(mx + 36, my); g.stroke(); }
  g.restore(); g.restore();
}

export function drawChar(g, L, S) {
  if (S.side) return drawSide(g, L, S);
  const turn = S.turn || 0, A = Math.abs(turn), blink = S.blink || 0;
  g.save(); g.translate(-OX, -OY); g.lineJoin = 'round'; g.lineCap = 'round';
  // kaki + telapak (+ sandal / sepatu bot, satu kaki bisa diangkat)
  if (S.sit) for (const s of [-1, 1]) { line(g, [[540 + s * 62, 1086], [540 + s * 150, 1150], [540 + s * 138, 1440]], p => p, 18); g.beginPath(); g.ellipse(540 + s * 152, 1446, 40, 23, s * 0.08, 0, 7); g.fillStyle = INK; g.fill(); }
  else for (const s of [-1, 1]) {
    const ph = (S.walk || 0) + (s > 0 ? Math.PI : 0), amt = S.walkAmt || 0, up2 = s > 0 ? (S.lift || 0) : 0;
    const fx = 540 + s * 66 + Math.sin(ph) * 62 * amt + up2 * 70, fy = 1720 - Math.max(0, Math.cos(ph)) * 55 * amt - up2 * 230;
    if (up2 > 0.02) line(g, [[540 + s * 62, 1086], [540 + s * 70 + up2 * 140, 1400 - up2 * 90], [fx, fy]], p => p, 18);
    else line(g, [[540 + s * 62, 1086], [fx, fy]], p => p, 18);
    const sd = s > 0 ? S.shoeL : S.shoeR;
    if (S.boots) { g.beginPath(); g.roundRect(fx - 34, fy - 130, 68, 140, 20); g.fillStyle = '#e8b923'; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(fx + s * 22, fy + 8, 56, 27, 0, 0, 7); g.fill(); g.stroke(); }
    else { g.beginPath(); g.ellipse(fx + s * 14, fy + 6, 40, 23, s * 0.08, 0, 7); g.fillStyle = INK; g.fill();
      if (sd) { g.beginPath(); g.roundRect(fx + s * 16 - 62, fy + 17, 124, 30, 15); g.fillStyle = sd; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(fx + s * 16 - 34, fy + 16); g.lineTo(fx + s * 16, fy - 14); g.lineTo(fx + s * 16 + 34, fy + 16); g.lineWidth = 15; g.strokeStyle = sd; g.stroke(); } }
  }
  if (S.bag) { const box = (x, y, w, h, rr, c, lw = 14) => { g.beginPath(); g.roundRect(x, y, w, h, rr); g.fillStyle = c; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }; if (L.sma) box(352, 690, 376, 290, 95, '#2f2f36'); else { box(325, 660, 430, 400, 110, '#2f2f36'); box(303, 850, 60, 150, 24, '#202026', 11); box(717, 850, 60, 150, 24, '#202026', 11); } }
  if (L.rok && L.long && !L.hijab) { g.beginPath(); g.moveTo(350, 380); g.bezierCurveTo(300, 520, 330, 660, 318, 815); g.quadraticCurveTo(385, 865, 455, 800); g.lineTo(625, 800); g.quadraticCurveTo(695, 865, 762, 815); g.bezierCurveTo(750, 660, 780, 520, 730, 380); g.closePath(); g.fillStyle = L.hair || HAIR; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); }
  // badan
  g.fillStyle = INK; curve(g, BOUT, B); g.fill();
  g.save(); curve(g, BIN, B); g.clip();
  const q = turn * 34;
  poly(g, [[0,0],[900,0],[900,1100],[0,1100]], B, L.shirt);
  if (L.stripes) for (let x = 120; x < 800; x += 62) line(g, [[x + q, 30], [x + 40 + q, 800]], B, 11, L.stripes);
  if (L.collar && !S.back) { poly(g, [[345 + q, 55], [450 + q, 150], [330 + q, 175]], B, L.collar); poly(g, [[555 + q, 55], [450 + q, 150], [570 + q, 175]], B, L.collar); line(g, [[450 + q, 150], [455 + q, 800]], B, 6); for (const y of [240, 370, 500, 630]) dot(g, ...B([452 + q, y]), 7, '#efe6d2'); }
  else if (!S.back) { g.beginPath(); g.ellipse(...B([445 + q, 62]), 62, 40, 0, 0, Math.PI); g.lineWidth = 10; g.strokeStyle = L.neck; g.stroke(); }
  poly(g, [[0,790],[230,782],[450,790],[720,776],[900,772],[900,1100],[0,1100]], B, L.pants);
  if (L.sarong) { for (let x = 170; x < 760; x += 110) line(g, [[x, 790], [x, 1060]], B, 7, L.sarong); line(g, [[100, 900], [800, 890]], B, 7, L.sarong); }
  line(g, [[130, 794], [450, 788], [760, 774]], B, 9);
  if (L.flowers) for (let i = 0; i < 22; i++) { const x = 170 + (i * 137) % 560, y = 160 + (i * 211) % 820; for (let k = 0; k < 4; k++) dot(g, ...B([x + Math.cos(k * 1.57) * 20, y + Math.sin(k * 1.57) * 20]), 7, L.flowers); dot(g, ...B([x, y]), 5, '#f6d24a'); }
  g.restore();
  if (L.rok) { const hem = S.sit ? (L.hijab ? 1330 : 1200) : (L.hijab ? 1630 : 1345), w = L.hijab ? 190 : 196;
    g.beginPath(); g.moveTo(378, 978); g.lineTo(702, 978); g.bezierCurveTo(722, 1060, 540 + w - 12, hem - 150, 540 + w, hem); g.quadraticCurveTo(540, hem + 34, 540 - w, hem); g.bezierCurveTo(540 - w + 12, hem - 150, 358, 1060, 378, 978); g.closePath(); g.fillStyle = L.rok; g.fill(); g.lineWidth = 17; g.strokeStyle = INK; g.stroke();
    for (const k of [-1, 0, 1]) line(g, [[540 + k * 74, 1040], [540 + k * 104, hem - 12]], p => p, 7, 'rgba(27,16,11,0.45)'); }
  if (L.jas) for (const k of [-1, 1]) { g.beginPath(); g.moveTo(540 + k * 48, 652); g.bezierCurveTo(540 + k * 120, 660, 540 + k * 168, 760, 540 + k * 170, 900); g.quadraticCurveTo(540 + k * 165, 1020, 540 + k * 112, 1050); g.lineTo(540 + k * 62, 975); g.lineTo(540 + k * 40, 760); g.closePath(); g.fillStyle = L.jas; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); }
  if (S.bag && L.sma) for (const k of [-1, 1]) for (const [w, c] of [[44, INK], [24, '#3a3a44']]) line(g, [[540 + k * 96, 640], [540 + k * 116, 790], [540 + k * 128, 880], [540 + k * 162, 945]], p => p, w, c);
  if (S.bag && !L.sma) for (const k of [-1, 1]) { for (const [w, c] of [[44, INK], [24, '#3a3a44']]) line(g, [[540 + k * 92, 690], [540 + k * 118, 800], [540 + k * 130, 940]], p => p, w, c); g.beginPath(); g.roundRect(540 + k * 130 - 18, 930, 36, 40, 8); g.fillStyle = '#c9ced6'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  if (L.sma) { const box = (x, y, w, h, rr, c, lw = 6) => { g.beginPath(); g.roundRect(x, y, w, h, rr); g.fillStyle = c; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
    g.beginPath(); g.moveTo(520, 705); g.lineTo(562, 705); g.lineTo(552, 735); g.lineTo(574, 890); g.lineTo(541, 935); g.lineTo(508, 890); g.lineTo(530, 735); g.closePath(); g.fillStyle = L.tie || '#7b838f'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    box(572, 780, 56, 66, 9, '#f6f6f1', 5); g.beginPath(); g.arc(600, 812, 17, 0, 7); g.fillStyle = '#e8b02c'; g.fill(); g.lineWidth = 6; g.stroke(); box(592, 804, 16, 16, 3, '#8a5a2a', 3);
    box(450, 796, 62, 26, 5, '#1d2a38', 4); if (L.nama) { g.font = '900 18px sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(L.nama, 481, 816); }
    box(L.rok ? 380 : 406, 966, L.rok ? 320 : 270, 30, 8, '#22222a'); box(522, 964, 38, 34, 6, '#e8c25a', 5); }
  const aL = S.armL || REST, aR = S.armR || REST;
  const up = a => a.h[1] < 700;
  if (S.phone) { g.save(); g.translate(540, 865); g.rotate(-0.04); g.beginPath(); g.roundRect(-62, -108, 124, 216, 18); g.fillStyle = '#16161c'; g.fill(); g.fillStyle = '#f4f6f8'; g.fillRect(-52, -92, 104, 182); g.fillStyle = S.phone === 'ok' ? '#22a05a' : '#2f6fe0'; g.fillRect(-52, -92, 104, 40); g.fillStyle = '#c4c8d0'; for (let i = 0; i < 4; i++) g.fillRect(-40, -34 + i * 24, 80, 9); g.fillStyle = S.phone === 'ok' ? '#22a05a' : '#f08a1c'; g.fillRect(-40, 62, 80, 22); g.restore(); }
  if (!up(aL)) arm(g, -1, aL); if (!up(aR)) arm(g, 1, aR);
  if (L.rok && L.hijab) { g.beginPath(); g.moveTo(398, 560); g.bezierCurveTo(362, 640, 352, 712, 372, 752); g.quadraticCurveTo(450, 750, 540, 800); g.quadraticCurveTo(630, 750, 708, 752); g.bezierCurveTo(728, 712, 718, 640, 682, 560); g.closePath(); g.fillStyle = L.hijab; g.fill(); g.lineWidth = 15; g.strokeStyle = INK; g.stroke(); }
  if (S.kardus) { const x = 540 - aL.h[0], y = aL.h[1]; line(g, [[x - 60, y + 70], [x, y], [x + 60, y + 70]], p => p, 10, '#d8342a'); g.beginPath(); g.roundRect(x - 125, y + 62, 250, 190, 12); g.fillStyle = '#cf9c5e'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); line(g, [[x, y + 62], [x, y + 252]], p => p, 12, '#d8342a'); line(g, [[x - 125, y + 150], [x + 125, y + 150]], p => p, 12, '#d8342a'); g.fillStyle = '#d8342a'; g.fillRect(x - 28, y + 136, 56, 28); g.font = '900 34px sans-serif'; g.fillStyle = INK; g.textAlign = 'center'; g.fillText('OLEH2', x - 62, y + 216); }
  if (S.kresek) { const x = 540 + aR.h[0], y = aR.h[1]; line(g, [[x - 40, y + 60], [x, y], [x + 40, y + 60]], p => p, 9); g.beginPath(); g.moveTo(x - 52, y + 52); g.bezierCurveTo(x - 100, y + 190, x + 100, y + 190, x + 52, y + 52); g.quadraticCurveTo(x, y + 76, x - 52, y + 52); g.fillStyle = '#eef0f2'; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#3f8a3a'; g.fillRect(x - 36, y + 90, 72, 48); g.lineWidth = 7; g.strokeRect(x - 36, y + 90, 72, 48); }
  // kepala
  g.save(); g.translate(540, 660); g.rotate(turn * 0.045 + (S.tilt || 0)); g.translate(-540, -660);
  g.fillStyle = HAIR; curve(g, OUT, T); g.fill();
  g.fillStyle = L.skin; curve(g, SKIN, T); g.fill();
  if (L.hijab) {
    g.fillStyle = L.hijab; curve(g, OUT, T); g.fill();
    const face = SKIN.map(p => [HC[0] + (p[0] - HC[0]) * 0.86 + turn * 100, HC[1] + (p[1] - HC[1]) * 0.84 + 55]);
    g.fillStyle = L.skin; curve(g, face, T); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; curve(g, face, T); g.stroke();
    g.lineWidth = 30 * K; g.strokeStyle = INK; curve(g, OUT, T); g.stroke();
  } else {
  // rambut: hanya bagian atas, sisi belakang tumbuh lebih banyak saat noleh
  const shift = p => { const w = Math.min(1, Math.max(0, (p[0] - 120) / 800)), back = turn > 0 ? 1 - w : w; return [p[0] + turn * (35 + 95 * back), p[1]]; };
  g.save(); curve(g, OUT, T); g.clip();
  const inner = [[905,690],[855,590],[795,450],[750,368],[650,338],[555,275],[500,270],[430,282],[330,355],[215,402],[170,455],[140,560],[118,690]].map(shift);
  poly(g, [[-100,720], [-100,-100], [1150,-100], [1150,720], ...inner], T, (L.hair || HAIR));
  g.restore();
  g.lineWidth = 60 * K; g.strokeStyle = (L.hair || HAIR); curve(g, OUT.map(p => [HC[0] + (p[0] - HC[0]) * 0.94, HC[1] + (p[1] - HC[1]) * 0.945]), T); g.stroke();
  if (L.cap) { g.save(); curve(g, OUT, T); g.clip(); poly(g, [[0,0],[1040,0],[1040,330],[780,285],[500,262],[240,290],[0,345]], T, L.cap); g.restore(); const c = turn * 110; g.beginPath(); g.moveTo(...T([190 + c, 300])); g.quadraticCurveTo(...T([500 + c, 215]), ...T([850 + c, 300])); g.quadraticCurveTo(...T([520 + c, 395]), ...T([190 + c, 300])); g.fillStyle = L.cap; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); }
  if (L.peci) { g.save(); curve(g, OUT, T); g.clip(); poly(g, [[0,0],[1040,0],[1040,300],[760,268],[500,250],[250,272],[0,310]], T, '#14141c'); g.restore(); line(g, [[120,285],[330,252],[520,240],[720,252],[912,292]], T, 10, '#3a3a4a'); }
  }
  if (L.jambul && !S.back) { g.beginPath(); g.moveTo(...T([330, 120])); g.bezierCurveTo(...T([360, -40]), ...T([520, -60]), ...T([600, -30])); g.bezierCurveTo(...T([540, 0]), ...T([640, 10]), ...T([760, 0])); g.bezierCurveTo(...T([740, 90]), ...T([700, 140]), ...T([690, 160])); g.closePath(); g.fillStyle = L.hair || HAIR; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); }
  if (S.blush && !S.back) for (const x of [285, 665]) { g.fillStyle = 'rgba(232,80,90,0.6)'; g.beginPath(); g.ellipse(...T([x + turn * 140, 735]), 34, 18, 0, 0, 7); g.fill(); }
  if (L.pin && L.hijab && !S.back) { const [x, y] = T([175 + turn * 60, 800]); for (let k = 0; k < 5; k++) dot(g, x + Math.cos(k * 1.256) * 17, y + Math.sin(k * 1.256) * 17, 12, L.pin); dot(g, x, y, 9, '#ffd23f'); }
  if (S.back) {
    g.save(); curve(g, OUT, T); g.clip(); poly(g, [[0,0],[1040,0],[1040,1100],[0,1100]], T, L.hijab || L.hair || HAIR); if (!L.hijab) poly(g, [[250,1090],[300,940],[500,985],[700,940],[760,1090]], T, L.skin); line(g, [[300,940],[500,985],[700,940]], T, 9);
    if (L.cap && !L.hijab) { poly(g, [[0,0],[1040,0],[1040,560],[700,620],[500,635],[300,620],[0,560]], T, L.cap); line(g, [[0,560],[300,620],[500,635],[700,620],[1040,560]], T, 12); line(g, [[510,60],[505,635]], T, 6, '#14141c'); }
    g.restore(); g.lineWidth = 30 * K; g.strokeStyle = INK; curve(g, OUT, T); g.stroke();
    g.restore(); g.restore(); if (up(aL)) arm(g, -1, aL); if (up(aR)) arm(g, 1, aR); g.restore(); return;
  }
  const F = p => [p[0] + turn * 140 * ((p[0] - 467) * turn > 0 ? 1 - 0.3 * Math.min(1, Math.abs(p[0] - 467) / 220) : 1), p[1]];
  // ekspresi gaya referensi: mata kecil, sering setengah merem, alis pendek tebal
  const eyes = S.eyes || 'dot';
  const EX = EKSPRESI[eyes] || EKSPRESI.dot;
  for (const [s, e] of [[-1, [340, 632]], [1, [594, 622]]]) {
    const far = (e[0] - 467) * turn > 0 ? 1 - 0.3 * A : 1, [x, y] = T(F(e));
    // alis: EX.brow = [tinggi ujung dalam, tinggi ujung luar] (positif = naik)
    const [bi, bo] = S.browSet || EX.brow, by = y - (EX.eye === 'lid' || EX.eye === 'sinis' ? 60 : 74), xi = x - s * 36 * far, xo = x + s * 44 * far;
    g.beginPath(); g.moveTo(xi, by - bi - 11); g.quadraticCurveTo(x + s * 4, by - (bi + bo) / 2 - 17, xo, by - bo - 3); g.quadraticCurveTo(x + s * 4, by - (bi + bo) / 2 + 3, xi, by - bi + 9); g.closePath(); g.fillStyle = INK; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = 'round';
    const k = blink > 0.8 && !['wide', 'jepit', 'happy', 'merem'].includes(eyes) ? 'blink' : EX.eye;
    if (k === 'blink') { g.beginPath(); g.moveTo(x - 22 * far, y); g.lineTo(x + 22 * far, y); g.lineWidth = 11; g.stroke(); }
    else if (k === 'dot') dot(g, x, y, 21 * far);
    else if (k === 'lid' || k === 'sinis') { const drop = EX.low ? 6 : 0, t = k === 'sinis' ? s * 9 : 0, yl = y - t + drop, yr = y + t + drop;   // kelopak datar / miring
      g.save(); g.beginPath(); g.moveTo(x - 40, yl - 4); g.lineTo(x + 40, yr - 4); g.lineTo(x + 40, y + 50); g.lineTo(x - 40, y + 50); g.closePath(); g.clip(); dot(g, x, y - 3, 25 * far); g.restore();
      g.beginPath(); g.moveTo(x - 38 * far, yl - 4); g.lineTo(x + 38 * far, yr - 4); g.lineWidth = 14; g.stroke(); }
    else if (k === 'happy') { g.beginPath(); g.moveTo(x - 27 * far, y + 9); g.quadraticCurveTo(x, y - 27, x + 27 * far, y + 9); g.lineWidth = 12; g.stroke(); }
    else if (k === 'merem') { g.beginPath(); g.moveTo(x - 27 * far, y - 7); g.quadraticCurveTo(x, y + 17, x + 27 * far, y - 7); g.lineWidth = 12; g.stroke(); }
    else if (k === 'jepit') { g.beginPath(); g.moveTo(x + s * 26 * far, y - 20); g.lineTo(x - s * 18 * far, y); g.lineTo(x + s * 26 * far, y + 20); g.lineWidth = 12; g.lineJoin = 'round'; g.stroke(); }
    else if (k === 'wide') { g.beginPath(); g.arc(x, y, 43 * far, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.stroke(); dot(g, x - s * 4 + turn * 8, y, 10 * far); }
  }
  if (S.tear) for (const e of [[340, 632], [594, 622]]) { const [x, y] = T(F(e)); g.lineWidth = 9; g.strokeStyle = '#8fd4f4'; g.beginPath(); g.moveTo(x, y + 22); g.lineTo(x, y + 22 + 80 * S.tear); g.stroke(); const d = y + 34 + 80 * S.tear; g.beginPath(); g.moveTo(x, d - 26); g.quadraticCurveTo(x + 20, d + 8, x, d + 12); g.quadraticCurveTo(x - 20, d + 8, x, d - 26); g.fillStyle = '#8fd4f4'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  if (L.glasses) { g.lineWidth = 9; g.strokeStyle = INK; for (const e of [[340,620],[594,610]]) { const [x, y] = T(F(e)); g.beginPath(); g.ellipse(x, y, 46, 46, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(T(F([340,620]))[0] + 46, T(F([340,620]))[1] - 6); g.lineTo(T(F([594,610]))[0] - 46, T(F([594,610]))[1] - 6); g.stroke(); }
  if (S.marah) { const [x, y] = T([835 + turn * 60, 300]); g.save(); g.translate(x, y); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(7, -28); g.quadraticCurveTo(7, -7, 28, -7); g.lineWidth = 15; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#e02b35'; g.stroke(); } g.restore(); }
  if (S.sweat) { const [x, y] = T([855 + turn * 60, 470]); g.beginPath(); g.moveTo(x, y - 46); g.quadraticCurveTo(x + 34, y + 12, x, y + 20); g.quadraticCurveTo(x - 34, y + 12, x, y - 46); g.fillStyle = '#8fd4f4'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  if (L.stubble) for (let i = 0; i < 40; i++) dot(g, ...T([330 + (i * 97) % 360 + turn * 140, 975 + (i * 53) % 55 - Math.abs(((i * 97) % 360) - 180) * 0.25]), 3.5, '#6a5040');
  if (L.stache) { const sx = turn * 140 * K, [x, y] = T([471, 735]); g.beginPath(); g.moveTo(x + sx, y - 12); g.bezierCurveTo(x + sx + 40, y - 26, x + sx + 78, y - 2, x + sx + 92, y + 20); g.bezierCurveTo(x + sx + 55, y + 12, x + sx + 25, y + 14, x + sx, y + 6); g.bezierCurveTo(x + sx - 25, y + 14, x + sx - 55, y + 12, x + sx - 92, y + 20); g.bezierCurveTo(x + sx - 78, y - 2, x + sx - 40, y - 26, x + sx, y - 12); g.fillStyle = HAIR; g.fill(); }
  // mulut
  const mouth = S.mouth || 'smile';
  g.save(); g.translate(turn * 140 * K, L.stache ? 16 : 0); const [mx, my] = T([471, 830]); g.translate(mx, my); g.scale(1 - 0.14 * A, 1); g.translate(-mx, -my);
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
  const P = d => new Path2D(d), inMouth = (d, fn) => { const p = P(d); g.fillStyle = '#4a0f1c'; g.fill(p); g.save(); g.clip(p); fn(); g.restore(); g.lineWidth = 10; g.stroke(p); };
  g.save(); g.translate(mx, my);
  if (mouth === 'smile') g.stroke(P('M-28 -6 Q0 16 30 -10'));
  else if (mouth === 'flat') g.stroke(P('M-22 2 L22 0'));
  else if (mouth === 'smirk') g.stroke(P('M-26 6 Q10 12 36 -12'));
  else if (mouth === 'cemberut') g.stroke(P('M-28 12 Q0 -10 28 12'));
  else if (mouth === 'wavy') g.stroke(P('M-38 4 Q-27 -10 -16 2 T8 2 T34 -2'));
  else if (mouth === 'o') inMouth('M0 -20 C24 -20 24 30 0 30 C-24 30 -24 -20 0 -20 Z', () => {});
  else if (mouth === 'open' || mouth === 'grin') { const big = mouth === 'grin'; inMouth(big ? 'M-56 -18 Q0 -6 56 -18 Q48 44 0 48 Q-48 44 -56 -18 Z' : 'M-34 -10 Q0 -2 34 -10 Q26 30 0 32 Q-26 30 -34 -10 Z', () => { g.fillStyle = '#fff'; g.fillRect(-60, -24, 120, big ? 24 : 18); g.beginPath(); g.ellipse(0, big ? 48 : 32, big ? 34 : 22, big ? 20 : 14, 0, 0, 7); g.fillStyle = '#e8707a'; g.fill(); }); }
  else if (mouth === 'gigi') { const p = P('M-44 -12 Q0 -26 44 -12 Q48 14 38 20 Q0 10 -38 20 Q-48 14 -44 -12 Z'); g.fillStyle = '#fff'; g.fill(p); g.save(); g.clip(p); g.lineWidth = 5; g.stroke(P('M-50 2 H50 M-22 -30 V30 M0 -30 V30 M22 -30 V30')); g.restore(); g.lineWidth = 10; g.stroke(p); }
  else if (mouth === 'melet') { g.fillStyle = '#e8707a'; const p = P('M-4 4 C-4 34 30 34 28 2 Z'); g.fill(p); g.lineWidth = 8; g.stroke(p); g.lineWidth = 12; g.stroke(P('M-30 2 L32 0')); }
  g.restore();
  if (S.marah) { g.save(); g.restore(); }
  g.restore();
  g.restore();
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
