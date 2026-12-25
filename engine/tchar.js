// Desain karakter toon: kepala bulat, garis tepi tebal, baju berlapis, kulit berwarna, tanpa telinga.
// Titik (0,0) = di antara telapak kaki; tinggi kira-kira 960 satuan.
const INK = '#24121f', W = 13;
const dot = (g, x, y, r, c = INK) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
const shape = (g, d, fill, w = W) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(p); } return p; };
const stroke = (g, d, w, c = INK) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(new Path2D(d)); };
const inside = (g, p, fn) => { g.save(); g.clip(p); fn(); g.restore(); };
const shade = (g, p, d, c = 'rgba(80,20,60,0.17)') => inside(g, p, () => { g.fillStyle = c; g.fill(new Path2D(d)); });

const HEAD = 'M0 -890 C118 -890 190 -815 190 -720 C190 -622 112 -556 0 -556 C-112 -556 -190 -622 -190 -720 C-190 -815 -118 -890 0 -890 Z';

export function face(g, L, S) {
  const e = S.expr || 'senyum';
  const A = { senyum: ['dot', 'smile', 0, 0], ngomong: ['dot', 'open', 6, 6], kaget: ['wide', 'o', 26, 26], panik: ['wide', 'wavy', 18, -14], kesel: ['flat', 'grit', -22, -22], ketawa: ['happy', 'laugh', 14, 14], males: ['lid', 'side', -4, -4], mikir: ['dot', 'side', 24, -6] }[e];
  const [eyes, mouth, bL, bR] = A;
  // pipi
  for (const s of [-1, 1]) { const r = g.createRadialGradient(s * 122, -668, 0, s * 122, -668, 40); r.addColorStop(0, 'rgba(232,82,90,0.42)'); r.addColorStop(1, 'rgba(232,82,90,0)'); g.fillStyle = r; g.fillRect(s * 122 - 42, -710, 84, 84); }
  // alis: tebal di dalam, runcing di luar
  for (const [s, b] of [[-1, bL], [1, bR]]) { const x0 = s * 34, x1 = s * 108, yi = -752 - (b < 0 ? b * -0.9 : b), yo = -752 - (b < 0 ? -b * 0.5 : b * 0.5);
    g.beginPath(); g.moveTo(x0, yi - 10); g.quadraticCurveTo(s * 72, Math.min(yi, yo) - 26, x1, yo - 3); g.quadraticCurveTo(s * 72, Math.min(yi, yo) - 9, x0, yi + 8); g.closePath(); g.fillStyle = INK; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  for (const s of [-1, 1]) { const x = s * 66, y = -708;
    if (eyes === 'dot') { g.beginPath(); g.ellipse(x, y, 15, 21, 0, 0, 7); g.fillStyle = INK; g.fill(); dot(g, x + 5, y - 8, 5, '#fff'); }
    else if (eyes === 'wide') { g.beginPath(); g.arc(x, y, 37, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); dot(g, x - s * 3, y, e === 'panik' ? 8 : 13); }
    else if (eyes === 'happy') stroke(g, `M${x - 27} ${y + 8} Q${x} ${y - 28} ${x + 27} ${y + 8}`, 13);
    else if (eyes === 'flat') { g.beginPath(); g.ellipse(x, y + 2, 19, 17, 0, 0, Math.PI); g.fillStyle = INK; g.fill(); stroke(g, `M${x - 30} ${y - 2 - s * 9} L${x + 30} ${y - 2 + s * 9}`, 12); }
    else { g.beginPath(); g.ellipse(x, y + 4, 17, 18, 0, 0, Math.PI); g.fillStyle = INK; g.fill(); stroke(g, `M${x - 31} ${y + 2} L${x + 31} ${y + 2}`, 12); }
    if (L.lash) stroke(g, `M${x + s * 17} ${y - 16} L${x + s * 34} ${y - 28}`, 8);
  }
  g.lineCap = 'round';
  if (mouth === 'smile') stroke(g, 'M-40 -632 Q0 -600 42 -636', 12);
  else if (mouth === 'side') stroke(g, 'M-20 -620 Q20 -614 46 -632', 12);
  else if (mouth === 'wavy') stroke(g, 'M-44 -616 Q-30 -632 -15 -618 T14 -618 T44 -620', 11);
  else if (mouth === 'o') { g.beginPath(); g.ellipse(0, -610, 27, 34, 0, 0, 7); g.fillStyle = '#5a1426'; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); dot(g, 0, -592, 11, '#e0606a'); }
  else if (mouth === 'grit') { const p = shape(g, 'M-48 -626 Q0 -646 48 -626 Q52 -598 40 -592 Q0 -604 -40 -592 Q-52 -598 -48 -626 Z', '#fff', 11); inside(g, p, () => { stroke(g, 'M-60 -616 H60', 6); for (const x of [-24, 0, 24]) stroke(g, `M${x} -650 V-590`, 5); }); }
  else { const big = mouth === 'laugh', d = big ? 'M-66 -650 Q0 -634 66 -650 Q58 -578 0 -574 Q-58 -578 -66 -650 Z' : 'M-42 -638 Q0 -626 42 -638 Q34 -590 0 -588 Q-34 -590 -42 -638 Z';
    const p = shape(g, d, '#5a1426', 0); inside(g, p, () => { g.fillStyle = '#fff'; g.fillRect(-70, -660, 140, big ? 30 : 30); g.beginPath(); g.ellipse(0, big ? -574 : -588, big ? 42 : 26, big ? 26 : 17, 0, 0, 7); g.fillStyle = '#e8707a'; g.fill(); }); shape(g, d, null, 11); }
  if (e === 'panik') for (const [x, y, k] of [[150, -800, 1], [-160, -745, 0.65]]) { g.save(); g.translate(x, y); g.scale(k, k); shape(g, 'M0 -44 C14 -16 30 -2 30 18 C30 36 16 46 0 46 C-16 46 -30 36 -30 18 C-30 -2 -14 -16 0 -44 Z', '#9adcff', 9); dot(g, -10, 20, 8, '#fff'); g.restore(); }
  if (e === 'kesel') { g.save(); g.translate(128, -836); for (const a of [0, 1, 2, 3]) { g.rotate(Math.PI / 2); stroke(g, 'M9 -32 Q9 -9 32 -9', 16, '#fff'); stroke(g, 'M9 -32 Q9 -9 32 -9', 9, '#e02b35'); } g.restore(); }
}

