// "Budi disuruh maju" — 15 s vertical skit in an Indonesian SMA classroom.
// classroom.html?w=1080&h=1920[&ao=1]  ->  window.frame(t) returns a JPEG dataURL (seek-safe), window.DUR = 15.
// Timing (cues + subtitles) lives in film/timeline.json and is shared with tools/make_sfx.py.
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
import { makeFaces } from './classroom-faces.js';
import { buildClassroom, SET, ANSWER, boardX, boardY } from './classroom-set.js';

const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eio = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

for (const [fam, url] of [['Anton', './film/Anton.ttf'], ['InterB', './film/Inter-Black.otf']]) {
  try { const f = new FontFace(fam, `url(${url})`); await f.load(); document.fonts.add(f); } catch (e) { console.log('font not available (falling back to sans-serif):', fam); }
}
const TL = await (await fetch('./film/timeline.json')).json();
const C = TL.cues, DUR = TL.duration;

// ---------- renderer / light / post ----------
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#efe6d2');
const camera = new THREE.PerspectiveCamera(45, WW / HH, 0.03, 200);
const hemi = new THREE.HemisphereLight('#fff3e2', '#b89a78', 0.6); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d8', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
const SUNDIR = V(-0.55, 0.62, 0.12).normalize();
const SR = await makeStickRig(scene, './assets/rigs/Xbot.glb'); SR.setInkRes(WW, HH);
const post = makePost({ renderer, scene, camera, W: WW, H: HH }); const U = post.grade.uniforms;
post.bloomPass.threshold = 0.95; post.bloomPass.strength = 0.3;
{ const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5; }
for (const [x, z] of [[-2.7, -3.2], [2.7, -0.4], [-2.7, 2.4], [2.7, 3.2]]) { const pl = new THREE.PointLight('#ffe6c0', 5, 9, 1.6); pl.position.set(x, SET.H - 0.5, z); scene.add(pl); }
if (Q.get('ao') === '1') await post.addAO();

const SETUP = buildClassroom(); scene.add(SETUP.group); SETUP.drawBoard(1); SETUP.drawBoard(0);
const { face } = makeFaces(SR);

// ---------- cast ----------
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
const SHIRT = '#f5f5f1', SHIRT2 = '#dde1e8', GREY = '#8c929a';
const uni = (extra = {}) => ({ build: { jacket: SHIRT, jacket2: SHIRT2, details: ['pocket', 'belt'], beltCol: '#3b3b44', ...(extra.build || {}) }, paint: [SHIRT, GREY] });
const budi = mk({ ...uni({ build: { bodyW: 0.84, details: ['pocket', 'belt', 'tie'], tieCol: '#8c929a' } }), hair: 'short', hc: '#1d1b20' });
const guru = mk({ build: { jacket: '#c9a46a', jacket2: '#a98a52', details: ['buttons', 'collar', 'belt', 'pocket'], btn: '#f1e3c4', collarCol: '#e8d4a0', beltCol: '#5a3d22', bodyW: 0.88, glasses: true }, paint: ['#c9a46a', '#b08f58'], hair: 'hijab', hc: '#7a2e3a' });
const SPEC = [
  { s: [0, 0], hair: 'short', act: 'write', bw: 0.8 }, { s: [2, 0], hair: 'spiky', act: 'bored', bw: 0.86 }, { s: [3, 0], hair: 'short', hc: '#2c1b12', act: 'thrower', bw: 0.78 },
  { s: [0, 1], hair: 'hijab', hc: '#f4f4f4', act: 'turnback', bw: 0.78 }, { s: [1, 1], hair: 'short', act: 'target', glasses: true, bw: 0.82 }, { s: [3, 1], hair: 'long', act: 'write', bw: 0.76 },
  { s: [0, 2], hair: 'hijab', hc: '#f4f4f4', act: 'listener', bw: 0.8 }, { s: [1, 2], hair: 'bun', hc: '#2c1b12', act: 'sleep', bw: 0.84 }, { s: [3, 2], hair: 'short', hc: '#2c1b12', act: 'bored', bw: 0.9 },
  { s: [0, 3], hair: 'spiky', act: 'write', bw: 0.8 }, { s: [3, 3], hair: 'hijab', hc: '#f4f4f4', act: 'write', bw: 0.78 },
];
const studs = SPEC.map(sp => { const c = mk({ ...uni({ build: { bodyW: sp.bw, glasses: !!sp.glasses } }), hair: sp.hair, hc: sp.hc }); c.spec = sp; c.sx = SET.XC[sp.s[0]]; c.sz = SET.ZR[sp.s[1]]; return c; });
const ALL = [budi, guru, ...studs];
const BUDI_S = { x: SET.XC[2], z: SET.ZR[2] };          // Budi's desk (3rd row, right-of-aisle)
const BUDI_ROOT0 = V(BUDI_S.x, 0, BUDI_S.z - SET.CHAIR_BACK);
const GURU_P = V(1.3, 0, 4.05);

