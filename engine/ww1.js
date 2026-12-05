// "Perang Dunia I" — 3D educational short (9:16). ww1.html?w=720&h=1280  ->  window.frame(t) returns a JPEG dataURL (seek-safe).
// Timing: film/ww1-timeline.json (narration alignment, word level) + film/ww1-cues.json (visual/SFX cues). No named characters: only anonymous people.
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
import { makeFaces } from './classroom-faces.js';

const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 720), HH = +(Q.get('h') || 1280);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eio = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

for (const [fam, url] of [['Anton', './node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2'], ['InterB', './node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2']]) {
  try { const f = new FontFace(fam, `url(${url})`); await f.load(); document.fonts.add(f); } catch (e) { console.log('font not available:', fam); }
}
const TL = await (await fetch('./film/ww1-timeline.json')).json();
const CUE = await (await fetch('./film/ww1-cues.json')).json();
const DUR = TL.duration;
const wordT = (i, re) => { const w = TL.sentences[i].words.find(x => re.test(x.w)); return w ? w.t0 : TL.sentences[i].t0; };

// ---------- renderer / light / post ----------
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#cfd8e3');
const camera = new THREE.PerspectiveCamera(45, WW / HH, 0.03, 300);
const hemi = new THREE.HemisphereLight('#fff3e2', '#b89a78', 0.7); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d8', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
const SUNDIR = V(-0.5, 0.75, 0.35).normalize();
const SR = await makeStickRig(scene, './assets/rigs/Xbot.glb'); SR.setInkRes(WW, HH);
const post = makePost({ renderer, scene, camera, W: WW, H: HH }); const U = post.grade.uniforms;
post.bloomPass.threshold = 0.95; post.bloomPass.strength = 0.3;
{ const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5; }
if (Q.get('ao') === '1') await post.addAO();
const { face } = makeFaces(SR);

// ---------- cast factory (same look as the classroom skit) ----------
const base = { headCol: '#ffffff', headR: 0.3, bodyW: 0.82, headInk: 0.004, headInkClean: true, inkPx: 4.5, headLift: 0.78, headFwd: 0.55, flatHead: true, bodyInk: 0.02, headShape: 'rround', roundBottom: true, limbK: 0.6, head: 'ball', face: () => {}, rick: true, shoe: '#111', sole: '#111', armCol: '#3a2418', legCol: '#2b2230', shoeCol: '#3a2b26', flatCloth: true, noodle: true, mitten: true, style: 'tunic', civil: true };
const R = 0.3, HAIR_INK = new THREE.MeshBasicMaterial({ color: SR.INK, side: THREE.BackSide });
const flat = col => SR.toon(col, { rim: 0, kick: 0, flat2: true });
function part(c, geo, col, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], ink = 0.05) {
  const m = new THREE.Mesh(geo, flat(col)); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scl); m.castShadow = true;
  const k = new THREE.Mesh(geo, HAIR_INK); k.scale.setScalar(1 + ink); m.add(k); c.head.add(m); return m;
}
const dome = (c, col, th = 1.08, r = 1.05, tilt = -0.14) => part(c, new THREE.SphereGeometry(R * r, 40, 20, 0, Math.PI * 2, 0, th), col, [0, 0, 0], [tilt, 0, 0]);
const HAIR = {
  short: (c, col) => { dome(c, col); },
  spiky: (c, col) => { dome(c, col, 1.0); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, ph = 0.55 + (i % 2) * 0.1; part(c, new THREE.ConeGeometry(0.055, 0.17, 6), col, [Math.sin(a) * R * Math.sin(ph) * 1.0, R * Math.cos(ph) * 1.02 + 0.03, Math.cos(a) * R * Math.sin(ph) * 0.9], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], [1, 1, 1], 0.08); } },
  long: (c, col) => { dome(c, col); part(c, new THREE.SphereGeometry(R * 0.98, 28, 18), col, [0, -0.1, -0.2], [0, 0, 0], [1.02, 1.35, 0.7]); },
  bun: (c, col) => { dome(c, col); part(c, new THREE.SphereGeometry(0.095, 16, 12), col, [0, R * 0.98, -0.12]); },
  pony: (c, col) => { dome(c, col); part(c, new THREE.CapsuleGeometry(0.05, 0.2, 6, 12), col, [0, -0.02, -0.33], [0.5, 0, 0]); },
  hijab: (c, col) => {
    part(c, new THREE.SphereGeometry(R * 1.07, 40, 20, 0, Math.PI * 2, 0, 1.0), col, [0, 0, 0], [-0.08, 0, 0], [1, 1, 1], 0.045);
    part(c, new THREE.SphereGeometry(R * 1.1, 40, 24, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.8), col, [0, -0.005, -0.01], [0, 0, 0], [1, 1, 1], 0.04).material.side = THREE.DoubleSide;
  },
};
// uniform paint on the pear body: shirt colour above, trousers/skirt colour below, split where the belt sits
function paintBody(c, top, bottom, split = 0.5) {
  let body = null; c.root.traverse(o => { if (!body && o.isMesh && o.geometry && o.geometry.type === 'LatheGeometry') body = o; });
  const cvs = document.createElement('canvas'); cvs.width = 16; cvs.height = 256; const g = cvs.getContext('2d');
  g.fillStyle = top; g.fillRect(0, 0, 16, 256); g.fillStyle = bottom; g.fillRect(0, (1 - split) * 256, 16, split * 256);
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, (1 - split) * 256 - 3, 16, 6);
  const t = new THREE.CanvasTexture(cvs); t.colorSpace = THREE.SRGBColorSpace; body.material = SR.toon('#ffffff', { rim: 0.25, kick: 0, flat2: true, map: t });
}
let _ph = 0;
function mk(o) {
  const c = SR.build({ ...base, ...o.build });
  c.root.scale.setScalar(0.8); c.root.rotation.order = 'YXZ'; c.phase = (_ph += 0.37); face(c, 'calm');
  if (o.paint) paintBody(c, ...o.paint);
  if (o.hair) HAIR[o.hair](c, o.hc || '#1d1b20');
  return c;
}
const Lw = (c, x, y, z) => { c.root.updateMatrixWorld(true); return c.root.localToWorld(V(x, y, z)); };
const dirW = (c, x, y, z) => V(x, y, z).applyQuaternion(c.root.quaternion).normalize();
const arm = (c, s, target, hint) => SR.limb(c, s + 'Arm', s + 'ForeArm', s + 'Hand', target, hint || dirW(c, (s === 'Left' ? 1 : -1) * 0.7, -0.6, -0.3));
const leg = (c, s, target, hint) => SR.limb(c, s + 'UpLeg', s + 'Leg', s + 'Foot', target, hint || dirW(c, 0, 0.25, 1));
const LEFT = c => dirW(c, 1, 0, 0);
const headC = c => c.head.getWorldPosition(new THREE.Vector3());
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
function place(c, x, z, ry = 0, y = 0) { c.root.visible = true; c.root.rotation.set(0, ry, 0); c.root.position.set(x, y, z); c.root.updateMatrixWorld(true); }
function idle(c, t, clip = 'idle') { SR.clipAt(c, clip, t + c.phase * 3); if (clip === 'idle') { const f = dirW(c, 0, 0, 1); SR.rotWorld(c.bone('LeftArm'), f, 0.5); SR.rotWorld(c.bone('RightArm'), f, -0.5); SR.rotWorld(c.bone('LeftForeArm'), f, -0.3); SR.rotWorld(c.bone('RightForeArm'), f, 0.3); } }
function hips(c, dy = 0, fwd = 0) { const h = c.bone('Hips'); const p = SR.wp(h).add(V(0, dy, 0)).add(dirW(c, 0, 0, 1).multiplyScalar(fwd)); h.position.copy(h.parent.worldToLocal(p)); h.updateMatrixWorld(true); }
const headTurn = (c, yaw = 0, pitch = 0) => { const hb = c.bone('Head'); if (yaw) SR.rotWorld(hb, UP, yaw); if (pitch) SR.rotWorld(hb, LEFT(c), pitch); };
const spine = (c, yaw = 0, pitch = 0) => { const sb = c.bone('Spine1'); if (yaw) SR.rotWorld(sb, UP, yaw); if (pitch) SR.rotWorld(sb, LEFT(c), pitch); };
const talkFlap = (t, ph = 0) => Math.sin(t * 15 + ph) > -0.25;
const writeArm = (c, t, ph = 0) => arm(c, 'Right', Lw(c, -0.2 + 0.07 * Math.sin(t * 8 + ph), 0.93, 0.5 + 0.05 * Math.cos(t * 5 + ph)));
const chinHand = c => arm(c, 'Left', Lw(c, 0.14, 1.25, 0.34), dirW(c, 0.8, -0.8, -0.1));
const lookAtPt = (c, tx, tz, k = 1, lim = 1.35) => { const p = c.root.position; let yw = yawTo(p.x, p.z, tx, tz) - c.root.rotation.y; yw = Math.atan2(Math.sin(yw), Math.cos(yw)); headTurn(c, clamp(yw, -lim, lim) * k); spine(c, clamp(yw, -1.6, 1.6) * 0.3 * k); };

let focus = V(0, 1, 0), dofD = 0, dofA = 0;
function look(p, tg, fov = 45, roll = 0) { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.aspect = WW / HH; camera.updateProjectionMatrix(); focus = tg.clone(); }
const shake = (t, a = 1) => V(Math.sin(t * 0.9) * 0.02 * a + Math.sin(t * 1.7 + 1) * 0.01 * a, Math.sin(t * 1.1 + 2) * 0.015 * a, 0);
const dof = (d, a = 0.01) => { dofD = d; dofA = a; };

// ---------- props ----------
const FM = {}; const fm = col => FM[col] || (FM[col] = SR.toon(col, { rim: 0, kick: 0, flat2: true }));
function bx(parent, w, h, d, col, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.mat || fm(col)); m.position.set(x, y, z); m.castShadow = !o.noShadow; m.receiveShadow = true;
  if (o.ink !== false) { const k = new THREE.Mesh(m.geometry, HAIR_INK); k.scale.set(1 + 0.045 / w, 1 + 0.045 / h, 1 + 0.045 / d); m.add(k); }
  if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; parent.add(m); return m;
}
function cy(parent, rt, rb, h, col, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 14), fm(col)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (o.ink !== false) { const k = new THREE.Mesh(m.geometry, HAIR_INK); k.scale.set(1 + 0.045 / Math.max(rt, rb, 0.05) / 2, 1 + 0.04 / h, 1 + 0.045 / Math.max(rt, rb, 0.05) / 2); m.add(k); }
  if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; parent.add(m); return m;
}
const group = () => { const g = new THREE.Group(); scene.add(g); g.visible = false; return g; };
const G = { street: group(), cem: group(), map: group(), causes: group(), domino: group(), world: group(), trench: group(), armi: group(), fall: group(), finale: group() };

