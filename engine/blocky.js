import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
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
window.DUR = 3; window.ready = true;
