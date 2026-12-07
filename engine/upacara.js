// "Senin Paling Sial, Part 1: Upacara" — 3D comedic short (9:16). upacara.html?w=1080&h=1920 -> window.frame(t) returns a JPEG dataURL (seek-safe).
// Timing: film/upacara-timeline.json (two ElevenLabs tracks interleaved + word-level times, see tools/build_upacara.py).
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

for (const [fam, url, w] of [['Anton', './node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', '400'], ['PopB', './node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', '800'], ['PopX', './node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2', '900'], ['Lilita', './node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2', '400']]) {
  try { const f = new FontFace(fam, `url(${url})`, { weight: w }); await f.load(); document.fonts.add(f); } catch (e) { console.log('font not available:', fam); }
}
const TL = await (await fetch('./film/upacara-timeline.json')).json();
const UN = TL.units, DUR = TL.duration, ut0 = i => UN[i].t0, ut1 = i => UN[i].t1;

// ---------- renderer / light / post ----------
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#cfd8e3');
const camera = new THREE.PerspectiveCamera(45, WW / HH, 0.03, 300);
const hemi = new THREE.HemisphereLight('#fff3e2', '#b89a78', 0.7); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d8', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
const SUNDIR = V(-0.4, 0.85, -0.5).normalize();
const SR = await makeStickRig(scene, './assets/rigs/Xbot.glb'); SR.setInkRes(WW, HH);
const post = makePost({ renderer, scene, camera, W: WW, H: HH }); const U = post.grade.uniforms;
post.bloomPass.threshold = 0.95; post.bloomPass.strength = 0.3;
{ const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5; }
if (Q.get('ao') === '1') await post.addAO();
const { face, faceTalk } = makeFaces(SR);
const MOUTHENV = (await (await fetch('./film/upacara-mouth.json')).json()).env;
const mouthLvl = t => { const i = Math.max(0, Math.min(MOUTHENV.length - 1, Math.round(t * 60))); const e = Math.max(MOUTHENV[i], 0.6 * Math.max(MOUTHENV[Math.max(0, i - 2)] || 0, MOUTHENV[Math.min(MOUTHENV.length - 1, i + 2)] || 0)); return e < 0.1 ? 0 : e < 0.3 ? 1 : e < 0.55 ? 2 : e < 0.85 ? 3 : 4; };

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
    part(c, new THREE.SphereGeometry(R * 1.1, 40, 22, 0, Math.PI * 2, 0, 1.35), col, [0, 0, -0.02], [-0.1, 0, 0], [1, 1, 1], 0.04);
    part(c, new THREE.SphereGeometry(R * 1.08, 40, 24, Math.PI / 2 + 1.0, Math.PI * 2 - 2.0, 0, Math.PI * 0.8), col, [0, -0.01, -0.03], [0, 0, 0], [1, 1, 1], 0.04).material.side = THREE.DoubleSide;
    part(c, new THREE.SphereGeometry(0.3, 24, 14), col, [0, -0.34, -0.02], [0, 0, 0], [1.05, 0.5, 0.95], 0.04);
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
  if (o.hair) HAIR[o.hair === 'long' || o.hair === 'bun' || o.hair === 'pony' ? 'short' : o.hair](c, o.hc || '#1d1b20');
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
const G = { gate: group(), field: group() };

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

// ================= cast =================
HATS.topi = (c, col) => {
  part(c, new THREE.SphereGeometry(0.335, 32, 16, 0, Math.PI * 2, 0, 1.12), col, [0, 0.03, -0.01], [-0.2, 0, 0], [1, 0.95, 1.02], 0.035);
  part(c, new THREE.SphereGeometry(0.17, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#667086', [0, 0.17, 0.27], [0.05, 0, 0], [1.1, 0.22, 0.8], 0.06);
  part(c, new THREE.SphereGeometry(0.028, 10, 8), col, [0, 0.35, -0.03], [0, 0, 0], [1, 1, 1], 0.06);
  part(c, new THREE.CylinderGeometry(0.045, 0.045, 0.012, 14), '#e9c04a', [0, 0.2, 0.325], [Math.PI / 2 - 0.5, 0, 0], [1, 1, 1], 0);
};
HATS.peci = (c, col) => { part(c, new THREE.CylinderGeometry(0.25, 0.27, 0.2, 24), col, [0, 0.27, 0]); };
HATS.beret = (c, col) => { part(c, new THREE.CylinderGeometry(0.31, 0.34, 0.1, 28), col, [0.0, 0.34, 0.0], [0.0, 0, 0.0], [1, 1, 1]); part(c, new THREE.CylinderGeometry(0.28, 0.31, 0.05, 28), col, [0.0, 0.4, 0.0], [0, 0, 0], [1, 1, 1]); part(c, new THREE.SphereGeometry(0.04, 8, 6), '#8a1a20', [0.0, 0.44, 0.0], [0, 0, 0], [1, 1, 1]); };
const glasses = c => { for (const x of [-0.1, 0.1]) part(c, new THREE.TorusGeometry(0.07, 0.014, 8, 20), '#20202a', [x, 0.02, 0.285], [0, 0, 0], [1, 1, 1], 0.0); part(c, new THREE.BoxGeometry(0.06, 0.012, 0.012), '#20202a', [0, 0.03, 0.29], [0, 0, 0], [1, 1, 1], 0); };
const mustache = c => part(c, new THREE.BoxGeometry(0.15, 0.03, 0.03), '#201a18', [0, -0.07, 0.285], [0, 0, 0], [1, 1, 1], 0.0);
const skirt = (c, col) => { const m = cy(c.root, 0.3, 0.43, 0.3, col, 0, 0.72, 0, { seg: 24 }); return m; };
const bow = (c, col, x, y = 0.1, z = 0.2) => { part(c, new THREE.SphereGeometry(0.05, 10, 8), col, [x, y, z], [0, 0, 0], [1.5, 1, 0.8], 0.08); };
const GIRLHAIR = {
  pony: (c, col) => { part(c, new THREE.CapsuleGeometry(0.07, 0.3, 6, 12), col, [0.2, 0.2, -0.3], [0.5, 0, -0.9], [1, 1, 1], 0.06); bow(c, '#e0507a', 0.22, 0.2, -0.22); for (const sx of [-1, 1]) part(c, new THREE.CapsuleGeometry(0.06, 0.12, 6, 10), col, [sx * 0.265, -0.02, -0.05], [0, 0, 0], [1, 1, 1], 0.06); },
  bun: (c, col) => { part(c, new THREE.SphereGeometry(0.13, 16, 12), col, [0, 0.36, -0.1], [0, 0, 0], [1, 1, 1], 0.06); for (const sx of [-1, 1]) part(c, new THREE.CapsuleGeometry(0.06, 0.12, 6, 10), col, [sx * 0.265, -0.02, -0.05], [0, 0, 0], [1, 1, 1], 0.06); },
  long: (c, col) => { for (const sx of [-1, 1]) part(c, new THREE.CapsuleGeometry(0.1, 0.4, 6, 12), col, [sx * 0.24, -0.2, -0.06], [0, 0, sx * 0.06], [0.9, 1, 1.1], 0.05); bow(c, '#4a8fd8', 0.0, 0.33, 0.1); },
};
// folded newspaper boat hat, attached to the head so it can never drift off or clip: tilt = roll (rad), fwd = pitch
const NEWS = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f4f1e4'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4a4a4a'; g.fillRect(14, 16, 228, 26); g.fillStyle = '#f4f1e4'; g.font = '800 22px PopB, sans-serif'; g.textAlign = 'center'; g.fillText('KORAN PAGI', 128, 36);
  for (let y = 56; y < 248; y += 9) for (const [x0, x1] of [[14, 118], [138, 242]]) { g.fillStyle = (y % 27 === 2) ? '#8a8a84' : '#b9b7ab'; g.fillRect(x0, y, (x1 - x0) * (0.7 + 0.3 * rnd(y * 3 + x0)), 3); }
  g.fillStyle = '#9a9a92'; g.fillRect(14, 120, 104, 60); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function paperHat(c, tilt = 0, fwd = 0, sx = 0) {
  const Y0 = 0.1, Y1 = 0.46, HL = 0.36, BW = 0.3, BL = 0.24, v = [[-HL, Y1, 0], [HL, Y1, 0], [BL, Y0, BW], [-BL, Y0, BW], [BL, Y0, -BW], [-BL, Y0, -BW]];
  const tri = (a, b, d, ua, ub, ud) => [a, b, d, ua, ub, ud];
  const quads = [[v[3], v[2], v[1], v[0], [0, 0], [1, 0], [0.92, 1], [0.08, 1]], [v[4], v[5], v[0], v[1], [0, 0], [1, 0], [0.92, 1], [0.08, 1]]];
  const pos = [], uv = [];
  for (const q of quads) { const [a, b, cc, d, ua, ub, uc, ud] = q; for (const i of [[a, b, cc, ua, ub, uc], [a, cc, d, ua, uc, ud]]) { pos.push(...i[0], ...i[1], ...i[2]); uv.push(...i[3], ...i[4], ...i[5]); } }
  for (const t of [[v[0], v[3], v[5], [0.5, 1], [0, 0], [1, 0]], [v[1], v[4], v[2], [0.5, 1], [0, 0], [1, 0]]]) { pos.push(...t[0], ...t[1], ...t[2]); uv.push(...t[3], ...t[4], ...t[5]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); g.translate(0, -0.2, 0);
  const grp = new THREE.Group(); const mat = flat('#f4f1e4'); mat.map = NEWS; mat.side = THREE.DoubleSide; mat.needsUpdate = true;
  const m = new THREE.Mesh(g, mat); m.castShadow = true; const ed = new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), new THREE.LineBasicMaterial({ color: SR.INK })); m.add(ed); grp.add(m);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.335, 0.07, 28, 1, true), (() => { const mm = flat('#e2dfd0'); mm.side = THREE.DoubleSide; return mm; })()); band.position.set(0, Y0 - 0.2 + 0.0, 0); grp.add(band);
  grp.position.set(sx, 0.2 + 0.1, 0); grp.rotation.set(fwd, 0, tilt); c.head.add(grp); c.paperHat = grp; return grp;
}
// school backpack, parented to the Spine1 bone so it follows leaning/bending and never floats
function backpack(c, col = '#2c5fa8', col2 = '#1e4378') {
  const g = new THREE.Group(), rr = (w, h, r, d, bev) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh.lineTo(-w / 2 + r, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); const e = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3 }); e.translate(0, 0, -d / 2); return e; };
  const add = (geo, color, x, y, z, ink = 0.03) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); m.castShadow = true; const k = new THREE.Mesh(geo, HAIR_INK); k.scale.setScalar(1 + ink); m.add(k); g.add(m); return m; };
  add(rr(0.44, 0.54, 0.12, 0.16, 0.03), col, 0, 0, 0, 0.04);                 // main body
  add(rr(0.34, 0.24, 0.08, 0.07, 0.02), col2, 0, -0.1, -0.13, 0.05);         // front pocket
  add(new THREE.BoxGeometry(0.3, 0.014, 0.02), '#e9c04a', 0, 0.0, -0.17, 0); // zipper
  add(new THREE.TorusGeometry(0.06, 0.016, 6, 14, Math.PI), col2, 0, 0.3, 0, 0.1);   // carry handle
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.4, 0.1), '#23262e', sx * 0.2, 0.02, 0.12, 0.05);
  return g;
}
const attachPack = (c, col, col2, pos = [0, 1.14, -0.3]) => { const g = backpack(c, col, col2); g.position.set(...pos); c.root.add(g); c.root.updateMatrixWorld(true); c.bone('Spine1').attach(g); c.pack = g; return g; };
const UNI = { boy: '#6f7584', girl: '#8a8f9c', shirt: '#f3f3f0' };
function student(i, o = {}) {
  const girl = o.girl ?? (i % 3 === 1), hijab = o.hijab ?? (girl && i % 2 === 0), bw = o.bw ?? (0.74 + 0.16 * rnd(i + 3)), bot = girl ? UNI.girl : UNI.boy;
  const hair = hijab ? 'hijab' : girl ? (o.gh || ['long', 'bun', 'pony'][i % 3]) : (o.hair || ['short', 'spiky', 'short'][i % 3]);
  const c = mk({ build: { jacket: UNI.shirt, jacket2: UNI.shirt, details: ['belt'], beltCol: '#2a2a30', bodyW: bw, armCol: '#ecece6', legCol: bot, shoeCol: '#1c1b20' }, paint: [UNI.shirt, bot, 0.45], hair, hc: hijab ? (o.hc || ['#f4f4f4', '#e9e3f0', '#dfe9f0'][i % 3]) : (o.hc || ['#1d1b20', '#2c1b12', '#4a3322'][i % 3]) });
  if (girl) { skirt(c, bot); if (!hijab) GIRLHAIR[hair](c, o.hc || '#1d1b20'); }
  if (!o.noHat) HATS.topi(c, '#8c93a3');
  if (o.glasses) glasses(c);
  return c;
}
const adult = (build, paint, hair, hc, hat, hc2) => { const c = mk({ build: { details: ['belt', 'pocket'], beltCol: '#2a1f14', armCol: build.arm, legCol: build.leg, shoeCol: '#1c1b20', jacket: paint[0], jacket2: paint[0], bodyW: build.w || 0.9 }, paint: [paint[0], paint[1], 0.45], hair, hc }); if (hat) HATS[hat](c, hc2 || '#111'); return c; };
const CAST = {};
CAST.raka = student(100, { girl: false, noHat: true, hair: 'short', hc: '#1d1b20', bw: 0.84 });
CAST.budi = student(101, { girl: false, hair: 'spiky', hc: '#2c1b12', bw: 1.0 });
CAST.bagas = student(102, { girl: false, hair: 'short', hc: '#4a3322', bw: 0.82 });
CAST.dimas = student(103, { girl: false, hair: 'short', hc: '#1d1b20', bw: 0.7, glasses: true });
CAST.murid1 = student(104, { girl: true, hijab: true, hc: '#cfd9e6', noHat: true });
CAST.murid2 = student(105, { girl: true, hijab: false, noHat: false });
CAST.murid3 = student(106, { girl: true, hijab: true, hc: '#d9c9e6' });
CAST.busri = adult({ arm: '#8a4b3a', leg: '#2b2430', w: 0.92 }, ['#8a4b3a', '#2b2430'], 'hijab', '#d98aa0'); glasses(CAST.busri);
CAST.guru = adult({ arm: '#b5a07a', leg: '#3a3a40', w: 0.95 }, ['#b5a07a', '#3a3a40'], 'short', '#1d1b20', 'peci', '#17171c'); mustache(CAST.guru);
CAST.satpam = adult({ arm: '#2b3a55', leg: '#2b3a55', w: 0.98 }, ['#2b3a55', '#252f45'], 'short', '#1d1b20', 'peak', '#2b3a55'); mustache(CAST.satpam);
CAST.pembina = adult({ arm: '#b5a07a', leg: '#3a3a40', w: 1.0 }, ['#b5a07a', '#3a3a40'], 'short', '#9a9a9a', 'peci', '#17171c');
CAST.pemimpin = student(107, { girl: true, hijab: false, noHat: true, hc: '#1d1b20' }); HATS.beret(CAST.pemimpin, '#c0262d');
CAST.pmr = student(108, { girl: true, hijab: true, hc: '#ffffff' }); part(CAST.pmr, new THREE.BoxGeometry(0.1, 0.03, 0.01), '#d62828', [0, 0.17, 0.3], [0, 0, 0], [1, 1, 1], 0); part(CAST.pmr, new THREE.BoxGeometry(0.03, 0.1, 0.01), '#d62828', [0, 0.17, 0.3], [0, 0, 0], [1, 1, 1], 0);
CAST.pmr2 = student(109, { girl: false, hair: 'short', noHat: true }); CAST.pmr3 = student(110, { girl: false, hair: 'spiky', noHat: true });
CAST.pask = [0, 1, 2].map(i => { const c = student(120 + i, { girl: i === 1, hijab: false, noHat: true }); HATS.beret(c, '#f4f4f4'); return c; });
CAST.fallen = student(130, { girl: false, hair: 'short' });
const EXTRA = []; for (let i = 0; i < 74; i++) EXTRA.push(student(i + 1, { girl: i % 3 === 1 }));
const ALL = [...Object.values(CAST).flat(), ...EXTRA];
// sub-cast names -> ranks grid, facing the podium (-z)
const RANK = { cols: 8, rows: 9, x0: -3.85, dx: 1.1, z0: -4.8, dz: 1.4 };
const slot = (r, c) => [RANK.x0 + c * RANK.dx, RANK.z0 + r * RANK.dz];
const NAMED = { '3,6': 'budi', '3,7': 'raka', '0,6': 'dimas', '5,1': 'bagas', '1,2': 'murid1', '2,3': 'murid2', '4,4': 'murid3' };