// ---------- helpers (same conventions as the main engine) ----------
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
const subAt = (who, t) => TL.subs.some(s => s.who === who && t >= s.t0 && t < s.t1);
// seated at a desk: pear bottom on the seat, knees forward under the desk, hands on the desk
function sit(c, x, z, ry = 0, o = {}) {
  place(c, x, z - SET.CHAIR_BACK + (o.back || 0), ry, 0); SR.clipAt(c, 'idle', c.phase * 3 + (o.t || 0) * 0.4);
  hips(c, -0.13 * (o.sink ?? 1), -0.03);
  const zf = o.zf ?? 0.42; leg(c, 'Left', Lw(c, 0.13, 0.07, zf), dirW(c, 0, 0.6, 1)); leg(c, 'Right', Lw(c, -0.13, 0.07, zf), dirW(c, 0, 0.6, 1));
  if (!o.noArms) { arm(c, 'Left', Lw(c, 0.22, 0.93, 0.5)); arm(c, 'Right', Lw(c, -0.22, 0.93, 0.5)); }
}
const writeArm = (c, t, ph = 0) => arm(c, 'Right', Lw(c, -0.2 + 0.07 * Math.sin(t * 8 + ph), 0.93, 0.5 + 0.05 * Math.cos(t * 5 + ph)));
const chinHand = c => arm(c, 'Left', Lw(c, 0.14, 1.25, 0.34), dirW(c, 0.8, -0.8, -0.1));
const lookAtPt = (c, tx, tz, k = 1, lim = 1.35) => { const p = c.root.position; let yw = yawTo(p.x, p.z, tx, tz) - c.root.rotation.y; yw = Math.atan2(Math.sin(yw), Math.cos(yw)); headTurn(c, clamp(yw, -lim, lim) * k); spine(c, clamp(yw, -1.6, 1.6) * 0.3 * k); };

// props: Bu Guru's wooden ruler, Budi's chalk and book, the paper ball
const ruler = new THREE.Mesh(new THREE.BoxGeometry(0.028, 1.05, 0.009).translate(0, 0.5, 0), flat('#d8a867')); ruler.castShadow = true; scene.add(ruler);
const chalk = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 8), flat('#ffffff')); scene.add(chalk);
const book = new THREE.Group(); { const cov = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.025), flat('#2f6fb5')); const pg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.026), flat('#f5f1e6')); pg.position.z = 0.003; const k = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.025), HAIR_INK); k.scale.setScalar(1.06); book.add(k, cov, pg); scene.add(book); }
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), flat('#fbfaf5')); ball.castShadow = true; scene.add(ball);
const aimStick = (m, from, to, len) => { m.visible = true; m.position.copy(from); const d = to.clone().sub(from).normalize(); m.quaternion.setFromUnitVectors(UP, d); if (len) m.scale.y = len; };

