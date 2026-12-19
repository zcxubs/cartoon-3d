// Infografis 2D (ala video referensi): awan bermuatan, petir mencari benda tertinggi, tanda rambut berdiri. Murni fungsi dari t.
const INK = '#2b1b33';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const FONT = px => `${px}px Anton, InterB, "DejaVu Sans", sans-serif`;
let sd = 5; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

function outlined(g, fn, fill, lw) { g.fillStyle = fill; fn(); g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
function cloud(g, cx, cy, s, col) {
  const blobs = [[0, 0, 1], [0.95, 0.1, 0.78], [-0.95, 0.1, 0.8], [0.45, -0.42, 0.75], [-0.45, -0.38, 0.7], [1.6, 0.25, 0.5], [-1.6, 0.25, 0.5]];
  g.save(); g.translate(cx, cy); g.scale(s, s * 0.8);
  g.lineWidth = 12 / s; g.strokeStyle = INK; g.fillStyle = col;
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x * 60, y * 60, r * 60 + 5, 0, 7); g.stroke(); }
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x * 60, y * 60, r * 60, 0, 7); g.fill(); }
  g.restore();
}
function sign(g, x, y, s, ch, col) {
  if (ch === '+' || ch === '−') { g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = s * 0.1; g.beginPath(); g.arc(0, 0, s * 0.5, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = s * 0.14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * 0.26, 0); g.lineTo(s * 0.26, 0); if (ch === '+') { g.moveTo(0, -s * 0.26); g.lineTo(0, s * 0.26); } g.stroke(); g.restore(); return; } g.save(); g.translate(x, y); g.font = FONT(s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = s * 0.16; g.strokeStyle = INK; g.strokeText(ch, 0, 0); g.fillStyle = col; g.fillText(ch, 0, 0); g.restore(); }
function pole(g, x, gy, h, flagUp) {
  outlined(g, () => { g.beginPath(); g.rect(x - 7, gy - h, 14, h); }, '#d0d3dc', 6);
  outlined(g, () => { g.beginPath(); g.arc(x, gy - h - 6, 10, 0, 7); }, '#e6c43a', 5);
  if (flagUp) outlined(g, () => { g.beginPath(); g.rect(x + 7, gy - h + 8, 64, 20); }, '#d83a2f', 5);
}
function tree(g, x, gy, h) {
  outlined(g, () => { g.beginPath(); g.rect(x - 9, gy - h * 0.45, 18, h * 0.45); }, '#7b5230', 6);
  for (const [dx, dy, r] of [[0, 0.62, 0.3], [-0.2, 0.5, 0.24], [0.2, 0.5, 0.24], [0, 0.82, 0.22]]) outlined(g, () => { g.beginPath(); g.arc(x + dx * h, gy - dy * h, r * h, 0, 7); }, '#4f9a45', 6);
}
function person(g, x, gy, h, hair, face) {
  const R = h * 0.2;
  outlined(g, () => { g.beginPath(); g.moveTo(x - h * 0.14, gy - h * 0.02); g.quadraticCurveTo(x - h * 0.2, gy - h * 0.38, x, gy - h * 0.66); g.quadraticCurveTo(x + h * 0.2, gy - h * 0.38, x + h * 0.14, gy - h * 0.02); g.closePath(); }, '#f4f1ea', 6);
  outlined(g, () => { g.beginPath(); g.rect(x - h * 0.1, gy - h * 0.12, h * 0.07, h * 0.12); g.rect(x + h * 0.03, gy - h * 0.12, h * 0.07, h * 0.12); }, '#8d93a0', 5);
  const hy = gy - h * 0.86;
  if (hair > 0) for (let i = -3; i <= 3; i++) { const bx = x + i * R * 0.3, L = R * (0.35 + 0.8 * hair) * (1 - Math.abs(i) * 0.06); outlined(g, () => { g.beginPath(); g.moveTo(bx - R * 0.12, hy - R * 0.8); g.lineTo(bx + i * R * 0.05, hy - R * 0.8 - L); g.lineTo(bx + R * 0.12, hy - R * 0.8); g.closePath(); }, '#1f1a1a', 5); }
  outlined(g, () => { g.beginPath(); g.arc(x, hy, R, 0, 7); }, '#d99a68', 6);
  g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round';
  if (face === 'shock') { for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * R * 0.4, hy - R * 0.05, R * 0.22, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + s * R * 0.4, hy - R * 0.02, R * 0.07, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(x, hy + R * 0.5, R * 0.14, R * 0.2, 0, 0, 7); g.fill(); }
  else { for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * R * 0.4, hy, R * 0.07, 0, 7); g.fill(); } g.beginPath(); g.moveTo(x - R * 0.2, hy + R * 0.45); g.lineTo(x + R * 0.2, hy + R * 0.45); g.stroke(); }
}
function bolt(g, pts, p, w, col) { // petir bergerigi dari awan, tergambar sampai p
  const n = Math.floor(pts.length * p); if (n < 2) return;
  g.save(); g.lineJoin = g.lineCap = 'round';
  for (const [lw, c] of [[w * 3, 'rgba(255,230,90,0.45)'], [w, col]]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); }
  g.restore();
}
function jag(x0, y0, x1, y1, seed, j) { sd = seed; const out = []; const n = 12; for (let i = 0; i <= n; i++) { const k = i / n; out.push([x0 + (x1 - x0) * k + (i && i < n ? (rr() - 0.5) * j : 0), y0 + (y1 - y0) * k]); } return out; }