// ---------- people pools ----------
const CIV = ['#6b5b4b', '#3f4a5a', '#7a6a52', '#4b5a4a', '#8a8176', '#5a4452', '#2f3138', '#9a8a6a'];
const HATS = {
  bowler: (c, col) => { part(c, new THREE.SphereGeometry(0.25, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), col, [0, 0.12, 0]); part(c, new THREE.CylinderGeometry(0.34, 0.34, 0.02, 24), col, [0, 0.12, 0]); },
  cap: (c, col) => { part(c, new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), col, [0, 0.08, 0]); part(c, new THREE.BoxGeometry(0.3, 0.02, 0.22), col, [0, 0.1, 0.3]); },
  wide: (c, col) => { part(c, new THREE.CylinderGeometry(0.46, 0.46, 0.02, 28), col, [0, 0.14, 0]); part(c, new THREE.SphereGeometry(0.23, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), col, [0, 0.15, 0]); part(c, new THREE.CapsuleGeometry(0.02, 0.3, 4, 8), '#e8e4d8', [0.2, 0.3, -0.05], [0, 0, -0.9]); },
  pickel: (c, col) => { part(c, new THREE.SphereGeometry(0.27, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.1), col, [0, 0.08, 0]); part(c, new THREE.ConeGeometry(0.035, 0.16, 8), '#d4b24c', [0, 0.36, 0]); part(c, new THREE.BoxGeometry(0.3, 0.02, 0.18), col, [0, 0.1, 0.28]); },
  adrian: (c, col) => { part(c, new THREE.SphereGeometry(0.29, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), col, [0, 0.06, 0]); part(c, new THREE.CylinderGeometry(0.33, 0.33, 0.02, 24), col, [0, 0.06, 0]); },
  tin: (c, col) => { part(c, new THREE.SphereGeometry(0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), col, [0, 0.05, 0]); part(c, new THREE.CylinderGeometry(0.4, 0.4, 0.02, 24), col, [0, 0.07, 0]); },
  peak: (c, col) => { part(c, new THREE.CylinderGeometry(0.29, 0.31, 0.14, 24), col, [0, 0.18, 0]); part(c, new THREE.BoxGeometry(0.3, 0.02, 0.2), '#15151a', [0, 0.12, 0.3]); },
};
const POOL = { civ: [], ent: [], all: [], mud: [], off: [] }, USED = {};
function mkKind(kind, i) {
  const hairs = ['short', 'short', 'long', 'bun', 'pony', 'spiky'], hcs = ['#1d1b20', '#2c1b12', '#5a3a22', '#c9b48a', '#1d1b20'];
  const hc = hcs[i % hcs.length], bw = 0.74 + 0.16 * rnd(i + 3);
  if (kind === 'civ') {
    const col = CIV[i % CIV.length], lady = i % 4 === 2 || i % 7 === 5;
    const c = mk({ build: { jacket: col, jacket2: col, details: ['belt'], beltCol: '#26242a', bodyW: bw }, paint: [col, lady ? col : '#2c2a30'], hair: lady ? 'long' : hairs[i % hairs.length], hc });
    if (lady) HATS.wide(c, ['#e8dcc8', '#3a3140', '#a35a5a'][i % 3]); else if (i % 3 === 0) HATS.bowler(c, '#26242a'); else if (i % 3 === 1) HATS.cap(c, '#4a4033');
    return c;
  }
  const S = { ent: ['#5d7aa8', '#3d5a88', 'adrian', '#4d6a98'], all: ['#7d8576', '#5d655a', 'pickel', '#2a2a30'], mud: ['#6b5a3c', '#4b3f2a', 'tin', '#6e6a50'], off: ['#33384a', '#262a3a', 'peak', '#33384a'] }[kind];
  const c = mk({ build: { jacket: S[0], jacket2: S[1], details: ['belt', 'pocket'], beltCol: '#2a1f14', bodyW: bw }, paint: [S[0], S[1]], hair: 'short', hc });
  HATS[S[2]](c, S[3]); return c;
}
const N = { civ: 22, ent: 8, all: 8, mud: 9, off: 4 };
for (const k in N) for (let i = 0; i < N[k]; i++) POOL[k].push(mkKind(k, i + (k === 'civ' ? 0 : 11)));
const ALL = Object.values(POOL).flat();
const take = k => { USED[k] = USED[k] || 0; return POOL[k][USED[k]++ % POOL[k].length]; };

// ---------- anonymous actions ----------
const gun = new THREE.Group(); bx(gun, 0.05, 0.08, 0.22, '#15151a', 0, 0, 0, { ink: false }); bx(gun, 0.04, 0.12, 0.05, '#15151a', 0, -0.07, -0.07, { ink: false }); scene.add(gun); gun.visible = false;
const FLAGS = []; for (let i = 0; i < 24; i++) { const g = new THREE.Group(); cy(g, 0.012, 0.012, 0.8, '#6b4a2a', 0, 0.4, 0, { ink: false }); const cl = bx(g, 0.38, 0.25, 0.012, ['#d9503d', '#ffffff', '#3d7bd9', '#f2c230'][i % 4], 0.2, 0.68, 0, { ink: false }); g.visible = false; scene.add(g); FLAGS.push(g); }
let flagN = 0; const flagAt = (pos, col, t, ph = 0) => { const g = FLAGS[flagN++ % FLAGS.length]; g.visible = true; g.position.copy(pos); g.rotation.set(0.1 * Math.sin(t * 5 + ph), 0.25 * Math.sin(t * 4 + ph), 0.15 * Math.sin(t * 6 + ph)); g.children[1].material = fm(col); return g; };
const hand = (c, s = 'Right') => SR.wp(c.bone(s + 'Hand'));
function person(c, t, x, z, ry, act = 'stand', o = {}) {
  place(c, x, z, ry, o.y || 0); const ph = c.phase, s = Math.sin(t * 8 + ph); let mood = o.mood || 'calm';
  const walkClip = sp => { SR.clipAt(c, 'walk', t * sp + ph); const f = dirW(c, 0, 0, 1); SR.rotWorld(c.bone('LeftArm'), f, 0.45); SR.rotWorld(c.bone('RightArm'), f, -0.45); };
  switch (act) {
    case 'stand': idle(c, t); break;
    case 'wave': idle(c, t); arm(c, 'Right', Lw(c, -0.32, 1.45 + 0.12 * s, 0.08), dirW(c, -0.8, 0, -0.2)); mood = 'grin'; break;
    case 'cheer': idle(c, t); arm(c, 'Right', Lw(c, -0.3, 1.55 + 0.1 * s, 0.05), dirW(c, -0.8, 0, -0.2)); arm(c, 'Left', Lw(c, 0.3, 1.55 - 0.1 * s, 0.05), dirW(c, 0.8, 0, -0.2)); hips(c, 0.035 * Math.abs(s)); mood = 'laugh'; break;
    case 'flinch': idle(c, t); spine(c, 0, 0.5); headTurn(c, 0, 0.3); arm(c, 'Left', Lw(c, 0.2, 1.2, 0.3)); arm(c, 'Right', Lw(c, -0.2, 1.2, 0.3)); hips(c, -0.1); mood = 'wide'; break;
    case 'run': walkClip(1.9); spine(c, 0, 0.18); hips(c, 0.02 * Math.abs(s)); mood = 'wide'; break;
    case 'march': walkClip(o.sp || 1.0); spine(c, 0, 0.05); headTurn(c, 0, 0.05); mood = o.mood || 'serious'; break;
    case 'sad': idle(c, t); headTurn(c, 0, 0.5); spine(c, 0, 0.25); arm(c, 'Left', Lw(c, 0.15, 0.8, 0.25)); arm(c, 'Right', Lw(c, -0.15, 0.8, 0.25)); mood = 'sleep'; break;
    case 'shock': idle(c, t); arm(c, 'Left', Lw(c, 0.16, 1.2, 0.3)); arm(c, 'Right', Lw(c, -0.16, 1.2, 0.3)); headTurn(c, 0, -0.1); mood = 'wide'; break;
    case 'gun': idle(c, t); arm(c, 'Right', Lw(c, -0.14, 1.2, 0.6), dirW(c, -0.6, -0.6, 0)); arm(c, 'Left', Lw(c, 0.1, 1.15, 0.5), dirW(c, 0.6, -0.6, 0)); mood = 'serioust'; break;
    case 'surrender': idle(c, t); arm(c, 'Right', Lw(c, -0.28, 1.6, 0.05), dirW(c, -0.8, 0, -0.2)); arm(c, 'Left', Lw(c, 0.28, 1.6, 0.05), dirW(c, 0.8, 0, -0.2)); mood = 'wide'; break;
    case 'pull': idle(c, t); { const w = Math.sin(t * 7 + ph) * 0.05; spine(c, 0, -0.3); hips(c, -0.05); arm(c, 'Right', Lw(c, -0.14, 0.95, 0.6 + w), dirW(c, -0.6, -0.6, 0)); arm(c, 'Left', Lw(c, 0.14, 0.95, 0.6 + w), dirW(c, 0.6, -0.6, 0)); mood = 'serioust'; } break;
    case 'shake': idle(c, t); arm(c, 'Right', Lw(c, -0.1 + 0.03 * s, 1.0 + 0.03 * s, 0.6), dirW(c, -0.6, -0.6, 0)); mood = 'proud'; break;
    case 'point': idle(c, t); arm(c, 'Right', Lw(c, -0.1, 1.3, 0.8), dirW(c, -0.6, -0.6, 0)); mood = o.mood || 'talk'; break;
    case 'peek': idle(c, t); hips(c, -0.1); spine(c, 0, 0.2); arm(c, 'Right', Lw(c, -0.2, 1.0, 0.5)); arm(c, 'Left', Lw(c, 0.2, 1.0, 0.5)); headTurn(c, 0.25 * Math.sin(t * 0.8 + ph), 0.05); mood = 'pale'; break;
    case 'hold': idle(c, t); arm(c, 'Right', Lw(c, -0.2, 1.05, 0.55), dirW(c, -0.6, -0.6, 0)); arm(c, 'Left', Lw(c, 0.2, 1.05, 0.55), dirW(c, 0.6, -0.6, 0)); mood = o.mood || 'serious'; break;
    case 'sit': SR.clipAt(c, 'idle', ph * 3); hips(c, -0.13, -0.03); leg(c, 'Left', Lw(c, 0.13, 0.07, 0.42), dirW(c, 0, 0.6, 1)); leg(c, 'Right', Lw(c, -0.13, 0.07, 0.42), dirW(c, 0, 0.6, 1)); arm(c, 'Left', Lw(c, 0.22, 0.75, 0.4)); arm(c, 'Right', Lw(c, -0.22, 0.75, 0.4)); mood = o.mood || 'calm'; break;
  }
  if (o.look) lookAtPt(c, o.look[0], o.look[1], o.look[2] ?? 1);
  face(c, mood); return c;
}