// ================= acts =================
const SPK = () => 0;
const talking = (id, t) => { const u = UN[id]; return t >= u.t0 && t <= u.t1; };
const angLerp = (a, b, k) => { let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * k; };
function person(c, t, x, z, ry, act = 'stand', o = {}) {
  // ---- motion state from the real displacement since the previous frame (seek-safe fallbacks for stills)
  let v = null, dist = 0; const H = c._h;
  if (H && t > H.t && t - H.t < 0.2) { const dx = x - H.x, dz = z - H.z; dist = Math.hypot(dx, dz); v = dist / (t - H.t); if (v > 7) { dist = 0; v = 0; } else if (dist > 1e-4 && v > 0.3) { const hd = Math.atan2(dx, dz); c._hd = c._hd === undefined ? hd : angLerp(c._hd, hd, 1 - Math.exp(-14 * (t - H.t))); } }
  if (!H || t - H.t >= 0.2 || t <= H.t) { if (!(H && t === H.t)) { v = null; c._hd = undefined; } }
  if (!H || t !== H.t) c._h = { t, x, z };
  if (c._wd === undefined) c._wd = x * 0.9 + z * 0.6 + c.phase * 2;
  c._wd += dist;
  if ((act === 'walk' || act === 'limp' || act === 'run') && v !== null && v > 0.3 && c._hd !== undefined) ry = c._hd;
  place(c, x, z, ry, o.y || 0); if (o.rz) { c.root.rotation.z = o.rz; c.root.updateMatrixWorld(true); } const ph = c.phase, s = Math.sin(t * 8 + ph); let mood = o.mood || 'calm';
  const walkClip = sp => { SR.clipAt(c, 'walk', t * sp + ph); const f = dirW(c, 0, 0, 1); SR.rotWorld(c.bone('LeftArm'), f, 0.45); SR.rotWorld(c.bone('RightArm'), f, -0.45); };
  switch (act) {
    case 'stand': idle(c, t); break;
    case 'siap': idle(c, t * 0.2); arm(c, 'Left', Lw(c, 0.2, 0.7, 0.0), dirW(c, 0.6, -0.3, -0.5)); arm(c, 'Right', Lw(c, -0.2, 0.7, 0.0), dirW(c, -0.6, -0.3, -0.5)); mood = o.mood || 'serious'; break;
    case 'hormat': idle(c, t * 0.2); arm(c, 'Right', Lw(c, -0.13, 1.36, 0.14), dirW(c, -1, 0.1, -0.3)); arm(c, 'Left', Lw(c, 0.2, 0.7, 0.0), dirW(c, 0.6, -0.3, -0.5)); mood = o.mood || 'serious'; break;
    case 'sway': { idle(c, t); const w = Math.sin(t * 1.2 + ph * 5); spine(c, 0.04 * w, 0.1 + 0.08 * Math.max(0, w)); hips(c, -0.03 * (1 + w) / 2); headTurn(c, 0.08 * w, 0.15); arm(c, 'Left', Lw(c, 0.2, 0.7, 0.0), dirW(c, 0.6, -0.3, -0.5)); arm(c, 'Right', Lw(c, -0.2, 0.7, 0.0), dirW(c, -0.6, -0.3, -0.5)); mood = o.mood || 'sleep'; } break;
    case 'fan': idle(c, t); arm(c, 'Right', Lw(c, -0.2, 1.1 + 0.06 * s, 0.35 + 0.05 * Math.cos(t * 9)), dirW(c, -0.7, -0.4, 0)); mood = 'sleep'; break;
    case 'point': idle(c, t); arm(c, 'Right', Lw(c, -0.16, 1.18, 0.82), dirW(c, -0.7, -0.5, 0)); mood = o.mood || 'proud'; break;
    case 'wave': idle(c, t); arm(c, 'Right', Lw(c, -0.32, 1.45 + 0.12 * s, 0.08), dirW(c, -0.8, 0, -0.2)); break;
    case 'run': {   // run cycle phase follows distance travelled (no foot sliding), airborne phase, knee lift, pumping arms
      if (v !== null && v < 0.25) { idle(c, t); mood = o.mood || 'calm'; break; }
      const p = (v === null ? (t * 1.7 + c.phase) : c._wd / 1.34) * Math.PI * 2, A = 0.42, Hh = 0.5;
      idle(c, 0); spine(c, 0.12 * Math.sin(p), 0.4); hips(c, 0.1 * Math.abs(Math.sin(p)) - 0.1, 0.1); headTurn(c, 0.05 * Math.sin(p), -0.12);
      for (const [side, sg, off] of [['Left', 1, 0], ['Right', -1, Math.PI]]) {
        const ph = p + off, fz = A * Math.sin(ph), fy = 0.04 + Hh * Math.max(0, Math.cos(ph)) ** 1.2;
        leg(c, side, Lw(c, sg * 0.1, fy, fz), dirW(c, 0, 0.3, 1));
        const aph = ph + Math.PI, hz = 0.45 * Math.sin(aph) + 0.2, hy = 1.0 + 0.22 * Math.sin(aph);
        arm(c, side, Lw(c, sg * 0.26, hy, hz), dirW(c, sg * 0.5, -0.3, -0.9));
      }
      mood = o.mood || 'wide'; } break;
    case 'walk': case 'limp': {   // walk cycle phase follows distance travelled
      if (v !== null && v < 0.2) { idle(c, t); mood = act === 'limp' ? 'sleep' : (o.mood || 'calm'); break; }
      const lim = act === 'limp', L = lim ? 1.0 : 1.2, A0 = L / 3.2, p = (v === null ? (t * 1.0 + c.phase) : c._wd / L) * Math.PI * 2;
      idle(c, 0); spine(c, 0.05 * Math.sin(p), lim ? 0.28 : 0.07); hips(c, -0.03 + 0.03 * Math.abs(Math.cos(p)), 0.02); headTurn(c, -0.04 * Math.sin(p), lim ? 0.35 : -0.02);
      for (const [side, sg, off] of [['Left', 1, 0], ['Right', -1, Math.PI]]) {
        const ph = p + off, bad = lim && sg < 0, A = bad ? A0 * 0.55 : A0, fz = A * Math.sin(ph), fy = 0.04 + (bad ? 0.07 : 0.15) * Math.max(0, Math.cos(ph)) ** 1.3;
        leg(c, side, Lw(c, sg * 0.1, fy, fz), dirW(c, 0, 0.3, 1));
        const aph = ph + Math.PI; arm(c, side, Lw(c, sg * 0.24, 0.8 + 0.03 * Math.sin(aph), 0.2 * Math.sin(aph) + 0.04), dirW(c, sg * 0.6, -0.3, -0.6));
      }
      mood = lim ? 'sleep' : (o.mood || 'calm'); } break;
    case 'faint': {   // wobble -> knees buckle -> roll over sideways and lie on the ground (k: 0..1)
      const k = o.k || 0, wob = Math.min(1, k / 0.35), buckle = ease(seg(k, 0.25, 0.5)), roll = ease(seg(k, 0.42, 0.92)), th = Math.PI / 2 * roll + 0.05 * Math.sin(roll * Math.PI) * Math.sin(k * 28) * (1 - roll * 0.3);
      c.root.rotation.z = -th; c.root.position.y = (o.y || 0) + 0.28 * Math.sin(th); c.root.updateMatrixWorld(true);
      idle(c, t * 0.3); spine(c, 0.12 * Math.sin(t * 3) * wob, 0.15 * wob + 0.2 * buckle); hips(c, -0.38 * buckle * (1 - roll), 0.04 * buckle); headTurn(c, 0.3 * Math.sin(t * 2.5) * wob, 0.2 * wob + 0.3 * buckle);
      for (const [side, sg] of [['Left', 1], ['Right', -1]]) { leg(c, side, Lw(c, sg * 0.12, 0.05, 0.05 + 0.12 * buckle), dirW(c, 0, 0.4, 1)); arm(c, side, Lw(c, sg * (0.3 + 0.1 * roll), 0.6 - 0.1 * buckle, 0.05 + 0.15 * (1 - roll)), dirW(c, sg * 0.6, -0.3, -0.3)); }
      mood = k < 0.5 ? 'palet' : 'sleep'; } break;
    case 'pant': idle(c, t); spine(c, 0, 0.55 + 0.05 * s); hips(c, -0.15, 0.06); arm(c, 'Left', Lw(c, 0.17, 0.62, 0.3), dirW(c, 0.5, -0.3, 0.3)); arm(c, 'Right', Lw(c, -0.17, 0.62, 0.3), dirW(c, -0.5, -0.3, 0.3)); headTurn(c, 0, -0.2); mood = 'palet'; break;
    case 'pat': idle(c, t); arm(c, 'Right', Lw(c, -0.12, 1.5, 0.02), dirW(c, -0.8, 0, -0.3)); headTurn(c, 0.3 * Math.sin(t * 5), -0.1); mood = 'wide'; break;
    case 'shout': idle(c, t); spine(c, 0, -0.12); arm(c, 'Right', Lw(c, -0.3, 1.0, 0.45), dirW(c, -0.7, -0.4, 0)); arm(c, 'Left', Lw(c, 0.3, 1.0, 0.45), dirW(c, 0.7, -0.4, 0)); mood = 'shout'; break;
    case 'count': idle(c, t); arm(c, 'Right', Lw(c, -0.18, 1.3, 0.5), dirW(c, -0.7, -0.4, 0)); arm(c, 'Left', Lw(c, 0.18, 0.95, 0.4), dirW(c, 0.6, -0.5, -0.2)); mood = o.mood || 'serious'; break;
    case 'pull': idle(c, t); spine(c, 0, -0.25); arm(c, 'Right', Lw(c, -0.16, 0.95, 0.6), dirW(c, -0.6, -0.6, 0)); arm(c, 'Left', Lw(c, 0.16, 0.95, 0.6), dirW(c, 0.6, -0.6, 0)); mood = 'serioust'; break;
    case 'shy': idle(c, t); arm(c, 'Right', Lw(c, -0.1, 1.2, 0.35), dirW(c, -0.8, -0.2, 0)); mood = 'sideeye'; break;
    case 'protest': idle(c, t); { const w = Math.sin(t * 7); arm(c, 'Right', Lw(c, -0.36, 1.25 + 0.06 * w, 0.2), dirW(c, -0.9, 0, 0)); arm(c, 'Left', Lw(c, 0.36, 1.25 - 0.06 * w, 0.2), dirW(c, 0.9, 0, 0)); spine(c, 0, -0.08); } mood = 'wide'; break;
    case 'whisper': idle(c, t); spine(c, 0, 0.1); arm(c, 'Right', Lw(c, -0.12, 1.2, 0.3), dirW(c, -0.8, -0.3, 0)); headTurn(c, o.hy || 0.5, 0); mood = 'talk'; break;
    case 'hold': idle(c, t); arm(c, 'Right', Lw(c, -0.2, 1.05, 0.55), dirW(c, -0.6, -0.6, 0)); arm(c, 'Left', Lw(c, 0.2, 1.05, 0.55), dirW(c, 0.6, -0.6, 0)); mood = o.mood || 'serious'; break;
    case 'arms': idle(c, t); arm(c, 'Right', Lw(c, -0.3, 1.5, 0.05), dirW(c, -0.8, 0, -0.2)); arm(c, 'Left', Lw(c, 0.3, 1.5, 0.05), dirW(c, 0.8, 0, -0.2)); mood = o.mood || 'proud'; break;
    case 'kneel': SR.clipAt(c, 'idle', ph); hips(c, -0.4, 0.1); spine(c, 0, 0.25); leg(c, 'Left', Lw(c, 0.14, 0.12, 0.45), dirW(c, 0, 0.4, 1)); leg(c, 'Right', Lw(c, -0.14, 0.05, -0.25), dirW(c, 0, 0.6, 0.2)); arm(c, 'Right', Lw(c, -0.2, 0.8, 0.5)); arm(c, 'Left', Lw(c, 0.2, 0.8, 0.45)); mood = o.mood || 'calm'; break;
    case 'sit': SR.clipAt(c, 'idle', ph * 3); hips(c, -0.38, -0.06); leg(c, 'Left', Lw(c, 0.14, 0.07, 0.5), dirW(c, 0, 0.5, 1)); leg(c, 'Right', Lw(c, -0.14, 0.07, 0.5), dirW(c, 0, 0.5, 1)); arm(c, 'Left', Lw(c, 0.2, 0.5, 0.3)); arm(c, 'Right', Lw(c, -0.2, 0.5, 0.3)); mood = o.mood || 'sleep'; break;
  }
  if (o.look) lookAtPt(c, o.look[0], o.look[1], o.look[2] ?? 1);
  if (o.talk) { const em = o.rest || mood; faceTalk(c, em === 'sleep' ? 'calm' : em, mouthLvl(t)); return c; }
  face(c, mood); return c;
}

