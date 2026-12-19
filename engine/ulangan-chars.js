// Karakter 2D-di-dunia-3D, dibangun dari nol (tanpa rig/model lama).
// Tiap karakter = kepala cakram datar + wajah stiker 2D, badan pir, tangan/kaki "mi" dengan IK dua tulang,
// semuanya dengan outline tebal (inverted hull yang ketebalannya konstan di layar) dan shading toon 3 tingkat.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const INK = '#2b1b33';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const YAXIS = V(0, 1, 0);

// ---------- toon + outline ----------
const gradTex = (() => { const t = new THREE.DataTexture(new Uint8Array([170, 215, 255]), 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const toon = (c, extra = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex, ...extra });

const hullMats = new Map();
export function hullMat(th = 0.0036, col = INK) {
  const k = th + col; if (hullMats.has(k)) return hullMats.get(k);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { uTh: { value: th }, uCol: { value: new THREE.Color(col) } },
    vertexShader: 'uniform float uTh; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uTh * (-mv.z); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uCol;\nvoid main(){\n gl_FragColor = vec4(uCol,1.0);\n#include <colorspace_fragment>\n}',
  });
  hullMats.set(k, m); return m;
}
function smooth(g) { const c = g.clone(); c.deleteAttribute('normal'); if (c.getAttribute('uv')) c.deleteAttribute('uv'); const m = mergeVertices(c, 1e-4); m.computeVertexNormals(); return m; }
export function mk(geo, mat, th = 0.0056) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  if (th > 0) { const h = new THREE.Mesh(smooth(geo), hullMat(th)); h.castShadow = h.receiveShadow = false; m.add(h); }
  return m;
}