// ================= SCENE: Sarajevo street =================
const flash = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.95 })); flash.visible = false; scene.add(flash);
const car = new THREE.Group(); G.street.add(car);
{ const g = car; bx(g, 1.3, 0.42, 2.6, '#2b2f3a', 0, 0.5, 0); bx(g, 1.2, 0.3, 0.9, '#2b2f3a', 0, 0.62, -1.0); bx(g, 1.22, 0.1, 0.2, '#b9bcc4', 0, 0.95, -0.55, { rz: 0 }); bx(g, 1.2, 0.22, 0.12, '#7a2e2e', 0, 0.82, 1.2);
  bx(g, 1.1, 0.08, 1.2, '#7a2e2e', 0, 0.74, 0.5); for (const [x, z] of [[-0.68, -0.85], [0.68, -0.85], [-0.68, 0.85], [0.68, 0.85]]) cy(g, 0.3, 0.3, 0.14, '#17141a', x, 0.3, z, { rz: Math.PI / 2, ink: false });
  for (const x of [-0.4, 0.4]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe9a0' })); l.position.set(x, 0.65, -1.35); g.add(l); } }
(function buildStreet() {
  const g = G.street; bx(g, 40, 0.2, 80, '#b5a58e', 0, -0.1, 14, { ink: false }); bx(g, 5.4, 0.21, 80, '#8e8575', 0, -0.095, 14, { ink: false });
  const cols = ['#e8cfa6', '#cfd9c4', '#e3b9a0', '#c9d3e0', '#ead9b8', '#d6b8b0'];
  for (const sx of [-1, 1]) for (let i = 0; i < 12; i++) {
    const h = 4 + ((i * 37) % 5) * 0.7, w = 3, z = -3 + i * 3.4, col = cols[(i + (sx > 0 ? 2 : 0)) % 6], cx = sx * (4.5 + w / 2);
    bx(g, w, h, 3.3, col, cx, h / 2, z, { ink: false }); bx(g, w + 0.2, 0.25, 3.5, '#a8503a', cx, h + 0.12, z, { ink: false });
    for (let r = 0; r < 3; r++) for (const dz of [-0.8, 0.8]) bx(g, 0.05, 0.75, 0.5, '#3f5068', sx * 4.48, 1.4 + r * 1.3, z + dz, { ink: false });
    bx(g, 0.05, 1.5, 0.8, '#5a3d2a', sx * 4.48, 0.75, z + 1.2, { ink: false });
  }
  for (const sx of [-1, 1]) for (let i = 0; i < 8; i++) { cy(g, 0.04, 0.05, 2.6, '#2a2a30', sx * 2.1, 1.3, 2 + i * 4.2, { ink: false }); const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe9a0' })); l.position.set(sx * 2.1, 2.7, 2 + i * 4.2); g.add(l); }
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const m = bx(g, 0.02, 0.5, 0.35, ['#d9503d', '#ffffff', '#3d7bd9'][i % 3], sx * 4.47, 3.0, 1 + i * 2.6, { ink: false }); m.rotation.x = 0.1; }
})();
const CROWD = []; for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1; CROWD.push({ side, x: side * (2.6 + 0.55 * ((i * 7) % 3)), z: 3.6 + (i >> 1) * 1.15 + rnd(i) * 0.4, act: ['wave', 'cheer', 'wave', 'stand'][i % 4], fl: i % 3 === 0 }); }
function street(t, bang, shot) {
  G.street.visible = true; scene.background.set('#bcd3e6'); scene.fog = null;
  const stopZ = 7.2, carZ = stopZ + Math.max(0, (bang - t)) * 1.7 * (t < bang ? 1 : 0), after = t - bang;
  car.position.set(0.1, 0, carZ); car.rotation.y = 0;
  const cx = 0.1;
  // royal pair in the back seat of the open car (anonymous: plumed hat + hat)
  const A = take('civ'), B = take('civ');
  for (const [c, dx, act] of [[A, -0.27, 0], [B, 0.27, 1]]) {
    person(c, t, cx + dx, carZ + 0.55, Math.PI, 'sit', { y: 0.3, mood: after > 0.15 ? 'pale' : 'calm' }); c.root.updateMatrixWorld(true);
    if (after > 0.2) { spine(c, 0, 0.25 + 0.2 * ease(after / 0.8)); headTurn(c, 0, 0.35 * ease(after / 0.6)); }
    else if (t < bang - 1.5) arm(c, 'Right', Lw(c, -0.3, 1.45 + 0.1 * Math.sin(t * 6 + act), 0.1), dirW(c, -0.8, 0, -0.2));
  }
  // crowd on both pavements
  CROWD.forEach((p, i) => {
    const c = take('civ'); let x = p.x, z = p.z, ry = yawTo(x, z, 0, z + (carZ - z) * 0.3), act = p.act, mood;
    if (after > 0.12) { const d = V(x - 2.6, 0, z - 7).normalize(); const ft = clamp((after - 0.9) / 0.4);
      if (after < 0.9) act = 'flinch'; else { act = 'run'; const sp = 2.6 * (after - 0.9); x += d.x * sp; z += d.z * sp; ry = Math.atan2(d.x, d.z); } }
    person(c, t, x, z, ry, act, { look: act === 'wave' || act === 'cheer' ? [0, carZ, 1] : null });
    if (p.fl && act !== 'flinch' && act !== 'run') flagAt(hand(c).add(V(0, 0.05, 0)), ['#d9503d', '#3d7bd9', '#f2c230'][i % 3], t, i);
  });
  // the shooter steps out from the crowd
  const S = take('civ'), sx = lerp(3.3, 2.0, ease((t - (bang - 1.6)) / 1.2)), szz = stopZ - 0.2;
  const aim = clamp((t - (bang - 0.45)) / 0.3);
  if (t < bang - 0.4) person(S, t, sx, szz, -Math.PI / 2 - 0.2, t < bang - 1.6 ? 'stand' : 'march', { sp: 0.7, mood: 'serioust' });
  else if (after < 1.0) { person(S, t, 2.0, szz, -Math.PI / 2 - 0.15, 'gun'); }
  else person(S, t, 2.0, szz, -Math.PI / 2 - 0.15, 'surrender');
  gun.visible = t >= bang - 0.45 && after < 1.0; if (gun.visible) { const h = hand(S); gun.position.copy(h).add(V(-0.1, 0.02, 0)); gun.quaternion.setFromUnitVectors(V(0, 0, 1), V(-1, 0, 0.1).normalize()); }
  flash.visible = after > 0 && after < 0.09; if (flash.visible) { flash.position.set(1.7, 1.18, szz - 0.05); flash.scale.setScalar(1 + after * 12); }
  const hp = A.root.position.clone();
  // cameras
  const sh = after > 0 && after < 0.7 ? shake(t * 9, 12 * (1 - after / 0.7)) : V(0, 0, 0);
  if (shot === 'a') {
    if (t < bang - 1.7) { const u = clamp(t / (bang - 1.7)); look(V(-1.1, 1.3, 2.6 + u * 0.4), V(0.4, 1.1, 9.5), lerp(46, 42, u)); dof(8, 0.004); }
    else if (t < bang - 0.1) { const u = ease((t - bang + 1.7) / 1.6); look(V(lerp(-1.0, 0.6, u), 1.35, 3.8), V(lerp(0.1, 1.6, u), 1.2, 7.2), lerp(46, 34, u)); dof(4.4, 0.006); }
    else { look(V(-1.5, 1.8, 2.6).add(sh), V(0.9, 1.1, 7.3), 48); dof(5, 0.005); }
  } else {
    if (t < bang - 2.6) { const u = clamp((t - 44.9) / 2.2); look(V(lerp(-3.4, -2.4, u), 1.2, 3.4), V(0.2, 1.1, 8.6), 50); dof(5.6, 0.005); }
    else if (t < bang - 0.1) look(V(-1.6, 1.3, 4.4), V(0.9, 1.2, 7.2), 40);
    else if (after < 1.6) { look(V(-0.9, 1.45, 4.6).add(sh), V(0.5, 1.1, 7.3), 36); dof(3.2, 0.007); }
    else { const u = clamp((after - 1.6) / 3); look(V(lerp(-1.2, 0.8, u), 1.1, 4.0), V(0.2, 1.0, 7.4), lerp(44, 36, u)); dof(3.6, 0.006); }
  }
  return { A, B, S, carZ, shooter: V(2.0, 1.9, szz) };
}

// ================= SCENE: cemetery of crosses =================
const CR = 340, crossV = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), fm('#f4f1e8'), CR), crossH = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.08, 0.08), fm('#f4f1e8'), CR);
crossV.castShadow = crossH.castShadow = true; G.cem.add(crossV, crossH);
bx(G.cem, 60, 0.2, 90, '#6f8560', 0, -0.1, 20, { ink: false });
for (let i = 0; i < 14; i++) { const x = (rnd(i) - 0.5) * 22, z = 10 + rnd(i + 9) * 30; cy(G.cem, 0.1, 0.16, 2.2, '#4a3a2c', x, 1.1, z, { ink: false }); const s = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), fm('#5d7a4e')); s.position.set(x, 2.6, z); s.scale.y = 0.8; G.cem.add(s); }
const _m = new THREE.Matrix4();
function cemetery(t) {
  G.cem.visible = true; scene.background.set('#c4cad2'); scene.fog = new THREE.Fog('#c4cad2', 14, 55);
  const k = ease((t - 5.9) / 4.4), n = Math.floor(CR * k);
  for (let i = 0; i < CR; i++) { const r = Math.floor(i / 20), cc = i % 20, x = (cc - 9.5) * 0.95 + (r % 2) * 0.3, z = 3 + r * 1.2, s = i < n ? ease((n - i) / 8) : 0; const sy = Math.max(0.001, s);
    _m.makeScale(1, sy, 1).setPosition(x, 0.35 * sy, z); crossV.setMatrixAt(i, _m); _m.makeScale(sy, sy, sy).setPosition(x, 0.55 * sy, z); crossH.setMatrixAt(i, _m); }
  crossV.instanceMatrix.needsUpdate = crossH.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 9; i++) { const c = take('civ'), x = -2.6 + (i % 5) * 1.3 + (i > 4 ? 0.6 : 0), z = -0.2 + (i > 4 ? 1.2 : 0); person(c, t, x, z, Math.PI * 0 + 0.0, 'sad'); }
  const u = (t - 5.8) / 6.5; look(V(lerp(-2.2, 1.4, u), lerp(1.7, 3.3, ease(u)), -3.2), V(lerp(-0.4, 0.4, u), 0.4, 9), lerp(52, 56, u)); dof(0);
}