// ================= world: gate =================
const MAT = { paving: '#bdb8aa', wall: '#ece4d0', roof: '#a8503a', grass: '#7aa956', asphalt: '#55565c' };
const SIGN = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#1f4e8c'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#fff'; g.font = '84px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SMA NEGERI 404', 512, 86); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const sunGlow = new THREE.Mesh(new THREE.CircleGeometry(5, 32), new THREE.MeshBasicMaterial({ color: '#fff7d6', transparent: true, opacity: 0.9, fog: false })); sunGlow.position.set(-26, 38, -60); scene.add(sunGlow); sunGlow.visible = false;
function tree(g, x, z, s = 1) { cy(g, 0.15 * s, 0.22 * s, 2.4 * s, '#5a3d2a', x, 1.2 * s, z, { ink: false }); for (const [dx, dy, dz, r] of [[0, 3.2, 0, 1.5], [0.9, 2.7, 0.3, 1.1], [-0.8, 2.8, -0.2, 1.2]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r * s, 14, 10), fm(['#4c8f45', '#5aa04f'][Math.abs(Math.round(x + z)) % 2])); m.position.set(x + dx * s, dy * s, z + dz * s); m.castShadow = true; g.add(m); } }
function building(g, cx, cz, w, ry = 0) {
  const b = new THREE.Group(); b.position.set(cx, 0, cz); b.rotation.y = ry; g.add(b);
  bx(b, w, 8.6, 7, MAT.wall, 0, 4.3, 0, { ink: false }); bx(b, w + 0.6, 0.5, 7.6, MAT.roof, 0, 8.8, 0, { ink: false }); bx(b, w, 0.25, 2.2, '#cfc7b2', 0, 4.4, -4.4, { ink: false });
  for (let f = 0; f < 2; f++) for (let i = 0; i < Math.floor(w / 3); i++) { bx(b, 1.5, 1.5, 0.1, '#2f4a68', -w / 2 + 2 + i * 3, 2.2 + f * 4.3, -3.55, { ink: false }); bx(b, 1.6, 0.1, 0.16, '#f7f3e8', -w / 2 + 2 + i * 3, 1.4 + f * 4.3, -3.6, { ink: false }); }
  bx(b, 2.2, 3.0, 0.12, '#5a3d2a', 0, 1.5, -3.55, { ink: false });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.4), new THREE.MeshBasicMaterial({ map: SIGN })); s.position.set(0, 7.3, -3.62); s.rotation.y = Math.PI; b.add(s);
}
function buildCampus(S, o = {}) {
  const sTex = (txt, bg, fg = '#fff', w = 1024, h = 160, fs = 84) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = fs + 'px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const plane = (p, w, h, tex, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m; };
  const tor = (p, Rr, r, col, x, y, z, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2, seg = 28) => { const m = new THREE.Mesh(new THREE.TorusGeometry(Rr, r, 6, seg, arc), fm(col)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; p.add(m); return m; };
  const ball = (p, x, y, z) => { const b = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), fm('#e8761e')); b.add(m); const k = new THREE.Mesh(m.geometry, HAIR_INK); k.scale.setScalar(1.08); m.add(k); tor(b, 0.17, 0.008, '#3a1d0c', 0, 0, 0, 0, 0, 0, 6.3, 16); tor(b, 0.17, 0.008, '#3a1d0c', 0, 0, 0, 0, Math.PI / 2, 0, 6.3, 16); b.position.set(x, y, z); p.add(b); return b; };
  const GR = '#8fbf6a';
  // ---------- ground
  bx(S, 500, 0.2, 500, GR, 0, -0.32, 0, { ink: false });
  bx(S, 66, 0.2, 56, MAT.paving, 0, -0.1, 2, { ink: false });            // courtyard
  for (let i = -8; i <= 8; i++) bx(S, 0.07, 0.01, 54, '#aca696', i * 4, 0.003, 2, { ink: false });
  for (let i = -6; i <= 6; i++) bx(S, 64, 0.01, 0.07, '#aca696', 0, 0.003, 2 + i * 4, { ink: false });
  // ---------- school building (3 floors)
  const FL = 3.6, NF = 3, H = FL * NF, rnd2 = n => rnd(n * 1.7 + 4);
  const roofGeo = (w, d, h) => { const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, h); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return g; };
  const CURT = ['#e8b4c4', '#b8d4e8', '#f2d98a', '#c6e2b0', '#d9c2ee'];
  function school(cx, cz, w, d, ry, o = {}) {
    const b = new THREE.Group(); b.position.set(cx, 0, cz); b.rotation.y = ry; S.add(b);
    bx(b, w, H, d, '#f1e8d4', 0, H / 2, 0, { ink: false });
    const fz = d / 2;                                                    // front face
    for (let f = 0; f < NF; f++) {
      const y0 = f * FL;
      bx(b, w + 0.5, 0.3, d + 3.8, '#d6cdb5', 0, y0 + 0.15, 1.9 - 0.0, { ink: false });
      bx(b, w + 0.5, 0.22, 0.5, '#c9bf9f', 0, y0 + FL - 0.1, fz + 1.7, { ink: false });         // beam
      bx(b, w, 0.35, 0.12, '#cfc5a8', 0, y0 + FL - 0.2, fz + 0.04, { ink: false });
      if (f > 0 || true) { bx(b, w + 0.4, 0.09, 0.09, '#8a6a4a', 0, y0 + 1.25, fz + 3.55, { ink: false }); bx(b, w + 0.4, 0.07, 0.07, '#8a6a4a', 0, y0 + 0.6, fz + 3.55, { ink: false }); for (let i = 0; i <= w / 0.9; i++) bx(b, 0.05, 0.95, 0.05, '#8a6a4a', -w / 2 + i * 0.9, y0 + 0.78, fz + 3.55, { ink: false }); }
      const nb = Math.floor(w / 4.3);
      for (let i = 0; i < nb; i++) {
        const x = -w / 2 + 2.15 + i * 4.3, seed = f * 31 + i + cx;
        bx(b, 1.15, 2.35, 0.14, i % 5 === 3 ? '#3f6e9a' : '#6b4a2a', x - 1.0, y0 + 1.5, fz + 0.08, { ink: false });
        bx(b, 1.9, 1.3, 0.12, '#f7f3e8', x + 0.95, y0 + 2.0, fz + 0.07, { ink: false }); bx(b, 1.7, 1.1, 0.14, '#5b8fb8', x + 0.95, y0 + 2.0, fz + 0.1, { ink: false });
        bx(b, 0.07, 1.1, 0.16, '#f7f3e8', x + 0.95, y0 + 2.0, fz + 0.11, { ink: false });
        if (rnd2(seed) > 0.4) bx(b, 0.62, 0.9, 0.18, CURT[Math.floor(rnd2(seed + 9) * CURT.length)], x + 0.95 - 0.55 * (rnd2(seed + 3) > 0.5 ? 1 : -1), y0 + 2.05, fz + 0.12, { ink: false });
        bx(b, 2.0, 0.12, 0.28, '#e9e2cc', x + 0.95, y0 + 1.38, fz + 0.18, { ink: false });
        if (rnd2(seed + 5) > 0.82) { bx(b, 0.9, 0.35, 0.3, '#e8ecef', x + 0.95, y0 + 3.0, fz + 0.2); }   // AC unit
        if (f > 0 && rnd2(seed + 6) > 0.7) { cy(b, 0.16, 0.12, 0.28, '#b8654a', x + 0.3, y0 + 0.75, fz + 3.3, { ink: false }); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), fm('#4aa04a')); lf.position.set(x + 0.3, y0 + 1.15, fz + 3.3); b.add(lf); }
      }
      for (let i = 0; i <= nb; i++) cy(b, 0.26, 0.26, FL, '#efe6d0', -w / 2 + i * 4.3, y0 + FL / 2, fz + 3.5);
    }
    // roof
    const rm = new THREE.Mesh(roofGeo(w + 1.2, d + 6.2, 2.6), fm('#b4533a')); rm.position.set(0, H + 0.15, 1.9); rm.castShadow = true; b.add(rm);
    bx(b, w + 1.2, 0.32, d + 6.4, '#9a4630', 0, H + 0.0, 1.9, { ink: false }); bx(b, w + 1.2, 0.18, 0.5, '#8a3d28', 0, H + 2.75, 1.9, { ink: false });
    if (o.tank) { cy(b, 1.1, 1.1, 1.8, '#c7ccd4', o.tank, H + 3.5, -0.5, { seg: 18 }); for (const sx of [-0.6, 0.6]) bx(b, 0.12, 1, 0.12, '#555', o.tank + sx, H + 2.7, -0.5, { ink: false }); }
    if (o.porch) {
      const pw = 14, pz = fz + 3.8;
      bx(b, pw, H + 1.2, 4.2, '#efe3c6', 0, (H + 1.2) / 2, pz - 0.2, { ink: false });
      const prm = new THREE.Mesh(roofGeo(pw + 1.4, 6.0, 2.6), fm('#b4533a')); prm.position.set(0, H + 1.2, pz - 0.2); prm.castShadow = true; b.add(prm); bx(b, pw + 1.4, 0.3, 6.0, '#9a4630', 0, H + 1.1, pz - 0.2, { ink: false });
      plane(b, 11, 1.7, sTex('SMA NEGERI 404', '#1f4e8c', '#fff', 1100, 170, 96), 0, H - 1.3, pz + 1.92);
      plane(b, 6, 1.0, sTex('SELAMAT DATANG DI SEKOLAH KAMI', '#f2c230', '#222', 1200, 160, 70), 0, 4.7, pz + 1.93);
      const cl = new THREE.Mesh(new THREE.CircleGeometry(0.85, 28), new THREE.MeshBasicMaterial({ color: '#fbfbf5' })); cl.position.set(0, H + 0.8, pz + 1.93); b.add(cl); tor(b, 0.85, 0.07, '#2a2a30', 0, H + 0.8, pz + 1.94); bx(b, 0.06, 0.55, 0.04, '#222', 0, H + 0.95, pz + 1.97, { ink: false }); bx(b, 0.4, 0.06, 0.04, '#222', 0.18, H + 0.8, pz + 1.97, { ink: false });
      bx(b, 4.4, 3.0, 0.2, '#5a3d2a', 0, 1.8, pz + 1.95, { ink: false }); bx(b, 0.08, 2.8, 0.22, '#e0c88a', 0, 1.8, pz + 1.97, { ink: false });
      for (const sx of [-1, 1]) cy(b, 0.45, 0.45, H - 0.4, '#f3ead2', sx * 6.2, (H - 0.4) / 2, pz + 2.3);
      for (let i = 0; i < 4; i++) bx(b, 9 - i * 0.4, 0.2, 1.0, '#cfc7b2', 0, 0.1 + i * 0.1, pz + 2.6 + (3 - i) * 0.9, { ink: false });
      bx(b, 15, 0.25, 4.4, '#d6cdb5', 0, 3.25, pz + 2.6, { ink: false });
    }
    return b;
  }
  school(0, -30, 86, 10, 0, { porch: true, tank: 20 });
  school(-38, -5, 40, 10, Math.PI / 2, { tank: -8 });
  school(38, -5, 40, 10, -Math.PI / 2, { tank: 6 });
  // ---------- fence + gate at front
  if (!o.noFence) {
  for (const sx of [-1, 1]) { bx(S, 26, 1.1, 0.4, '#ece4d0', sx * 21, 0.55, 32, { ink: false }); for (let i = 0; i < 32; i++) cy(S, 0.03, 0.03, 1.2, '#2a2a30', sx * (8.4 + i * 0.8), 1.7, 32, { ink: false }); bx(S, 26, 0.09, 0.09, '#2a2a30', sx * 21, 2.3, 32, { ink: false }); bx(S, 26, 0.09, 0.09, '#2a2a30', sx * 21, 1.3, 32, { ink: false }); }
  for (const x of [-7.4, 7.4]) { bx(S, 0.8, 3.4, 0.8, '#ece4d0', x, 1.7, 32, { ink: false }); bx(S, 1.0, 0.2, 1.0, '#cfc7b2', x, 3.5, 32, { ink: false }); const gb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), fm('#d4b24c')); gb.position.set(x, 3.85, 32); S.add(gb); }
  bx(S, 14.8, 1.5, 0.5, '#1f4e8c', 0, 4.3, 32, { ink: true }); plane(S, 13.6, 1.3, sTex('SMA NEGERI 404', '#1f4e8c', '#fff', 1300, 150, 90), 0, 4.3, 32.28);
  }
  let FP = { x: -12, z: -8 }, waveFlag = () => {};
  if (!o.noFlag) {
  FP = { x: -12, z: -8 }; bx(S, 3, 0.35, 3, '#d6cdb5', FP.x, 0.18, FP.z); cy(S, 0.09, 0.13, 11.2, '#d9dde4', FP.x, 5.9, FP.z, { ink: true }); const fb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), fm('#d4b24c')); fb.position.set(FP.x, 11.6, FP.z); S.add(fb);
  const sFlagGeo = new THREE.PlaneGeometry(3.0, 2.0, 16, 6), sFlag = new THREE.Mesh(sFlagGeo, new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide })); S.add(sFlag); const sFlagBase = sFlagGeo.attributes.position.array.slice();
  waveFlag = t => { sFlag.position.set(FP.x + 1.6, 10.4, FP.z); const a = sFlagGeo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = sFlagBase[i] + 1.5; a[i + 2] = Math.sin(x * 2.2 - t * 5) * 0.14 * x + Math.sin(x * 4 - t * 8 + sFlagBase[i + 1]) * 0.04 * x; a[i + 1] = sFlagBase[i + 1] - 0.03 * x * x * 0.2; } sFlagGeo.attributes.position.needsUpdate = true; };
  tor(S, 2.6, 0.12, '#cfc7b2', FP.x, 0.2, FP.z, Math.PI / 2, 0, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; const fl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), fm(['#e04a5a', '#f2c230', '#fff'][i % 3])); fl.position.set(FP.x + Math.cos(a) * 2.2, 0.3, FP.z + Math.sin(a) * 2.2); S.add(fl); }
  // upacara markings + podium
  bx(S, 14, 0.01, 0.12, '#e9e5d6', -12, 0.008, 8, { ink: false }); bx(S, 14, 0.01, 0.12, '#e9e5d6', -12, 0.008, -2, { ink: false }); bx(S, 0.12, 0.01, 10, '#e9e5d6', -19, 0.008, 3, { ink: false }); bx(S, 0.12, 0.01, 10, '#e9e5d6', -5, 0.008, 3, { ink: false });
  bx(S, 6, 0.5, 3, '#8c8574', -6, 0.25, -18, { ink: false }); bx(S, 1.2, 1.0, 0.7, '#6b4a2a', -6, 1.0, -18.2);
  }
  // ---------- basketball court
  const CC = o.court || { x: 18, z: 4 };
  bx(S, 28.6, 0.04, 17.2, '#c0553b', CC.x, 0.02, CC.z, { ink: false }); bx(S, 26, 0.045, 14.6, '#3b7bb5', CC.x, 0.03, CC.z, { ink: false });
  const ln = (w, d, x, z) => bx(S, w, 0.05, d, '#f4f4f0', x, 0.035, z, { ink: false });
  ln(26, 0.1, CC.x, CC.z - 7.3); ln(26, 0.1, CC.x, CC.z + 7.3); ln(0.1, 14.6, CC.x - 13, CC.z); ln(0.1, 14.6, CC.x + 13, CC.z); ln(0.1, 14.6, CC.x, CC.z);
  tor(S, 1.8, 0.05, '#f4f4f0', CC.x, 0.06, CC.z, Math.PI / 2);
  for (const sd of [-1, 1]) {
    const bxx = CC.x + sd * 13; ln(5.8, 0.1, bxx - sd * 2.9, CC.z - 2.45); ln(5.8, 0.1, bxx - sd * 2.9, CC.z + 2.45); ln(0.1, 4.9, bxx - sd * 5.8, CC.z);
    tor(S, 1.8, 0.05, '#f4f4f0', bxx - sd * 5.8, 0.06, CC.z, Math.PI / 2, 0, 0, Math.PI);
    tor(S, 6.75, 0.05, '#f4f4f0', bxx - sd * 1.6, 0.06, CC.z, Math.PI / 2, 0, sd > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 48);
    const px = bxx + sd * 2.2; cy(S, 0.1, 0.12, 3.6, '#46505e', px, 1.8, CC.z); bx(S, 0.5, 0.5, 0.5, '#e0a82a', px, 0.25, CC.z, { ink: false });
    bx(S, Math.abs(px - (bxx + sd * 0.45)) + 0.2, 0.12, 0.12, '#46505e', (px + bxx + sd * 0.45) / 2, 3.6, CC.z, { ink: false });
    bx(S, 0.1, 1.1, 1.9, '#f2f4f6', bxx + sd * 0.45, 3.45, CC.z); bx(S, 0.12, 0.45, 0.7, '#e8761e', bxx + sd * 0.4, 3.3, CC.z, { ink: false });
    tor(S, 0.23, 0.025, '#ee6a1b', bxx + sd * 0.8, 3.1, CC.z, Math.PI / 2);
    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.13, 0.42, 10, 3, true), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true })); net.position.set(bxx + sd * 0.8, 2.88, CC.z); S.add(net);
  }
  // ---------- kantin
  const KT = new THREE.Group(); KT.position.set(24, 0, 22); S.add(KT);
  bx(KT, 12, 3.2, 5, '#f0d9a8', 0, 1.6, 0, { ink: false }); bx(KT, 13.6, 0.3, 7.2, '#b4533a', 0, 3.4, 1.0, { ink: false });
  const kr = new THREE.Mesh(roofGeo(13.6, 7.2, 1.2), fm('#b4533a')); kr.position.set(0, 3.5, 1.0); KT.add(kr);
  bx(KT, 7, 1.1, 0.2, '#c0392b', 0, 4.3, 0.2, { ink: true }); plane(KT, 6.6, 0.9, sTex('KANTIN BU ENDANG', '#c0392b', '#fff', 1100, 140, 76), 0, 4.3, 0.32);
  bx(KT, 10, 1.0, 0.1, '#7a5230', 0, 0.9, 2.55, { ink: false }); bx(KT, 10, 0.1, 1.1, '#8a6a4a', 0, 1.45, 3.0, { ink: false });
  for (let i = 0; i < 4; i++) bx(KT, 1.6, 0.9, 0.1, ['#e04a5a', '#f2c230', '#4aa3b8', '#8a63c8'][i], -3.6 + i * 2.4, 2.4, 2.6, { ink: false });
  for (const [x, z] of [[-3, 7.5], [3, 7.5], [-8, 6], [8, 6.5]]) { bx(KT, 2.0, 0.12, 1.1, '#9a7b52', x, 0.85, z); bx(KT, 0.12, 0.85, 0.12, '#5a3d2a', x - 0.8, 0.42, z - 0.4, { ink: false }); bx(KT, 0.12, 0.85, 0.12, '#5a3d2a', x + 0.8, 0.42, z + 0.4, { ink: false }); bx(KT, 2.0, 0.1, 0.35, '#8a6a4a', x, 0.5, z + 1.0); bx(KT, 2.0, 0.1, 0.35, '#8a6a4a', x, 0.5, z - 1.0); }
  // ---------- trees, bushes, flowers, bikes
  for (const [x, z, s] of [[-30, 22, 1.7], [-18, 22, 1.5], [-42, 30, 1.8], [44, 28, 1.7], [-56, -8, 2.0], [56, -10, 2.1], [-50, 24, 1.8], [-60, -30, 2.2], [60, -34, 2.2], [-26, -22, 1.3], [26, -22, 1.4], [-22, 36, 1.4], [22, 36, 1.4], [-46, 8, 1.7], [48, 10, 1.8]]) tree(S, x, z, s);
  for (const [x, z] of [[-12, 28.5], [12, 28.5], [-30, 28.4], [30, 28.4]]) { const bs = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), fm('#4c8f45')); bs.position.set(x, 0.7, z); bs.scale.set(1.8, 1, 1); bs.castShadow = true; S.add(bs); }
  for (let i = 0; i < 26; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 5), fm(['#e04a5a', '#f2c230', '#fff', '#e07aa0'][i % 4])); fl.position.set(-31 + i * 2.4, 0.95, 28.3 + (i % 2) * 0.3); S.add(fl); }
  const bike = (x, z, ry, col) => { const m = new THREE.Group(); S.add(m); m.position.set(x, 0, z); m.rotation.y = ry; cy(m, 0.3, 0.3, 0.12, '#17141a', 0, 0.3, 0.7, { rz: Math.PI / 2, ink: false }); cy(m, 0.3, 0.3, 0.12, '#17141a', 0, 0.3, -0.7, { rz: Math.PI / 2, ink: false }); bx(m, 0.4, 0.5, 1.4, col, 0, 0.7, 0); bx(m, 0.35, 0.12, 0.5, '#222', 0, 1.0, -0.1, { ink: false }); };
  [[-22, 20.5, '#c0392b'], [-20.2, 20.7, '#2c3e50'], [-18.4, 20.4, '#d98a1f'], [-16.6, 20.8, '#2e7d4f'], [-14.8, 20.5, '#5b3b8c']].forEach(([x, z, c], i) => bike(x, z, 1.5 + 0.1 * (i % 2), c));
  // ---------- birds + clouds
  const birds = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(); const wing = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.35), new THREE.MeshBasicMaterial({ color: '#2a2e36', side: THREE.DoubleSide })); return m; }; const w1 = wing(), w2 = wing(); w1.position.x = -0.45; w2.position.x = 0.45; g.add(w1, w2); g.userData = { w1, w2, i }; S.add(g); birds.push(g); }
  const clouds = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(5 + (k % 3) * 2, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); m.position.set(k * 6 - 12, (k % 2) * 2, 0); m.scale.y = 0.55; g.add(m); } g.position.set(-90 + i * 40, 62 + (i % 3) * 8, -120 - (i % 2) * 40); S.add(g); clouds.push(g); }
  const sunG = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#fff7d6', fog: false })); sunG.position.set(-80, 120, -200); S.add(sunG);
  // ---------- city backdrop: roads, houses, shops, towers, cars (cheap geometry, only what the camera sees)
  const ASPH = '#4d4f56', SIDEW = '#bdb8aa';
  bx(S, 400, 0.12, 6, SIDEW, 0, -0.05, 35, { ink: false });                        // pavement in front of the fence
  bx(S, 400, 0.14, 13, ASPH, 0, -0.04, 45, { ink: false }); bx(S, 400, 0.12, 4, SIDEW, 0, -0.05, 54, { ink: false });   // front road
  for (let i = -24; i <= 24; i++) bx(S, 2.6, 0.02, 0.22, '#ece7d4', i * 8, 0.04, 45, { ink: false });
  bx(S, 14, 0.14, 400, ASPH, 66, -0.04, 0, { ink: false }); bx(S, 4, 0.12, 400, SIDEW, 57, -0.05, 0, { ink: false }); bx(S, 4, 0.12, 400, SIDEW, 75, -0.05, 0, { ink: false });  // side roads
  bx(S, 14, 0.14, 400, ASPH, -66, -0.04, 0, { ink: false }); bx(S, 4, 0.12, 400, SIDEW, -57, -0.05, 0, { ink: false }); bx(S, 4, 0.12, 400, SIDEW, -75, -0.05, 0, { ink: false });
  for (let i = -24; i <= 24; i++) { bx(S, 0.22, 0.02, 2.6, '#ece7d4', 66, 0.04, i * 8, { ink: false }); bx(S, 0.22, 0.02, 2.6, '#ece7d4', -66, 0.04, i * 8, { ink: false }); }
  for (let i = 0; i < 7; i++) bx(S, 0.5, 0.03, 12, '#ece7d4', -3.3 + i * 1.1, 0.05, 45, { ink: false });
  const winTex = (base, lit) => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 256); for (let r = 0; r < 16; r++) for (let q = 0; q < 6; q++) { g.fillStyle = rnd(r * 7 + q * 3 + lit) > 0.86 ? '#f6dc8e' : (rnd(r + q * 11) > 0.5 ? '#3d5f80' : '#4a6d8c'); g.fillRect(8 + q * 20, 6 + r * 15.5, 14, 10); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const TEX = [winTex('#d9dee4', 1), winTex('#e4dccd', 2), winTex('#cfd8d2', 3), winTex('#d6d2e2', 4)];
  const tower = (x, z, w, d, h, k) => {
    const t1 = TEX[k % 4].clone(); t1.needsUpdate = true; t1.repeat.set(Math.max(1, Math.round(w / 12)), Math.max(1, Math.round(h / 24)));
    const t2 = TEX[(k + 1) % 4].clone(); t2.needsUpdate = true; t2.repeat.set(Math.max(1, Math.round(d / 12)), Math.max(1, Math.round(h / 24)));
    const mf = new THREE.MeshLambertMaterial({ map: t1 }), ms = new THREE.MeshLambertMaterial({ map: t2, color: '#c8c8d0' }), mt = new THREE.MeshLambertMaterial({ color: '#b0b0b8' });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [ms, ms, mt, mt, mf, mf]); m.position.set(x, h / 2, z); m.castShadow = true; S.add(m);
    bx(S, w * 0.5, 2.2, d * 0.5, '#8a8f99', x, h + 1.1, z, { ink: false }); cy(S, 0.15, 0.15, 7 + (k % 3) * 3, '#55585f', x + w * 0.2, h + 5, z, { ink: false });
  };
  const TW = [];
  for (let i = 0; i < 20; i++) TW.push([-150 + i * 15.5 + (i % 3) * 3, -95 - (i * 37 % 60), 12 + (i * 13 % 10), 12 + (i * 7 % 9), 32 + (i * 29 % 58)]);          // behind the school
  for (let i = 0; i < 9; i++) { TW.push([-135 - (i % 2) * 18, -80 + i * 22, 14, 14, 26 + (i * 17 % 44)]); TW.push([135 + (i % 2) * 18, -80 + i * 22, 14, 14, 30 + (i * 23 % 50)]); }
  for (let i = 0; i < 16; i++) TW.push([-130 + i * 17, 150 + (i * 11 % 40), 13, 13, 30 + (i * 31 % 60)]);   // beyond the front road
  TW.forEach(([x, z, w, d, h], k) => tower(x, z, w, d, h, k));
  const PAST = ['#f0e0c0', '#e8c4b0', '#c8dcc4', '#d2d8ee', '#f2d98a', '#e6b8c4', '#cfd0c8'], ROOFS = ['#a8503a', '#7a5a4a', '#8a8f99', '#b4533a'];
  const house = (x, z, ry, k) => { const w = 8 + (k * 5 % 5), d = 7 + (k * 3 % 4), h = 3.2 + (k % 3 === 0 ? 3.4 : 0), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
    bx(g, w, h, d, PAST[k % PAST.length], 0, h / 2, 0, { ink: false }); const rm = new THREE.Mesh(roofGeo(w + 1, d + 1.4, 2.2), fm(ROOFS[k % ROOFS.length])); rm.position.set(0, h, 0); rm.castShadow = true; g.add(rm);
    bx(g, 1.1, 2.1, 0.12, '#6b4a2a', -w * 0.25, 1.05, d / 2 + 0.04, { ink: false }); bx(g, 1.6, 1.1, 0.12, '#5b8fb8', w * 0.18, 1.7, d / 2 + 0.04, { ink: false }); bx(g, 1.9, 0.12, 0.3, '#f4f0e4', w * 0.18, 1.1, d / 2 + 0.12, { ink: false });
    if (h > 5) bx(g, 1.6, 1.1, 0.12, '#5b8fb8', w * 0.18, 4.6, d / 2 + 0.04, { ink: false }); bx(g, w + 0.2, 0.25, 1.4, '#cfc7b2', 0, 0.12, d / 2 + 0.8, { ink: false });
    if (k % 4 === 1) { cy(g, 0.12, 0.12, 2.0, '#6b4a2a', w / 2 - 0.5, 1, d / 2 + 1.2, { ink: false }); const tp = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), fm('#4c8f45')); tp.position.set(w / 2 - 0.5, 2.5, d / 2 + 1.2); g.add(tp); } };
  const ruko = (x, z, ry, k) => { const w = 12 + (k % 3) * 3, h = 7.6, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g); const d = 8;
    bx(g, w, h, d, PAST[(k + 2) % PAST.length], 0, h / 2, 0, { ink: false }); bx(g, w + 0.4, 0.4, d + 0.4, '#8a8f99', 0, h + 0.2, 0, { ink: false });
    for (let i = 0; i < Math.floor(w / 4); i++) { const sx = -w / 2 + 2 + i * 4; bx(g, 3.0, 2.8, 0.14, '#8a9096', sx, 1.5, d / 2 + 0.05, { ink: false }); bx(g, 2.4, 1.5, 0.12, '#5b8fb8', sx, 5.0, d / 2 + 0.05, { ink: false }); bx(g, 2.8, 0.12, 0.5, '#f4f0e4', sx, 4.2, d / 2 + 0.2, { ink: false }); }
    bx(g, w - 1, 1.0, 0.2, ['#c0392b', '#2c7fb8', '#2e8b57', '#d98a1f'][k % 4], 0, 3.4, d / 2 + 0.2, { ink: false }); };
  const HZ = []; for (let i = 0; i < 26; i++) HZ.push([-118 + i * 9.4 + ((i * 7) % 3), 66 + ((i * 5) % 3) * 2, Math.PI, i]);                         // across the front road
  for (let i = 0; i < 16; i++) { HZ.push([90 + ((i * 3) % 3) * 2, -100 + i * 13, -Math.PI / 2, i + 30]); HZ.push([-90 - ((i * 3) % 3) * 2, -100 + i * 13, Math.PI / 2, i + 50]); }
  for (let i = 0; i < 14; i++) HZ.push([-110 + i * 16, -58 - ((i * 5) % 3) * 3, 0, i + 70]);
  HZ.forEach(([x, z, ry, k]) => (k % 3 === 0 ? ruko : house)(x, z, ry, k));
  for (let i = 0; i < 10; i++) for (const sx of [-1, 1]) { const g = new THREE.Group(); g.position.set(sx * 59.6, 0, -140 + i * 30); S.add(g); cy(g, 0.07, 0.09, 6, '#4a4f58', 0, 3, 0, { ink: false }); bx(g, 1.3, 0.12, 0.12, '#4a4f58', sx * -0.6, 6, 0, { ink: false }); bx(g, 0.5, 0.15, 0.3, '#fff3b0', sx * -1.2, 5.9, 0, { ink: false }); }
  for (let i = 0; i < 14; i++) { const g = new THREE.Group(); g.position.set(-120 + i * 18, 0, 53); S.add(g); cy(g, 0.07, 0.09, 6, '#4a4f58', 0, 3, 0, { ink: false }); bx(g, 0.12, 0.12, 1.3, '#4a4f58', 0, 6, -0.6, { ink: false }); bx(g, 0.3, 0.15, 0.5, '#fff3b0', 0, 5.9, -1.2, { ink: false }); }
  const CARC = ['#c0392b', '#2c7fb8', '#e9e9e4', '#2e8b57', '#f2c230', '#34383f', '#8a63c8'];
  const mkCar = (k) => { const g = new THREE.Group(); S.add(g); const col = CARC[k % CARC.length], big = k % 5 === 4; bx(g, 1.9, 0.8, big ? 6.4 : 4.2, col, 0, 0.7, 0); bx(g, 1.7, 0.7, big ? 3.0 : 2.2, big ? col : '#9fc4e0', 0, 1.35, big ? -1.4 : -0.2); for (const [wx, wz] of [[-0.95, 1.3], [0.95, 1.3], [-0.95, -1.3], [0.95, -1.3]]) cy(g, 0.36, 0.36, 0.25, '#1b1b20', wx, 0.36, wz * (big ? 1.5 : 1), { rz: Math.PI / 2, ink: false }); return g; };
  const CARS = []; for (let i = 0; i < 9; i++) CARS.push({ g: mkCar(i), axis: 'x', lane: i % 2 ? 48.2 : 42.2, dir: i % 2 ? -1 : 1, off: i * 31, v: 7 + (i % 3) * 2 });
  for (let i = 0; i < 8; i++) CARS.push({ g: mkCar(i + 3), axis: 'z', lane: i % 2 ? 62.8 : 69.2, dir: i % 2 ? -1 : 1, off: i * 37, v: 7 + (i % 3) * 2 });
  for (let i = 0; i < 5; i++) CARS.push({ g: mkCar(i + 6), axis: 'z', lane: i % 2 ? -62.8 : -69.2, dir: i % 2 ? -1 : 1, off: i * 51, v: 8 });
  if (o.noFrontCars) for (let i = CARS.length - 1; i >= 0; i--) if (CARS[i].axis === 'x') { CARS[i].g.visible = false; CARS.splice(i, 1); }
  const tick = t => {
    CARS.forEach(({ g, axis, lane, dir, off, v }) => { const p = ((off + t * v * dir) % 260 + 260) % 260 - 130; if (axis === 'x') { g.position.set(p, 0, lane); g.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; } else { g.position.set(lane, 0, p); g.rotation.y = dir > 0 ? 0 : Math.PI; } });
    birds.forEach((b, i) => { const a = t * 0.35 + i * 0.9; b.position.set(-28 + 16 * Math.cos(a) + i * 6, 26 + 2 * Math.sin(a * 2 + i) + (i % 3) * 2.5, -4 + 18 * Math.sin(a)); b.rotation.y = -a + Math.PI / 2; const f = Math.sin(t * 9 + i * 1.3) * 0.7; b.userData.w1.rotation.z = f; b.userData.w2.rotation.z = -f; b.userData.w1.position.y = 0.2 * f; b.userData.w2.position.y = 0.2 * f; });
    clouds.forEach((c, i) => { c.position.x = ((-90 + i * 40 + t * 1.2 + 120) % 240) - 120; });
  };
  return { sTex, plane, tor, ball, FL, FP, waveFlag, CC, tick, S };
}
const JG = new THREE.Group(), JF = new THREE.Group();
// gate
const gate = G.gate; const GW = { postX: 4.5 };
bx(JG, 90, 0.2, 90, MAT.paving, 0, -0.1, -40, { ink: false }); bx(JG, 90, 0.21, 30, MAT.asphalt, 0, -0.095, 20, { ink: false }); bx(JG, 90, 0.22, 3, '#a9a493', 0, -0.09, 7, { ink: false });
for (let i = 0; i < 16; i++) bx(JG, 2.4, 0.02, 0.2, '#e9e5d6', -30 + i * 4, 0.01, 20, { ink: false });
for (const sx of [-1, 1]) { bx(gate, 16, 1.1, 0.4, MAT.wall, sx * 13.25, 0.55, 0, { ink: false }); for (let i = 0; i < 20; i++) cy(gate, 0.03, 0.03, 1.2, '#2a2a30', sx * (5.4 + i * 0.8), 1.7, 0, { ink: false }); bx(gate, 16, 0.1, 0.1, '#2a2a30', sx * 13.25, 2.3, 0, { ink: false }); }
for (const x of [-4.75 + 0.0, 4.5]) { bx(gate, 0.6, 3.4, 0.6, MAT.wall, x, 1.7, 0, { ink: false }); bx(gate, 0.8, 0.2, 0.8, '#cfc7b2', x, 3.5, 0, { ink: false }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), fm('#d4b24c')); b.position.set(x, 3.8, 0); gate.add(b); }
const gateLeaf = new THREE.Group(); gate.add(gateLeaf); bx(gateLeaf, 8.4, 0.12, 0.1, '#2a2a30', 0, 0.35, 0.0, { ink: false }); bx(gateLeaf, 8.4, 0.12, 0.1, '#2a2a30', 0, 2.2, 0, { ink: false }); bx(gateLeaf, 8.4, 0.1, 0.1, '#2a2a30', 0, 1.3, 0, { ink: false }); for (let i = 0; i < 22; i++) cy(gateLeaf, 0.035, 0.035, 2.1, '#2a2a30', -4.1 + i * 0.39, 1.3, 0, { ink: false });
for (let i = 0; i < 6; i++) bx(gateLeaf, 0.07, 1.9, 0.12, '#2b6a44', -4.1 + i * 1.6, 1.25, 0.04, { ink: false });
building(JG, 0, -26, 40, Math.PI); building(JG, -34, -20, 22, Math.PI * 1.1);
const booth = new THREE.Group(); gate.add(booth); booth.position.set(-6.2, 0, -1.6); bx(booth, 2.2, 2.4, 2.0, '#d8cfb6', 0, 1.2, 0); bx(booth, 2.6, 0.2, 2.4, '#a8503a', 0, 2.5, 0, { ink: false }); bx(booth, 1.2, 0.8, 0.1, '#35506e', 0, 1.5, 1.05, { ink: false });
for (const [x, z, s] of [[-13, 6, 1.2], [14, 8, 1.3], [-20, -8, 1.2], [20, -12, 1.3], [-9, 15, 1], [10, 17, 1.1]]) tree(JG, x, z, s);
for (const [x, z, col] of [[-6.5, 8.4, '#c0392b'], [-8.2, 8.6, '#2c3e50']]) { const m = new THREE.Group(); JG.add(m); m.position.set(x, 0, z); m.rotation.y = 1.45; cy(m, 0.3, 0.3, 0.12, '#17141a', 0, 0.3, 0.7, { rz: Math.PI / 2, ink: false }); cy(m, 0.3, 0.3, 0.12, '#17141a', 0, 0.3, -0.7, { rz: Math.PI / 2, ink: false }); bx(m, 0.4, 0.5, 1.4, col, 0, 0.7, 0); bx(m, 0.35, 0.12, 0.5, '#222', 0, 1.0, -0.1, { ink: false }); }
// field
const field = G.field;
bx(field, 120, 0.2, 120, MAT.paving, 0, -0.1, 0, { ink: false });
for (let i = -6; i <= 6; i++) bx(field, 0.08, 0.01, 110, '#aaa496', i * 4, 0.003, 0, { ink: false });
for (let i = -6; i <= 6; i++) bx(field, 110, 0.01, 0.08, '#aaa496', 0, 0.003, i * 4, { ink: false });
bx(field, 120, 0.22, 14, MAT.grass, 0, -0.09, -26, { ink: false }); bx(field, 14, 0.22, 90, MAT.grass, -22, -0.09, 0, { ink: false }); bx(field, 14, 0.22, 90, MAT.grass, 22, -0.09, 0, { ink: false });
building(field, 0, 30, 44, 0); building(field, -30, 22, 20, Math.PI / 2 * 0.2);
for (const [x, z, s] of [[-14, 6, 1.4], [14, 5, 1.5], [-16, -10, 1.3], [17, -9, 1.5], [-12, 20, 1.2], [13, 19, 1.3], [-22, -18, 1.4], [22, -22, 1.5]]) tree(field, x, z, s);
// pole + flag
const POLE = { x: -6.5, z: -9.0 }; cy(field, 0.07, 0.1, 9.4, '#d9dde4', POLE.x, 4.7, POLE.z, { ink: false }); const pb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), fm('#d4b24c')); pb.position.set(POLE.x, 9.5, POLE.z); field.add(pb); bx(field, 1.6, 0.3, 1.6, '#cfc7b2', POLE.x, 0.15, POLE.z, { ink: false });
const flagTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#e02424'; g.fillRect(0, 0, 64, 32); g.fillStyle = '#fafafa'; g.fillRect(0, 32, 64, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t; })();
const flagGeo = new THREE.PlaneGeometry(2.4, 1.6, 14, 6); const flagMesh = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide })); field.add(flagMesh);
const flagBase = flagGeo.attributes.position.array.slice();
function flagAt(y, t) { flagMesh.position.set(POLE.x + 1.25, y, POLE.z); const a = flagGeo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = flagBase[i] + 1.2; const w = Math.sin(x * 2.4 - t * 6) * 0.1 * x + Math.sin(x * 4 - t * 9 + flagBase[i + 1]) * 0.03 * x; a[i + 2] = w; a[i + 1] = flagBase[i + 1] - 0.03 * x * x * 0.2; } flagGeo.attributes.position.needsUpdate = true; }
// podium
const POD = { x: 0.8, z: -10.5 }; bx(field, 6, 0.5, 3, '#8c8574', POD.x, 0.25, POD.z); bx(field, 1.2, 1.0, 0.7, '#6b4a2a', POD.x, 1.0, POD.z - 0.2); bx(field, 5, 0.1, 0.1, '#c0262d', POD.x, 2.6, POD.z - 1.5, { ink: false }); cy(field, 0.02, 0.02, 0.5, '#222', POD.x, 1.65, POD.z - 0.3, { ink: false });