const head = (g, L) => { const p = shape(g, HEAD, L.skin, 0); shade(g, p, 'M110 -900 C200 -760 190 -640 40 -556 L220 -540 L220 -900 Z'); shape(g, HEAD, null); };

function hairRaka(g) {
  // belah samping, disisir rapi ke kanan, sedikit jambul
  const d = 'M-192 -694 C-214 -832 -150 -912 -40 -926 C-20 -958 60 -962 104 -930 C176 -908 212 -828 192 -712 C186 -736 174 -760 160 -772 C150 -800 140 -812 128 -822 C70 -790 -20 -792 -92 -836 C-100 -804 -124 -776 -154 -764 C-168 -744 -174 -716 -170 -684 C-178 -682 -188 -686 -192 -694 Z';
  const p = shape(g, d, '#3a2119', 0); shade(g, p, 'M60 -960 C190 -880 210 -760 180 -690 L240 -690 L240 -960 Z', 'rgba(10,0,10,0.34)');
  inside(g, p, () => { stroke(g, 'M-84 -880 Q10 -836 132 -868', 11, 'rgba(190,130,95,0.55)'); stroke(g, 'M-60 -912 Q20 -884 100 -908', 9, 'rgba(190,130,95,0.5)'); stroke(g, 'M-170 -792 Q-156 -856 -108 -886', 8, 'rgba(190,130,95,0.45)'); });
  shape(g, d, null); stroke(g, 'M-92 -836 Q-96 -884 -66 -916', 8);
}