// ================= SCENE: four causes =================
(function () { const g = G.causes; bx(g, 60, 0.2, 60, '#c9bda0', 0, -0.1, 0, { ink: false });
  for (let i = 0; i < 18; i++) bx(g, 60, 0.01, 0.04, '#b2a688', 0, 0.002, -14 + i * 1.6, { ink: false });
  // militarism: cannons and crates
  CAN = []; for (let i = 0; i < 3; i++) { const c = new THREE.Group(); cy(c, 0.1, 0.13, 1.3, '#3a3d46', 0, 0.55, 0.3, { rx: Math.PI / 2 - 0.25 }); for (const x of [-0.4, 0.4]) cy(c, 0.3, 0.3, 0.08, '#6b4a2a', x, 0.3, 0, { rz: Math.PI / 2, ink: false }); bx(c, 0.6, 0.2, 0.6, '#6b4a2a', 0, 0.35, -0.1); c.position.set(-3.2 + i * 0.1, 0, 0); g.add(c); CAN.push(c); }
  CRATES = []; for (let i = 0; i < 10; i++) { const m = bx(g, 0.42, 0.42, 0.42, ['#8a6a3a', '#6e5a34'][i % 2], 0, 0.21, 0); m.visible = false; CRATES.push(m); }
  // imperialism: a big "colony" block with a rope through it
  COLONY = bx(g, 0.9, 0.6, 0.9, '#e0b64a', 0, 0.3, 0); ROPE = bx(g, 0.05, 0.05, 6, '#8a6a3a', 0, 0.75, 0, { ink: false });
  NATFLAG = new THREE.Group(); cy(NATFLAG, 0.03, 0.03, 3.6, '#6b4a2a', 0, 1.8, 0); const cl = bx(NATFLAG, 1.4, 0.9, 0.03, '#d9503d', 0.75, 3.1, 0, { ink: false }); NATFLAG.add(cl); g.add(NATFLAG); })();
var CAN, CRATES, COLONY, ROPE, NATFLAG;
function causes(t) {
  G.causes.visible = true; scene.background.set('#d7dde6'); scene.fog = new THREE.Fog('#d7dde6', 18, 60);
  [COLONY, ROPE, NATFLAG, ...CAN, ...CRATES].forEach(o => o.visible = false);
  const T = [19.0, 22.05, 24.95, 27.8, 31.7];
  if (t < T[1]) {   // 1 NASIONALISME: a crowd jumps for independence around a big flag
    const u = t - T[0]; NATFLAG.visible = true; NATFLAG.position.set(0, 0, 3); NATFLAG.children[1].rotation.y = 0.1 * Math.sin(t * 5); NATFLAG.children[1].children[0] && 0;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.3, r = 1.4 + 0.5 * (i % 2), c = take('civ'); person(c, t, Math.cos(a) * r, 3 + Math.sin(a) * r, a + Math.PI, i % 3 ? 'cheer' : 'wave'); if (i % 3 === 0) flagAt(hand(c).add(V(0, 0.05, 0)), ['#d9503d', '#3d7bd9', '#f2c230'][i % 3], t, i); }
    look(V(lerp(-4.5, -2.0, ease(u / 3)), lerp(1.2, 2.2, ease(u / 3)), -2.4), V(0, 1.7, 3), 50); dof(0);
  } else if (t < T[2]) {   // 2 IMPERIALISME: tug of war over a colony
    const u = t - T[1], sw = Math.sin(t * 3.2) * 0.22 + (u - 1.2) * 0.05; COLONY.visible = ROPE.visible = true; COLONY.position.set(sw, 0.3, 3); ROPE.position.set(sw, 0.75, 3); ROPE.rotation.y = Math.PI / 2; ROPE.scale.z = 1;
    for (let i = 0; i < 4; i++) { const L = take('ent'), R = take('all'); person(L, t, -1.0 - i * 0.7 + sw, 3 + 0.05 * i, Math.PI / 2, 'pull', { sp: 1 }); person(R, t, 1.0 + i * 0.7 + sw, 3 - 0.05 * i, -Math.PI / 2, 'pull'); }
    for (let i = 0; i < 4; i++) { const c = take('civ'); person(c, t, -1.5 + i * 1, 4.6, Math.PI, i % 2 ? 'shock' : 'point'); }
    look(V(lerp(-3.5, -1.4, ease(u / 2.6)), 1.5, -0.2), V(0, 0.9, 3), 48); dof(0);
  } else if (t < T[3]) {   // 3 MILITERISME: marching soldiers, cannons, piling crates
    const u = t - T[2], n = Math.floor(clamp(u / 2.2) * 10);
    for (let i = 0; i < 3; i++) { CAN[i].visible = true; CAN[i].position.set(-2.2 + i * 2.2, 0, 4.2); CAN[i].rotation.y = 0.2 * (i - 1); }
    for (let i = 0; i < 10; i++) { if (i >= n) continue; CRATES[i].visible = true; const k = i % 5, r = Math.floor(i / 5); CRATES[i].position.set(2.6 + k * 0.45, 0.21 + r * 0.43, 4.8); }
    for (let i = 0; i < 8; i++) { const c = take(i % 2 ? 'all' : 'ent'), x = -5 + ((u * 1.3 + i * 1.25) % 10); person(c, t, x, 2.2 + (i % 2) * 0.9, Math.PI / 2, 'march'); }
    look(V(lerp(5, 2.8, ease(u / 2.6)), 1.3, -1.8), V(-0.2, 0.9, 3.6), 52); dof(0);
  } else {   // 4 ALIANSI: partners shake hands, the rest link up behind
    const u = t - T[3];
    for (let i = 0; i < 3; i++) { const L = take('ent'), R = take('all'), y = 3 + (i - 1) * 1.5; person(L, t, -0.42, y, Math.PI / 2, 'shake', { look: [0, y, 1] }); person(R, t, 0.42, y, -Math.PI / 2, 'shake', { look: [0, y, 1] }); L.root.updateMatrixWorld(true); SR.limb(L, 'RightArm', 'RightForeArm', 'RightHand', V(0, 1.0 + 0.03 * Math.sin(t * 8), y - 0.02), dirW(L, -0.6, -0.6, 0)); SR.limb(R, 'RightArm', 'RightForeArm', 'RightHand', V(0, 1.0 + 0.03 * Math.sin(t * 8), y + 0.02), dirW(R, -0.6, -0.6, 0)); }
    for (let i = 0; i < 6; i++) { const c = take('civ'); person(c, t, -2.4 + i * 0.95, 6, Math.PI, 'cheer'); }
    look(V(lerp(-3.4, 3.0, ease(u / 3.9)), lerp(1.2, 1.7, ease(u / 3.9)), -1.5), V(0, 1.0, 3), 46); dof(0);
  }
  focus.set(0, 1, 3);
}