// ---- new campus (SMA Negeri 404): one in the gate world (fence line = gate at z=0), one in the field world
const CAMP_G = (() => { const g = new THREE.Group(); g.position.z = -32; gate.add(g); const c = buildCampus(g, { noFence: true, noFlag: true, noFrontCars: true, court: { x: 18, z: 4 } });
  for (const sx of [-1, 1]) { bx(gate, 40, 1.1, 0.4, MAT.wall, sx * 41.25, 0.55, 0, { ink: false }); for (let i = 0; i < 50; i++) cy(gate, 0.03, 0.03, 1.2, '#2a2a30', sx * (21.6 + i * 0.8), 1.7, 0, { ink: false }); bx(gate, 40, 0.1, 0.1, '#2a2a30', sx * 41.25, 2.3, 0, { ink: false }); }
  return c; })();
const CAMP_F = buildCampus(field, { noFlag: true, court: { x: 0, z: 17 } });
for (let i = 0; i < 4; i++) bx(field, 0.5, 2, 0.1, '#e8e0cc', POD.x - 2.4 + i * 1.6, 1.5, POD.z - 1.5, { ink: false });
// props that move
const bag = new THREE.Group(); bx(bag, 0.42, 0.55, 0.22, '#2c5fa8', 0, 0, 0); bx(bag, 0.34, 0.2, 0.06, '#1e4378', 0, -0.12, 0.13, { ink: false }); scene.add(bag); bag.visible = false;
const paper = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.2, 0); sh.lineTo(0.2, 0); sh.lineTo(0.17, 0.08); sh.lineTo(0.0, 0.2); sh.lineTo(-0.17, 0.08); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: false }); g.translate(0, 0, -0.09); const m = new THREE.Mesh(g, fm('#fbfaf2')); const fold = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.19), fm('#d9d6c8')); fold.position.set(0, 0.04, 0); m.add(fold); return m; })(); scene.add(paper); paper.visible = false;
const band = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 12), new THREE.MeshBasicMaterial({ color: '#e63946' })); scene.add(band); band.visible = false;
const tandu = new THREE.Group(); bx(tandu, 0.8, 0.06, 1.9, '#d8584a', 0, 0.5, 0); for (const x of [-0.45, 0.45]) bx(tandu, 0.05, 0.05, 2.6, '#6b4a2a', x, 0.55, 0, { ink: false }); scene.add(tandu); tandu.visible = false;
const glass = new THREE.Group(); cy(glass, 0.06, 0.05, 0.14, '#d9953a', 0, 0, 0, { ink: false }); cy(glass, 0.008, 0.008, 0.2, '#fff', 0.02, 0.1, 0, { ink: false }); scene.add(glass); glass.visible = false;
const mapSheet = new THREE.Group(); bx(mapSheet, 0.3, 0.02, 0.4, '#f7f3e4', 0, 0, 0, { ink: false }); bx(mapSheet, 0.3, 0.02, 0.4, '#e6e0cb', 0, 0.02, 0, { ink: false }); scene.add(mapSheet); mapSheet.visible = false;
const dust = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: '#d6c8aa', transparent: true, opacity: 0.5 })); m.visible = false; scene.add(m); dust.push(m); }