// ---------- Budi ----------
const BOARD_PT = V(boardX(910), boardY(210), SET.BOARD_Z - 0.03);       // where Bu Guru taps with the ruler ("nomor lima")
const budiPath = t => {   // seat → stand → scoot into the aisle → straight to the board → drift sideways while writing
  const ws = C.walk_start, we = C.walk_end, aisle = 0.25;
  let x = BUDI_ROOT0.x, z = BUDI_ROOT0.z, ry = 0, mode = 'sit';
  if (t >= 7.0) mode = 'stand';
  if (t >= 7.4) { mode = 'walk'; const k = ease((t - 7.4) / 0.6); x = lerp(BUDI_ROOT0.x, aisle, k); ry = -Math.PI / 2 * Math.sin(clamp((t - 7.3) / 0.15) * Math.PI / 2) * (1 - eio((t - 7.9) / 0.3)); }
  if (t >= ws) { const k = clamp((t - ws) / (we - ws)); z = lerp(BUDI_ROOT0.z, 3.95, k); x = aisle; ry = 0; }
  if (t >= we) { mode = 'board'; const p = clamp((t - C.chalk_start) / (C.chalk_end - C.chalk_start)); x = aisle + 0.13 + (boardX(ANSWER.x + p * ANSWER.w) - boardX(ANSWER.x)); z = 3.95; ry = 0; if (t >= C.chalk_end) { const b = eio((t - C.chalk_end) / 0.5); z = 3.95 - 0.3 * b; x -= 0.85 * b; } }
  return { x, z, ry, mode };
};
function poseBudi(t) {
  const c = budi, P = budiPath(t);
  if (P.mode === 'sit') {
    const sink = t < 4.4 ? 1 : 1 + 0.18 * Math.sin(clamp((t - 4.4) / 0.4) * Math.PI / 2);
    sit(c, BUDI_S.x, BUDI_S.z, 0, { t, sink, noArms: true });
    const hide = clamp((t - C.budi_book) / 0.35) * (1 - clamp((t - C.call_budi - 0.35) / 0.3));       // ducks behind the book when Bu Guru scans the class
    spine(c, 0, 0.12 + 0.3 * hide); headTurn(c, 0.15 * Math.sin(t * 0.8) * (1 - hide), 0.1 + 0.2 * hide);
    if (hide > 0.05) {   // both hands hold the book up in front of the face
      const pos = Lw(c, 0, 1.33 + 0.02 * Math.sin(t * 9), 0.42); arm(c, 'Left', pos.clone().add(dirW(c, 0.2, -0.04, 0)), dirW(c, 0.8, -0.8, -0.2)); arm(c, 'Right', pos.clone().add(dirW(c, -0.2, -0.04, 0)), dirW(c, -0.8, -0.8, -0.2));
      book.visible = true; book.position.copy(Lw(c, 0, 1.4, 0.45)); book.quaternion.copy(c.root.quaternion); book.rotateX(-0.25);
    } else if (t < C.budi_book) { chinHand(c); arm(c, 'Right', Lw(c, -0.2, 0.93, 0.5)); }
    else { arm(c, 'Left', Lw(c, 0.22, 0.93, 0.5)); arm(c, 'Right', Lw(c, -0.22, 0.93, 0.5)); }
    const sp = subAt('Budi', t), calling = t >= C.call_budi;
    face(c, t < 1.6 ? 'calm' : t < 2.3 ? (talkFlap(t) ? 'shout' : 'calm') : t < C.budi_book ? 'calm' : t < C.call_budi ? 'palet' : sp ? (talkFlap(t, 1) ? 'palet' : 'pale') : calling ? 'pale' : 'calm');
    if (t >= C.call_budi) { const sh = Math.sin(t * 38) * 0.012; c.root.position.x += sh; }   // trembling
  } else if (P.mode === 'stand' || P.mode === 'walk') {
    const u = eio((t - 7.0) / 0.4), walking = t >= 7.4;
    place(c, P.x, P.z, P.ry, 0);
    if (!walking) {
      SR.clipAt(c, 'idle', c.phase * 3); hips(c, -0.13 * (1 - u), -0.03 * (1 - u)); const zf = lerp(0.42, 0.06, u);
      leg(c, 'Left', Lw(c, 0.13, 0.07, zf), dirW(c, 0, 0.6, 1)); leg(c, 'Right', Lw(c, -0.13, 0.07, zf), dirW(c, 0, 0.6, 1));
      spine(c, 0, 0.35 * Math.sin(u * Math.PI)); arm(c, 'Left', Lw(c, 0.3, 0.6 + 0.4 * (1 - u), 0.25)); arm(c, 'Right', Lw(c, -0.3, 0.6 + 0.4 * (1 - u), 0.25)); headTurn(c, 0, 0.2);
    } else {
      const walkT = (t - 7.4) * 0.8; SR.clipAt(c, 'walk', walkT); const f = dirW(c, 0, 0, 1); SR.rotWorld(c.bone('LeftArm'), f, 0.45); SR.rotWorld(c.bone('RightArm'), f, -0.45);
      spine(c, 0, 0.12); headTurn(c, 0.05 * Math.sin(t * 3), 0.28); hips(c, 0.012 * Math.sin(t * 12));
    }
    face(c, t < 7.75 && t >= 6.8 && talkFlap(t, 1) ? 'palet' : 'palet');
    const sp = subAt('Budi', t); if (sp && t > 7.3) face(c, 'pale');
  } else {   // at the board
    place(c, P.x, P.z, 0, 0); SR.clipAt(c, 'idle', c.phase * 3 + t * 0.5);
    const f = dirW(c, 0, 0, 1); SR.rotWorld(c.bone('LeftArm'), f, 0.5); SR.rotWorld(c.bone('LeftForeArm'), f, -0.3);
    const p = clamp((t - C.chalk_start) / (C.chalk_end - C.chalk_start));
    if (t < C.chalk_start) {   // picks the chalk, raises the arm: hand shakes
      const k = ease((t - C.walk_end) / 0.2); const hx = boardX(ANSWER.x), hy = boardY(ANSWER.y - 40);
      arm(c, 'Right', V(lerp(P.x - 0.28, hx, k), lerp(1.0, hy, k), lerp(P.z + 0.3, SET.BOARD_Z - 0.06, k)), dirW(c, -0.6, -0.8, -0.2)); face(c, 'palet');
    } else if (t < C.chalk_end) {
      const hx = boardX(ANSWER.x + p * ANSWER.w), hy = boardY(ANSWER.y - 38) + 0.025 * Math.sin(t * 30) + 0.04 * Math.sin(p * 40);
      const tgt = V(hx, hy, SET.BOARD_Z - 0.06); arm(c, 'Right', tgt, dirW(c, -0.6, -0.8, -0.2)); aimStick(chalk, tgt.clone().add(V(0.02, -0.02, -0.04)), tgt.clone().add(V(0.02, 0.02, 0.1)));
      headTurn(c, 0, 0.25); face(c, p < 0.8 ? 'serioust' : 'proud');
    } else {
      const k = eio((t - C.chalk_end) / 0.45); const tgt = V(boardX(ANSWER.x + ANSWER.w) - 0.05, boardY(ANSWER.y - 38) - 0.8 * k + 0.0, SET.BOARD_Z - 0.06 - 0.2 * k); arm(c, 'Right', tgt, dirW(c, -0.6, -0.8, -0.2));
      const lk = clamp((t - C.chalk_end - 0.2) / 0.5); lookAtPt(c, GURU_P.x, GURU_P.z, lk, 1.2); spine(c, 0, -0.08 * k);
      face(c, subAt('Budi', t) ? (talkFlap(t, 2) ? 'talk' : 'proud') : 'proud');
      if (t >= C.laugh_start + 0.1) { const s = Math.abs(Math.sin(t * 6)); hips(c, 0.01 * s); }
    }
  }
}