// ================= MAPS (3D extruded countries from world-atlas) =================
const PAL = { neutral: '#dccfae', ent: '#4f86d8', all: '#d95b45', serbia: '#f2c230', bel: '#f08c2e', ott: '#6fae5f', usa: '#7a6ad8', afr: '#cdb97c', dim: '#bfb496' };
const dark = col => '#' + new THREE.Color(col).multiplyScalar(0.62).getHexString();
const MATS = {}; const matFor = key => MATS[key] || (MATS[key] = [fm(PAL[key]), fm(dark(PAL[key]))]);
const INKC = new THREE.LineBasicMaterial({ color: '#1b1a20' });
async function buildMap(url, group, projection, ext, H, filter) {
  const topo = await (await fetch(url)).json(), feats = window.topojson.feature(topo, topo.objects.countries).features, M = {};
  projection.clipExtent(ext);
  for (const f of feats) {
    const name = f.properties.name; if (filter && !filter(name)) continue;
    const rings = []; let cur = null; const ctx = { moveTo(x, y) { cur = [[x, y]]; }, lineTo(x, y) { cur && cur.push([x, y]); }, closePath() { if (cur) rings.push(cur); cur = null; }, arc() { }, rect() { }, beginPath() { } };
    window.d3.geoPath(projection, ctx)(f); if (!rings.length) continue;
    const area = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
    const dec = r => { const o = [r[0]]; for (const p of r) { const l = o[o.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.55) o.push(p); } return o.length > 3 ? o : null; };
    const shapes = []; let sign = 0, segs = [];
    for (const r0 of rings) { const r = dec(r0); if (!r) continue; const a = area(r); if (Math.abs(a) < 1.5) continue; if (!sign) sign = Math.sign(a);
      const pts = r.map(p => new THREE.Vector2(p[0] / 100, -p[1] / 100));
      if (Math.sign(a) === sign || !shapes.length) shapes.push(new THREE.Shape(pts)); else shapes[shapes.length - 1].holes.push(new THREE.Path(pts));
      for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; segs.push(p[0] / 100, -p[1] / 100, H + 0.012, q[0] / 100, -q[1] / 100, H + 0.012); } }
    if (!shapes.length) continue;
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shapes, { depth: H, bevelEnabled: false, curveSegments: 1 }), matFor('neutral')); mesh.rotation.x = -Math.PI / 2; mesh.castShadow = mesh.receiveShadow = true;
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3)); mesh.add(new THREE.LineSegments(lg, INKC));
    mesh.userData.name = name; group.add(mesh); M[name] = mesh;
  }
  return M;
}
const euProj = window.d3.geoConicConformal().parallels([40, 60]).rotate([-14, 0]).center([0, 51]).scale(980).translate([0, 0]);
const woProj = window.d3.geoNaturalEarth1().scale(175).translate([0, 40]);
const EU = await buildMap('./node_modules/world-atlas/countries-50m.json', G.map, euProj, [[-560, -640], [560, 560]], 0.16);
const WO = await buildMap('./node_modules/world-atlas/countries-110m.json', G.world, woProj, [[-700, -400], [700, 400]], 0.1, n => n !== 'Antarctica');
for (const [g, w, h, y] of [[G.map, 40, 48, -0.04], [G.world, 40, 30, -0.03]]) { const sea = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fm('#4a8fb8')); sea.rotation.x = -Math.PI / 2; sea.position.y = y; sea.receiveShadow = true; g.add(sea); }
const EXT = n => EU[n], eu = (lon, lat, y = 0.2) => { const p = euProj([lon, lat]); return V(p[0] / 100, y, p[1] / 100); }, wo = (lon, lat, y = 0.14) => { const p = woProj([lon, lat]); return V(p[0] / 100, y, p[1] / 100); };
const ENT = ['United Kingdom', 'France', 'Russia', 'Belarus', 'Ukraine', 'Lithuania', 'Latvia', 'Estonia', 'Poland', 'Finland'], ALLI = ['Germany', 'Austria', 'Hungary', 'Czechia', 'Slovakia', 'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Italy'];
const ME = ['Turkey', 'Syria', 'Iraq', 'Iran', 'Saudi Arabia', 'Jordan', 'Israel', 'Lebanon', 'Yemen', 'Palestine', 'Kuwait'];
const AFR = ['Egypt', 'Libya', 'Algeria', 'Morocco', 'Tunisia', 'Sudan', 'S. Sudan', 'Ethiopia', 'Somalia', 'Kenya', 'Tanzania', 'Nigeria', 'Ghana', 'Cameroon', 'Dem. Rep. Congo', 'Angola', 'Namibia', 'South Africa', 'Mozambique', 'Mali', 'Niger', 'Chad', 'Mauritania', 'Senegal', 'Togo', 'Zambia', 'Zimbabwe', 'Botswana', 'Madagascar', 'Uganda', 'Central African Rep.', 'Congo', 'Gabon', 'Eq. Guinea', "Côte d'Ivoire", 'Guinea', 'Burkina Faso', 'Benin', 'Sierra Leone', 'Liberia', 'Malawi', 'Eritrea', 'Djibouti', 'Rwanda', 'Burundi'];
const lift = (m, y) => { m.position.y = y; };
const tokens = [];   // tiny anonymous people standing on the map
const TOKEN = { ent: [[-0.1, 51.5], [2.35, 48.85], [37.6, 55.75], [30.3, 59.9]], all: [[13.4, 52.5], [16.4, 48.2], [12.5, 41.9], [11.6, 48.1]] };
function mapScene(t) {
  G.map.visible = true; scene.background.set('#a8c8dc'); scene.fog = null;
  const stage = t < 31.9 ? 0 : t < 54 ? 1 : 2;
  for (const n in EU) { let key = 'neutral', y = 0;
    if (stage === 1) { if (ENT.includes(n)) key = 'ent'; else if (ALLI.includes(n)) key = 'all'; else key = 'dim'; }
    if (t >= 31.9 && t < 34 && ENT.concat(ALLI).includes(n)) { const k = ease((t - 31.9) / 1.4); key = k > 0.5 ? (ENT.includes(n) ? 'ent' : 'all') : 'neutral'; }
    if (stage === 2) { key = n === 'Serbia' ? 'serbia' : (n === 'Austria' || n === 'Hungary' || n === 'Bosnia and Herz.' || n === 'Croatia' || n === 'Czechia' || n === 'Slovakia' || n === 'Slovenia') ? 'all' : 'dim'; }
    EU[n].material = matFor(key);
    const lt = { 'United Kingdom': 35.4, France: 36.0, Russia: 36.8, Belarus: 36.8, Ukraine: 36.8, Germany: 38.7, Austria: 39.1, Hungary: 39.1, Italy: 40.7 }[n];
    if (stage === 1 && lt) { const k = Math.sin(clamp((t - lt) / 1.3) * Math.PI); lift(EU[n], 0.28 * k); } else if (stage === 2 && (n === 'Austria' || n === 'Hungary')) lift(EU[n], 0.2 * ease((t - 54.9) / 0.4)); else lift(EU[n], 0); }
  if (stage === 2 && t >= 59.2) { const k = ease((t - 59.2) / 0.3) * (0.7 + 0.3 * Math.sin(t * 18)); EU['Serbia'].material = matFor(k > 0.55 ? 'all' : 'serbia'); lift(EU['Serbia'], 0.1 * k); }
  // soldiers on the map
  const show = (k, x, y, r, act, i, sc = 0.36) => { const c = take(k); c.root.scale.setScalar(sc); person(c, t, x, y, r, act, { y: 0.16 }); return c; };
  if (stage === 1) for (const kk of ['ent', 'all']) TOKEN[kk].forEach(([lo, la], i) => { const bt = [35.4, 36.0, 36.8, 36.8][i] + (kk === 'all' ? 3.3 : 0), on = t >= (kk === 'ent' ? 34.1 : 37.5), p = eu(lo, la, 0.16); if (!on) return; for (let j = 0; j < 2; j++) show(kk, p.x + (j - 0.5) * 0.28, p.z + 0.1 * j, kk === 'ent' ? 0.5 : -0.5, t > bt && t < bt + 1.2 ? 'cheer' : 'stand', i, 0.36); });
  if (stage === 2) { const a = eu(16.4, 48.2, 0.38), b = eu(20.5, 44.8, 0.16), k = ease((t - 59.6) / 2.2); for (let j = 0; j < 4; j++) { const p = a.clone().lerp(b, k); show('all', p.x + (j % 2 - 0.5) * 0.3, p.z + (j >> 1) * 0.22, Math.atan2(b.x - a.x, b.z - a.z), k > 0 && k < 1 ? 'march' : 'stand', j); } }
  // markers
  marker.visible = false;
  if (t < 31.9) { const p = eu(18.4, 43.86, 0.16); marker.visible = true; marker.position.copy(p); const k = t < 13.2 ? 0 : ease((t - 13.2) / 0.3); marker.scale.setScalar(0.001 + k * (1 + 0.15 * Math.sin(t * 7))); }
  arrow.visible = false;
  if (stage === 2 && t >= 55.4) { const a = eu(16.4, 48.2, 0.5), b = eu(20.5, 44.8, 0.5), k = ease((t - 57.2) / 1.2), d = b.clone().sub(a); arrow.visible = true; arrow.position.copy(a); arrow.rotation.y = Math.atan2(d.x, d.z); arrow.scale.set(1, 1, Math.max(0.01, k * d.length() / 1.0)); }
  // camera
  const C0 = eu(14, 49, 0);
  if (t < 12.4) { const u = (t - 10.5) / 2; look(V(lerp(5, 1.5, ease(u)), 9.5, 12 + 6), V(0.6, 0, 1.6), 38); }
  else if (t < 19.3) { const u = clamp((t - 12.4) / 6.8); look(V(lerp(-2.2, 1.4, u), lerp(8.5, 7.4, u), lerp(13.5, 11.5, u)), eu(18, 45, 0), lerp(42, 36, u)); }
  else if (t < 31.9) look(V(0, 15, 12), V(0.3, 0, 0.8), 42);
  else if (t < 44.9) { const u = clamp((t - 31.9) / 13); look(V(lerp(-1, 1.2, u), lerp(14, 11, u), lerp(12.5, 11.5, u)), V(0.4, 0, lerp(0.8, 0.3, u)), 40); }
  else { const u = clamp((t - 54.7) / 7.3); look(V(lerp(5.5, 2.5, ease(u)), lerp(8, 5.2, ease(u)), lerp(10, 7.5, ease(u))), eu(lerp(14, 19, ease(u)), lerp(48, 45, ease(u)), 0), lerp(44, 34, ease(u))); }
  dof(0); focus.set(0, 0, 1);
}
const marker = new THREE.Group(); { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 12), new THREE.MeshBasicMaterial({ color: '#ff3b30' })); c.rotation.x = Math.PI; c.position.y = 0.65; marker.add(c); const r = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 24), new THREE.MeshBasicMaterial({ color: '#ff3b30' })); r.rotation.x = Math.PI / 2; r.position.y = 0.02; marker.add(r); } G.map.add(marker);
const arrow = new THREE.Group(); { const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1), new THREE.MeshBasicMaterial({ color: '#ff3b30' })); s.position.z = 0.5; arrow.add(s); const h = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 12), new THREE.MeshBasicMaterial({ color: '#ff3b30' })); h.rotation.x = Math.PI / 2; h.position.z = 1.2; arrow.add(h); } G.map.add(arrow);

// world map: the war spreads
function worldScene(t) {
  G.world.visible = true; scene.background.set('#a8c8dc'); scene.fog = null;
  for (const n in WO) { let key = 'neutral'; const k = ease((t - 78.8) / 1.2);
    if (ENT.concat(ALLI, ['Serbia', 'Belgium']).includes(n)) key = ENT.includes(n) || n === 'Belgium' || n === 'Serbia' ? 'ent' : 'all';
    if (ME.includes(n) && k > 0) key = n === 'Turkey' ? 'ott' : 'afr';
    if (AFR.includes(n) && t > 79.8) key = 'afr';
    if (n === 'United States of America' && t > 81.3) key = 'usa';
    WO[n].material = matFor(key); lift(WO[n], (ME.includes(n) && t >= 78.8 && t < 80.2 ? 0.2 * Math.sin(clamp((t - 78.8) / 1.4) * Math.PI) : 0) + (AFR.includes(n) && t >= 79.8 && t < 81 ? 0.2 * Math.sin(clamp((t - 79.8) / 1.2) * Math.PI) : 0) + (n === 'United States of America' && t > 81.3 ? 0.18 * ease((t - 81.3) / 0.5) : 0)); }
  const a = wo(-98, 39, 0.4), b = wo(2, 47, 0.2), k = ease((t - 81.8) / 2.2);
  for (let j = 0; j < 5 && t > 81.3; j++) { const p = a.clone().lerp(b, k); const c = take('ent'); c.root.scale.setScalar(0.34); person(c, t, p.x + (j % 3 - 1) * 0.22, p.z + (j >> 1) * 0.2 - 0.1, Math.atan2(b.x - a.x, b.z - a.z), k > 0 && k < 1 ? 'march' : 'cheer', { y: 0.3 }); }
  const u = clamp((t - 78.4) / 6.4); look(V(lerp(-1.5, 0.5, ease(u)), lerp(9, 7, ease(u)), lerp(11, 8.5, ease(u))), wo(lerp(30, -40, ease(u)), 25, 0), 46); dof(0); focus.set(0, 0, 0);
}