// ================= timing helpers =================
const seg = (t, a, b) => clamp((t - a) / (b - a));
const wp = (t, pts) => { if (t <= pts[0][0]) return pts[0].slice(1); for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const k = ease(seg(t, pts[i - 1][0], pts[i][0])), kk = seg(t, pts[i - 1][0], pts[i][0]), q = pts[i][3] === 'lin' ? kk : k; return [lerp(pts[i - 1][1], pts[i][1], q), lerp(pts[i - 1][2], pts[i][2], q)]; } return pts[pts.length - 1].slice(1); };
const lin = (t, a, b, p, q) => [lerp(p[0], q[0], seg(t, a, b)), lerp(p[1], q[1], seg(t, a, b))];
const unitAt = t => { let k = 0; for (let i = 0; i < UN.length; i++) if (t >= UN[i].t0 - 0.2) k = i; return k; };
const spk = (t, ids) => ids.some(i => t >= UN[i].t0 - 0.05 && t <= UN[i].t1 + 0.05);
const FR = Math.PI;   // facing -z (towards the podium)

// ================= scene: gate (units 0..6) =================
const GATE_END = () => ut1(6) + 0.3;
function rakaGate(t) {
  const t2 = ut0(2), t4 = ut1(4), t5a = ut0(5), t5b = ut1(5), t6 = ut0(6);
  const P = [[t2, -1.0, 25], [t4, 3.9, 3.4], [t5a + 0.3, 3.95, 1.4], [t5b - 0.25, 4.0, -1.6], [t6 + 1.6, 3.2, -6.2]];
  let x, z; if (t <= t2) { x = -1; z = 25; } else { for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const k = seg(t, P[i - 1][0], P[i][0]); x = lerp(P[i - 1][1], P[i][1], k); z = lerp(P[i - 1][2], P[i][2], k); break; } if (x === undefined) { x = P[P.length - 1][1]; z = P[P.length - 1][2]; } }
  return [x, z];
}
function leafX(t) { const a = ut0(1), b = ut1(2), c = ut1(4) - 0.3; return t < a ? -0.5 : t < b ? lerp(-0.5, 2.0, ease(seg(t, a, b))) : lerp(2.0, 3.65, ease(seg(t, b, c))); }
function gateScene(t) {
  CAMP_G.tick(t); G.gate.visible = true; scene.background.set('#a8d4f2'); scene.fog = null; sunGlow.visible = true;
  const xr = leafX(t); gateLeaf.position.set(xr - 4.2, 0, 0.25);
  const [rx, rz] = rakaGate(t); const R = CAST.raka, moving = t > ut0(2) && t < ut0(6) + 1.6, sq = clamp(1 - Math.abs(rz - 0.1) / 1.6);
  let ry = rz > -1.5 && t < ut1(5) ? Math.PI : Math.PI; const act = !moving ? (t >= ut0(6) + 1.6 ? 'pant' : 'stand') : 'run';
  if (t < ut0(2)) { R.root.visible = false; } else {
    const inGate = t >= ut0(5); if (t >= ut0(6) + 1.6) { const k = seg(t, ut0(6) + 3.6, ut0(6) + 4.3); person(R, t, rx, rz, ry + 0.4 * Math.sin(t * 2.2) * 0, k > 0 && t < ut0(6) + 4.9 ? 'pat' : (t >= ut0(6) + 4.9 ? 'pat' : 'pant'), { mood: t > ut0(6) + 3.6 ? 'wide' : 'palet' }); }
    else person(R, t, rx, rz, inGate ? Math.PI * 0.5 + 0.0 : Math.PI + 0.12 * Math.sin(t * 3), 'run', { sp: 2.3 });
    if (inGate && t < ut1(5)) { const s = 1 - 0.28 * sq; R.root.scale.set(0.8 * s, 0.8, 0.8); } else R.root.scale.setScalar(0.8);
    R.root.updateMatrixWorld(true);
    bag.visible = true; const bw = R.root.localToWorld(V(0, 1.02, -0.3)); bag.position.copy(bw).add(V(0, moving ? 0.04 * Math.sin(t * 17) : 0, 0)); bag.quaternion.copy(R.root.quaternion); bag.rotateX(moving ? 0.18 * Math.sin(t * 17 + 1) : 0);
    dust.forEach((d, i) => { const tt = t - 0.1 - i * 0.07; if (!moving || tt < ut0(2)) { d.visible = false; return; } const [px, pz] = rakaGate(tt), age = (i + 1) * 0.07 + 0.1; d.visible = rz > -1 && rz < 29; d.position.set(px + 0.3 * Math.sin(i * 2.1), 0.15 + age * 1.1, pz + 0.3 * Math.cos(i * 1.7)); d.scale.setScalar(0.6 + age * 2.2); d.material.opacity = 0.55 * (1 - i / 10); });
  }
  // gate keeper
  const S = CAST.satpam, sx = xr - 0.75 + (t > ut1(4) ? 0.0 : 0), sa = spk(t, [3]) ? 'count' : (t < ut1(4) ? 'pull' : 'stand');
  person(S, t, sx, -0.9, 0, t > ut0(5) ? 'protest' : sa, { talk: spk(t, [3]), rest: 'serious', mood: t > ut0(5) ? 'wide' : 'serious' });
  // a few latecomers' bikes already parked / bystanders
  for (let i = 0; i < 6; i++) { const c = EXTRA[i]; person(c, t, -9 + i * 2.2, -9 - (i % 2) * 1.5, FR, 'stand'); }
  // camera
  const t0 = ut0(0), u1 = ut0(1), u2 = ut0(2), u3 = ut0(3), u4 = ut0(4), u5 = ut0(5), u6 = ut0(6);
  if (t < u2) { const k = seg(t, 0, u2); look(V(lerp(-9, -3.5, ease(k)), lerp(2.6, 1.6, ease(k)), lerp(14, 9.5, ease(k))), V(lerp(0, 1.5, k), 1.4, 0), lerp(46, 40, k)); }
  else if (t < u3) { const k = seg(t, u2, u3); look(V(rx - 4.4, lerp(1.0, 1.5, k), rz - 3.6), V(rx, 1.05, rz + 0.3), lerp(38, 34, k)); }
  else if (t < u5) { const k = seg(t, u3, u5); look(V(lerp(-1.5, -0.5, k), 1.3, 7.8), V(3.3, 1.2, lerp(1.8, 0.5, k)), 38); }
  else if (t < u6 + 1.6) { const k = seg(t, u5, u6 + 1.6); look(V(lerp(2.6, 3.9, k), lerp(1.3, 1.5, k), lerp(5.0, 3.2, k)), V(rx, 1.1, rz), lerp(36, 40, k)); }
  else { const k = seg(t, u6 + 1.6, GATE_END()); look(V(lerp(-0.2, 1.2, ease(k)), lerp(1.9, 1.3, ease(k)), -9.2), V(3.2, 1.15, -6.2), lerp(44, 28, ease(k))); dof(3.4, 0.004); }
  focus.set(rx, 1, rz);
}