export function drawInfo(g, W, H, t, S, tAll) {
  const i0 = 39, a = (i) => S[i].t0, b = (i) => S[i].t1;
  const gy = H * 0.84, k = W / 720;
  // latar
  const bgG = g.createLinearGradient(0, 0, 0, H); bgG.addColorStop(0, '#141b33'); bgG.addColorStop(1, '#27345c'); g.fillStyle = bgG; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 2; for (let x = 0; x < W; x += 60 * k) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 60 * k) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = '#4f9a45'; g.fillRect(0, gy, W, H - gy); g.fillStyle = INK; g.fillRect(0, gy - 3, W, 6);
  const px = W * 0.22, tx = W * 0.5, mx = W * 0.8, cy = H * 0.3;
  const ap = ease((t - a(i0)) / 0.5);
  // awan + muatan
  cloud(g, W * 0.5, cy, 2.4 * k * (0.6 + 0.4 * ap), t < a(i0) + 0.1 ? '#ffffff' : '#9aa4bd');
  const charge = clamp((t - a(i0)) / (b(i0) - a(i0)));
  sd = 9; for (let i = 0; i < 18; i++) { const u = rr(), v = rr(), ch = i % 2; if (i / 18 > charge) continue;
    const x = W * (0.5 + (u - 0.5) * 0.62), y = ch ? cy - 28 * k - v * 30 * k : cy + 12 * k + v * 34 * k; sign(g, x, y, 46 * k, ch ? '+' : '−', ch ? '#ff6b5f' : '#6fb7ff'); }
  g.save(); g.font = FONT(40 * k); g.textAlign = 'center'; g.fillStyle = '#ffe86b'; g.strokeStyle = INK; g.lineWidth = 8 * k; g.strokeText('MUATAN LISTRIK MENUMPUK', W / 2, H * 0.47); g.fillText('MUATAN LISTRIK MENUMPUK', W / 2, H * 0.47);
  g.globalAlpha = 0; g.restore();
  // benda di tanah
  const showObjs = t >= a(40) - 0.2;
  const hl = i => 0.5 + 0.5 * Math.sin(tAll * 9 + i);
  if (showObjs) {
    const k2 = ease((t - (a(40) - 0.2)) / 0.4); g.save(); g.globalAlpha = k2;
    pole(g, px, gy, H * 0.3, true); tree(g, tx, gy, H * 0.19); person(g, mx, gy, H * 0.13, t >= a(44) ? 1 : 0, t >= a(44) ? 'shock' : 'calm'); g.restore();
  }
  // petir mencari jalan tercepat -> benda tertinggi
  if (t >= a(40)) {
    const p = ease((t - a(40)) / 1.2), tips = [[px, gy - H * 0.3 - 16], [tx, gy - H * 0.19 * 0.95], [mx, gy - H * 0.13 * 1.1]];
    const bx = W * 0.5, by = cy + 55 * k;
    for (let q = 1; q < 3; q++) { const pp = clamp(p * 1.2) * (q === 1 ? 0.55 : 0.4); const pts = jag(bx, by, tips[q][0], tips[q][1], 100 + q, 40 * k); bolt(g, pts, pp, 3 * k, 'rgba(200,220,255,0.55)'); }
    const pts = jag(bx, by, tips[0][0], tips[0][1], 31, 46 * k); bolt(g, pts, p, 6 * k, '#ffffff');
    if (p >= 1) { const fl = 0.5 + 0.5 * Math.sin(tAll * 20); g.save(); g.globalAlpha = 0.25 * fl; g.fillStyle = '#ffe86b'; g.beginPath(); g.arc(tips[0][0], tips[0][1], 70 * k, 0, 7); g.fill(); g.restore(); }
  }
  // label & sorotan per kalimat
  const tag = (x, y, txt, col, kk) => { g.save(); g.translate(x, y); const s = 0.7 + 0.3 * kk; g.scale(s, s); g.globalAlpha = kk; g.font = FONT(44 * k); g.textAlign = 'center'; const w = g.measureText(txt).width + 36 * k;
    g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 7 * k; g.beginPath(); g.roundRect(-w / 2, -34 * k, w, 68 * k, 14 * k); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(txt, 0, 3 * k); g.restore(); };
  const ring = (x, y, r, kk) => { g.save(); g.globalAlpha = kk; g.strokeStyle = '#ffe86b'; g.lineWidth = 8 * k; g.setLineDash([16 * k, 10 * k]); g.lineDashOffset = -tAll * 60; g.beginPath(); g.arc(x, y, r + 6 * Math.sin(tAll * 8), 0, 7); g.stroke(); g.restore(); };
  if (t >= a(40) && t < b(40) + 0.2) tag(W / 2, H * 0.58, 'JALAN TERCEPAT = YANG PALING TINGGI', '#c0392b', ease((t - a(40) - 0.5) / 0.3));
  if (t >= a(41)) { const kk = ease((t - a(41)) / 0.25); ring(px, gy - H * 0.17, H * 0.19, kk * (t < a(42) ? 1 : 0.25)); if (t < a(42)) tag(px + 10 * k, H * 0.66, 'TIANG BENDERA', '#c0392b', kk); }
  if (t >= a(42)) { const kk = ease((t - a(42)) / 0.25); ring(tx, gy - H * 0.1, H * 0.13, kk * (t < a(43) ? 1 : 0.25)); if (t < a(43)) tag(tx, H * 0.66, 'POHON', '#c0392b', kk); }
  if (t >= a(43)) { const kk = ease((t - a(43)) / 0.25); ring(mx, gy - H * 0.07, H * 0.09, kk * (t < a(44) ? 1 : 0.25)); if (t < a(44)) tag(mx - 40 * k, H * 0.66, 'ORANG SENDIRIAN', '#c0392b', kk); }
  if (t >= a(44)) { const kk = ease((t - a(44)) / 0.3);
    g.save(); g.fillStyle = `rgba(10,10,25,${0.6 * kk})`; g.fillRect(0, 0, W, H); g.restore();
    g.save(); g.globalAlpha = kk; const hh = H * 0.34; g.translate(W / 2, gy - hh * 0.0); g.restore();
    g.save(); g.globalAlpha = kk; person(g, W / 2, H * 0.8, H * 0.34, ease((t - a(44) - 0.2) / 0.6), 'shock'); g.restore();
    // segitiga peringatan
    g.save(); g.globalAlpha = kk; g.translate(W / 2, H * 0.27); const s = 0.8 + 0.05 * Math.sin(tAll * 10); g.scale(s, s);
    outlined(g, () => { g.beginPath(); g.moveTo(0, -80 * k); g.lineTo(90 * k, 70 * k); g.lineTo(-90 * k, 70 * k); g.closePath(); }, '#ffcf1f', 10 * k); sign(g, 0, 20 * k, 110 * k, '!', INK); g.restore();
    tag(W / 2, H * 0.62, 'RAMBUT BERDIRI = BAHAYA', '#c0392b', ease((t - a(44) - 0.4) / 0.3));
  }
}