// ---------- label textures ----------
function labelTex(text, bg, fg = '#ffffff', w = 256, h = 512, fk = 1.55) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const words = text.split(' '); let px = Math.min(h * 0.6, (w - 30) / Math.max(...words.map(x => x.length)) * fk); g.font = `${px}px Anton, Impact, sans-serif`;
  words.forEach((wd, i) => { g.fillText(wd, w / 2, h / 2 + (i - (words.length - 1) / 2) * px * 1.15); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const labMat = (text, bg, w, h, fk) => SR.toon('#ffffff', { rim: 0, kick: 0, flat2: true, map: labelTex(text, bg, '#ffffff', w, h, fk) });

// ================= SCENE: dominoes =================
const DOM = [['AUSTRIA HONGARIA', '#d95b45'], ['SERBIA', '#c9a21f'], ['RUSIA', '#4f86d8'], ['JERMAN', '#d95b45'], ['PRANCIS', '#4f86d8'], ['BELGIA', '#e07a1f'], ['INGGRIS', '#3d6fc0']];
const DOMX = DOM.map((_, i) => -3.45 + i * 1.15), domG = [];
bx(G.domino, 40, 0.2, 40, '#d8ccb4', 0, -0.1, 0, { ink: false }); for (let i = -8; i < 9; i++) { bx(G.domino, 40, 0.01, 0.04, '#c4b89c', 0, 0.002, i * 1.2, { ink: false }); bx(G.domino, 0.04, 0.01, 40, '#c4b89c', i * 1.2, 0.002, 0, { ink: false }); }
DOM.forEach(([n, col], i) => { const pv = new THREE.Group(); pv.position.set(DOMX[i] + 0.09, 0, 0); G.domino.add(pv);
  const geo = new THREE.BoxGeometry(0.18, 1.2, 0.8), mats = [fm(col), labMat(n, col), fm(col), fm(col), fm(col), fm(col)];
  const m = new THREE.Mesh(geo, mats); m.position.set(-0.09, 0.6, 0); m.castShadow = true; const k = new THREE.Mesh(geo, HAIR_INK); k.scale.set(1.2, 1.04, 1.06); m.add(k); pv.add(m); domG.push(pv); });
function domino(t) {
  G.domino.visible = true; scene.background.set('#d9dfe8'); scene.fog = new THREE.Fog('#d9dfe8', 14, 40);
  const cues = [CUE.dominoPush, ...CUE.dominoes]; let front = -3.4;
  domG.forEach((pv, i) => { const tf = i === 0 ? CUE.dominoPush : CUE.dominoes[i - 1], u = clamp((t - tf) / 0.8); pv.rotation.z = -1.42 * u * u; if (u > 0 && u < 1) front = DOMX[i] + 0.6; else if (u >= 1) front = Math.max(front, DOMX[i] + 1.0); });
  // someone nudges the first domino, the rest watch
  const P = take('civ'), k = ease((t - (CUE.dominoPush - 0.6)) / 0.5) * (1 - ease((t - CUE.dominoPush - 0.2) / 0.4)); person(P, t, DOMX[0] - 0.95, 0.15, Math.PI / 2, 'stand');
  arm(P, 'Right', V(DOMX[0] - 0.12 - 0.12 * k + 0.1, 1.0 + 0.05 * (1 - k), 0.1), dirW(P, -0.6, -0.6, 0)); P.root.position.x += 0.15 * k; face(P, 'serioust');
  for (let i = 0; i < 10; i++) { const c = take('civ'), x = -4.4 + i * 1.0 + (i % 2) * 0.2, z = -2.2 - (i % 3) * 0.6, wt = DOMX.findIndex((d, j) => Math.abs(d - x) < 0.6 && t > cues[j]); person(c, t, x, z, 0.1 * Math.sin(i), t > CUE.dominoes[4] + 0.5 ? (i % 2 ? 'shock' : 'flinch') : (t > CUE.dominoes[0] ? 'shock' : 'stand'), { look: [front, 0, 1] }); }
  for (let i = 0; i < 5; i++) { const c = take('civ'); person(c, t, -4 + i * 2, -4.3, 0.05 * i, t > CUE.dominoes[0] ? 'point' : 'stand', { mood: 'wide' }); }
  const cx = clamp(front, -3.2, 3.2);
  if (t < 75.4) look(V(cx - 2.8, 1.5, 3.6), V(cx + 0.9, 0.55, 0), 46); else { const u = ease((t - 75.4) / 2.6); look(V(lerp(cx - 2.8, 0, u), lerp(1.5, 4.2, u), lerp(3.6, 9.5, u)), V(lerp(cx + 0.9, 0, u), 0.6, 0), lerp(46, 52, u)); }
  dof(0); focus.set(cx, 0.5, 0);
}

// ================= SCENE: trench =================
(function () { const g = G.trench; bx(g, 60, 0.2, 80, '#6b5a40', 0, -0.1, 0, { ink: false });
  bx(g, 60, 0.2, 2.2, '#3f3322', 0, -0.9, 0, { ink: false });             // trench floor (lower)
  for (const s of [-1, 1]) { bx(g, 60, 1.0, 3.6, '#7a6648', 0, -0.4, s * 2.9, { ink: false }); bx(g, 60, 0.12, 0.1, '#3a2e1c', 0, 0.1, s * 1.1, { ink: false }); for (let i = 0; i < 40; i++) bx(g, 0.6, 0.28, 0.4, ['#a29270', '#8f8062'][i % 2], -19 + i * 0.95, 0.12, s * 1.3, { ink: false }); }
  for (let i = 0; i < 26; i++) { const x = -12 + i * 1.0; bx(g, 0.06, 0.08, 0.06, '#222', x, 0, 8); }
  for (let i = 0; i < 40; i++) { const x = -14 + i * 0.75, z = 6 + rnd(i) * 3; cy(g, 0.03, 0.03, 0.9, '#3a2e1c', x, 0.45, z, { ink: false }); const w = bx(g, 0.75, 0.01, 0.01, '#2a2a2e', x + 0.37, 0.5 + 0.2 * (i % 2), z, { ink: false }); w.rotation.z = 0.2 * Math.sin(i); }
  for (let i = 0; i < 18; i++) { const x = -14 + i * 1.7, z = 4 + rnd(i + 5) * 5; cy(g, 0.03, 0.03, 0.9, '#3a2e1c', x, 0.45, z, { ink: false }); bx(g, 0.7, 0.01, 0.01, '#2a2a2e', x + 0.3, 0.7, z, { ink: false }); cy(g, 0.04, 0.04, 0.4, '#3a2e1c', x + 0.9, 0.2, z + 0.6, { ink: false, rz: 1 }); } })();
const RAIN = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#c8d0d8', transparent: true, opacity: 0.55 })); const rainPos = new Float32Array(180 * 6); RAIN.geometry.setAttribute('position', new THREE.BufferAttribute(rainPos, 3)); RAIN.frustumCulled = false; G.trench.add(RAIN);
const BLASTS = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true })); const sm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), fm('#4a4540')); g.add(fl, sm); const debris = []; for (let j = 0; j < 10; j++) { const d = bx(g, 0.12, 0.12, 0.12, '#4b3f2a', 0, 0, 0, { ink: false }); debris.push(d); } g.userData = { fl, sm, debris }; G.trench.add(g); BLASTS.push(g); }
function trench(t) {
  G.trench.visible = true; scene.background.set('#9aa0a6'); scene.fog = new THREE.Fog('#9aa0a6', 6, 28);
  const camX = lerp(-5, 5, clamp((t - 84.8) / 6.2));
  for (let i = 0; i < 180; i++) { const x = camX - 8 + rnd(i) * 22, z = -4 + rnd(i + 1) * 14, y = 6 - ((t * 9 + rnd(i + 2) * 6) % 6); rainPos.set([x, y, z, x - 0.05, y + 0.45, z + 0.0], i * 6); } RAIN.geometry.attributes.position.needsUpdate = true;
  for (let i = 0; i < 8; i++) { const c = take('mud'), x = camX - 3.4 + i * 1.0 + rnd(i) * 0.3, side = i % 2 ? 1 : -1; const act = i % 3 === 0 ? 'peek' : i % 3 === 1 ? 'hold' : 'sad'; person(c, t, x, side * 0.35, side > 0 ? Math.PI : 0, 'peek', { y: -0.85 }); if (i % 3 === 1) { hips(c, -0.1); } c.root.visible = true; }
  for (let i = 0; i < 6; i++) { const c = take('mud'); person(c, t, camX - 3 + i * 1.5, 6.8 + (i % 2), 0, i % 2 ? 'march' : 'stand', { sp: 0.5, mood: 'pale' }); c.root.position.z = 5.8 + (i % 2) * 1.3; }
  BLASTS.forEach((g, i) => { const tb = CUE.explosions[i] ?? 1e9, k = (t - tb) / 1.4; g.visible = k > 0 && k < 1; if (!g.visible) return; const bx0 = camX + 4 - (i % 3) * 3.2, bz = 4.8 + (i % 2) * 2.5; g.position.set(bx0, 0, bz); const { fl, sm, debris } = g.userData;
    fl.scale.setScalar(Math.max(0.01, (1 - k * 3) * 3)); fl.visible = k < 0.33; sm.scale.set(1 + k * 3, 1 + k * 5, 1 + k * 3); sm.position.y = 0.5 + k * 3; sm.material = fm('#4a4540');
    debris.forEach((d, j) => { const a = j * 0.62, sp = 2 + rnd(j + i) * 2, tt = k * 1.4; d.position.set(Math.cos(a) * sp * tt, Math.max(0, 3.5 * tt - 5 * tt * tt), Math.sin(a) * sp * tt); d.rotation.set(tt * 6, tt * 5, 0); }); });
  const sh = CUE.explosions.some(e => t > e && t < e + 0.4) ? shake(t * 11, 9 * (1 - ((t - CUE.explosions.find(e => t > e && t < e + 0.4)) / 0.4))) : V(0, 0, 0);
  look(V(camX - 1.6, 1.4, -3.2).add(sh), V(camX + 0.6, 0.35, 2.0), lerp(58, 44, clamp((t - 84.8) / 6.2))); dof(0); focus.set(camX, 0.5, 2);
}

// ================= SCENE: armistice in the railway carriage =================
(function () { const g = G.armi; bx(g, 60, 0.2, 60, '#5f7a4e', 0, -0.1, 0, { ink: false });
  bx(g, 0.5, 0.12, 40, '#8a8173', 0, 0.02, 0, { ink: false }); bx(g, 9, 0.12, 0.12, '#5a4a38', 0, 0.12, 0); for (let i = -8; i < 8; i++) bx(g, 0.3, 0.1, 1.2, '#4a3a28', 0, 0.06, i * 0.9, { ink: false });
  bx(g, 6.4, 0.2, 2.6, '#6b4a2a', 0, 0.5, -0.0); bx(g, 6.4, 2.2, 0.14, '#c9b48a', 0, 1.7, -1.3); bx(g, 0.14, 2.2, 2.6, '#c9b48a', -3.2, 1.7, 0); bx(g, 0.14, 2.2, 2.6, '#c9b48a', 3.2, 1.7, 0);
  for (let i = 0; i < 5; i++) bx(g, 0.7, 0.9, 0.05, '#3f5068', -2.4 + i * 1.2, 1.9, -1.22, { ink: false });
  for (const x of [-2.4, -1.5, 1.5, 2.4]) cy(g, 0.3, 0.3, 0.12, '#17141a', x, 0.25, 1.1, { rz: Math.PI / 2, ink: false });
  bx(g, 2.2, 0.08, 0.9, '#5a3a22', 0, 1.1, 0.0); for (const x of [-0.9, 0.9]) bx(g, 0.1, 0.5, 0.1, '#5a3a22', x, 0.85, 0, { ink: false });
  for (const [x, z, r] of [[-0.6, 0.15, 0.1], [0.5, -0.1, -0.15]]) bx(g, 0.5, 0.01, 0.36, '#fbfaf5', x, 1.16, z, { ink: false, ry: r });
  for (let i = 0; i < 16; i++) { const x = -12 + rnd(i) * 24, z = -4 - rnd(i + 3) * 14; if (Math.abs(x) < 4) continue; cy(g, 0.12, 0.16, 1.0, '#4a3a2c', x, 0.5, z, { ink: false }); const c = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.8, 8), fm(['#3f6b45', '#4a7a50'][i % 2])); c.position.set(x, 2.3, z); c.castShadow = true; G.armi.add(c); } })();