// ================= scene: field (units 7..61) =================
const NAMED2 = { '3,6': 'budi', '3,7': 'raka', '0,6': 'dimas', '4,6': 'bagas', '2,0': 'fallen', '2,7': 'murid1', '0,3': 'murid2', '0,4': 'murid3' };
const RAKA_RANK = slot(3, 7), RAKA_SP = [3.3, -6.6];
const GURU_EDGE = [5.15, -0.6], GURU_FRONT = [-3.4, -5.9];
const BUBAR0 = () => ut0(57) + 0.3;
const dispersal = (i, x, z, t) => { const a = rnd(i * 3.1) * 2.4 - 1.2, k = Math.max(0, t - BUBAR0() - 0.12 * (i % 7)), sp = 1.25 + 0.4 * rnd(i); return [x + Math.sin(a) * sp * k + (x > 0 ? 0.2 : -0.2) * k, z + Math.cos(a) * sp * k + 0.6 * k, Math.atan2(Math.sin(a) + (x > 0 ? 0.2 : -0.2), Math.cos(a) + 0.6)]; };
const headOf = c => headC(c);
const wordAt = (id, re) => { const w = UN[id].words.find(x => re.test(x.w)); return w ? w.t0 : UN[id].t0; };
let hatState = { on: false };
function fieldScene(t) {
  CAMP_F.tick(t); G.field.visible = true; scene.background.set('#9fd0f0'); scene.fog = null; sunGlow.visible = true;
  const u = unitAt(t);
  const salute = t >= ut0(29) && t < ut0(32) - 0.2, siap = (t >= ut0(19) && t < ut0(22)) || (t >= ut0(27) && t < ut0(29)) || (t >= ut0(32) && t < ut0(34));
  const heat = t >= ut0(34) && t < ut0(47), calm = t < ut0(19);
  const dispers = t >= BUBAR0();
  // ---- special characters (positions as functions of time)
  const R = CAST.raka, B = CAST.budi, Bg = CAST.bagas, D = CAST.dimas, G_ = CAST.guru;
  // Raka
  let rp, ract = 'stand', rry = FR, rmood = 'calm';
  const rEnter = [ut0(8), ut1(8)];
  if (t < rEnter[0]) { R.root.visible = false; rp = null; }
  if (t >= rEnter[0] && t < ut0(26)) { rp = t < rEnter[1] + 0.3 ? (t < rEnter[0] + (rEnter[1] - rEnter[0]) * 0.55 ? lin(t, rEnter[0], rEnter[0] + (rEnter[1] - rEnter[0]) * 0.55, [7.5, 4.5], [5.1, -0.6]) : lin(t, rEnter[0] + (rEnter[1] - rEnter[0]) * 0.55, rEnter[1] + 0.3, [5.1, -0.6], RAKA_RANK)) : RAKA_RANK; ract = t < rEnter[1] + 0.3 ? 'walk' : 'stand'; rry = t < rEnter[1] + 0.3 ? (t < rEnter[0] + (rEnter[1] - rEnter[0]) * 0.55 ? Math.PI * 1.15 : Math.PI * 0.5 + Math.PI * 0.5 * 0) : FR; if (t < rEnter[1] + 0.3 && t >= rEnter[0] + (rEnter[1] - rEnter[0]) * 0.55) rry = -Math.PI / 2; }
  else if (t >= ut0(26) && t < ut0(27)) { const a = ut0(26), b = ut1(26); const P = [[a, ...RAKA_RANK], [a + (b - a) * 0.25, 5.1, RAKA_RANK[1]], [a + (b - a) * 0.7, 5.1, RAKA_SP[1]], [b, ...RAKA_SP]]; rp = wp(t, P); ract = 'walk'; rry = t < a + (b - a) * 0.25 ? -Math.PI / 2 : t < a + (b - a) * 0.7 ? Math.PI : Math.PI / 2 * 1.0 + Math.PI / 2 * 0; if (t >= a + (b - a) * 0.7) rry = Math.PI / 2; }
  else if (t >= ut0(27) && t < ut0(57)) { rp = RAKA_SP; ract = t >= ut0(29) && t < ut0(32) - 0.2 ? 'hormat' : 'stand'; if (t >= ut0(34) && t < ut0(39)) ract = 'sway'; if (t >= ut0(39) && t < ut0(45)) ract = 'whisper'; if (spk(t, [52])) ract = 'protest'; if (t >= ut0(47) && t < ut0(52)) ract = 'siap'; }
  else if (t >= ut0(57)) { const a = ut0(58), b = ut1(58), c = ut1(59); rp = t < a ? RAKA_SP : wp(t, [[a, ...RAKA_SP], [b, 2.6, -1.5], [c, 1.5, 5.6]]); ract = t < a ? 'siap' : t < c ? 'limp' : 'stand'; rry = t < a ? FR : 0; }
  if (rp) {
    const rk = t >= ut0(8) && t < ut0(26) || (t >= ut0(27));
    person(R, t, rp[0], rp[1], rry, ract, { mood: ract === 'protest' ? 'wide' : (t >= ut0(40) && t < ut0(45)) ? 'wide' : t >= ut0(34) ? 'sleep' : ract === 'limp' ? 'sleep' : 'calm', look: ract === 'whisper' ? [D.root.position.x, D.root.position.z, 1] : t >= ut0(18) && t < ut0(26) ? [GURU_EDGE[0], GURU_EDGE[1], 1] : null, talk: spk(t, [4, 11, 14, 22, 24, 41, 43, 52]), rest: 'calm' }); R.root.updateMatrixWorld(true);
  }
  // Budi
  const bs = slot(3, 6); let bp = bs, bact = 'stand', bry = FR, bmood = 'proud';
  if (t >= ut0(9) && t < ut0(13) + 0.1) { bact = 'whisper'; }
  if (t >= ut0(13) && t < ut0(17)) bact = 'hold';
  if (spk(t, [30])) bact = 'shout';
  if (t >= ut0(29) && t < ut0(30) + 0.2) bact = 'hormat';
  if (t >= ut0(34) && t < ut0(47)) bact = 'sway';
  if (t >= ut0(55) && t < ut0(57)) bact = 'whisper';
  if (!(t >= ut0(8))) B.root.visible = true;
  let bpos = bs; if (dispers) { const d = dispersal(7, bs[0], bs[1], t); bpos = [d[0], d[1]]; bry = d[2]; bact = t > BUBAR0() ? 'walk' : bact; }
  person(B, t, bpos[0], bpos[1], bry, bact, { mood: spk(t, [10, 12, 15, 56]) ? 'talk' : 'proud', look: bact === 'whisper' ? (t >= ut0(55) ? [Bg.root.position.x, Bg.root.position.z, 1] : [RAKA_RANK[0], RAKA_RANK[1], 1]) : t >= ut0(26) && t < ut0(30) ? [RAKA_SP[0], RAKA_SP[1], 0.8] : null, talk: spk(t, [10, 12, 15, 56]), rest: 'proud', hy: 0.6 }); B.root.updateMatrixWorld(true);
  // Bagas
  const gs = slot(4, 6); let gpos = gs, gry = FR, gact = 'stand';
  if (dispers) { const d = dispersal(11, gs[0], gs[1], t); gpos = [d[0], d[1]]; gry = d[2]; gact = 'walk'; } else if (t >= ut0(34)) gact = 'sway';
  person(Bg, t, gpos[0], gpos[1], gry, gact, { mood: t >= ut0(45) && t < ut0(47) ? 'smug' : (t >= ut0(47) && t < ut0(57) ? 'pale' : 'proud'), look: t >= ut0(55) && t < ut0(57) ? [B.root.position.x, B.root.position.z, 1] : null }); Bg.root.updateMatrixWorld(true);
  // Dimas
  const ds = slot(0, 6); let dpos = ds, dry = FR, dact = (t >= ut0(34)) ? 'sway' : 'stand';
  if (t >= ut0(39) && t < ut0(45)) dact = 'whisper'; if (dispers) { const d = dispersal(13, ds[0], ds[1], t); dpos = [d[0], d[1]]; dry = d[2]; dact = 'walk'; }
  person(D, t, dpos[0], dpos[1], dry, dact, { hy: -0.4, mood: 'pale', talk: spk(t, [40, 42, 44]), rest: 'pale', look: dact === 'whisper' ? [RAKA_SP[0], RAKA_SP[1], 1] : null });
  // Guru piket
  let gu, gua = 'walk', gury = Math.PI, gtalk = spk(t, [21, 23, 25, 48]), gm = 'serioust';
  if (t < ut0(18)) { gu = [6.0, 6.0]; gua = 'stand'; G_.root.visible = false; }
  if (t >= ut0(18) && t < ut0(20)) { gu = lin(t, ut0(18), ut1(19) + 0.3, [5.6, 6.0], [GURU_EDGE[0], 0.9]); gury = Math.PI; gua = 'walk'; }
  if (t >= ut0(20) && t < ut0(26)) { gu = [GURU_EDGE[0], t < ut0(20) + 0.7 ? lerp(0.9, GURU_EDGE[1], seg(t, ut0(20), ut0(20) + 0.7)) : GURU_EDGE[1]]; gury = -Math.PI / 2; gua = t >= ut0(25) ? 'point' : 'count'; if (t < ut0(20) + 0.7) { gua = 'walk'; gury = Math.PI; } }
  if (t >= ut0(26) && t < ut0(27)) { gu = GURU_EDGE; gury = -Math.PI / 2; gua = 'hold'; }
  if (t >= ut0(27)) { const a = ut0(27), b = ut0(31); if (t < b) { gu = lin(t, a, b, GURU_EDGE, GURU_FRONT); gua = 'walk'; gury = Math.atan2(GURU_FRONT[0] - GURU_EDGE[0], GURU_FRONT[1] - GURU_EDGE[1]); } else { const e = ut0(46) + 1.1; gu = [lerp(GURU_FRONT[0], -0.6, seg(t, ut0(35), e)), GURU_FRONT[1]]; gua = t < e ? 'walk' : 'count'; gury = Math.PI / 2; } }
  if (t >= ut0(47)) { gu = [lerp(GURU_FRONT[0], -0.6, 1), GURU_FRONT[1]]; const k = seg(t, ut0(47) + 0.3, ut0(48) + 0.1); gury = lerp(Math.PI / 2, 0, k); gua = 'count'; gm = 'serioust'; }
  if (t >= BUBAR0()) { gu = [-0.6, GURU_FRONT[1]]; gua = 'hold'; gury = 0; }
  if (t >= ut0(18) || true) { if (gu && !(t < ut0(18))) person(G_, t, gu[0], gu[1], gury, gua, { sp: (t >= ut0(35) && t < ut0(46) + 1.1) ? 0.28 : 1.0, mood: gm, talk: gtalk, rest: 'serioust', look: t >= ut0(20) && t < ut0(26) ? [RAKA_RANK[0], RAKA_RANK[1], 1] : t >= ut0(48) && t < ut0(57) ? [RAKA_SP[0], RAKA_SP[1], 1] : null }); }
  const peciHit = clamp((t - (ut0(46) + 1.1)) / 0.25); if (peciHit > 0 && t < BUBAR0()) { /* tilt the peci: rotate the whole hat part by tilting head slightly */ }
  // Pemimpin upacara
  const Pm = CAST.pemimpin; const pm = [-1.2, -8.0]; const pma = (t >= ut0(27) && t < ut0(29)) ? (spk(t, [28]) ? 'arms' : 'point') : (t >= ut0(29) && t < ut0(32) - 0.2) ? 'hormat' : 'siap';
  if (t >= ut0(26)) person(Pm, t, pm[0], pm[1], 0, pma, { y: 0.0, talk: spk(t, [28]), rest: 'serious', mood: 'serious' }); else Pm.root.visible = false;
  // Pembina + podium
  const Pb = CAST.pembina; if (t >= ut0(0)) person(Pb, t, POD.x, POD.z, 0, spk(t, [32, 33]) ? 'point' : 'siap', { y: 0.5, talk: spk(t, [33]), rest: 'serious' });
  // Paskibra raising the flag
  CAST.pask.forEach((c, i) => { const px = POLE.x + (i - 1) * 0.9, pz = POLE.z + 0.9; if (t >= ut0(26)) person(c, t, px, pz, 0, t >= ut0(29) && t < ut0(31) + 3 ? (i === 1 ? 'pull' : 'hormat') : 'hormat', { mood: 'serious' }); else c.root.visible = false; });
  // Flag rising (u29..u31)
  const fy = lerp(1.6, 8.2, ease(seg(t, ut0(29), ut1(30) + 0.8))); flagAt(t < ut0(29) ? 1.6 : fy, t);
  // PMR + stretcher (u37) + fallen student (u36)
  const F = CAST.fallen, fs = slot(2, 0), TZ = -1.15, TXR = -6.2;
  const a37 = ut0(37), b37 = ut1(37) - 1.4, c38 = ut0(38), d38 = ut1(38), carry0 = d38 + 0.4, carry1 = carry0 + 4.6;
  const liftK = ease(seg(t, carry0, carry0 + 0.9)), raise = ease(seg(t, carry0 + 0.9, carry0 + 1.6)), go = ease(seg(t, carry0 + 1.6, carry1));
  const tanduX = t < b37 ? lerp(-19, TXR, ease(seg(t, a37, b37))) : lerp(TXR, -19, go);
  const tanduY = t < b37 ? 0.3 : t < carry0 + 0.9 ? 0.3 * (1 - ease(seg(t, b37, b37 + 0.5))) : 0.3 * raise;
  const fk = seg(t, ut0(36) + 0.15, ut0(36) + 1.55), carried = t >= carry0, gone = t >= carry1 - 0.2;
  if (!gone) {
    if (t < ut0(36) + 0.15) person(F, t, fs[0], fs[1], FR, (t >= ut0(34)) ? 'sway' : 'stand', { mood: 'sleep' });
    else { const fx = carried ? lerp(fs[0], tanduX + 0.7, liftK) : fs[0], fz = carried ? lerp(fs[1], TZ, liftK) : fs[1], surf = tanduY + 0.53; person(F, t, fx, fz, FR, 'faint', { k: fk, y: carried ? lerp(0, surf, liftK) : 0 }); }
    F.root.updateMatrixWorld(true);
  } else F.root.visible = false;
  const Pr = CAST.pmr, Pr2 = CAST.pmr2, Pr3 = CAST.pmr3;
  if (t >= a37 && !gone) {
    tandu.visible = true; tandu.rotation.y = Math.PI / 2; tandu.position.set(tanduX, tanduY, TZ);
    const face = angLerp(Math.PI / 2, -Math.PI / 2, seg(t, carry0 - 0.8, carry0)), mvg = t < b37 ? 'run' : (t >= carry0 + 1.6 ? 'walk' : 'stand');
    const holdPole = (c, xe, dirx) => { for (const [side, zz] of [['Left', dirx > 0 ? -0.45 : 0.45], ['Right', dirx > 0 ? 0.45 : -0.45]]) arm(c, side, V(xe, tanduY + 0.58, TZ + zz), dirW(c, side === 'Left' ? 0.6 : -0.6, -0.5, 0)); };
    const dirx = t < carry0 - 0.8 ? 1 : -1;
    person(Pr2, t, tanduX + 1.6, TZ, face, mvg, { mood: 'serious' }); holdPole(Pr2, tanduX + 1.3, dirx);
    person(Pr3, t, tanduX - 1.6, TZ, face, mvg, { mood: 'serious' }); holdPole(Pr3, tanduX - 1.3, dirx);
    const kneelPos = [-5.0, -2.75], follow = [tanduX + 0.4, TZ - 1.05], tg = seg(t, carry0, carry0 + 1.2);
    const prp = t < b37 ? [tanduX + 0.4, -2.75] : [lerp(kneelPos[0], follow[0], ease(tg)), lerp(kneelPos[1], follow[1], ease(tg))];
    const prAct = t < b37 ? 'run' : (t < carry0 ? 'kneel' : (t >= carry0 + 1.6 ? 'walk' : 'stand'));
    person(Pr, t, prp[0], prp[1], t < b37 ? Math.PI / 2 : t < carry0 ? angLerp(Math.PI / 2, 0, seg(t, b37, b37 + 0.5)) : angLerp(0, -Math.PI / 2, tg), prAct, { mood: 'calm', talk: spk(t, [38]), rest: 'calm', look: (t >= b37 && t < carry0) ? [fs[0] - 1.1, fs[1], 1] : null });
    if (t >= c38 && t < carry0) { glass.visible = true; const h = hand(Pr); glass.position.copy(h).add(V(0.0, 0.06, 0)); } else glass.visible = false;
  } else { [Pr, Pr2, Pr3].forEach(c => c.root.visible = false); tandu.visible = false; glass.visible = false; }
  // Bu Sri (end)
  const BS = CAST.busri, bsPos = [1.0, 11.5]; if (t >= ut0(58) - 3) { person(BS, t, bsPos[0], bsPos[1], FR + 0.0 * 0, spk(t, [60]) ? 'hold' : 'hold', { mood: spk(t, [60]) ? 'talk' : 'serious', talk: spk(t, [60]), rest: 'serious', look: [R.root.position.x, R.root.position.z, 0.8] }); mapSheet.visible = true; const h = hand(BS, 'Left'); mapSheet.position.copy(h).add(V(0, 0.02, 0.05)); } else BS.root.visible = false;
  // murid cewek
  const M1 = CAST.murid1, M2 = CAST.murid2, M3 = CAST.murid3;
  const rkp = R.root.position;
  const lookHat = t >= ut0(16) && t < ut0(20);
  const m1s = slot(2, 7), m2s = slot(0, 3), m3s = slot(0, 4);
  const pointAll = t >= ut0(49) && t < ut0(53);
  const act1 = pointAll ? 'point' : (siap ? 'siap' : salute ? 'hormat' : heat ? 'sway' : 'stand');
  const place3 = (c, s, i, extra = {}) => { let pp = s, rr = FR; if (dispers) { const d = dispersal(20 + i, s[0], s[1], t); pp = [d[0], d[1]]; rr = d[2]; } person(c, t, pp[0], pp[1], rr, dispers ? 'walk' : (extra.act || act1), { ...extra, look: extra.look }); };
  place3(M1, m1s, 1, { act: lookHat ? 'shy' : (salute ? 'hormat' : (siap ? 'siap' : (heat ? 'sway' : 'stand'))), mood: lookHat ? 'laugh' : 'calm', talk: spk(t, [17]), rest: 'laugh', look: lookHat ? [RAKA_RANK[0], RAKA_RANK[1], 1] : null });
  place3(M2, m2s, 2, { act: pointAll ? 'point' : (siap ? 'siap' : salute ? 'hormat' : heat ? 'sway' : 'stand'), mood: 'wide', talk: spk(t, [51]), rest: 'proud', look: pointAll ? [RAKA_SP[0], RAKA_SP[1], 1] : null });
  place3(M3, m3s, 3, { act: (t >= ut0(53) && t < ut0(56)) ? 'shy' : (siap ? 'siap' : salute ? 'hormat' : heat ? 'sway' : 'stand'), mood: spk(t, [54]) ? 'talk' : 'sleep', talk: spk(t, [54]), rest: 'sleep', look: t >= ut0(53) ? [RAKA_SP[0], RAKA_SP[1], 1] : null });
  // ranks of extras
  let ei = 0;
  for (let r = 0; r < RANK.rows; r++) for (let c = 0; c < RANK.cols; c++) { const key = r + ',' + c; if (NAMED2[key]) continue; const E = EXTRA[6 + (ei++ % (EXTRA.length - 6))]; const s = slot(r, c); let pos = s, ry = FR, act = pointAll ? 'point' : (siap ? 'siap' : salute ? 'hormat' : heat ? 'sway' : 'stand');
    if (dispers) { const d = dispersal(30 + r * 8 + c, s[0], s[1], t); pos = [d[0], d[1]]; ry = d[2]; act = 'walk'; }
    let lk = null; if (!dispers) { if (t >= ut0(26) && t < ut0(27)) lk = [Raka_x(t), Raka_z(t), 0.8]; else if (spk(t, [30]) && t > wordAt(30, /Budi/) - 0.4) lk = [bs[0], bs[1], 0.9]; else if (t >= ut0(36) && t < ut0(39)) lk = [fs[0], fs[1], 0.8]; else if (t >= ut0(47) && t < ut0(48)) lk = [GURU_FRONT[0] * 0 - 0.6, GURU_FRONT[1], 0.7]; else if (pointAll) lk = [RAKA_SP[0], RAKA_SP[1], 1]; else if (t >= ut0(45) && t < ut0(47)) lk = [-0.6, GURU_FRONT[1], 0.5]; }
    const fan = heat && !pointAll && ((r * 8 + c) % 9 === 0); person(E, t, pos[0], pos[1], ry, fan ? 'fan' : act, { sp: 1.0, mood: heat ? 'sleep' : 'calm', look: lk, y: 0 }); }
  // paper hat / rubber band / bag
  bag.visible = false;
  const Rh = headOf(R);
  if (t >= ut0(13) && R.root.visible) { paper.visible = true; const tFold = ut0(13) + 0.55 * (ut1(13) - ut0(13)), tOn = ut1(13) - 0.1;
    if (t < tFold) { const bh = Lw(B, 0.0, 1.0, 0.42); paper.position.copy(bh); paper.scale.set(1.3, 0.25 + 0.75 * seg(t, ut0(13) + 0.6, tFold), 0.6 + 0.4 * seg(t, ut0(13) + 0.6, tFold)); paper.rotation.set(0.4, t * 3, 0.3 * Math.sin(t * 9)); }
    else if (t < tOn) { const k = ease(seg(t, tFold, tOn)); const th = Rh.clone().add(V(0, 0.1, 0)); paper.position.copy(Lw(B, 0, 1.0, 0.42).lerp(th, k)); paper.scale.set(1, 1, 1); paper.rotation.set(0, t * 2, 0); }
    else { const dr = seg(t, ut0(31), ut0(39)); paper.position.copy(Rh).add(V(0.04 * dr, 0.1 - 0.04 * dr, 0)); paper.scale.set(1.5 + 0.15 * dr, 0.9 - 0.35 * dr, 0.55 + 0.1 * dr); paper.rotation.set(0, 0, 0.1 + 0.5 * dr + 0.04 * Math.sin(t * 2)); paper.rotation.y = 0.2;
      if (t >= ut0(58)) { const h = hand(R, 'Right'); paper.position.copy(h).add(V(0, -0.1, 0)); paper.scale.set(1.1, 0.4, 1.1); paper.rotation.set(0, 0, 1.2); } }
  } else paper.visible = false;
  band.visible = false;
  { const fireT = wordAt(45, /menyentilnya/) + 0.45, hitT = ut0(46) + 1.1; if (t >= fireT && t < hitT + 0.15) { const k = seg(t, fireT, hitT), s0 = V(gpos[0], 1.2, gpos[1]), e0 = V(-0.6, 1.75, GURU_FRONT[1]); band.visible = true; band.position.copy(s0.clone().lerp(e0, k)); band.position.y += 3.2 * k * (1 - k); band.rotation.set(t * 20, t * 14, 0); band.scale.setScalar(2.2); } }
  // camera
  fieldCamera(t, u, { R, B, Bg, D, G_, F, bs, gs, ds, fs });
  // tilt the guru's peci after the hit (shake head)
  if (t >= ut0(46) + 1.1 && t < ut0(48)) { G_.head.rotation.z = 0.28 * Math.min(1, (t - ut0(46) - 1.1) * 6); } else G_.head.rotation.z = 0;
}
const Raka_x = t => CAST.raka.root.position.x, Raka_z = t => CAST.raka.root.position.z;