function hijab(g, L) {
  const d = 'M0 -930 C142 -930 222 -838 222 -716 C222 -640 196 -590 166 -556 C186 -520 190 -488 176 -462 C110 -430 40 -420 0 -420 C-40 -420 -110 -430 -176 -462 C-190 -488 -186 -520 -166 -556 C-196 -590 -222 -640 -222 -716 C-222 -838 -142 -930 0 -930 Z';
  const p = shape(g, d, L.hijab, 0); shade(g, p, 'M100 -940 C240 -780 210 -600 100 -420 L260 -400 L260 -940 Z', 'rgba(0,20,30,0.22)');
  shape(g, d, null);
  const f = 'M0 -860 C96 -860 160 -795 160 -712 C160 -628 96 -566 0 -566 C-96 -566 -160 -628 -160 -712 C-160 -795 -96 -860 0 -860 Z';
  const fp = shape(g, f, L.skin, 0); shade(g, fp, 'M-170 -790 C-80 -858 90 -862 170 -780 L170 -880 L-170 -880 Z', 'rgba(60,10,50,0.2)'); shape(g, f, null);
  stroke(g, 'M-120 -832 C-50 -896 60 -896 124 -828', 26, '#1d5c56'); stroke(g, 'M-132 -838 C-54 -912 66 -912 136 -834', 7);
  for (const [a, w] of [['M-150 -555 Q-90 -500 -20 -490', 9], ['M150 -556 Q110 -508 62 -494', 9], ['M-190 -706 Q-182 -634 -150 -584', 8]]) stroke(g, a, w, 'rgba(0,30,30,0.42)');
  dot(g, 0, -540, 17, '#f4c34a'); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); dot(g, -5, -545, 5, '#fff3c0');
}

const limb = (g, d) => stroke(g, d, 17);
const hand = (g, x, y) => dot(g, x, y, 21);

export function legs(g, L) {
  for (const s of [-1, 1]) {
    limb(g, `M${s * 46} -250 L${s * 52} -34`);
    g.save(); g.translate(s * 56, -18);
    const p = shape(g, s < 0 ? 'M22 -24 C30 -6 30 8 20 14 L-44 14 C-60 14 -60 -10 -40 -14 C-24 -18 -14 -30 0 -30 Z' : 'M-22 -24 C-30 -6 -30 8 -20 14 L44 14 C60 14 60 -10 40 -14 C24 -18 14 -30 0 -30 Z', L.shoe, 11);
    inside(g, p, () => { g.fillStyle = L.sole; g.fillRect(-70, 1, 140, 16); }); shape(g, s < 0 ? 'M22 -24 C30 -6 30 8 20 14 L-44 14 C-60 14 -60 -10 -40 -14 C-24 -18 -14 -30 0 -30 Z' : 'M-22 -24 C-30 -6 -30 8 -20 14 L44 14 C60 14 60 -10 40 -14 C24 -18 14 -30 0 -30 Z', null, 11);
    g.restore();
  }
}

const TORSO = 'M0 -568 C72 -568 112 -536 128 -470 C146 -396 146 -330 122 -284 C100 -240 50 -232 0 -232 C-50 -232 -100 -240 -122 -284 C-146 -330 -146 -396 -128 -470 C-112 -536 -72 -568 0 -568 Z';

function torsoRaka(g, L) {
  const p = shape(g, TORSO, '#d8322f', 0);
  inside(g, p, () => {
    g.fillStyle = L.jeans; g.fillRect(-170, -292, 340, 80); stroke(g, 'M0 -290 V-230', 7); g.fillStyle = '#5a3720'; g.fillRect(-170, -298, 340, 17); g.fillStyle = '#f0c14b'; g.fillRect(-17, -302, 34, 25); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-17, -302, 34, 25);
    shape(g, 'M-58 -580 L58 -580 L44 -296 L-44 -296 Z', '#fbf7f0', 9);
    stroke(g, 'M-42 -560 Q0 -506 42 -560', 9); 
    for (const s of [-1, 1]) { shape(g, `M${s * 56} -576 L${s * 96} -534 L${s * 62} -520 L${s * 74} -504 L${s * 34} -462 L${s * 46} -566 Z`, '#ee4a40', 9); stroke(g, `M${s * 50} -458 L${s * 44} -300`, 7, '#8f1c22'); shape(g, `M${s * 68} -398 h${s * 48} v40 q${-s * 24} 14 ${-s * 48} 0 Z`, '#c42a2a', 7); }
  });
  shade(g, p, 'M70 -580 C130 -470 140 -330 60 -220 L180 -220 L180 -580 Z', 'rgba(60,0,40,0.22)'); shape(g, TORSO, null);
}