const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), fm('#17141a')); scene.add(pen); pen.visible = false;
function armi(t) {
  G.armi.visible = true; scene.background.set('#bcd0dc'); scene.fog = new THREE.Fog('#bcd0dc', 10, 34);
  const L = [take('off'), take('off')], Rr = [take('off'), take('all')];
  person(L[0], t, -1.6, 0.0, Math.PI / 2, 'hold', { y: 0.6, look: [0, 0.0, 1] }); person(L[1], t, -1.6, -0.55, Math.PI / 2, 'stand', { y: 0.6, mood: 'serious', look: [0, 0, 1] });
  person(Rr[1], t, 1.6, -0.55, -Math.PI / 2, 'stand', { y: 0.6, mood: 'sleep', look: [0, 0, 1] });
  const sg = clamp((t - CUE.sign) / 1.8), p = person(Rr[0], t, 1.6, 0.0, -Math.PI / 2, 'stand', { y: 0.6, mood: 'sleep' }); arm(p, 'Right', V(lerp(0.8, 0.3, ease(sg)) + 0.05 * Math.sin(t * 9), 1.2, 0.05 + 0.03 * Math.sin(t * 6)), dirW(p, -0.6, -0.6, 0)); pen.visible = true; pen.position.set(lerp(0.8, 0.3, ease(sg)) - 0.02, 1.22, 0.05); pen.rotation.set(0.5, 0, 0.2);
  for (let i = 0; i < 8; i++) { const c = take('civ'), sd = i % 2 ? 1 : -1, x = sd * (4.2 + (i >> 1) * 0.9), z = 2.0 + (i % 3) * 0.7; person(c, t, x, z, Math.atan2(-x, -z) + 0.4 * sd, t > 97.5 ? 'cheer' : 'shock'); }
  for (let i = 0; i < 4; i++) { const c = take('ent'); person(c, t, (i % 2 ? 1 : -1) * (3.4 + (i >> 1) * 0.9), 2.6, Math.PI * 0.95 + (i % 2 ? 0.3 : -0.3), t > 97.5 ? 'cheer' : 'stand'); }
  const u = clamp((t - 91.2) / 7);
  look(V(lerp(-6, 0.4, ease(u)), lerp(2.2, 1.9, ease(u)), lerp(7.0, 5.6, ease(u))), V(0, 1.3, 0), lerp(52, 38, ease(u))); dof(0); focus.set(0, 1, 0);
}

// ================= SCENE: four empires fall =================
const EMP = [['JERMAN', '#d95b45', -3.1], ['AUSTRIA HONGARIA', '#c9a21f', -1.05], ['OTTOMAN', '#6fae5f', 1.05], ['RUSIA', '#4f86d8', 3.1]], TW = [];
bx(G.fall, 50, 0.2, 50, '#c9bda0', 0, -0.1, 0, { ink: false });
EMP.forEach(([n, col, x], e) => { const bl = []; for (let j = 0; j < 5; j++) { const m = bx(G.fall, 1.3 - j * 0.08, 0.7, 1.3 - j * 0.08, j === 4 ? '#f2d04c' : col, x, 0.35 + j * 0.7, 0); bl.push(m); } TW.push(bl); });
function fall(t) {
  G.fall.visible = true; scene.background.set('#c6d4e4'); scene.fog = new THREE.Fog('#c6d4e4', 16, 45);
  EMP.forEach(([n, col, x], e) => { const tf = CUE.empires[e], tau = Math.max(0, t - tf);
    TW[e].forEach((m, j) => { if (t < tf + j * 0.06) { m.position.set(x, 0.35 + j * 0.7, 0); m.rotation.set(0, 0, 0); return; } const s = tau - j * 0.06, side = (e % 2 ? 1 : -1) * (1 + 0.3 * rnd(e * 7 + j)), vx = side * (0.8 + 0.4 * j) * (1 + rnd(j + e)), vz = (rnd(j * 3 + e) - 0.3) * 1.6;
      const yy = Math.max(0.35, 0.35 + j * 0.7 - 4.9 * s * s + 0.5 * s * (j > 2 ? 1 : 0)), settle = clamp(s / 1.2);
      m.position.set(x + vx * Math.min(s, 1.2), yy, vz * Math.min(s, 1.2)); m.rotation.set(settle * (rnd(j + e) - 0.5) * 3, settle * (rnd(j * 2 + e) - 0.5) * 4, settle * (rnd(e) - 0.5) * 3); }); });
  for (let i = 0; i < 10; i++) { const c = take('civ'), x = -4.5 + i * 1.0, wt = CUE.empires.filter(e => t > e).length; person(c, t, x, 5.6 + (i % 2) * 0.9, Math.PI + 0.06 * Math.sin(i), wt === 0 ? 'stand' : (i % 3 === 0 ? 'cheer' : i % 3 === 1 ? 'shock' : 'flinch'), { look: [lerp(-3, 3, clamp((t - 100) / 3)), 0, 1] }); }
  const sh = CUE.empires.some(e => t > e && t < e + 0.5) ? shake(t * 10, 6) : V(0, 0, 0);
  const u = clamp((t - 98.4) / 5); look(V(lerp(-1.4, 1.2, u), lerp(2.6, 3.2, u), 12.5).add(sh), V(lerp(-1, 1, u), 1.6, 0), 56); dof(0); focus.set(0, 1, 0);
}

// ================= SCENE: finale — one bullet on top of a pile of causes =================
bx(G.finale, 50, 0.2, 50, '#c9bda0', 0, -0.1, 0, { ink: false });
const CAUSES = ['NASIONALISME', 'IMPERIALISME', 'MILITERISME', 'ALIANSI'], CCOL = ['#d9503d', '#e0a02a', '#4a7a5a', '#4f86d8'], pile = new THREE.Group(); G.finale.add(pile);
CAUSES.forEach((n, i) => { const g = new THREE.BoxGeometry(2.0, 0.9, 1.3), mats = [fm(CCOL[i]), fm(CCOL[i]), fm(CCOL[i]), fm(CCOL[i]), labMat(n, CCOL[i], 512, 230, 1.9), fm(CCOL[i])]; const m = new THREE.Mesh(g, mats); m.position.y = 0.45 + i * 0.92; m.castShadow = true; const k = new THREE.Mesh(g, HAIR_INK); k.scale.set(1.03, 1.05, 1.05); m.add(k); pile.add(m); });
const bullet = new THREE.Group(); { cy(bullet, 0.09, 0.09, 0.32, '#d4b24c', 0, 0.16, 0); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 14), fm('#d4b24c')); tip.position.y = 0.42; bullet.add(tip); } pile.add(bullet);
function finale(t) {
  G.finale.visible = true; scene.background.set('#d4def0'); scene.fog = new THREE.Fog('#d4def0', 16, 50);
  const wob = t > CUE.wobble ? Math.sin((t - CUE.wobble) * 14) * 0.035 * Math.exp(-(t - CUE.wobble) * 0.7) * 3 : 0;
  pile.rotation.z = wob; pile.children.forEach((m, i) => { if (m !== bullet) m.position.x = (t > CUE.wobble ? Math.sin((t - CUE.wobble) * 12 + i) * 0.07 * (i / 3) * Math.exp(-(t - CUE.wobble) * 0.5) : 0); });
  const k = clamp((t - (CUE.bullet - 0.6)) / 0.5); bullet.position.set(0, lerp(3.68 + 0.52 + 2.2, 3.68 + 0.52, k * k), 0); bullet.rotation.x = Math.PI; bullet.visible = t > CUE.bullet - 1.2;
  for (let i = 0; i < 10; i++) { const c = take('civ'), a = (i / 10 - 0.5) * 2.4, x = Math.sin(a) * 4.6, z = 3.6 + Math.cos(a) * 1.2; person(c, t, x, z, Math.atan2(-x, -z), i % 3 === 0 ? 'point' : 'shock', { mood: t > CUE.wobble ? 'wide' : 'serious', look: [0, 0, 1] }); c.root.rotation.y += 0; }
  const u = ease((t - 103.6) / 5.2); look(V(lerp(-3.0, 0.4, u), lerp(1.8, 4.2, u), lerp(10.5, 15, u)), V(0, lerp(2.2, 2.6, u), 0), lerp(46, 50, u)); dof(0); focus.set(0, 1.5, 1);
}