// ---------- Bu Guru ----------
function poseGuru(t) {
  const c = guru, turn = eio((t - C.guru_turn) / 0.45); let ry = Math.PI * turn;
  const p = GURU_P; place(c, p.x, p.z, ry, 0); idle(c, t);
  let rulerOn = true, tap = 0;
  const hand = () => SR.wp(c.bone('RightHand'));
  if (t < C.guru_turn) {   // writing on the board, back to the class
    const k = Math.sin(t * 2.2); const tgt = V(p.x + 0.35 + 0.2 * k, 1.5 + 0.06 * Math.sin(t * 7), SET.BOARD_Z - 0.06); arm(c, 'Right', tgt, dirW(c, -0.6, -0.8, -0.2)); arm(c, 'Left', Lw(c, 0.3, 0.75, 0.2)); aimStick(chalk, tgt.clone().add(V(0.02, -0.02, -0.04)), tgt.clone().add(V(0.02, 0.02, 0.1))); rulerOn = false; headTurn(c, 0, 0.05); face(c, 'serious');
    ruler.visible = false;
    const rp = Lw(c, 0.35, 0.65, 0.12); aimStick(ruler, rp, rp.clone().add(V(0, -1, 0.1)));   // ruler tucked under the left arm
    arm(c, 'Left', Lw(c, 0.3, 0.8, 0.2)); ruler.visible = true; chalk.visible = true; return;
  }
  chalk.visible = false;
  const tapping = t < C.board_tap2 + 0.35;
  if (tapping) {   // swings the ruler behind her to rap the board twice: "nomor lima"
    ry = Math.PI + 0.55 * eio((t - C.guru_turn - 0.15) / 0.3) * (1 - eio((t - C.board_tap2 - 0.1) / 0.3)); c.root.rotation.y = ry; c.root.updateMatrixWorld(true); idle(c, t);
    const sh = SR.wp(c.bone('RightArm')), d = BOARD_PT.clone().sub(sh).normalize(), hp = BOARD_PT.clone().addScaledVector(d, -0.95);
    const hit = (tt) => Math.max(0, 1 - Math.abs(t - tt) / 0.07); tap = hit(C.board_tap1) + hit(C.board_tap2);
    const tgt = sh.clone().add(hp.clone().sub(sh).clampLength(0, 0.5)); arm(c, 'Right', tgt, dirW(c, -0.4, -0.6, 0.5));
    aimStick(ruler, hand(), BOARD_PT.clone().add(V(0, 0, -0.04 * tap)), 1.0); arm(c, 'Left', Lw(c, 0.25, 0.85, 0.15));
    face(c, 'talk'); headTurn(c, -0.3 * 0, 0);
  } else if (t < C.call_budi - 0.05) {   // scans the class, ruler slapping the palm
    const sc = Math.sin((t - 4.8) * 1.6); lookAtPt(c, lerp(-1, 3, ease((t - 4.8) / 0.9)), 0.5, 1, 1.0); if (t < 4.8) headTurn(c, 0);
    arm(c, 'Left', Lw(c, 0.2, 0.9, 0.35)); const slap = 0.05 * Math.abs(Math.sin(t * 6)); arm(c, 'Right', Lw(c, -0.1, 0.9 - slap, 0.38), dirW(c, -0.5, -0.8, 0)); const h = hand(); aimStick(ruler, h.clone().add(V(0.0, 0.04, 0.0)), h.clone().add(dirW(c, -0.9, 0.35, 0.3)), 0.75);
    face(c, subAt('Bu Guru', t) ? (talkFlap(t) ? 'talk' : 'serious') : 'serious');
  } else if (t < 8.9) {   // points the ruler at Budi
    const bh = V(BUDI_S.x, 1.15, BUDI_S.z - 0.5), sh = SR.wp(c.bone('RightArm')), d = bh.clone().sub(sh).normalize(); const k = ease((t - C.call_budi + 0.05) / 0.25) * (1 - ease((t - 8.3) / 0.35));
    arm(c, 'Right', sh.clone().add(dirW(c, -0.35, 0.05, 0.3).multiplyScalar(0.12)).lerp(sh.clone().addScaledVector(d, 0.5), k), dirW(c, -0.6, -0.5, 0.2)); aimStick(ruler, hand(), hand().addScaledVector(d, 1), 1.0);
    arm(c, 'Left', Lw(c, 0.25, 0.9, 0.3)); lookAtPt(c, BUDI_S.x, BUDI_S.z, 1, 1.0);
    face(c, subAt('Bu Guru', t) ? (talkFlap(t, 2) ? 'serioust' : 'serious') : 'squint');
  } else if (t < C.chalk_end) {   // waits: ruler tapping the palm, watching him cross the room
    const b = budiPath(t); lookAtPt(c, b.x, b.z, 1, 1.1);
    arm(c, 'Left', Lw(c, 0.2, 0.9, 0.35)); const slap = 0.05 * Math.abs(Math.sin(t * 5)); arm(c, 'Right', Lw(c, -0.1, 0.9 - slap, 0.38), dirW(c, -0.5, -0.8, 0)); const h = hand(); aimStick(ruler, h.clone().add(V(0, 0.04, 0)), h.clone().add(dirW(c, -0.9, 0.35, 0.3)), 0.75);
    face(c, t > C.chalk_end - 0.5 ? 'wide' : t > C.chalk_start ? 'listen' : 'serious');
  } else {   // reads his answer: deadpan
    const b = budiPath(t); lookAtPt(c, b.x - 0.2, b.z, 1 - ease((t - 13.9) / 0.4), 1.1); arm(c, 'Left', Lw(c, 0.2, 0.9, 0.35)); arm(c, 'Right', Lw(c, -0.1, 0.9, 0.38), dirW(c, -0.5, -0.8, 0)); const h = hand(); aimStick(ruler, h.clone().add(V(0, 0.04, 0)), h.clone().add(dirW(c, -0.9, 0.35, 0.3)), 0.75);
    face(c, t < C.boom ? 'wide' : t < C.boom + 0.35 ? 'flat' : 'squint');
    if (t > C.boom + 0.35) headTurn(c, 0, -0.02);
  }
}