// ---------- wajah stiker 2D (canvas) ----------
function drawFace(g, expr, o) {
  const [eyes, mouth] = expr.split(':');
  g.clearRect(0, 0, 256, 256); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = INK;
  const ex = 46, ey = 138, my = 192;
  const L = (x1, y1, x2, y2, w = 9) => { g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  if (o.blush) { g.fillStyle = 'rgba(232,115,106,0.5)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 72, ey + 30, 15, 0, 7); g.fill(); } g.fillStyle = INK; }
  if (o.glasses) { for (const s of [-1, 1]) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(128 + s * ex, ey + 4, 30, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); } L(128 - ex + 30, ey, 128 + ex - 30, ey, 6); g.fillStyle = INK; }
  for (const s of [-1, 1]) {
    const x = 128 + s * ex;
    if (eyes === 'flat') { L(x - 21, ey, x + 21, ey, 11); L(x - 12, ey + 15, x + 12, ey + 15, 4); }
    else if (eyes === 'happy') { g.lineWidth = 9; g.beginPath(); g.arc(x, ey + 12, 19, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
    else if (eyes === 'closed') { L(x - 19, ey + 6, x + 19, ey + 6, 9); }
    else if (eyes === 'angry') { L(s < 0 ? x - 20 : x + 20, ey - 12, s < 0 ? x + 16 : x - 16, ey + 4, 10); g.beginPath(); g.arc(x, ey + 12, 6, 0, 7); g.fill(); }
    else if (eyes === 'shock') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, ey + 2, 23, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + s * -2, ey + 4, 5, 0, 7); g.fill(); L(x - 19, ey - 36, x + 19, ey - 42 + (s > 0 ? 0 : 0), 6); }
    else if (eyes === 'worry') { g.fillStyle = INK; g.beginPath(); g.arc(x, ey + 6, 8, 0, 7); g.fill(); L(s < 0 ? x - 18 : x + 18, ey - 22, s < 0 ? x + 14 : x - 14, ey - 32, 6); }
    else if (eyes === 'dot') { g.beginPath(); g.arc(x, ey + 6, 8, 0, 7); g.fill(); L(x - 14, ey - 14, x + 14, ey - 14, 4); }
    else if (eyes === 'side') { L(x - 21, ey, x + 21, ey, 11); g.beginPath(); g.arc(x + 12, ey + 14, 6, 0, 7); g.fill(); }
  }
  if (mouth === 'flat') L(128 - 17, my, 128 + 17, my, 9);
  else if (mouth === 'smile') { g.lineWidth = 8; g.beginPath(); g.arc(128, my - 14, 24, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
  else if (mouth === 'sad') { g.lineWidth = 8; g.beginPath(); g.arc(128, my + 22, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else if (mouth === 'smirk') { g.lineWidth = 8; g.beginPath(); g.moveTo(128 - 18, my + 2); g.quadraticCurveTo(128 + 8, my + 6, 128 + 26, my - 10); g.stroke(); }
  else if (mouth === 'o') { g.fillStyle = '#7a2a35'; g.beginPath(); g.ellipse(128, my + 4, 13, 18, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); }
  else if (mouth === 'open') { g.fillStyle = '#7a2a35'; g.beginPath(); g.moveTo(128 - 24, my - 6); g.quadraticCurveTo(128, my + 44, 128 + 24, my - 6); g.closePath(); g.fill(); g.lineWidth = 7; g.stroke(); }
  else if (mouth === 'wavy') { g.lineWidth = 8; g.beginPath(); g.moveTo(128 - 26, my); for (let i = 1; i <= 4; i++) g.lineTo(128 - 26 + i * 13, my + (i % 2 ? 7 : -7)); g.stroke(); }
}
function bodyDecalTex(o) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = INK;
  g.lineWidth = 7; g.beginPath(); g.moveTo(88, 8); g.lineTo(128, 62); g.lineTo(168, 8); g.stroke();                      // kerah V
  if (o.tie) { g.fillStyle = o.tie; g.lineWidth = 6; g.beginPath(); g.moveTo(116, 52); g.lineTo(140, 52); g.lineTo(146, 130); g.lineTo(128, 150); g.lineTo(110, 130); g.closePath(); g.fill(); g.stroke(); }
  else if (!o.noDot) { g.fillStyle = INK; g.beginPath(); g.arc(128, 168, 7, 0, 7); g.fill(); }                           // pusar
  if (o.badge) { g.fillStyle = o.badge; g.lineWidth = 5; g.fillRect(160, 96, 40, 26); g.strokeRect(160, 96, 40, 26); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- rambut ----------
function hairShape(R, hy, style) {
  const s = new THREE.Shape(); const a1 = Math.asin(THREE.MathUtils.clamp(hy / R, -1, 1));
  if (style === 'spike') {
    const N = 14, pts = []; for (let k = 0; k <= N; k++) { const a = a1 + (Math.PI - 2 * a1) * k / N, rr = k % 2 ? R * 1.3 : R * 1.02; pts.push([rr * Math.cos(a), rr * Math.sin(a)]); }
    s.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => s.lineTo(p[0], p[1]));
  } else s.absarc(0, 0, R, a1, Math.PI - a1, false);
  const xl = -R * Math.cos(a1), xr = R * Math.cos(a1), jag = style === 'bangs' || style === 'spike', n = jag ? 8 : 6;
  for (let i = 1; i <= n; i++) { const x = xl + (xr - xl) * i / n, y = hy + (jag ? (i % 2 ? -0.04 : 0.012) : Math.sin(i * 1.7) * 0.012); s.lineTo(x, y); }
  return s;
}
function makeHair(o, R) {
  const g = new THREE.Group(), st = o.style, col = toon(o.hair || '#2a2220');
  const hl = o.hl ?? 0.08;
  if (['cap', 'bangs', 'spike', 'ponytail', 'bob', 'bun'].includes(st)) {
    const geo = new THREE.ExtrudeGeometry(hairShape(R * 1.05, st === 'bangs' ? 0.055 : st === 'spike' ? 0.06 : hl, st), { depth: 0.115, bevelEnabled: false, curveSegments: 28 }); geo.translate(0, 0, -0.0575);
    g.add(mk(geo, col));
  }
  if (st === 'bob') { const b = mk(new THREE.BoxGeometry(R * 2.2, R * 1.15, 0.1), col); b.position.set(0, -R * 0.05, -0.05); g.add(b); }
  if (st === 'bun') { const b = mk(new THREE.SphereGeometry(0.115, 20, 14), col); b.position.set(0, R * 1.05 + 0.05, -0.03); g.add(b); }
  if (st === 'ponytail') { const b = mk(new THREE.SphereGeometry(0.1, 16, 12), col); b.scale.set(0.8, 1.9, 0.8); b.position.set(R * 0.9, -0.02, -0.06); b.rotation.z = -0.35; g.add(b);
    const r = mk(new THREE.BoxGeometry(0.09, 0.05, 0.03), toon('#d9363e'), 0.003); r.position.set(R * 0.78, R * 0.42, 0.02); r.rotation.z = 0.5; g.add(r); }
  return g;
}

// ---------- IK dua tulang ----------
function ik(O, T, a, b, pole) {
  const d0 = T.clone().sub(O); let d = Math.min(d0.length(), a + b - 1e-3); d = Math.max(d, 0.04); const u = d0.clone().normalize();
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(a * a - x * x, 0));
  const p = pole.clone().addScaledVector(u, -pole.dot(u)); if (p.lengthSq() < 1e-6) p.set(0, 1, 0).addScaledVector(u, -u.y); p.normalize();
  return { mid: O.clone().addScaledVector(u, x).addScaledVector(p, h), end: O.clone().addScaledVector(u, d) };
}
function place(mesh, A, B) { const dir = B.clone().sub(A), len = Math.max(dir.length(), 1e-4); mesh.position.copy(A).addScaledVector(dir, 0.5); mesh.quaternion.setFromUnitVectors(YAXIS, dir.normalize()); mesh.scale.set(1, len, 1); }

// ---------- karakter ----------
export function makeChar(o) {
  const S = o.scale || 1, bw = o.bw || 1, R = 0.30, rad = 0.034;
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig); rig.scale.setScalar(S);
  const skinM = toon(o.skin), shirtM = toon(o.shirt || '#f4f1ea'), legM = toon(o.skirt ? o.skin : (o.pants || '#8d93a0')), shoeM = toon(o.shoe || '#3a2a2a');
  const c = { root, rig, S, o, P: null, expr: 'flat:flat', exprCache: {}, pallor: 0, sweat: 0 };

  // torso (pir)
  const torso = new THREE.Group(); rig.add(torso);
  const prof = [[0.001, -0.03], [0.14, -0.02], [0.205, 0.06], [0.215, 0.16], [0.19, 0.27], [0.14, 0.37], [0.1, 0.45], [0.085, 0.5], [0.001, 0.52]].map(([x, y]) => new THREE.Vector2(x * bw, y));
  const body = mk(new THREE.LatheGeometry(prof, 32), shirtM); body.scale.z = 0.62; torso.add(body);
  { const dg = new THREE.LatheGeometry(prof, 24, -Math.PI * 0.42, Math.PI * 0.84), pos = dg.attributes.position, uv = dg.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (0.46 * bw) + 0.5, (pos.getY(i) + 0.03) / 0.55);
    const m = new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ map: bodyDecalTex(o), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.scale.set(1.012, 1.0, 0.62 * 1.012); torso.add(m); }
  if (o.skirt) { const sk = mk(new THREE.CylinderGeometry(0.2 * bw, 0.3 * bw, 0.26, 28), toon(o.skirtColor || o.pants || '#8d93a0')); sk.scale.z = 0.72; sk.position.y = -0.04; torso.add(sk); c.skirt = sk; }
  c.torso = torso;

  // kepala
  const head = new THREE.Group(); torso.add(head); head.position.y = 0.73;
  const hs = o.style === 'hijab' ? 0.86 : 1;
  const disc = mk(new THREE.CylinderGeometry(R * hs, R * hs, 0.1, 48).rotateX(Math.PI / 2), skinM, 0.004); head.add(disc);
  const faceMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(R * 2 * hs, R * 2 * hs), faceMat); face.position.z = 0.052; head.add(face);
  if (o.style === 'hijab') {
    const hj = toon(o.hijab || '#f4f1ea'), back = mk(new THREE.CylinderGeometry(R * 1.2, R * 1.2, 0.1, 48).rotateX(Math.PI / 2), hj, 0.004); back.position.set(0, 0.02, -0.02); head.add(back);
    const drape = mk(new THREE.CylinderGeometry(R * 1.05, R * 1.25, 0.1, 36).rotateX(Math.PI / 2), hj, 0.004); drape.scale.y = 0.55; drape.position.set(0, -R * 0.78, -0.015); head.add(drape);
  } else head.add(makeHair(o, R));
  // keringat
  const sw = mk(new THREE.SphereGeometry(0.03, 14, 10), toon('#9fdcff'), 0.0025); sw.scale.set(0.8, 1.35, 0.5); sw.visible = false; head.add(sw);
  c.head = head; c.disc = disc; c.sweatMesh = sw; c.faceMat = faceMat;

  // anggota badan
  const limbs = {}; const sleeveM = o.longSleeve ? shirtM : shirtM;
  for (const s of ['L', 'R']) {
    const mkSeg = m => mk(new THREE.CylinderGeometry(rad, rad, 1, 12), m);
    limbs['arm' + s] = { a: mkSeg(sleeveM), b: mkSeg(sleeveM), j: mk(new THREE.SphereGeometry(rad * 1.12, 12, 10), sleeveM), end: mk(new THREE.SphereGeometry(0.058, 14, 12), skinM) };
    limbs['leg' + s] = { a: mkSeg(legM), b: mkSeg(legM), j: mk(new THREE.SphereGeometry(rad * 1.15, 12, 10), legM), end: (() => { const f = mk(new THREE.SphereGeometry(0.075, 16, 12), shoeM); f.scale.set(0.95, 0.6, 1.55); return f; })() };
    for (const k of Object.values(limbs['arm' + s]).concat(Object.values(limbs['leg' + s]))) rig.add(k);
  }
  c.limbs = limbs;

  c.reset = () => {
    c.P = { yaw: 0, hip: V(0, 0.5, 0), lean: V(0, 0, 0), hy: 0, hp: 0, hr: 0, bob: 0,
      handL: V(-0.27, 0.6, 0.03), handR: V(0.27, 0.6, 0.03), footL: V(-0.1, 0.035, 0.02), footR: V(0.1, 0.035, 0.02),
      poleArmL: V(-0.8, -0.6, -0.4), poleArmR: V(0.8, -0.6, -0.4), poleLegL: V(0, 0.1, 1), poleLegR: V(0, 0.1, 1), footYawL: 0, footYawR: 0 };
    return c;
  };
  c.reset();
  c.sit = () => { const P = c.P; P.hip.set(0, 0.34, 0); P.footL.set(-0.11, 0.045, 0.27); P.footR.set(0.11, 0.045, 0.27); P.poleLegL.set(0, 0.8, 0.35); P.poleLegR.set(0, 0.8, 0.35);
    P.handL.set(-0.14, 0.585 / S, 0.37); P.handR.set(0.14, 0.585 / S, 0.37); return c; };
  c.setExpr = e => { if (c.expr === e && faceMat.map) return; c.expr = e;
    if (!c.exprCache[e]) { const cv = document.createElement('canvas'); cv.width = cv.height = 256; drawFace(cv.getContext('2d'), e, o); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; c.exprCache[e] = t; }
    faceMat.map = c.exprCache[e]; faceMat.needsUpdate = true; };
  c.setExpr('flat:flat');
  const pale = new THREE.Color('#ece6d6'), skin0 = new THREE.Color(o.skin);
  c.worldToRig = w => { root.updateMatrixWorld(true); return rig.worldToLocal(w.clone()); };

  c.update = (t = 0) => {
    const P = c.P; root.rotation.y = P.yaw;
    torso.position.copy(P.hip); torso.position.y += P.bob; torso.rotation.set(P.lean.x, 0, P.lean.z);
    head.rotation.set(P.hp, P.hy, P.hr);
    skinM.color.copy(skin0).lerp(pale, c.pallor);
    if (c.sweat > 0) { const k = ((t * 1.3) % 1); sw.visible = true; sw.position.set(R * 0.62, 0.17 - k * 0.2, 0.06); sw.scale.set(0.8, 1.35, 0.5).multiplyScalar(1 - k * 0.3); } else sw.visible = false;
    root.updateMatrixWorld(true);
    const toRig = v => rig.worldToLocal(torso.localToWorld(v));
    for (const [s, sx] of [['L', -1], ['R', 1]]) {
      const sh = toRig(V(sx * 0.165 * bw, 0.4, 0)), A = limbs['arm' + s], r = ik(sh, P['hand' + s], 0.27, 0.27, P['poleArm' + s]);
      place(A.a, sh, r.mid); place(A.b, r.mid, r.end); A.j.position.copy(r.mid); A.end.position.copy(r.end);
      const hp = toRig(V(sx * 0.085 * bw, -0.02, 0)); hp.y = Math.min(hp.y, P.hip.y + P.bob);
      const B = limbs['leg' + s], lr = ik(hp, P['foot' + s], 0.25, 0.25, P['poleLeg' + s]);
      place(B.a, hp, lr.mid); place(B.b, lr.mid, lr.end); B.j.position.copy(lr.mid); B.end.position.copy(lr.end); B.end.position.y = Math.max(B.end.position.y, 0.045); B.end.position.z += 0.035; B.end.rotation.y = P['footYaw' + s];
    }
  };
  c.update(0);
  return c;
}

export const CAST = {
  raka:  { skin: '#f0b98d', hair: '#4a2c1a', style: 'cap', hl: 0.07, shirt: '#f4f1ea', pants: '#8d93a0' },
  dito:  { skin: '#f0b98d', hair: '#3b2a1d', style: 'cap', hl: 0.1, glasses: true, bw: 0.9, scale: 0.95, shirt: '#f4f1ea', pants: '#8d93a0', noDot: false },
  budi:  { skin: '#e2a676', hair: '#2a2220', style: 'bangs', bw: 1.1, scale: 0.96, shirt: '#f4f1ea', pants: '#8d93a0' },
  sinta: { blush: true, skin: '#f3c39b', hair: '#2b1b1b', style: 'ponytail', skirt: true, badge: '#c0392b', scale: 0.97, shirt: '#f4f1ea', pants: '#8d93a0' },
  bagas: { skin: '#d99a68', hair: '#1f1a1a', style: 'spike', bw: 1.25, scale: 1.04, tie: '#c0392b', shirt: '#f4f1ea', pants: '#8d93a0' },
  siti:  { blush: true, skin: '#e8b48a', style: 'hijab', hijab: '#f4f1ea', skirt: true, scale: 0.97, shirt: '#f4f1ea', pants: '#8d93a0' },
  rina:  { blush: true, skin: '#c98a5c', hair: '#1f1a1a', style: 'bob', skirt: true, badge: '#c0392b', scale: 0.96, shirt: '#f4f1ea', pants: '#8d93a0' },
  anto:  { skin: '#cf9460', hair: '#2a2220', style: 'spike', bw: 0.95, scale: 0.98, shirt: '#f4f1ea', pants: '#8d93a0' },
  ratna: { skin: '#f0b98d', hair: '#1f1a1a', style: 'bun', glasses: true, shirt: '#3f8f8a', skirt: true, skirtColor: '#3a3a45', scale: 1.1, bw: 1.05, shoe: '#2a2228' },
};