// ================= overlay: title cards, labels, word-by-word subtitles =================
const out2 = document.createElement('canvas'); out2.width = WW; out2.height = HH; const og = out2.getContext('2d');
const K = WW / 720;
const CARDS = [
  [0, 3.3, '28 JUNI 1914', ''], [3.5, 5.7, 'SARAJEVO', ''], [10.7, 12.5, 'PERANG DUNIA I', ''], [12.8, 14.8, 'HANYA PEMICU', ''], [15.2, 18.9, '4 PENYEBAB', 'menumpuk bertahun-tahun'],
  [19.2, 21.95, 'NASIONALISME', 'kelompok yang ingin merdeka'], [22.3, 25.0, 'IMPERIALISME', 'rebutan wilayah jajahan'], [25.2, 27.7, 'MILITERISME', 'lomba menambah senjata'], [28.0, 31.7, 'ALIANSI', 'persekutuan saling bantu'],
  [31.9, 33.9, 'EROPA TERBELAH', 'dua kubu'], [34.1, 37.35, 'TRIPLE ENTENTE', '', '#6fa4ff'], [37.5, 41.3, 'TRIPLE ALLIANCE', '', '#ff7b66'], [41.5, 44.8, 'SALING TERSERET', ''],
  [54.9, 58.95, '23 JULI 1914', 'ULTIMATUM KE SERBIA'], [59.2, 62.1, '28 JULI 1914', 'PERANG DINYATAKAN'], [62.2, 66.5, 'EFEK DOMINO', ''], [66.6, 70.9, '1 AGUSTUS 1914', ''], [71.0, 75.6, '4 AGUSTUS 1914', ''], [75.8, 78.4, 'DALAM ±1 MINGGU', ''],
  [78.6, 81.2, 'PERANG MELUAS', 'Timur Tengah & Afrika'], [81.3, 84.8, 'AMERIKA SERIKAT', 'bergabung 1917'], [85.0, 91.0, 'FRONT BARAT', 'perang parit'], [91.2, 98.3, '11 NOVEMBER 1918', 'GENCATAN SENJATA'], [98.5, 103.6, '4 KEKAISARAN RUNTUH', ''], [103.8, 108.9, '1 TEMBAKAN', '4 penyebab menumpuk'],
];
function drawCard(t) {
  let c = CARDS.find(c => t >= c[0] && t < c[1]); let big, sub, col = '#ffffff';
  if (t >= 5.8 && t < 10.6) { const k = ease((t - 6.6) / 2.2); big = t < 8.9 ? `${Math.round(20 * k)} JUTA` : '15–20 JUTA'; sub = 'ORANG MENINGGAL · 1914–1918'; c = [5.8, 10.6]; }
  else if (c) { big = c[2]; sub = c[3]; if (c[4]) col = c[4]; } else return;
  const pop = 0.8 + 0.2 * Math.min(1, ease((t - c[0]) / 0.18) * 1.15), fade = clamp((c[1] - t) / 0.12) * clamp((t - c[0]) / 0.06 + 0.2);
  og.save(); og.globalAlpha = fade; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.translate(WW / 2, HH * 0.13); og.scale(pop, pop);
  let px = 104 * K; og.font = `${px}px Anton, Impact, sans-serif`; while (og.measureText(big).width > WW * 0.9 && px > 30) { px -= 4; og.font = `${px}px Anton, Impact, sans-serif`; }
  og.lineWidth = 16 * K; og.strokeStyle = '#14121a'; og.strokeText(big, 0, 0); og.fillStyle = col; og.fillText(big, 0, 0);
  if (sub) { og.font = `800 ${34 * K}px InterB, "DejaVu Sans", sans-serif`; og.lineWidth = 9 * K; og.strokeStyle = '#14121a'; og.strokeText(sub, 0, px * 0.78); og.fillStyle = '#ffe9a6'; og.fillText(sub, 0, px * 0.78); }
  og.restore();
}
const toScreen = v => { const p = v.clone().project(camera); return [(p.x * 0.5 + 0.5) * WW, (-p.y * 0.5 + 0.5) * HH, p.z]; };
function tag(text, v, col = '#ffffff', size = 40, dy = 0) {
  const [x, y, z] = toScreen(v); if (z > 1 || x < -50 || x > WW + 50) return;
  og.save(); og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.font = `${size * K}px Anton, Impact, sans-serif`; og.lineWidth = 9 * K; og.strokeStyle = '#14121a'; og.strokeText(text, x, y + dy); og.fillStyle = col; og.fillText(text, x, y + dy); og.restore();
}
// chunks of ≤4 words that end at punctuation
const CHUNKS = []; for (const s of TL.sentences) { let cur = []; const flush = () => { if (cur.length) { CHUNKS.push({ words: cur, t0: cur[0].t0, sent: s }); cur = []; } };
  s.words.forEach((w, i) => { cur.push(w); if (cur.length >= 4 || /[,:.]$/.test(w.w) || (cur.length >= 3 && /[,:]$/.test(w.w))) flush(); }); flush(); }
CHUNKS.forEach((c, i) => { const n = CHUNKS[i + 1]; c.t1 = n && n.sent === c.sent ? n.t0 : c.sent.t1 + 0.35; });
function drawSubs(t) {
  const ch = CHUNKS.find(c => t >= c.t0 - 0.02 && t < c.t1); if (!ch) return;
  const px = 58 * K, fade = clamp((ch.t1 - t) / 0.08) * clamp((t - ch.t0) / 0.06 + 0.3);
  og.save(); og.globalAlpha = fade; og.font = `800 ${px}px InterB, Inter, "DejaVu Sans", sans-serif`; og.textBaseline = 'middle'; og.lineJoin = 'round';
  const ws = ch.words.map(w => w.w), sp = px * 0.3; const widths = ws.map(w => og.measureText(w).width); const total = widths.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  let lines = [[]], lw0 = 0; ws.forEach((w, i) => { const add = (lines[lines.length - 1].length ? sp : 0) + widths[i]; if (lw0 + add > WW * 0.86 && lines[lines.length - 1].length) { lines.push([i]); lw0 = widths[i]; } else { lines[lines.length - 1].push(i); lw0 += add; } });
  const lh = px * 1.22, y0 = HH * 0.79 - (lines.length - 1) * lh / 2;
  lines.forEach((ln, li) => { const lw = ln.reduce((a, i) => a + widths[i], 0) + sp * (ln.length - 1); let x = WW / 2 - lw / 2;
    for (const i of ln) { const w = ch.words[i], act = t >= w.t0 && t < w.t1, past = t >= w.t1; const pop = act ? 1.08 : 1; og.save(); og.translate(x + widths[i] / 2, y0 + li * lh); og.scale(pop, pop); og.textAlign = 'center';
      og.lineWidth = 14 * K; og.strokeStyle = '#111'; og.strokeText(ws[i], 0, 0); og.fillStyle = act ? '#ffd23f' : past ? '#ffffff' : 'rgba(255,255,255,0.92)'; og.fillText(ws[i], 0, 0); og.restore(); x += widths[i] + sp; } });
  og.restore();
}

// ================= frame =================
const NAMES = { 'United Kingdom': ['INGGRIS', 35.4, -2.5, 54], France: ['PRANCIS', 36.0, 2.3, 47], Russia: ['RUSIA', 36.8, 38, 57], Germany: ['JERMAN', 38.7, 10.5, 51.2], Austria: ['AUSTRIA-HONGARIA', 39.1, 17.5, 47.5], Italy: ['ITALIA', 40.7, 12.5, 42.8] };
const SC = [[0, 5.65, 'street1'], [5.65, 10.55, 'cem'], [10.55, 19.0, 'map'], [19.0, 31.7, 'causes'], [31.7, 44.9, 'map'], [44.9, 54.75, 'street2'], [54.75, 62.05, 'map'], [62.05, 78.4, 'domino'], [78.4, 84.8, 'world'], [84.8, 91.1, 'trench'], [91.1, 98.35, 'armi'], [98.35, 103.7, 'fall'], [103.7, 1e9, 'finale']];
const LOOK = { street1: [1.15, 1.12, 0.06, 0.66], street2: [1.15, 1.12, 0.06, 0.66], cem: [0.85, 1.1, 0.0, 0.8], trench: [0.8, 1.14, 0.0, 0.7] };
function frame(t) {
  for (const k in G) G[k].visible = false; ALL.forEach(c => { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(0.8); }); for (const k in USED) USED[k] = 0; flagN = 0;
  FLAGS.forEach(f => f.visible = false); gun.visible = flash.visible = pen.visible = false; scene.fog = null;
  const id = SC.find(s => t >= s[0] && t < s[1])[2]; let info = null;
  if (id === 'street1') info = street(t, CUE.bang1, 'a'); else if (id === 'street2') info = street(t, CUE.bang2, 'b'); else if (id === 'cem') cemetery(t); else if (id === 'map') mapScene(t); else if (id === 'causes') causes(t);
  else if (id === 'domino') domino(t); else if (id === 'world') worldScene(t); else if (id === 'trench') trench(t); else if (id === 'armi') armi(t); else if (id === 'fall') fall(t); else finale(t);
  const lk = LOOK[id] || [1.12, 1.1, 0.04, 0.7]; hemi.intensity = 0.75; sun.intensity = 2.3; U.uSat.value = lk[0]; U.uCon.value = lk[1]; U.uWarm.value = lk[2]; U.uVig.value = lk[3]; renderer.toneMappingExposure = 0.7; SR.RIM.col.value.set('#ffffff');
  ALL.forEach(c => SR.updateLimbs(c));
  const f = focus.clone(); sun.target.position.copy(f); sun.position.copy(f).addScaledVector(SUNDIR, 40); const sc = sun.shadow.camera; sc.left = sc.bottom = -12; sc.right = sc.top = 12; sc.near = 1; sc.far = 100; sc.updateProjectionMatrix();
  post.bokeh.enabled = dofD > 0; if (dofD > 0) { post.bokeh.uniforms.focus.value = dofD; post.bokeh.uniforms.aperture.value = dofA; }
  U.uTime.value = t; post.render();
  og.clearRect(0, 0, WW, HH); og.drawImage(canvas, 0, 0);
  // labels tied to things in the picture
  if (id === 'street2' && info) { const hd = c => headC(c).add(V(0, 0.55, 0));
    if (t > 47.3 && t < 51.6) tag('FRANZ FERDINAND', hd(info.A), '#ffe9a6', 34); if (t > 49.1 && t < 51.6) tag('SOPHIE', hd(info.B), '#ffd0e0', 34, -38); if (t > 51.2 && t < 54.7) tag('GAVRILO PRINCIP', headC(info.S).add(V(0, 0.55, 0)), '#ff8a7a', 34); }
  if (id === 'map') { for (const n in NAMES) { const [nm, tt, lo, la] = NAMES[n]; if (t >= tt && t < 44.9 && t > 31.9) tag(nm, eu(lo, la, 0.7), t < 37.4 ? '#cfe0ff' : '#ffffff', 34); }
    if (t > 54.9 && t < 62) { tag('AUSTRIA-HONGARIA', eu(16.4, 49.6, 0.9), '#ffb3a6', 34); if (t > 58.4) tag('SERBIA', eu(20.5, 42.9, 0.7), '#ffe27a', 34); }
    if (t > 13.4 && t < 19) tag('SARAJEVO', eu(18.4, 43.86, 1.1), '#ff6b5e', 34); }
  if (id === 'fall') EMP.forEach(([n, , x], e) => { if (t >= CUE.empires[e] - 0.4) tag(n, V(x, 3.9 - clamp((t - CUE.empires[e]) * 1.5, 0, 3.4), 0), '#ffffff', 34); });
  if (id === 'finale') { const p = toScreen(V(0, 5.0, 0)); }
  drawCard(t); drawSubs(t);
  return out2.toDataURL('image/jpeg', 0.92);
}
window.DUR = Math.min(DUR, +(Q.get('dur') || 1e9)); window.frame = frame; window.ready = true;