// ---------- the class ----------
const THROW_FROM = V(SET.XC[3], 1.0, SET.ZR[0] - 0.2), THROW_TO = V(SET.XC[1], 1.1, SET.ZR[1] - 0.55);
function poseStudent(c, t, i) {
  const sp = c.spec, ph = i * 1.7, frozen = t >= C.freeze, called = t >= C.call_budi + 0.1 + (i % 5) * 0.06;
  const bp = budiPath(t), watching = t >= 8.0 && t < C.chalk_end + 0.3, laugh = t >= C.laugh_start + (i % 4) * 0.05;
  sit(c, c.sx, c.sz, 0, { t, noArms: true });
  let mood = 'calm', armsDone = false;
  const sleepy = sp.act === 'sleep';
  if (!frozen) {
    switch (sp.act) {
      case 'write': writeArm(c, t, ph); arm(c, 'Left', Lw(c, 0.22, 0.93, 0.5)); headTurn(c, 0.1 * Math.sin(t * 1.3 + ph), 0.25); armsDone = true; break;
      case 'bored': chinHand(c); arm(c, 'Right', Lw(c, -0.2, 0.93, 0.5)); headTurn(c, 0.25 * Math.sin(t * 0.7 + ph), 0.05 + 0.04 * Math.sin(t * 1.6)); spine(c, 0, 0.06); armsDone = true; break;
      case 'turnback': {   // turns around to gossip with the girl behind her
        const k = ease((t - 0.2) / 0.3); spine(c, 0.5 * k, 0.05); headTurn(c, 1.25 * k, 0.04); arm(c, 'Left', Lw(c, 0.22, 0.93, 0.5)); arm(c, 'Right', Lw(c, -0.2, 0.93, 0.5)); armsDone = true; mood = talkFlap(t, ph) ? 'talk' : 'calm'; break; }
      case 'listener': arm(c, 'Left', Lw(c, 0.22, 0.93, 0.5)); arm(c, 'Right', Lw(c, -0.2, 0.93, 0.5)); headTurn(c, 0.3 * Math.sin(t * 2 + ph), 0.1); armsDone = true; mood = talkFlap(t, ph) && t > 1 ? 'talk' : 'grin'; break;
      case 'sleep': spine(c, 0, 0.55); headTurn(c, 0.1, 0.45); arm(c, 'Left', Lw(c, 0.15, 0.92, 0.55)); arm(c, 'Right', Lw(c, -0.15, 0.92, 0.55)); hips(c, 0.004 * Math.sin(t * 3)); armsDone = true; mood = 'sleep'; break;
      case 'thrower': { const k = ease((t - C.paper_throw + 0.35) / 0.35) * (1 - ease((t - C.paper_throw - 0.05) / 0.2)); arm(c, 'Right', Lw(c, -0.25, 0.93 + 0.75 * k, 0.45 + 0.1 * k), dirW(c, -0.8, -0.2, -0.2)); arm(c, 'Left', Lw(c, 0.22, 0.93, 0.5)); headTurn(c, 0.4 * ease((t - 0.4) / 0.3), 0); mood = t > C.paper_throw - 0.4 && t < C.paper_hit + 0.4 ? 'grin' : 'calm'; armsDone = true; break; }
      case 'target': { const hit = clamp((t - C.paper_hit) / 0.12); arm(c, 'Left', Lw(c, 0.22, 0.93, 0.5)); writeArm(c, t, ph); headTurn(c, 0.2 * Math.sin(t) * (1 - hit) + hit * 0.9 * ease((t - C.paper_hit - 0.15) / 0.3) * (t < 3 ? 1 : 0), 0.2 * (1 - hit)); mood = t > C.paper_hit ? (t < C.paper_hit + 0.4 ? 'wide' : 'squint') : 'calm'; armsDone = true; break; }
    }
  } else {   // after "siapa yang mau maju?": everyone suddenly finds their notebook fascinating
    const startle = sleepy ? clamp((t - C.freeze) / 0.15) * (1 - ease((t - C.freeze - 0.5) / 0.3)) : 0;
    writeArm(c, t, ph); arm(c, 'Left', Lw(c, 0.22, 0.93, 0.5)); headTurn(c, 0.04 * Math.sin(t * 2 + ph), 0.38 - 0.5 * startle); spine(c, 0, 0.12);
    mood = startle > 0.1 ? 'wide' : 'calm'; armsDone = true;
    if (sleepy && t - C.freeze < 0.5) { spine(c, 0, 0.55 * (1 - ease((t - C.freeze) / 0.25))); }
    if (called && !laugh) {   // heads swing toward Budi
      const k = ease((t - C.call_budi - 0.1 - (i % 5) * 0.06) / 0.25); const tgt = watching ? bp : { x: BUDI_S.x, z: BUDI_S.z - 0.4 };
      lookAtPt(c, tgt.x, tgt.z, k, 1.35); mood = (i % 3 === 0) ? 'grin' : (i % 3 === 1 ? 'smug' : 'sideeye'); if (t < C.call_budi + 0.9) mood = i % 2 ? 'wide' : 'sideeye';
      if (watching && i % 2) { const s = Math.sin(t * 22 + ph) * 0.012; c.root.position.y += Math.abs(s); mood = 'grin'; }   // stifled giggling
    }
  }
  if (laugh) {   // the whole class loses it
    const s = Math.abs(Math.sin((t - C.laugh_start) * 12 + ph)); hips(c, 0.012 * s); spine(c, 0, -0.1 - 0.08 * s); headTurn(c, 0, -0.35 - 0.12 * s); mood = 'laugh';
    arm(c, 'Left', Lw(c, 0.15, 0.62 + 0.05 * s, 0.35)); arm(c, 'Right', i % 2 ? Lw(c, -0.15, 0.62, 0.35) : Lw(c, -0.2, 0.93 + 0.25 * s, 0.5));
  }
  if (!armsDone) { arm(c, 'Left', Lw(c, 0.22, 0.93, 0.5)); arm(c, 'Right', Lw(c, -0.22, 0.93, 0.5)); }
  face(c, mood);
}