function torsoSari(g, L) {
  const d = 'M0 -568 C72 -568 108 -534 126 -470 C150 -380 158 -296 150 -230 C100 -212 50 -208 0 -208 C-50 -208 -100 -212 -150 -230 C-158 -296 -150 -380 -126 -470 C-108 -534 -72 -568 0 -568 Z';
  const p = shape(g, d, L.dress, 0);
  inside(g, p, () => { for (let i = 0; i < 26; i++) { const x = -135 + (i * 97) % 270, y = -515 + (i * 61) % 295; for (let k = 0; k < 5; k++) dot(g, x + Math.cos(k * 1.257) * 11, y + Math.sin(k * 1.257) * 11, 7, '#f6cfd9'); dot(g, x, y, 6, '#f4c34a'); } });
  shade(g, p, 'M80 -580 C150 -470 160 -320 90 -200 L200 -200 L200 -580 Z', 'rgba(50,0,40,0.24)'); shape(g, d, null);
  for (const s of [-1, 1]) stroke(g, `M${s * 56} -430 L${s * 92} -505`, 17, '#f3e6c8');
  const a = shape(g, 'M-66 -430 L66 -430 L68 -368 L96 -360 C104 -310 104 -262 96 -234 C40 -220 -40 -220 -96 -234 C-104 -262 -104 -310 -96 -360 L-68 -368 Z', '#f3e6c8', 11);
  shade(g, a, 'M40 -440 C90 -370 100 -290 70 -220 L130 -220 L130 -440 Z', 'rgba(120,70,20,0.16)');
  shape(g, 'M-48 -330 H48 V-276 Q0 -256 -48 -276 Z', '#e9d8ae', 8); stroke(g, 'M-96 -360 H96', 9);
  g.fillStyle = '#4fae6a'; g.fillRect(14, -352, 24, 34); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(14, -352, 24, 34);
}

// pose lengan: [siku x, siku y, tangan x, tangan y] dari sisi badan (x positif = keluar)
export const ARMS = { turun: [190, -420, 186, -296], lambai: [240, -440, 250, -585], pinggang: [252, -392, 156, -318], dada: [190, -368, 66, -405], tunjuk: [222, -408, 292, -450] };
function arm(g, L, s, a, sleeve) {
  const [ex, ey, hx, hy] = a, S = [s * 104, -486];
  limb(g, `M${S[0]} ${S[1]} Q${s * ex} ${ey} ${s * hx} ${hy}`);
  // lengan baju pendek di pangkal
  const mx = (S[0] + s * ex) / 2, my = (S[1] + ey) / 2;
  g.lineCap = 'round'; stroke(g, `M${S[0]} ${S[1]} Q${(S[0] + mx) / 2} ${(S[1] + my) / 2} ${mx} ${my}`, 46); stroke(g, `M${S[0]} ${S[1]} Q${(S[0] + mx) / 2} ${(S[1] + my) / 2} ${mx} ${my}`, 26, sleeve);
  hand(g, s * hx, hy);
  if (L.watch && s < 0) { g.save(); g.translate(s * (hx * 0.86 + ex * 0.14), hy * 0.86 + ey * 0.14); g.beginPath(); g.roundRect(-18, -11, 36, 22, 7); g.fillStyle = '#f0c14b'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); }
  if (L.bangle && s < 0) { g.save(); g.translate(s * (hx * 0.86 + ex * 0.14), hy * 0.86 + ey * 0.14); g.beginPath(); g.ellipse(0, 0, 19, 9, 0.3, 0, 7); g.lineWidth = 9; g.strokeStyle = '#f4c34a'; g.stroke(); g.restore(); }
}

export function draw(g, L, S = {}) {
  g.lineJoin = 'round'; g.lineCap = 'round';
  legs(g, L);
  const sari = L.name === 'sari', aL = ARMS[S.armL || 'turun'], aR = ARMS[S.armR || 'turun'], sl = sari ? L.dress : '#d8322f';
  const front = [S.armL === 'dada', S.armR === 'dada'];   // tangan di dada digambar di depan badan
  if (!front[0]) arm(g, L, -1, aL, sl); if (!front[1]) arm(g, L, 1, aR, sl);
  (sari ? torsoSari : torsoRaka)(g, L);
  if (front[0]) arm(g, L, -1, aL, sl); if (front[1]) arm(g, L, 1, aR, sl);
  if (sari) hijab(g, L); else { head(g, L); hairRaka(g); }
  face(g, L, S);
}

export const RAKA = { name: 'raka', skin: '#f2bd8a', jeans: '#2f5f9e', shoe: '#2f7fd8', sole: '#ffffff', watch: true };
export const SARI = { name: 'sari', skin: '#eeb684', hijab: '#2a8a7e', dress: '#a93a61', shoe: '#c9353a', sole: '#8c1f28', lash: true, bangle: true };