// ================= cameras for the field =================
const fwdOf = c => { const y = c.root.rotation.y; return V(Math.sin(y), 0, Math.cos(y)); };
// camera in front of a character's face: dist along facing, side offset, height offset
function faceCam(c, dist = 2.5, side = 0.5, h = 0.05, fov = 30, tx = null) {
  const hp = headC(c), f = fwdOf(c), r = V(f.z, 0, -f.x), p = hp.clone().addScaledVector(f, dist).addScaledVector(r, side); p.y = hp.y + h;
  look(p, tx || hp.clone().add(V(0, -0.05, 0)), fov); dof(dist, 0.004);
}
function lookCam(c, tx, tz, dist = 2.4, side = 0.5, h = 0.0, fov = 28) {
  const hp = headC(c), d = V(tx - c.root.position.x, 0, tz - c.root.position.z).normalize(), r = V(d.z, 0, -d.x), p = hp.clone().addScaledVector(d, dist).addScaledVector(r, side); p.y = hp.y + h; look(p, hp.clone().add(V(0, -0.05, 0)), fov); dof(dist, 0.004);
}
function fieldCamera(t, u, o) {
  const { R, B, Bg, D, G_, F } = o; const fs0 = slot(2, 0); const rp = R.root.position, bp = B.root.position, dp = D.root.position, gp = G_.root.position, fp = F.root.position;
  const T = i => ut0(i), E = i => ut1(i), P = (a, b) => seg(t, T(a), E(b));
  const at = (x, y, z) => V(x, y, z); dof(0);
  const two = (c1, c2, dist, fov, side = 0.0, h = 0.1) => { const m = headC(c1).add(headC(c2)).multiplyScalar(0.5), f = fwdOf(c1), r = V(f.z, 0, -f.x), p = m.clone().addScaledVector(f, dist).addScaledVector(r, side); p.y = m.y + h; look(p, m.clone().add(V(0, -0.05, 0)), fov); dof(dist, 0.003); };
  if (u <= 7) { const k = P(7, 7); look(at(lerp(-5.2, -4.2, ease(k)), lerp(5.2, 2.0, ease(k)), lerp(-14, -11.5, k)), at(0, lerp(1.2, 1.3, k), 0), lerp(46, 42, k)); }
  else if (u === 8) { const k = P(8, 8); look(at(lerp(10.5, 8.2, k), 1.3, lerp(6.0, 1.5, k)), at(lerp(6.5, 4.6, k), 1.1, lerp(2.5, -0.6, k)), 40); }
  else if (u >= 9 && u <= 12) two(B, R, lerp(3.6, 3.0, P(9, 12)), 36, 0.3);
  else if (u === 13) two(B, R, 2.6, 32, 0.9, 0.15);
  else if (u >= 14 && u <= 16) two(B, R, 3.1, 36, -0.3);
  else if (u === 17) lookCam(CAST.murid1, RAKA_RANK[0], RAKA_RANK[1], 2.4, 0.5, 0, 30);
  else if (u === 18) { const k = P(18, 18); look(at(8.6, 1.4, lerp(4.5, 0.6, k)), at(5.2, 1.2, lerp(4.8, 0.2, k)), 42); }
  else if (u === 19) { look(at(-5.4, 2.6, -9.0), at(1.0, 1.2, 0.5), 44); }
  else if (u === 20) { look(at(8.0, 1.5, -3.2), at(4.5, 1.4, -0.6), 34); dof(4.2, 0.003); }
  else if (u === 21 || u === 23 || u === 25) faceCam(G_, 2.7, 0.7, 0.0, 28);
  else if (u === 22 || u === 24) faceCam(R, 2.5, 0.5, 0.0, 28);
  else if (u === 26) { const k = P(26, 26); look(at(lerp(2.0, 6.5, k), 1.6, lerp(3.0, -2.5, k)), at(rp.x, 1.2, rp.z), 42); }
  else if (u === 27) faceCam(CAST.pemimpin, 4.2, 0.9, 0.2, 34);
  else if (u === 28) faceCam(CAST.pemimpin, 2.6, 0.5, 0.0, 28);
  else if (u === 29) { const k = P(29, 29); look(at(-4.2, lerp(0.6, 1.0, k), -6.5), at(POLE.x + 0.2, lerp(2.5, 5.0, k), POLE.z), 55); }
  else if (u === 30) { const k = seg(t, T(30), wordAt(30, /Budi/) - 0.2); if (t < wordAt(30, /Budi/) - 0.2) look(at(-3.6, 0.8, -6.8), at(POLE.x + 0.6, lerp(5.0, 7.2, k), POLE.z), 56); else faceCam(B, 2.6, 0.6, 0.0, 28); }
  else if (u === 31) faceCam(R, 3.4, 1.0, 0.1, 32);
  else if (u === 32) { look(at(-6.0, 2.4, -6.5), at(POD.x, 1.5, POD.z), 36); }
  else if (u === 33) faceCam(CAST.pembina, 3.2, 0.5, 0.0, 28);
  else if (u === 34) { look(at(-2.0, 1.8, -7.6), at(0, 1.2, 0), 42); }
  else if (u === 35) { const k = P(35, 35); look(at(lerp(-3.0, -0.4, k), 1.4, -6.2), at(lerp(0.5, 2.4, k), 1.3, -2.8), 36); }
  else if (u === 36) look(at(fs0[0] + 1.4, 1.6, fs0[1] - 4.6), at(fs0[0] - 0.7, 0.8, fs0[1]), 40);
  else if (u === 37) { const k = P(37, 37); look(at(lerp(-12, -7.2, k), 1.6, -5.6), at(lerp(-13, -6.0, k), 0.6, -1.3), 46); }
  else if (u === 38) look(at(-3.6, 1.3, 1.6), at(-5.3, 0.5, -2.2), 40);
  else if (u === 39) two(R, D, 3.4, 38, 0.2);
  else if (u === 40 || u === 42 || u === 44) faceCam(D, 2.5, 0.6, 0.0, 28);
  else if (u === 41 || u === 43) lookCam(R, dp.x, dp.z, 2.4, 0.5, 0, 28);
  else if (u === 45) faceCam(Bg, 2.8, 0.7, 0.0, 28);
  else if (u === 46) { const k = P(46, 46); look(at(lerp(2.4, -3.2, ease(k)), 1.7, lerp(-3.0, -3.6, k)), at(lerp(0.5, gp.x, k), 1.5, lerp(-2.0, gp.z, k)), lerp(40, 28, k)); }
  else if (u === 47) { look(at(-5.5, 2.4, -9.0), at(0, 1.2, -2.0), 40); }
  else if (u === 48) faceCam(G_, 2.6, 0.3, 0.0, 24);
  else if (u === 49) { const k = P(49, 49); look(at(lerp(-3.2, 1.6, k), 1.6, lerp(-3.4, -8.2, k)), at(lerp(1.0, 2.6, k), 1.35, lerp(-4.6, -5.0, k)), 38); }
  else if (u === 50) { look(at(-0.8, 1.45, -6.6), at(1.2, 1.4, -4.4), 30); }
  else if (u === 51) lookCam(CAST.murid2, RAKA_SP[0], RAKA_SP[1], 2.4, 0.5, 0, 28);
  else if (u === 52) faceCam(R, 2.7, 0.5, 0.0, 28);
  else if (u === 53 || u === 54) lookCam(CAST.murid3, RAKA_SP[0], RAKA_SP[1], 2.4, 0.5, 0, 28);
  else if (u === 55 || u === 56) { const m = headC(B).add(headC(Bg)).multiplyScalar(0.5); look(at(m.x - 2.8, 1.45, m.z - 0.5), m, 30); dof(2.8, 0.004); }
  else if (u === 57) { const k = P(57, 57); look(at(lerp(-6.0, -3.0, k), lerp(6.0, 4.4, k), lerp(-11, -9, k)), at(0, 1.0, 1.0), 48); }
  else if (u === 58) { look(at(rp.x - 4.8, 0.9, rp.z + 1.0), at(rp.x, 1.0, rp.z), 36); }
  else if (u === 59) { const k = P(59, 59); look(at(rp.x - 1.0, 1.2, rp.z - 3.2 * (1 - k) - 2.0), at(1.0, 1.4, 11.5), lerp(40, 30, ease(k))); dof(7.5, 0.003); }
  else if (u === 60) faceCam(CAST.busri, 3.0, 0.3, 0.0, 24);
  else { const k = seg(t, T(61), DUR); faceCam(CAST.busri, lerp(3.0, 2.7, k), 0.3, 0.0, lerp(24, 20, k)); }
}
const gpos0 = (o, k) => [o.gs[0], o.gs[1]];

// ================= overlay: title, subtitles, popups =================
const out2 = document.createElement('canvas'); out2.width = WW; out2.height = HH; const og = out2.getContext('2d');
const K = WW / 1080;
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawSubs(t) {
  const u = UN.find(u => t >= u.t0 - 0.05 && t < u.t1 + 0.25); if (!u) return;
  const dlg = u.kind !== 'N', px = (dlg ? 74 : 52) * K, fade = clamp((u.t1 + 0.25 - t) / 0.12) * clamp((t - u.t0) / 0.07 + 0.3);
  const font = `${dlg ? '900' : '800'} ${px}px ${dlg ? 'PopX' : 'PopB'}, "DejaVu Sans", sans-serif`; og.save(); og.globalAlpha = fade; og.font = font; og.textBaseline = 'middle'; og.lineJoin = 'round';
  const sp = px * 0.28, ws = u.words, widths = ws.map(w => og.measureText(w.w).width), maxW = WW * 0.86; const lines = [[]]; let lw = 0;
  ws.forEach((w, i) => { const add = (lines[lines.length - 1].length ? sp : 0) + widths[i]; if (lw + add > maxW && lines[lines.length - 1].length) { lines.push([i]); lw = widths[i]; } else { lines[lines.length - 1].push(i); lw += add; } });
  const lh = px * 1.32, y0 = HH * (dlg ? 0.76 : 0.80) - (lines.length - 1) * lh / 2;
  if (!dlg) { const bw = Math.min(WW * 0.92, Math.max(...lines.map(l => l.reduce((a, i) => a + widths[i], 0) + sp * (l.length - 1))) + 70 * K), bh = lines.length * lh + 26 * K; og.fillStyle = 'rgba(12,10,20,0.55)'; rr(og, WW / 2 - bw / 2, y0 - lh / 2 - 13 * K, bw, bh, 28 * K); og.fill(); }
  lines.forEach((ln, li) => { const w0 = ln.reduce((a, i) => a + widths[i], 0) + sp * (ln.length - 1); let x = WW / 2 - w0 / 2; for (const i of ln) { const w = ws[i], act = t >= w.t0 && t < w.t1, past = t >= w.t1; og.save(); og.translate(x + widths[i] / 2, y0 + li * lh); og.scale(act ? 1.1 : 1, act ? 1.1 : 1); og.textAlign = 'center';
      if (dlg) { og.lineWidth = 17 * K; og.strokeStyle = '#14101c'; og.strokeText(w.w, 0, 0); og.shadowColor = 'rgba(0,0,0,0.35)'; og.shadowBlur = 0; og.fillStyle = act ? '#ffd23f' : '#ffffff'; og.fillText(w.w, 0, 0); }
      else { og.lineWidth = 8 * K; og.strokeStyle = 'rgba(0,0,0,0.6)'; og.strokeText(w.w, 0, 0); og.fillStyle = act ? '#ffd23f' : past ? '#ffffff' : 'rgba(255,255,255,0.78)'; og.fillText(w.w, 0, 0); }
      og.restore(); x += widths[i] + sp; } });
  og.restore();
}
function drawTitle(t) {
  if (t > 3.3) return; const k = clamp(t / 0.45), out = clamp((3.3 - t) / 0.3), a = Math.min(ease(k), out);
  const pop = 1 + 0.08 * Math.sin(Math.min(1, t / 0.6) * Math.PI) * (1 - Math.min(1, t / 0.6));
  og.save(); og.globalAlpha = a; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.miterLimit = 2; og.translate(WW / 2, HH * 0.2); og.rotate(-0.04); const sc = (0.8 + 0.2 * ease(k)) * pop; og.scale(sc, sc);
  const word = (txt, y, fs, c1, c2) => {
    og.font = `${fs * K}px Lilita, Anton, sans-serif`;
    og.lineWidth = 34 * K; og.strokeStyle = '#14101c'; og.shadowColor = 'rgba(0,0,0,.35)'; og.shadowBlur = 0; og.shadowOffsetY = 12 * K; og.strokeText(txt, 0, y * K); og.shadowColor = 'transparent';
    og.lineWidth = 34 * K; og.strokeStyle = '#14101c'; og.strokeText(txt, 0, y * K);
    const gr = og.createLinearGradient(0, (y - fs * 0.5) * K, 0, (y + fs * 0.5) * K); gr.addColorStop(0, c1); gr.addColorStop(1, c2); og.fillStyle = gr; og.fillText(txt, 0, y * K);
    og.save(); og.globalCompositeOperation = 'source-atop'; og.restore();
  };
  word('SENIN', -85, 170, '#fff3a6', '#ffb400'); word('PALING SIAL', 85, 150, '#ffffff', '#ffd1d1');
  og.font = `${52 * K}px Lilita, sans-serif`; og.lineWidth = 16 * K; og.strokeStyle = '#14101c'; og.strokeText('PART 1 · UPACARA', 0, 220 * K); og.fillStyle = '#ffd23f'; og.fillText('PART 1 · UPACARA', 0, 220 * K); og.restore();
}
function drawEnd(t) {
  const a = ut0(61); if (t < a + 0.2) return; const k = clamp((t - a - 0.2) / 0.4);
  og.save(); og.globalAlpha = ease(k); og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.font = `${128 * K}px Lilita, Anton, sans-serif`; og.lineWidth = 26 * K; og.strokeStyle = '#14101c'; og.translate(WW / 2, HH * 0.3);
  og.strokeText('BERSAMBUNG...', 0, 0); og.fillStyle = '#ffd23f'; og.fillText('BERSAMBUNG...', 0, 0); og.font = `900 ${44 * K}px PopX, sans-serif`; og.lineWidth = 11 * K; og.strokeText('PART 2 · ULANGAN', 0, 105 * K); og.fillStyle = '#ffffff'; og.fillText('PART 2 · ULANGAN', 0, 105 * K); og.restore();
}
const toScreen = v => { const p = v.clone().project(camera); return [(p.x * 0.5 + 0.5) * WW, (-p.y * 0.5 + 0.5) * HH, p.z]; };
function popup(text, v, t0, dur, col = '#ffffff', size = 120) { const k = (t_cur - t0) / dur; if (k < 0 || k > 1) return; const [x, y, z] = toScreen(v); if (z > 1) return; const s = 0.6 + 0.6 * ease(k * 3) - 0.1 * ease((k - 0.7) * 3);
  og.save(); og.globalAlpha = clamp((1 - k) * 4); og.translate(x, y - 20 * K * k * 6); og.scale(s, s); og.textAlign = 'center'; og.textBaseline = 'middle'; og.font = `${size * K}px Anton, Impact, sans-serif`; og.lineJoin = 'round'; og.lineWidth = 16 * K; og.strokeStyle = '#14101c'; og.strokeText(text, 0, 0); og.fillStyle = col; og.fillText(text, 0, 0); og.restore(); }
let t_cur = 0;