// ---------- camera ----------
let focus = V(0, 1, 0), dofD = 0, dofA = 0;
function look(p, tg, fov = 45, roll = 0) { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.aspect = WW / HH; camera.updateProjectionMatrix(); focus = tg.clone(); }
const shake = (t, a = 1) => V(Math.sin(t * 0.9) * 0.02 * a + Math.sin(t * 1.7 + 1) * 0.01 * a, Math.sin(t * 1.1 + 2) * 0.015 * a, 0);
const dof = (d, a = 0.01) => { dofD = d; dofA = a; };
function cameraFor(t) {
  dofD = 0;
  const bh = headC(budi), bp = budiPath(t);
  const hx = boardX(ANSWER.x + ANSWER.w * clamp((t - C.chalk_start) / (C.chalk_end - C.chalk_start)));   // x of the chalk tip on the board
  if (t < 2.7) {          // 1 ESTABLISH — crane down from the front corner across the class
    const u = eio(t / 2.7); look(V(lerp(4.7, 3.5, u), lerp(3.2, 1.9, u), lerp(3.9, 3.1, u)).add(shake(t, 0.4)), V(lerp(0.9, 0.6, u), lerp(0.9, 1.0, u), lerp(0.2, 1.2, u)), 66);
  } else if (t < 5.0) {   // 2 Bu Guru turns, raps the board with the ruler, asks; slow push-in from the class side
    const u = (t - 2.7) / 2.3; look(V(lerp(0.0, 0.5, u), lerp(1.2, 1.3, u), lerp(1.05, 1.5, u)).add(shake(t, 0.5)), V(GURU_P.x - 0.1, lerp(1.3, 1.4, u), GURU_P.z), lerp(38, 32, u)); dof(lerp(3.0, 2.6, u), 0.01);
  } else if (t < 5.7) {   // 3 reaction cutaways: three students avoid eye contact
    const k = Math.min(2, Math.floor((t - 5.0) / 0.233)), s = [studs[3], studs[8], studs[4]][k], h = headC(s); look(h.clone().add(V(0.3 - k * 0.3, 0.1, 1.5)).add(shake(t, 0.6)), h.clone().add(V(0, -0.02, 0)), 38); dof(1.5, 0.01);
  } else if (t < 7.0) {   // 4 "Budi." — dolly-zoom on his face + dutch tilt
    const u = eio((t - 5.7) / 1.3), dz = lerp(1.5, 3.2, u), fov = 2 * Math.atan(0.46 / dz) * 180 / Math.PI;
    look(V(bh.x + 0.05, bh.y + 0.06, bh.z + dz), bh.clone().add(V(0, -0.04, 0)), fov, -0.1 * u); dof(dz, 0.014);
  } else if (t < C.walk_start) {   // 5 he stands and scoots out, seen from the front of the room
    const u = (t - 7.0) / 1.1; look(V(-0.9, 1.45, lerp(3.2, 2.6, u)).add(shake(t, 0.5)), V(lerp(1.0, 0.7, u), 1.0, -0.3), 46); dof(lerp(3.7, 3.2, u), 0.01);
  } else if (t < 10.0) {  // 6 from behind him: the board and Bu Guru at the far end, classmates' heads swivelling
    look(V(bp.x - 0.95, 1.3, bp.z - 1.9).add(shake(t, 0.4)), V(bp.x + 0.15, 1.2, bp.z + 1.5), 44); dof(1.9, 0.008);
  } else if (t < 11.55) { // 7 he walks toward the lens: the walk feels endless
    const u = (t - 10.0) / 1.55; look(V(0.9, 1.0, 4.5), V(bp.x, 0.95, bp.z), lerp(48, 56, u)); dof(Math.max(1.0, 4.5 - bp.z), 0.01);
  } else if (t < C.chalk_end) {   // 8 beside him, a little ahead: the chalk scratches out the answer, the text appears behind the tip
    look(V(hx - 1.6, 1.5, 2.9).add(shake(t, 0.3)), V(hx + 0.55, 1.3, 4.5), 44); dof(2.2, 0.006);
  } else if (t < 13.55) { // 9 reveal: the whole answer on the board
    const u = eio((t - C.chalk_end) / 0.4); look(V(lerp(-0.4, -0.8, u), 1.5, 0.5), V(-0.85, lerp(1.55, 1.6, u), 4.6), 72);
  } else if (t < 14.3) {  // 10 the class loses it: a fast pan across the rows
    const u = eio((t - 13.55) / 0.75); look(V(0.0, 1.35, 3.3).add(shake(t, 1.4)), V(lerp(-2.3, 2.3, u), 0.95, 0.6), 62);
  } else {                // 11 Bu Guru's deadpan face, slow push-in
    const u = (t - 14.3) / 0.7; look(V(GURU_P.x + 0.15, 1.38, lerp(1.7, 1.95, u)), V(GURU_P.x, 1.36, GURU_P.z), 32); dof(lerp(2.4, 2.1, u), 0.012);
  }
}

