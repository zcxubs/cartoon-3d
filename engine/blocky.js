import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildSchool } from './schoolset.js';
const Q = new URLSearchParams(location.search), W = +Q.get('w') || 1800, H = +Q.get('h') || 1000;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#d9e3ea');
scene.add(new THREE.HemisphereLight('#fff3e0', '#8a7a68', 1.15));
const sun = new THREE.DirectionalLight('#fff0d8', 2.6); sun.position.set(-3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -6; sun.shadow.camera.right = 6; sun.shadow.camera.top = 5; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0004; scene.add(sun);
const fill = new THREE.DirectionalLight('#cfe0ff', 0.7); fill.position.set(4, 2, 3); scene.add(fill);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#c9d1d8', roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const M = (c, r = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const rb = (w, h, d, r, col, rough) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), M(col, rough)); m.castShadow = true; m.receiveShadow = true; return m; };
let SKIN = '#b9784a', SKIN_D = '#a2663c'; const SHIRT = '#f1f1ee', PANT = '#8d919b';

function faceTex(mood) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.clearRect(0, 0, 512, 512);
  const eye = (x, flip, o) => {
    g.save(); g.translate(x, 262); g.scale(flip, 1); g.beginPath(); g.ellipse(0, 0, 54, o.h + 12, 0, 0, 7); g.clip();
    g.fillStyle = '#f6efe6'; g.beginPath(); g.ellipse(0, 0, 50, o.h + 8, 0, 0, 7); g.fill();                       // sclera
    g.fillStyle = '#2a1812'; g.beginPath(); g.ellipse(o.dx || 0, o.dy || 0, 36, o.h, 0, 0, 7); g.fill();             // iris
    g.fillStyle = '#5a3426'; g.beginPath(); g.ellipse(o.dx || 0, (o.dy || 0) + 8, 28, o.h * 0.55, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc((o.dx || 0) + 12, (o.dy || 0) - o.h * 0.35, 10, 0, 7); g.fill(); g.beginPath(); g.arc((o.dx || 0) - 12, (o.dy || 0) + o.h * 0.45, 5, 0, 7); g.fill();
    g.fillStyle = SKIN; g.beginPath(); g.rect(-70, -o.h - 30, 140, o.lid + 30); g.fill();                              // heavy upper lid
    g.restore(); g.save(); g.translate(x, 262); g.scale(flip, 1); g.strokeStyle = '#2a1812'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-48, -o.h + o.lid); g.quadraticCurveTo(0, -o.h + o.lid - 6 + (o.arch || 0), 48, -o.h + o.lid + 4); g.stroke();
    g.restore();
  };
  const brow = (x, flip, ang, y, th = 18) => { g.save(); g.translate(x, y); g.scale(flip, 1); g.rotate(ang); g.fillStyle = '#16100d'; g.beginPath(); g.roundRect(-58, -th / 2, 116, th, 9); g.fill(); g.restore(); };
  const E = {
    datar: { h: 32, lid: 24 }, kaget: { h: 40, lid: -6, arch: 6 }, kesal: { h: 30, lid: 26 }, lelah: { h: 30, lid: 34 }, senyum: { h: 30, lid: 14 }, takut: { h: 40, lid: -4, dx: 0, dy: -2 },
  }[mood] || { h: 32, lid: 24 };
  eye(148, 1, E); eye(364, -1, E);
  const br = { datar: [[0.05, 222], [0.05, 222]], kaget: [[-0.12, 196], [-0.12, 196]], kesal: [[0.3, 224], [0.3, 224]], lelah: [[-0.12, 232], [-0.12, 232]], senyum: [[-0.05, 214], [-0.05, 214]], takut: [[-0.3, 206], [-0.3, 206]] }[mood];
  brow(148, 1, br[0][0], br[0][1] - 34); brow(364, -1, br[1][0], br[1][1] - 34);
  g.strokeStyle = '#3a1a10'; g.fillStyle = '#3a1a10'; g.lineWidth = 8; g.lineCap = 'round';
  if (mood === 'kaget') { g.beginPath(); g.ellipse(256, 420, 26, 36, 0, 0, 7); g.fill(); g.fillStyle = '#a3322f'; g.beginPath(); g.ellipse(256, 428, 16, 22, 0, 0, 7); g.fill(); }
  else if (mood === 'takut') { g.beginPath(); g.moveTo(222, 424); for (let i = 0; i < 5; i++) g.lineTo(222 + (i + 1) * 13.4, 424 + (i % 2 ? -8 : 8)); g.stroke(); }
  else if (mood === 'senyum') { g.beginPath(); g.moveTo(206, 410); g.quadraticCurveTo(256, 452, 306, 410); g.stroke(); g.fillStyle = '#f6efe6'; g.beginPath(); g.moveTo(222, 418); g.quadraticCurveTo(256, 440, 290, 418); g.quadraticCurveTo(256, 424, 222, 418); g.fill(); }
  else if (mood === 'kesal') { g.beginPath(); g.moveTo(216, 428); g.quadraticCurveTo(256, 410, 296, 430); g.stroke(); }
  else if (mood === 'lelah') { g.beginPath(); g.moveTo(224, 424); g.quadraticCurveTo(256, 414, 288, 428); g.stroke(); }
  else { g.beginPath(); g.moveTo(222, 424); g.lineTo(290, 424); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function nameTex(txt, w = 256, h = 96, bg = '#e8e8e4', fg = '#2a2d36', fs = 42) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `800 ${fs}px Poppins, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const NEWS = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f4f1e4'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4a4a4a'; g.fillRect(14, 16, 228, 26); g.fillStyle = '#f4f1e4'; g.font = '800 22px sans-serif'; g.textAlign = 'center'; g.fillText('KORAN PAGI', 128, 36); for (let y = 56; y < 248; y += 9) { g.fillStyle = '#b9b7ab'; g.fillRect(14, y, 100 + (y * 7 % 60), 3); g.fillRect(138, y, 90 + (y * 11 % 40), 3); } g.fillStyle = '#9a9a92'; g.fillRect(14, 120, 104, 60); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();

function paperHat(tilt = 0, fwd = 0) {
  const Y0 = 0, Y1 = 0.62, HL = 0.55, BW = 0.46, BL = 0.36, v = [[-HL, Y1, 0], [HL, Y1, 0], [BL, Y0, BW], [-BL, Y0, BW], [BL, Y0, -BW], [-BL, Y0, -BW]];
  const pos = [], uv = []; const tri = (a, b, c, ua, ub, uc) => { pos.push(...a, ...b, ...c); uv.push(...ua, ...ub, ...uc); };
  tri(v[3], v[2], v[1], [0, 0], [1, 0], [0.92, 1]); tri(v[3], v[1], v[0], [0, 0], [0.92, 1], [0.08, 1]); tri(v[4], v[5], v[0], [0, 0], [1, 0], [0.08, 1]); tri(v[4], v[0], v[1], [0, 0], [0.08, 1], [0.92, 1]);
  tri(v[0], v[3], v[5], [0.5, 1], [0, 0], [1, 0]); tri(v[1], v[4], v[2], [0.5, 1], [0, 0], [1, 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: NEWS, side: THREE.DoubleSide, roughness: 0.9 })); m.castShadow = true;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.06, 4, 1, true), new THREE.MeshStandardMaterial({ color: '#e2dfd0', side: THREE.DoubleSide })); band.rotation.y = Math.PI / 4; band.scale.set(1, 1, 0.92); band.position.y = 0.02;
  const grp = new THREE.Group(); grp.add(m); grp.add(band); grp.rotation.set(fwd, 0, tilt); return grp;
}
function backpack(col = '#2c5fa8', col2 = '#1e4378') {
  const g = new THREE.Group(); const body = rb(0.72, 0.9, 0.3, 0.1, col, 0.6); g.add(body); const pk = rb(0.52, 0.36, 0.14, 0.06, col2, 0.6); pk.position.set(0, -0.2, -0.2); g.add(pk);
  const zip = rb(0.46, 0.025, 0.02, 0.01, '#e9c04a', 0.5); zip.position.set(0, 0.04, -0.152); g.add(zip); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 16, Math.PI), M(col2)); hd.position.set(0, 0.45, 0); g.add(hd);
  for (const sx of [-1, 1]) { const s = rb(0.09, 0.7, 0.05, 0.02, '#23262e', 0.8); s.position.set(sx * 0.24, 0.0, 0.18); g.add(s); }
  return g;
}
function raka(opt = {}) {
  SKIN = opt.skin || '#b9784a'; SKIN_D = opt.skinD || '#a2663c'; const NAME = opt.name || 'RAKA', HC = opt.hc || '#17120f';
  const P = new THREE.Group(), mood = opt.mood || 'datar';
  const legs = [], armL = [];
  for (const sx of [-1, 1]) { const leg = rb(0.34, 0.74, 0.36, 0.08, PANT, 0.85); leg.position.set(sx * 0.2, 0.37, 0); P.add(leg); const sh = rb(0.38, 0.14, 0.5, 0.06, '#1b1a1f', 0.7); sh.position.set(sx * 0.2, 0.07, 0.06); P.add(sh); }
  const torso = rb(0.86, 0.95, 0.5, 0.14, SHIRT, 0.85); torso.position.y = 1.2; P.add(torso);
  const belt = rb(0.88, 0.07, 0.52, 0.03, '#26262c', 0.6); belt.position.y = 0.8; P.add(belt);
  const pocket = rb(0.2, 0.2, 0.03, 0.02, '#e5e5e1', 0.9); pocket.position.set(-0.22, 1.26, 0.26); P.add(pocket); const logo = rb(0.07, 0.1, 0.02, 0.015, '#d9a621', 0.4); logo.position.set(-0.22, 1.28, 0.285); P.add(logo);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.082), new THREE.MeshStandardMaterial({ map: nameTex(NAME), roughness: 0.9 })); tag.position.set(0.17, 1.36, 0.258); P.add(tag);
  const collar = rb(0.4, 0.1, 0.4, 0.04, '#ffffff', 0.9); collar.position.set(0, 1.66, 0.02); P.add(collar);
  for (const sx of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(sx * 0.56, 1.58, 0); const sl = rb(0.3, 0.42, 0.34, 0.09, SHIRT, 0.85); sl.position.y = -0.14; arm.add(sl); const fa = rb(0.24, 0.5, 0.26, 0.08, SKIN, 0.7); fa.position.y = -0.55; arm.add(fa); const hand = rb(0.26, 0.2, 0.28, 0.09, SKIN, 0.7); hand.position.y = -0.86; arm.add(hand);
    arm.rotation.z = sx * 0.07; P.add(arm); armL.push(arm);
    if (sx === 1) { const bd = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.12), new THREE.MeshStandardMaterial({ map: nameTex('SMA', 128, 96, '#2f5aa8', '#fff', 40) })); bd.position.set(0.155, -0.13, 0.0); bd.rotation.y = Math.PI / 2; arm.add(bd); }
  }
  const head = new THREE.Group(); head.position.y = 1.7; P.add(head);
  const skull = rb(1.0, 0.94, 0.94, 0.2, SKIN, 0.6); skull.position.y = 0.5; head.add(skull);
  for (const sx of [-1, 1]) { const ear = rb(0.08, 0.2, 0.14, 0.03, SKIN_D, 0.7); ear.position.set(sx * 0.52, 0.48, 0); head.add(ear); }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94), new THREE.MeshStandardMaterial({ map: faceTex(mood), transparent: true, roughness: 0.6 })); face.position.set(0, 0.5, 0.476); head.add(face);
  const nose = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.115, 0.12, 4, 0.045), M(opt.nose || '#c38455', 0.55)); nose.position.set(0, 0.33, 0.495); nose.castShadow = true; head.add(nose);
  const hairM = M(HC, 0.5);
  const capBase = () => { const cap = rb(1.04, 0.22, 0.98, 0.1, HC, 0.5); cap.position.set(0, 0.9, -0.02); head.add(cap); const back = rb(1.02, 0.5, 0.26, 0.1, HC, 0.5); back.position.set(0, 0.68, -0.36); head.add(back); for (const sx of [-1, 1]) { const f = rb(0.07, 0.34, 0.62, 0.03, opt.fade || '#2f241d', 0.6); f.position.set(sx * 0.505, 0.72, -0.06); head.add(f); } };
  if (opt.hair === 'std') {
    const top = rb(1.04, 0.3, 0.98, 0.13, HC, 0.5); top.position.set(0, 1.0, -0.02); head.add(top);
    const back = rb(1.04, 0.62, 0.28, 0.12, HC, 0.5); back.position.set(0, 0.68, -0.38); head.add(back);
    for (const sx of [-1, 1]) { const sd = rb(0.1, 0.4, 0.74, 0.05, HC, 0.5); sd.position.set(sx * 0.5, 0.76, -0.06); head.add(sd); }
    const bang = rb(1.0, 0.16, 0.18, 0.07, HC, 0.5); bang.position.set(0, 0.93, 0.455); head.add(bang);
    [[-0.4, 0.3, 0.1], [-0.2, 0.36, -0.04], [0.0, 0.31, 0.06], [0.2, 0.37, -0.06], [0.4, 0.29, 0.12]].forEach(([x, h, r]) => { const b = rb(0.2, h, 0.15, 0.06, HC, 0.5); b.position.set(x, 0.96 - h / 2, 0.47); b.rotation.z = r; head.add(b); });   // bangs touching the forehead
  } else if (opt.hair === 'spiky') {
    capBase();
    const sp = (x, z, h, w, rx, rz) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.12, w, h, 4, 1), hairM); m.position.set(x + rz * -0.12, 0.98 + h / 2, z + rx * 0.12); m.rotation.set(rx, Math.PI / 4, rz); m.castShadow = true; head.add(m); };
    [[-0.34, 0.3, 0.42, 0.26, -0.3, 0.3], [0.0, 0.32, 0.56, 0.28, -0.35, 0], [0.34, 0.3, 0.42, 0.26, -0.3, -0.3],
     [-0.3, -0.02, 0.5, 0.27, 0, 0.32], [0.0, 0.0, 0.62, 0.3, 0, 0], [0.3, -0.02, 0.5, 0.27, 0, -0.32],
     [-0.18, -0.32, 0.4, 0.25, 0.3, 0.2], [0.18, -0.32, 0.4, 0.25, 0.3, -0.2]].forEach(a => sp(...a));
    const fl = rb(0.98, 0.08, 0.9, 0.04, HC, 0.5); fl.position.set(0, 1.0, -0.02); head.add(fl);
  } else if (opt.hair === 'side') {
    capBase();
    const top = rb(1.0, 0.3, 0.94, 0.12, HC, 0.45); top.position.set(0, 1.07, -0.02); top.rotation.z = -0.07; head.add(top);
    const wedge = rb(0.98, 0.2, 0.34, 0.08, HC, 0.45); wedge.position.set(0.0, 1.0, 0.42); wedge.rotation.set(0.0, 0, -0.17); head.add(wedge);   // clean fringe sweeping to one side
    const part = rb(0.03, 0.02, 0.6, 0.01, '#5a4636', 0.6); part.position.set(-0.3, 1.225, 0.1); head.add(part);
  } else if (opt.hair === 'crop') {
    capBase();
    const blocks = [[-0.34, 0.12, 0.26, 0.38, 0.0, 0.2, 0.0], [0.0, 0.2, 0.36, 0.42, 0.0, -0.1, 0.0], [0.34, 0.14, 0.28, 0.38, 0.0, -0.2, 0.0], [-0.2, -0.22, 0.3, 0.4, 0.3, 0.1, 0.0], [0.2, -0.22, 0.26, 0.4, 0.3, -0.1, 0.0]];
    blocks.forEach(([x, z, h, w, rx, rz]) => { const m = rb(w, h, 0.5, 0.1, HC, 0.45); m.position.set(x, 1.02 + h / 2 - 0.03, z); m.rotation.set(rx - 0.2, 0, rz); head.add(m); });
    for (const x of [-0.3, -0.05, 0.22]) { const f = rb(0.26, 0.13, 0.16, 0.05, HC, 0.45); f.position.set(x, 0.96 - (x === -0.05 ? 0.03 : 0), 0.45); f.rotation.z = x * 0.5; head.add(f); }
  } else if (opt.hair === 'quiff') {
    const cap = rb(1.04, 0.22, 0.98, 0.1, HC, 0.5); cap.position.set(0, 0.9, -0.02); head.add(cap);
    const back = rb(1.02, 0.5, 0.26, 0.1, HC, 0.5); back.position.set(0, 0.68, -0.36); head.add(back);
    for (const sx of [-1, 1]) { const f = rb(0.07, 0.34, 0.62, 0.03, '#4a382c', 0.6); f.position.set(sx * 0.505, 0.72, -0.06); head.add(f); }   // faded sides
    const q = rb(0.86, 0.34, 0.62, 0.14, HC, 0.45); q.position.set(0.0, 1.14, 0.12); q.rotation.set(-0.28, 0, -0.1); head.add(q);               // swept-up quiff
    const q2 = rb(0.6, 0.26, 0.42, 0.12, HC, 0.45); q2.position.set(-0.06, 1.3, 0.2); q2.rotation.set(-0.5, 0, -0.14); head.add(q2);
    for (const [x, z, r] of [[-0.3, -0.12, 0.2], [0.05, -0.2, -0.1], [0.34, -0.1, -0.2]]) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 4), hairM); sp.position.set(x, 1.12, z); sp.rotation.set(-0.5, 0.8, r); sp.castShadow = true; head.add(sp); }
    const fr = rb(0.9, 0.1, 0.16, 0.05, HC, 0.5); fr.position.set(0.04, 0.97, 0.45); fr.rotation.z = -0.06; head.add(fr);
    const sc = rb(0.3, 0.02, 0.02, 0.01, '#6b5444', 0.6); sc.position.set(0.18, 1.0, 0.5); head.add(sc);
  } else {
    const hb = rb(1.06, 0.34, 1.0, 0.14, HC, 0.5); hb.position.set(0, 0.92, -0.02); head.add(hb);
    const back = rb(1.04, 0.6, 0.3, 0.12, HC, 0.5); back.position.set(0, 0.62, -0.36); head.add(back);
    for (const sx of [-1, 1]) { const sb = rb(0.14, 0.44, 0.7, 0.06, HC, 0.5); sb.position.set(sx * 0.5, 0.74, -0.08); head.add(sb); }
    for (let i = 0; i < 6; i++) { const bump = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), hairM); bump.position.set(-0.4 + i * 0.16, 0.99 - (i % 2) * 0.03, 0.3 - (i % 3) * 0.05); bump.scale.set(1, 0.7, 1.05); bump.castShadow = true; head.add(bump); }
    const fr = rb(1.0, 0.14, 0.2, 0.06, HC, 0.5); fr.position.set(0, 0.95, 0.4); head.add(fr);
  }
  if (opt.hat !== false) { const h = paperHat(opt.tilt ?? 0, opt.fwd ?? 0); h.scale.setScalar(1.18); h.position.set(opt.tilt ? -0.06 : 0, 0.93, 0); head.add(h); }
  if (opt.pack !== false) { const b = backpack(opt.bag || '#2c5fa8', opt.bag2 || '#1e4378'); b.position.set(0, 1.25, -0.42); P.add(b); }
  P.traverse(o => { if (o.isMesh) o.castShadow = true; }); if (opt.sx) P.scale.x = opt.sx; return P;
}
let cur = [];
function setup(items, cam, look) { cur.forEach(o => scene.remove(o)); cur = []; items.forEach(([p, x, ry]) => { p.position.x = x; p.rotation.y = ry; scene.add(p); cur.push(p); }); const c = new THREE.PerspectiveCamera(look.fov, W / H, 0.1, 100); c.position.set(...cam); c.lookAt(...look.at); sun.target.position.set(0, 1, 0); scene.add(sun.target); renderer.render(scene, c); return renderer.domElement.toDataURL('image/jpeg', 0.95); }
window.frame = t => {
  if (t === 0) return setup([[raka({ tilt: 0.38, fwd: 0.1 }), -3.9, 0], [raka({ tilt: 0.38, fwd: 0.1 }), -1.3, 0.75], [raka({ tilt: 0.38, fwd: 0.1 }), 1.3, 1.5], [raka({ tilt: 0.38, fwd: 0.1 }), 3.9, Math.PI]], [0, 1.9, 13.5], { at: [0, 1.7, 0], fov: 28 });
  const moods = ['datar', 'kaget', 'kesal', 'lelah', 'senyum', 'takut'];
  if (t === 1) return setup(moods.slice(0, 3).map((m, i) => [raka({ mood: m, hat: false, pack: false }), -2.5 + i * 2.5, 0]), [0, 2.35, 9.5], { at: [0, 1.9, 0], fov: 30 });
  if (t === 2) return setup(moods.slice(3).map((m, i) => [raka({ mood: m, hat: false, pack: false }), -2.5 + i * 2.5, 0]), [0, 2.35, 9.5], { at: [0, 1.9, 0], fov: 30 });
};
const BUDI = { name: 'BUDI', skin: '#f3d3bb', skinD: '#e0b698', nose: '#f0c3a4', hair: 'std', hc: '#1c1511', hat: false, bag: '#c0392b', bag2: '#8f2a20', sx: 1.08 };
const prevF = window.frame;
window.frame = t => {
  if (t === 10) return setup([[raka(BUDI), -3.9, 0], [raka(BUDI), -1.3, 0.75], [raka(BUDI), 1.3, 1.5], [raka(BUDI), 3.9, Math.PI]], [0, 1.9, 13.5], { at: [0, 1.7, 0], fov: 28 });
  const mm = ['datar', 'kaget', 'kesal', 'lelah', 'senyum', 'takut'];
  if (t === 11) return setup(mm.slice(0, 3).map((m, i) => [raka({ ...BUDI, mood: m, bag: undefined, pack: false }), -2.5 + i * 2.5, 0]), [0, 2.35, 9.5], { at: [0, 1.9, 0], fov: 30 });
  if (t === 12) return setup(mm.slice(3).map((m, i) => [raka({ ...BUDI, mood: m, pack: false }), -2.5 + i * 2.5, 0]), [0, 2.35, 9.5], { at: [0, 1.9, 0], fov: 30 });
  return prevF(t);
};
const STY = [['spiky', 'Spiky'], ['side', 'Sisir samping'], ['crop', 'Crop']];
const prev2 = window.frame;
window.frame = t => {
  if (t >= 20 && t <= 22) { const st = STY[t - 20][0]; return setup([0, 0.75, 1.5, Math.PI].map((a, i) => [raka({ ...BUDI, hair: st, pack: false }), -3.3 + i * 2.2, a]), [0, 2.3, 10.5], { at: [0, 2.0, 0], fov: 30 }); }
  return prev2(t);
};

// ===================== full cast =====================
function patternTex(base, dot) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.fillStyle = dot; for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) { const ox = (y / 32) % 2 ? 16 : 0; g.beginPath(); g.arc(x + ox + 8, y + 8, 7, 0, 7); g.fill(); g.beginPath(); g.arc(x + ox + 8, y + 8, 3, 0, 7); g.fillStyle = base; g.fill(); g.fillStyle = dot; } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; }
function char(o) {
  SKIN = o.skin; SKIN_D = o.skinD || o.skin; const HC = o.hc || '#17120f', SH = o.shirt || '#f1f1ee', PT = o.pants || '#8d919b', mood = o.mood || 'datar', sc = o.h || 1;
  const P = new THREE.Group(), sx = o.w || 1, hairM = M(HC, 0.5);
  const shirtMat = () => { const m = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.95, 0.5, 5, 0.14), o.pattern ? new THREE.MeshStandardMaterial({ map: patternTex(SH, o.pattern), roughness: 0.85 }) : M(SH, 0.85)); m.castShadow = true; return m; };
  const legCol = o.girl ? (o.legSkin ? SKIN : '#f4f4f2') : PT;
  for (const x of [-1, 1]) { const leg = rb(0.34, 0.74, 0.36, 0.08, legCol, 0.85); leg.position.set(x * 0.2, 0.37, 0); P.add(leg); const sh = rb(0.38, 0.14, 0.5, 0.06, o.shoe || '#1b1a1f', 0.7); sh.position.set(x * 0.2, 0.07, 0.06); P.add(sh); }
  if (o.girl) { const sk = rb(0.94, 0.5, 0.58, 0.12, PT, 0.85); sk.position.y = 0.72; P.add(sk); }
  const torso = shirtMat(); torso.position.y = 1.2; P.add(torso);
  if (!o.girl) { const belt = rb(0.88, 0.07, 0.52, 0.03, '#26262c', 0.6); belt.position.y = 0.8; P.add(belt); }
  if (o.pocket !== false) { const pk = rb(0.2, 0.2, 0.03, 0.02, o.pocketCol || '#e5e5e1', 0.9); pk.position.set(-0.22, 1.26, 0.26); P.add(pk); const lg = rb(0.07, 0.1, 0.02, 0.015, '#d9a621', 0.4); lg.position.set(-0.22, 1.28, 0.285); P.add(lg); }
  if (o.name) { const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.082), new THREE.MeshStandardMaterial({ map: nameTex(o.name), roughness: 0.9 })); tag.position.set(0.17, 1.36, 0.258); P.add(tag); }
  const collar = rb(0.4, 0.1, 0.4, 0.04, o.collar || '#ffffff', 0.9); collar.position.set(0, 1.66, 0.02); P.add(collar);
  if (o.cross) { const a = rb(0.2, 0.06, 0.02, 0.01, '#d62828', 0.5), b = rb(0.06, 0.2, 0.02, 0.01, '#d62828', 0.5); a.position.set(0.0, 1.3, 0.27); b.position.copy(a.position); P.add(a, b); }
  if (o.sash) { const sa = rb(0.12, 1.05, 0.04, 0.02, '#d62828', 0.6); sa.position.set(0.0, 1.2, 0.27); sa.rotation.z = 0.7; P.add(sa); }
  for (const x of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(x * 0.56, 1.58, 0); const sl = rb(0.3, 0.42, 0.34, 0.09, o.longSleeve ? SH : SH, 0.85); sl.position.y = -0.14; arm.add(sl);
    const fa = rb(0.24, 0.5, 0.26, 0.08, o.longSleeve ? SH : SKIN, 0.7); fa.position.y = -0.55; arm.add(fa); const hand = rb(0.26, 0.2, 0.28, 0.09, o.gloves ? '#fafafa' : SKIN, 0.7); hand.position.y = -0.86; arm.add(hand);
    arm.rotation.z = x * 0.07; P.add(arm);
    if (x === 1 && o.armband) { const ab = rb(0.32, 0.1, 0.36, 0.03, '#d62828', 0.6); ab.position.y = -0.3; arm.add(ab); }
    if (x === 1 && o.badge !== false && !o.adult) { const bd = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.12), new THREE.MeshStandardMaterial({ map: nameTex('SMA', 128, 96, '#2f5aa8', '#fff', 40) })); bd.position.set(0.155, -0.13, 0.0); bd.rotation.y = Math.PI / 2; arm.add(bd); }
  }
  const head = new THREE.Group(); head.position.y = 1.7; P.add(head);
  const skull = rb(1.0, 0.94, 0.94, 0.2, SKIN, 0.6); skull.position.y = 0.5; head.add(skull);
  for (const x of [-1, 1]) { const ear = rb(0.08, 0.2, 0.14, 0.03, SKIN_D, 0.7); ear.position.set(x * 0.52, 0.48, 0); head.add(ear); }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94), new THREE.MeshStandardMaterial({ map: faceTex(mood), transparent: true, roughness: 0.6 })); face.position.set(0, 0.5, 0.476); head.add(face);
  const nose = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.115, 0.12, 4, 0.045), M(o.nose || SKIN, 0.55)); nose.position.set(0, 0.33, 0.495); head.add(nose);
  const hb = (w, h, d, r, x, y, z, col = HC, rot) => { const m = rb(w, h, d, r, col, 0.5); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); head.add(m); return m; };
  const base = () => { hb(1.04, 0.3, 0.98, 0.13, 0, 1.0, -0.02); hb(1.04, 0.62, 0.28, 0.12, 0, 0.68, -0.38); for (const x of [-1, 1]) hb(0.1, 0.4, 0.74, 0.05, x * 0.5, 0.76, -0.06); };
  const H = {
    std: () => { base(); hb(0.98, 0.14, 0.17, 0.06, 0, 0.95, 0.46); },
    bangs: () => { base(); hb(1.0, 0.16, 0.18, 0.07, 0, 0.93, 0.455); [[-0.4, 0.3, 0.1], [-0.2, 0.36, -0.04], [0, 0.31, 0.06], [0.2, 0.37, -0.06], [0.4, 0.29, 0.12]].forEach(([x, h, r]) => hb(0.2, h, 0.15, 0.06, x, 0.96 - h / 2, 0.47, HC, [0, 0, r])); },
    bumpy: () => { base(); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), hairM); b.position.set(-0.4 + i * 0.16, 0.99 - (i % 2) * 0.03, 0.3 - (i % 3) * 0.05); b.scale.set(1, 0.7, 1.05); head.add(b); } hb(1.0, 0.14, 0.2, 0.06, 0, 0.95, 0.4); },
    spiky: () => { base(); [[-0.34, 0.3, 0.42, 0.26, -0.3, 0.3], [0, 0.32, 0.56, 0.28, -0.35, 0], [0.34, 0.3, 0.42, 0.26, -0.3, -0.3], [-0.3, -0.02, 0.5, 0.27, 0, 0.32], [0, 0, 0.62, 0.3, 0, 0], [0.3, -0.02, 0.5, 0.27, 0, -0.32], [-0.18, -0.32, 0.4, 0.25, 0.3, 0.2], [0.18, -0.32, 0.4, 0.25, 0.3, -0.2]].forEach(([x, z, h, w, rx, rz]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.12, w, h, 4, 1), hairM); m.position.set(x - rz * 0.12, 0.98 + h / 2, z + rx * 0.12); m.rotation.set(rx, Math.PI / 4, rz); head.add(m); }); },
    grey: () => { base(); hb(0.98, 0.14, 0.17, 0.06, 0, 0.95, 0.46); },
    pony: () => { base(); hb(0.98, 0.14, 0.17, 0.06, 0, 0.95, 0.46); hb(0.2, 0.2, 0.2, 0.08, 0, 0.78, -0.6, '#e0507a'); hb(0.26, 0.7, 0.24, 0.1, 0, 0.42, -0.72, HC, [0.15, 0, 0]); },
    bun: () => { base(); hb(0.98, 0.14, 0.17, 0.06, 0, 0.95, 0.46); const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), hairM); b.position.set(0, 1.28, -0.12); head.add(b); hb(0.3, 0.07, 0.3, 0.03, 0, 1.12, -0.1, '#4a8fd8'); },
    long: () => { base(); hb(0.98, 0.14, 0.17, 0.06, 0, 0.95, 0.46); hb(1.08, 1.1, 0.3, 0.12, 0, 0.3, -0.46); for (const x of [-1, 1]) hb(0.2, 0.9, 0.5, 0.08, x * 0.54, 0.35, -0.1); },
    none: () => {},
  };
  const hair = o.hair || 'std'; if (!o.hijab) H[hair]();
  if (o.hijab) {   // frame around the face + drape over shoulders
    const hj = o.hijab; hb(1.16, 1.12, 0.78, 0.22, 0, 0.5, -0.22, hj); hb(1.12, 0.26, 0.2, 0.1, 0, 0.95, 0.42, hj); for (const x of [-1, 1]) hb(0.14, 0.86, 0.2, 0.07, x * 0.52, 0.46, 0.4, hj); hb(1.0, 0.1, 0.18, 0.05, 0, 0.04, 0.43, hj); hb(1.36, 0.46, 1.0, 0.16, 0, -0.14, -0.02, hj); hb(1.1, 0.3, 0.3, 0.12, 0, -0.2, 0.42, hj);
  }
  const gl = () => { const fm = new THREE.MeshStandardMaterial({ color: '#1b1b22', roughness: 0.4 }); for (const x of [-0.2, 0.2]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 24), fm); r.scale.set(1.15, 0.95, 1); r.position.set(x, 0.49, 0.5); head.add(r); } hb(0.1, 0.02, 0.02, 0.01, 0, 0.52, 0.5, '#1b1b22'); };
  if (o.glasses) gl();
  if (o.mustache) hb(0.34, 0.06, 0.07, 0.025, 0, 0.255, 0.5, '#1b1512');
  const hat = o.hat;
  if (hat === 'topi') { hb(1.08, 0.2, 1.02, 0.1, 0, 1.08, -0.01, '#8c93a3'); hb(0.64, 0.05, 0.36, 0.02, 0, 0.98, 0.58, '#667086'); const bd = rb(0.1, 0.1, 0.02, 0.02, '#e9c04a', 0.4); bd.position.set(0, 1.08, 0.51); head.add(bd); }
  if (hat === 'peci') hb(0.98, 0.3, 0.92, 0.1, 0, 1.12, -0.02, '#17171c');
  if (hat === 'peak') { hb(1.08, 0.3, 1.04, 0.12, 0, 1.1, -0.02, '#2b3a55'); hb(0.74, 0.06, 0.42, 0.02, 0, 0.98, 0.62, '#15151a'); const bd = rb(0.12, 0.12, 0.02, 0.02, '#d9a621', 0.4); bd.position.set(0, 1.12, 0.52); head.add(bd); }
  if (hat === 'beret') { const cl = o.hatCol || '#c0262d'; hb(1.12, 0.12, 1.08, 0.06, 0.0, 1.03, 0, cl, [0, 0, 0.04]); hb(0.98, 0.18, 0.94, 0.08, 0.02, 1.12, 0, cl, [0, 0, 0.04]); }
  if (hat === 'paper') { const h = paperHat(0.38, 0.1); h.scale.setScalar(1.18); h.position.set(-0.06, 0.93, 0); head.add(h); }
  if (o.pmrCap) { hb(0.5, 0.2, 0.04, 0.02, 0, 0.92, 0.56, '#ffffff'); const a = rb(0.2, 0.06, 0.02, 0.01, '#d62828', 0.5), b = rb(0.06, 0.2, 0.02, 0.01, '#d62828', 0.5); a.position.set(0, 0.92, 0.585); b.position.copy(a.position); head.add(a, b); }
  if (o.bag) { const b = backpack(o.bag, o.bag2 || '#1e4378'); b.position.set(0, 1.25, -0.42); P.add(b); }
  P.traverse(o2 => { if (o2.isMesh) o2.castShadow = true; }); P.scale.set(sx * sc, sc, sc); return P;
}
const WH = '#f1f1ee', BP = '#8d919b', GS = '#8a8f9c';
const CASTSPEC = [
  ['Raka', { skin: '#b9784a', skinD: '#a2663c', hc: '#17120f', hair: 'std', hat: 'paper', bag: '#2c5fa8', name: 'RAKA' }],
  ['Budi', { skin: '#f3d3bb', skinD: '#e0b698', hc: '#1c1511', hair: 'bangs', bag: '#c0392b', bag2: '#8f2a20', name: 'BUDI', w: 1.08 }],
  ['Bagas', { skin: '#9a6039', skinD: '#85502e', hc: '#3d2a1d', hair: 'bumpy', hat: 'topi', bag: '#2e7d4f', bag2: '#1f5a37', name: 'BAGAS', w: 0.94 }],
  ['Dimas', { skin: '#ecc9a4', skinD: '#d9b088', hc: '#17120f', hair: 'std', glasses: true, bag: '#5b3b8c', bag2: '#3f2766', name: 'DIMAS', w: 0.82 }],
  ['Cewek kuncir', { girl: true, skin: '#e2b894', skinD: '#cfa27c', hc: '#1d1b20', hair: 'pony', hat: 'topi', pants: GS, bag: '#e07aa0', bag2: '#b45478', name: 'SARI' }],
  ['Cewek cepol', { girl: true, skin: '#c58a5f', skinD: '#b07650', hc: '#3a2416', hair: 'bun', pants: GS, bag: '#4aa3b8', bag2: '#2f7587', name: 'LINA' }],
  ['Cewek panjang', { girl: true, skin: '#f0cfb2', skinD: '#dcb596', hc: '#241a18', hair: 'long', hat: 'topi', pants: GS, bag: '#8a63c8', bag2: '#5f3f95', name: 'DINDA' }],
  ['Hijab biru', { girl: true, skin: '#d9a77d', skinD: '#c6946a', hijab: '#cfd9e6', pants: GS, bag: '#3f8f6a', bag2: '#2b6a4d', name: 'SITI' }],
  ['Hijab ungu', { girl: true, skin: '#b9784a', skinD: '#a2663c', hijab: '#d9c9e6', hat: 'topi', pants: GS, bag: '#e0607a', bag2: '#b04258', name: 'NISA' }],
  ['Bu Sri', { adult: true, girl: true, skin: '#c98d62', skinD: '#b67a52', hijab: '#d98aa0', shirt: '#8a4b3a', pattern: '#c8864a', pants: '#2b2430', glasses: true, h: 1.06, w: 1.0, pocket: false, badge: false, collar: '#8a4b3a' }],
  ['Guru piket', { adult: true, skin: '#b07548', skinD: '#9c633a', hc: '#17120f', hair: 'std', hat: 'peci', mustache: true, shirt: '#b5a07a', pants: '#3a3a40', collar: '#b5a07a', h: 1.1, w: 1.08, badge: false }],
  ['Satpam', { adult: true, skin: '#a86f45', skinD: '#945d36', hc: '#17120f', hair: 'std', hat: 'peak', mustache: true, shirt: '#2b3a55', pants: '#252f45', collar: '#2b3a55', h: 1.1, w: 1.12, badge: false, pocketCol: '#222d44' }],
  ['Pembina', { adult: true, skin: '#c28a5e', skinD: '#ad774f', hc: '#9a9a9a', hair: 'grey', hat: 'peci', shirt: '#b5a07a', pants: '#3a3a40', collar: '#b5a07a', h: 1.12, w: 1.04, badge: false }],
  ['Pemimpin upacara', { girl: true, skin: '#e8c19a', skinD: '#d5ab82', hc: '#1d1b20', hair: 'bangs', hat: 'beret', hatCol: '#c0262d', gloves: true, pants: GS, name: 'AYU' }],
  ['PMR cewek', { girl: true, skin: '#d9a77d', skinD: '#c6946a', hijab: '#ffffff', pmrCap: true, cross: true, armband: true, pants: GS, name: 'PMR' }],
  ['PMR cowok', { skin: '#b9784a', skinD: '#a2663c', hc: '#17120f', hair: 'spiky', cross: true, armband: true, name: 'PMR' }],
  ['Paskibra', { skin: '#e2b894', skinD: '#cfa27c', hc: '#1d1b20', hair: 'std', hat: 'beret', hatCol: '#f4f4f4', gloves: true, sash: true, name: 'PASKIB' }],
];
const prevF3 = window.frame;
window.frame = t => {
  if (t >= 30 && t <= 34) { const sl = CASTSPEC.slice((t - 30) * 4, (t - 30) * 4 + 4); return setup(sl.map(([, o], i) => [char(o), -3.9 + i * 2.6, 0.12 * (i % 2 ? -1 : 1)]), [0, 2.0, 15.5], { at: [0, 1.85, 0], fov: 28 }); }
  return prevF3(t);
};

// ===================== school preview =====================
let SCH = null;
function schoolShot(cam, at, fov, people = [], sunPos = [-30, 50, 40]) {
  if (!SCH) { SCH = buildSchool(scene); scene.remove(ground); scene.background = null; sun.shadow.camera.left = -70; sun.shadow.camera.right = 70; sun.shadow.camera.top = 55; sun.shadow.camera.bottom = -45; sun.shadow.camera.near = 1; sun.shadow.camera.far = 200; sun.shadow.mapSize.set(4096, 4096); sun.shadow.camera.updateProjectionMatrix(); hemiSet(); }
  SCH.group.visible = true; SCH.tick(1.3);
  cur.forEach(o => scene.remove(o)); cur = []; people.forEach(([p, x, z, ry]) => { p.position.set(x, 0, z); p.rotation.y = ry; scene.add(p); cur.push(p); });
  sun.position.set(...sunPos); sun.target.position.set(0, 0, 0); scene.add(sun.target); sun.intensity = 3.0;
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.5, 900); c.position.set(...cam); c.lookAt(...at); renderer.render(scene, c); return renderer.domElement.toDataURL('image/jpeg', 0.95);
}
function hemiSet() { scene.children.forEach(o => { if (o.isHemisphereLight) o.intensity = 1.25; }); }
const prevF4 = window.frame;
window.frame = t => {
  const crowd = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const sp = CASTSPEC[(r * 3 + c * 5) % 9][1]; crowd.push([char({ ...sp, bag: undefined, name: undefined, hat: sp.hat === 'paper' ? 'topi' : sp.hat }), -9 + c * 2.5, -3 + r * 3, Math.PI]); }
  if (t === 40) return schoolShot([0, 9, 44], [0, 8, -14], 42, crowd);
  if (t === 41) return schoolShot([-30, 24, 46], [6, 4, -6], 46, crowd);
  if (t === 42) return schoolShot([-3, 3.4, 46], [0, 6, 0], 44, [[char(CASTSPEC[1][1]), 1, 33, 0.2], [char(CASTSPEC[0][1]), -1.4, 31, 0.1]]);
  if (t === 43) return schoolShot([-24, 3.4, -3.6], [14, 4.5, -12], 52, crowd.slice(0, 10), [-20, 40, 30]);
  return prevF4(t);
};
window.DUR = 3;

 window.ready = true;