// ================= frame =================
const hand = (c, s = 'Right') => SR.wp(c.bone(s + 'Hand'));
function glint(v, k) { const [x, y, z] = toScreen(v); if (z > 1) return; og.save(); og.globalAlpha = k; og.translate(x, y); og.fillStyle = '#ffffff'; for (const r of [0, Math.PI / 2]) { og.save(); og.rotate(r); og.beginPath(); og.moveTo(-90 * K, 0); og.quadraticCurveTo(0, 0, 0, -9 * K); og.quadraticCurveTo(0, 0, 90 * K, 0); og.quadraticCurveTo(0, 0, 0, 9 * K); og.closePath(); og.fill(); og.restore(); } og.beginPath(); og.arc(0, 0, 11 * K, 0, 7); og.fill(); og.restore(); }
function frame(t) {
  t_cur = t;
  for (const k in G) G[k].visible = false;
  ALL.forEach(c => { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(0.8); c.head.rotation.z = 0; });
  [bag, paper, band, tandu, glass, mapSheet, sunGlow].forEach(o => o.visible = false); dust.forEach(d => d.visible = false); scene.fog = null; dof(0);
  const gate = t < GATE_END(); if (gate) gateScene(t); else fieldScene(t);
  const heat = t >= ut0(34) && t < ut0(47), end = t >= ut0(61);
  hemi.intensity = 0.95; sun.intensity = 2.7; U.uSat.value = 1.18; U.uCon.value = 1.1; U.uWarm.value = heat ? 0.1 : 0.0; U.uVig.value = 0.55; renderer.toneMappingExposure = 0.78;
  if (end) { U.uSat.value = 0.7; U.uVig.value = 0.95; }
  { const cp = camera.position, dir = focus.clone().sub(cp), L = dir.length(); dir.normalize();   // clear the line of sight: hide anyone standing between lens and subject
    const ex = new Set(EXTRA);   // extras are nudged aside (no popping); cast members are hidden only when truly in the way
    ALL.forEach(c => { if (!c.root.visible) return; const v = c.root.position.clone().add(V(0, 1.0, 0)).sub(cp), s = v.dot(dir); if (s < 0.2) { if (v.length() < 1.4) c.root.visible = false; return; } if (s > L - 0.7) return; const w = v.sub(dir.clone().multiplyScalar(s)); w.y = 0; const wl = w.length();
      if (wl < 0.85) { if (ex.has(c)) { if (wl < 1e-3) w.set(-dir.z, 0, dir.x); w.normalize().multiplyScalar(0.9 - wl); c.root.position.add(w); } else c.root.visible = false; } });
  }
  ALL.forEach(c => SR.updateLimbs(c));
  const f = focus.clone(); sun.target.position.copy(f); sun.position.copy(f).addScaledVector(SUNDIR, 40); const sc = sun.shadow.camera; sc.left = sc.bottom = -14; sc.right = sc.top = 14; sc.near = 1; sc.far = 100; sc.updateProjectionMatrix();
  post.bokeh.enabled = dofD > 0; if (dofD > 0) { post.bokeh.uniforms.focus.value = dofD; post.bokeh.uniforms.aperture.value = dofA; }
  U.uTime.value = t; post.render();
  og.clearRect(0, 0, WW, HH); og.drawImage(canvas, 0, 0);
  if (heat) { og.fillStyle = 'rgba(255,214,120,0.10)'; og.fillRect(0, 0, WW, HH); }
  const R = CAST.raka;
  popup('!?', headC(R).add(V(0, 0.7, 0)), ut0(6) + 3.7, 1.3, '#ff5a4e', 150);
  popup('...', headC(R).add(V(0, 0.7, 0)), ut0(44) + 0.4, 1.4, '#ffffff', 110);
  { const w = wordAt(30, /Budi/), B = CAST.budi; ['♪', '♫', '♪', '♫'].forEach((n, i) => popup(n, headC(B).add(V(0.5 * (i % 2 ? 1 : -1) * (1 + i * 0.2), 0.5 + 0.2 * i, 0)), w + i * 0.7, 1.4, '#ffd23f', 100)); }
  popup('!', headC(CAST.guru).add(V(0, 0.7, 0)), ut0(46) + 1.1, 0.9, '#ff3b30', 150);
  if (t >= ut0(59) + 1.5 && t < ut1(60)) glint(headC(CAST.busri).add(V(0, 0.02, 0.2)), clamp(Math.min((t - ut0(59) - 1.5) * 2, (ut1(60) - t) * 2)) * 0.9);
  drawTitle(t); drawSubs(t); drawEnd(t);
  return out2.toDataURL('image/jpeg', 0.93);
}
if (Q.get('runlab') === '1') {
  const Rk = CAST.raka; const bg = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#cfd6de', roughness: 1 })); bg.rotation.x = -Math.PI / 2; bg.receiveShadow = true; scene.add(bg);
  window.frame = k => {   // k = phase index 0..7 of one cycle
    scene.children.forEach(o => { if (!o.isLight && o !== bg && o !== Rk.root) o.visible = false; }); ALL.forEach(c => c.root.visible = false);
    const t = (k / 8) / 1.7;
    person(Rk, t - Rk.phase / 1.7, 0, 0, Math.PI / 2 * 0 + 0, 'run', { cad: 1.7 }); Rk.root.rotation.y = 0; Rk.root.updateMatrixWorld(true); SR.updateLimbs(Rk);
    scene.background.set('#dfe7ef'); scene.fog = null; look(V(-8, 0.9, 0), V(0, 0.82, 0), 15); focus = V(0, 1, 0);
    hemi.intensity = 1.1; sun.intensity = 2.4; U.uSat.value = 1.1; U.uVig.value = 0.1; renderer.toneMappingExposure = 0.85; dof(0); post.bokeh.enabled = false;
    sun.target.position.set(0, 1, 0); sun.position.set(-3, 8, -6); const sc = sun.shadow.camera; sc.left = sc.bottom = -4; sc.right = sc.top = 4; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix();
    U.uTime.value = 0.3; post.render(); og.clearRect(0, 0, WW, HH); og.drawImage(canvas, 0, 0); return out2.toDataURL('image/jpeg', 0.95);
  };
  window.DUR = 3; window.ready = true;
} else if (Q.get('school') === '1') {
  const S = new THREE.Group(); scene.add(S); const KEEP = new Set();
  const CAMP = buildCampus(S, {}); const { sTex, plane, tor, ball, FL, FP, waveFlag, CC } = CAMP;
  // ---------- life: people
  const mkP = (i, o = {}) => { const c = student(200 + i, o); KEEP.add(c.root); return c; };
  const crowd = [];
  const fl = (f) => f * FL + 0.3;
  const ppl = [
    // main balcony (floor 2 & 3) leaning / chatting
    [0, -24.0, fl(1), 0, 'stand', {}], [1, -22.0, fl(1), 0, 'stand', {}], [2, -21.1, fl(1), -0.5, 'whisper', {}], [3, -12.0, fl(2), 0.3, 'stand', {}], [4, 6.0, fl(1), -0.2, 'stand', {}], [5, 7.0, fl(1), 0.3, 'whisper', {}],
    // left wing corridor (facing +x)
    [6, -31.4, fl(0) + 0, 1.57, 'stand', {}], [7, -31.4, fl(1), 1.9, 'stand', {}], [8, -31.4, fl(2), 1.4, 'stand', {}],
    // courtyard walkers / group
    [9, -26, 12, 1.2, 'walk', {}], [10, -4, 16, 3.14, 'walk', {}], [11, 3, 20, 3.3, 'walk', {}], [12, -10, 14, 0, 'stand', {}], [13, -9, 15.2, 0.5, 'stand', {}], [14, -11.2, 15.0, -0.5, 'whisper', {}],
    // kantin crowd
    [15, 21.5, 24.8, 0.2, 'stand', {}], [16, 23.2, 25.0, -0.2, 'stand', {}], [17, 28, 26, 3.5, 'stand', {}], [18, 26.5, 29.5, 3.2, 'stand', {}],
    // upacara-ish rows near flagpole
    [19, -20, 12, 3.14, 'siap', {}], [20, -22, 12, 3.14, 'siap', {}], [21, -24, 12, 3.14, 'siap', {}], [22, -20, 14.4, 3.14, 'siap', {}], [23, -22, 14.4, 3.14, 'siap', {}], [24, -24, 14.4, 3.14, 'siap', {}],
  ];
  ppl.forEach(([i, x, z, ry, act, o]) => { const c = mkP(i, { girl: i % 3 === 1, hijab: i % 6 === 4, hair: ['short', 'spiky', 'short'][i % 3] }); const y = (typeof z === 'number' && Math.abs(x) > 0 && (x === -31.4)) ? z : null; crowd.push([c, x, z, ry, act, i]); });
  // extra crowd (deterministic) so the whole campus feels busy
  const XT = []; for (let i = 0; i < 34; i++) { const c = mkP(40 + i, { girl: i % 3 === 1, hijab: i % 5 === 2, hair: ['short', 'spiky', 'short'][i % 3] }); const r1 = rnd(i * 5.3 + 1), r2 = rnd(i * 2.9 + 7), r3 = rnd(i * 7.7 + 3), kind = i % 4;
    let x, z, y = 0, ry, act = ['stand', 'walk', 'whisper', 'stand'][i % 4];
    if (kind === 0) { x = -34 + r1 * 68; z = -24.4; y = Math.floor(r2 * 3) * FL + 0.3; ry = 0; }
    else if (kind === 1) { x = -31.4; z = -22 + r1 * 36; y = Math.floor(r2 * 3) * FL + 0.3; ry = Math.PI / 2; }
    else if (kind === 2) { x = 31.4; z = -22 + r1 * 36; y = Math.floor(r2 * 3) * FL + 0.3; ry = -Math.PI / 2; }
    else { x = -28 + r1 * 40; z = 4 + r2 * 22; ry = r3 * 6.28; act = ['walk', 'stand', 'walk'][i % 3]; }
    if (kind === 3 && x > 3) x -= 20;
    XT.push([c, x, z, y, ry, act, i]); }
  // players
  const PL = [mkP(30, { girl: false }), mkP(31, { girl: false, hair: 'spiky' }), mkP(32, { girl: false }), mkP(33, { girl: false, hair: 'spiky' })]; const BALL = ball(S, 0, 1, 0);
  const guard = adult({ arm: '#2b3a55', leg: '#2b3a55', w: 0.98 }, ['#2b3a55', '#252f45'], 'short', '#1d1b20', 'peak', '#2b3a55'); mustache(guard); KEEP.add(guard.root);
  // ---------- frame: k = view index
  const VIEWS = [
    (t) => look(V(-62, 46, 78), V(0, 4, -6), 44),
    (t) => look(V(-4, 3.4, 61), V(0, 7.5, -22), 50),
    (t) => look(V(2, 3.2, 19), V(19, 2.4, 3), 52),
    (t) => look(V(-4, 2.3, 10), V(2, 7.5, 62), 50),
    (t) => look(V(-4, 2.6, 6), V(0, 9, -34), 50),
    (t) => look(V(58, 12, 24), V(0, 9, -14), 46),
  ];
  window.frame = k => {
    const t = 2.3 + 0.0;
    scene.children.forEach(o => { if (!o.isLight && o !== S && !KEEP.has(o)) o.visible = false; }); S.visible = true;
    scene.background.set('#8ec8ef'); scene.fog = null;
    waveFlag(t);
    crowd.forEach(([c, x, z, ry, act, i]) => { const upper = x === -31.4 || (act === 'stand' && z < -10 && Math.abs(z) < 30 && ['0', '1', '2', '3', '4', '5'].includes(String(i))); const y = (i >= 0 && i <= 5) ? (i <= 2 ? fl(1) : i === 3 ? fl(2) : fl(1)) : (i === 6 ? fl(0) : i === 7 ? fl(1) : i === 8 ? fl(2) : 0); const zz = (i <= 5) ? -24.0 + (i > 2 && i !== 3 ? 0 : 0) : z; const px = i <= 5 ? x : x; const pz = i <= 5 ? -24.0 : (i >= 6 && i <= 8 ? 0 : z); person(c, t + i * 0.37, i >= 6 && i <= 8 ? -31.4 : px, i >= 6 && i <= 8 ? [-14, -8, 2][i - 6] : (i <= 5 ? -24.4 : z), ry, act, { y, mood: 'calm', talk: act === 'whisper', rest: 'calm', sp: 1 }); });
    XT.forEach(([c, x, z, y, ry, act, i]) => person(c, t + i * 0.31, x, z, ry, act, { y, mood: 'calm', talk: act === 'whisper', rest: 'calm' }));
    // basketball
    const bt = t * 1.6; person(PL[0], t, 14.5, 2.2, 1.57, 'arms', { y: 0.45 + 0.1 * Math.sin(bt * 6), mood: 'shout' }); person(PL[1], t, 15.6, 2.6, -1.57, 'arms', { mood: 'shout' }); person(PL[2], t, 20.5, 6.5, -2.2, 'run', { cad: 1.7, mood: 'wide' }); person(PL[3], t, 22.5, 0, 2.4, 'run', { cad: 1.5, mood: 'wide' });
    BALL.position.set(14.8, 2.7 + 0.1 * Math.sin(bt * 6), 2.0);
    person(guard, t, -2.6, 30.2, 3.14 * 0.0, 'stand', { mood: 'serious' });
    CAMP.tick(t);
    VIEWS[k](t); focus = [V(0, 4, -6), V(0, 8, -22), V(19, 2.4, 3), V(2, 7.5, 62), V(0, 9, -34), V(0, 9, -14)][k]; camera.updateMatrixWorld();
    hemi.intensity = 1.0; sun.intensity = 2.8; U.uSat.value = 1.15; U.uCon.value = 1.06; U.uVig.value = 0.3; renderer.toneMappingExposure = 0.8; dof(0); post.bokeh.enabled = false;
    sun.target.position.set(0, 0, 0); sun.position.set(-50, 90, 60); const sc = sun.shadow.camera; sc.left = sc.bottom = -80; sc.right = sc.top = 80; sc.near = 1; sc.far = 260; sc.updateProjectionMatrix(); sun.shadow.mapSize.set(4096, 4096);
    SR.updateLimbs && [...crowd.map(c => c[0]), ...XT.map(c => c[0]), ...PL, guard].forEach(c => SR.updateLimbs(c));
    U.uTime.value = t; post.render(); og.clearRect(0, 0, WW, HH); og.drawImage(canvas, 0, 0); return out2.toDataURL('image/jpeg', 0.94);
  };
  window.DUR = 3; window.ready = true;
} else if (Q.get('lineup') === '1') {
  const pack = (c, col, col2 = '#1e4378') => attachPack(c, col, col2);
  const L = window.LINEUP = [];
  const add = (name, c, bag) => { if (bag) pack(c, bag); L.push([name, c]); };
  const rows = [
    [['Raka', CAST.raka, '#2c5fa8'], ['Budi', CAST.budi, '#c0392b'], ['Bagas', CAST.bagas, '#2e7d4f'], ['Dimas', CAST.dimas, '#5b3b8c'], ['Murid cowok', student(140, { girl: false, hair: 'spiky', hc: '#2c1b12' }), '#d98a1f']],
    [['Cewek kuncir', student(141, { girl: true, hijab: false, gh: 'pony' }), '#e07aa0'], ['Cewek cepol', student(142, { girl: true, hijab: false, gh: 'bun', hc: '#3a2416' }), '#4aa3b8'], ['Cewek panjang', student(143, { girl: true, hijab: false, gh: 'long' }), '#8a63c8'], ['Hijab + topi', student(144, { girl: true, hijab: true, hc: '#f4f4f4' }), '#e0607a'], ['Hijab polos', CAST.murid3, '#3f8f6a']],
    [['Bu Sri', CAST.busri, null], ['Guru piket', CAST.guru, null], ['Satpam', CAST.satpam, null], ['Pembina', CAST.pembina, null], ['Pemimpin upacara', CAST.pemimpin, null], ['PMR', CAST.pmr, null]],
  ];
  const mkRaka = (tilt, fwd, sx) => { const c = student(100, { girl: false, noHat: true, hair: 'short', hc: '#1d1b20', bw: 0.84 }); paperHat(c, tilt, fwd, sx); return c; };
  const RA = mkRaka(0, 0, 0), RB = mkRaka(0.42, 0.12, -0.04);
  const ang = [['depan', 0], ['serong', 0.7], ['samping', 1.45], ['belakang', Math.PI]];
  rows.push(ang.map(([n, a]) => ['Topi lurus - ' + n, mkRaka(0, 0, 0), null, a]), ang.map(([n, a]) => ['Topi miring - ' + n, mkRaka(0.42, 0.12, -0.04), null, a]), ang.map(([n, a]) => ['Raka tas - ' + n, mkRaka(0.42, 0.12, -0.04), '#2c5fa8', a]));
  rows.forEach(r => r.forEach(([n, c, b]) => add(n, c, b)));
  window.frame = row => {
    scene.children.forEach(o => { if (!o.isLight && o !== window.__g && !L.some(([, c]) => c.root === o)) o.visible = false; });
    ALL.forEach(c => { c.root.visible = false; }); L.forEach(([, c]) => { c.root.visible = false; });
    for (const k in G) G[k].visible = false;
    const r = rows[row]; const n = r.length, gap = (row >= 3 && row < 5) ? 0.95 : 1.3;
    scene.background.set('#dfe7ef'); scene.fog = null;
    r.forEach(([, c], i) => { const x = (i - (n - 1) / 2) * gap; person(c, 0.3, x, 0, r[i][3] ?? 0.12 * ((i % 2) ? -1 : 1), 'stand', { mood: 'calm' }); });
    L.forEach(([, c]) => SR.updateLimbs(c));
    const ground = (window.__g ||= (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#cfd6de', roughness: 1 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); return m; })());
    if (row >= 3 && row < 5) look(V(0, 1.3, 15), V(0, 1.22, 0), 20); else look(V(0, 0.95, row === 5 ? 22 : 9.4), V(0, 0.92, 0), 20); focus = V(0, 1, 0);
    hemi.intensity = 1.1; sun.intensity = 2.4; U.uSat.value = 1.12; U.uCon.value = 1.05; U.uVig.value = 0.15; renderer.toneMappingExposure = 0.85; dof(0); post.bokeh.enabled = false;
    sun.target.position.set(0, 1, 0); sun.position.set(-3, 8, 6); const sc = sun.shadow.camera; sc.left = sc.bottom = -6; sc.right = sc.top = 6; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix();
    U.uTime.value = 0.3; post.render(); og.clearRect(0, 0, WW, HH); og.drawImage(canvas, 0, 0); camera.updateMatrixWorld(); og.font = '700 24px PopB, sans-serif'; og.textAlign = 'center'; og.fillStyle = '#1b2430'; r.forEach(([nm], i) => { const [sx] = toScreen(V((i - (n - 1) / 2) * gap, 0, 0)); og.fillText(nm, sx, HH - 30); }); return out2.toDataURL('image/jpeg', 0.95);
  };
  window.DUR = 3; window.ready = true;
} else { window.DUR = DUR; window.frame = frame; window.ready = true; }