// ---------- subtitles (burned into the picture, TikTok-safe: above the bottom UI) ----------
const out2 = document.createElement('canvas'); out2.width = WW; out2.height = HH; const og = out2.getContext('2d');
const SUBFONT = px => `800 ${px}px InterB, Inter, "DejaVu Sans", Arial, sans-serif`;
function wrap(g, text, maxW) { const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const test = cur ? cur + ' ' + w : w; if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; } if (cur) lines.push(cur); return lines; }
function drawSubs(t) {
  const S = TL.subs.find(s => t >= s.t0 && t < s.t1); if (!S) return;
  const k = WW / 1080, pop = 0.92 + 0.08 * ease((t - S.t0) / 0.12), fade = clamp((S.t1 - t) / 0.1);
  og.save(); og.globalAlpha = fade; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  const px = 60 * k * pop; og.font = SUBFONT(px); const lines = wrap(og, S.text, WW * 0.86), lh = px * 1.18;
  const narr = S.who === 'narasi', col = narr ? '#ffe9a6' : '#ffffff', tag = S.who === 'Bu Guru' ? '#ffd23f' : '#5fd9ff';
  let y = HH * 0.79 - (lines.length - 1) * lh / 2 + (narr ? 0 : px * 0.55);
  if (!narr) { og.font = SUBFONT(px * 0.62); og.lineWidth = 9 * k; og.strokeStyle = '#111'; og.fillStyle = tag; og.strokeText(S.who.toUpperCase(), WW / 2, y - lh * 0.92); og.fillText(S.who.toUpperCase(), WW / 2, y - lh * 0.92); og.font = SUBFONT(px); }
  for (const ln of lines) { og.lineWidth = 13 * k; og.strokeStyle = '#111'; og.strokeText(ln, WW / 2, y); og.fillStyle = col; og.fillText(ln, WW / 2, y); y += lh; }
  og.restore();
}

// ---------- frame ----------
function frame(t) {
  ALL.forEach(c => { c.root.visible = false; c.root.rotation.set(0, 0, 0); }); ruler.visible = chalk.visible = book.visible = ball.visible = false;
  hemi.intensity = 0.6; sun.intensity = 2.4; U.uSat.value = 1.15; U.uCon.value = 1.12; U.uWarm.value = 0.06; U.uVig.value = 0.72; renderer.toneMappingExposure = 0.66; SR.RIM.col.value.set('#ffffff');
  // chair slide when Budi gets up
  const slide = ease((t - 7.05) / 0.4); const ch = SETUP.chairs['2,2']; ch.position.z = BUDI_S.z - SET.CHAIR_BACK - 0.32 * slide; ch.rotation.y = -0.35 * slide;
  studs.forEach((c, i) => poseStudent(c, t, i)); poseGuru(t); poseBudi(t);
  if (t >= C.paper_throw && t < C.paper_hit) { const k = (t - C.paper_throw) / (C.paper_hit - C.paper_throw); ball.visible = true; ball.position.lerpVectors(THROW_FROM, THROW_TO, k).add(V(0, 0.9 * Math.sin(k * Math.PI), 0)); ball.rotation.set(k * 9, k * 7, 0); }
  ALL.forEach(c => SR.updateLimbs(c)); SETUP.update(t); SETUP.drawBoard(clamp((t - C.chalk_start) / (C.chalk_end - C.chalk_start)));
  cameraFor(t);
  const f = focus.clone(); sun.target.position.copy(f); sun.position.copy(f).addScaledVector(SUNDIR, 40); const sc = sun.shadow.camera; sc.left = sc.bottom = -9; sc.right = sc.top = 9; sc.near = 1; sc.far = 100; sc.updateProjectionMatrix();
  post.bokeh.enabled = dofD > 0; if (dofD > 0) { post.bokeh.uniforms.focus.value = dofD; post.bokeh.uniforms.aperture.value = dofA; }
  U.uTime.value = t; post.render();
  og.clearRect(0, 0, WW, HH); og.drawImage(canvas, 0, 0); drawSubs(t);
  return out2.toDataURL('image/jpeg', 0.92);
}
window.DUR = Math.min(DUR, +(Q.get('dur') || 1e9)); window.frame = frame; window.SETUP = SETUP; window.ready = true;
