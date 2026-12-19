// Dunia "Petir di Lapangan Upacara": lapangan, tiang bendera, gedung sekolah, papan aturan, langit/awan, hujan, petir.
// Semua primitif three.js + tekstur canvas. Semuanya fungsi dari waktu (seek-safe), tanpa model lama.
import * as THREE from 'three';
import { toon, mk } from './ulangan-chars.js';

export const POLE = { x: 0, z: -1.2, h: 5.0 };
export const PORCH = { x0: 5.0, x1: 8.0 };
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (cv, rep) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function buildWorld(scene, font) {
  const g = new THREE.Group(); scene.add(g);
  const add = (m, cast = false, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; g.add(m); return m; };
  const box = (w, h, d, col, x, y, z, cast = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(col)); m.position.set(x, y, z); return add(m, cast, true); };

  // ---- tanah ----
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), toon('#86b95f')); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.01; add(grass);
  const [fc, fg] = cnv(1024, 1024); fg.fillStyle = '#d9d3c3'; fg.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { fg.fillStyle = `rgba(150,140,120,${0.05 + rnd() * 0.07})`; fg.beginPath(); fg.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 40, 6 + rnd() * 20, rnd() * 3, 0, 7); fg.fill(); }
  fg.strokeStyle = 'rgba(255,255,255,0.85)'; fg.lineWidth = 6; for (let i = 0; i < 6; i++) { const y = 130 + i * 140; fg.beginPath(); fg.moveTo(60, y); fg.lineTo(964, y); fg.stroke(); }
  fg.lineWidth = 8; fg.strokeRect(30, 30, 964, 964);
  const field = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), toon('#ffffff', { map: tex(fc) })); field.rotation.x = -Math.PI / 2; field.position.set(0, 0.003, 4); add(field);
  const porch = box(3.2, 0.06, 7, '#c8c1b0', 6.6, 0.03, 2.0, false);

  // ---- gedung sekolah (di kanan, fasad menghadap -x) ----
  const [wc, wg] = cnv(512, 256); wg.fillStyle = '#f1e3c2'; wg.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 4; i++) { const x = 20 + i * 122; wg.fillStyle = '#6a4a2c'; wg.fillRect(x - 5, 60, 110, 130); wg.fillStyle = '#9fd3ea'; wg.fillRect(x, 65, 48, 120); wg.fillRect(x + 54, 65, 46, 120); wg.fillStyle = 'rgba(255,255,255,0.4)'; wg.fillRect(x + 6, 70, 14, 108); }
  wg.fillStyle = '#d9c8a2'; wg.fillRect(0, 226, 512, 30);
  const facade = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.4), toon('#ffffff', { map: tex(wc, [1, 1]) })); facade.rotation.y = -Math.PI / 2; facade.position.set(8.0, 1.7, 5); add(facade);
  box(6, 3.4, 22, '#e6d7b5', 11, 1.7, 5, true);
  const roof = box(7, 0.3, 24, '#c5683a', 10.8, 3.6, 5, true); roof.rotation.z = 0.06;
  box(2.6, 2.2, 0.06, '#6b4426', 7.98, 1.1, 2.0, false).rotation.y = 0;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 1.5), toon('#7a4e2c')); door.position.set(7.97, 1.05, 2.0); add(door);
  box(3.4, 0.14, 7.4, '#b9ab8c', 6.3, 2.75, 2.0, true);                       // atap teras
  for (const z of [-1.4, 5.4]) box(0.14, 2.7, 0.14, '#e6d7b5', 4.75, 1.35, z, true);

  // ---- latar belakang: pagar, pohon, bukit ----
  const fence = box(30, 0.9, 0.08, '#e8e1cf', 0, 0.45, 16, false); for (let i = -14; i <= 14; i++) box(0.05, 1.0, 0.1, '#a9a18a', i, 0.5, 16, false);
  const tree = (x, z, s = 1) => { const t = new THREE.Group(); const tr = mk(new THREE.CylinderGeometry(0.12 * s, 0.17 * s, 1.5 * s, 10), toon('#7b5230'), 0.005); tr.position.y = 0.75 * s; t.add(tr);
    for (const [dx, dy, dz, r] of [[0, 2.0, 0, 0.95], [0.5, 1.7, 0.2, 0.7], [-0.5, 1.75, -0.1, 0.72], [0.1, 2.55, 0, 0.6]]) { const l = mk(new THREE.SphereGeometry(r * s, 16, 12), toon('#4f9a45'), 0.006); l.position.set(dx * s, dy * s, dz * s); t.add(l); }
    t.position.set(x, 0, z); g.add(t); return t; };
  for (const [x, z, s] of [[-9, 14, 1.4], [-5, 17, 1.2], [-1, 18, 1.5], [3, 17.5, 1.3], [-12, 6, 1.4], [-11, -2, 1.2], [-8, -6, 1.3], [12, 20, 1.5]]) tree(x, z, s);
  tree(-6.5, 0.8, 1.2);                                                       // pohon dekat lapangan (tempat "berteduh")
  const hillC = ['#6fa061', '#5b8d57', '#7fae6b'];
  for (let i = 0; i < 9; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(9 + rnd() * 6, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), toon(hillC[i % 3])); h.position.set(-50 + i * 14, -0.5, 52 + rnd() * 6); h.scale.y = 0.5 + rnd() * 0.3; add(h, false, false); }

  // ---- papan aturan ----
  const [sc, sg] = cnv(512, 640); sg.fillStyle = '#f7f1df'; sg.fillRect(0, 0, 512, 640); sg.fillStyle = '#c0392b'; sg.fillRect(0, 0, 512, 150);
  sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.fillStyle = '#fff'; sg.font = `80px ${font}`; sg.fillText('ATURAN', 256, 80);
  sg.fillStyle = '#2b1b33'; sg.font = `74px ${font}`; sg.fillText('ADA PETIR', 256, 250);
  sg.font = `110px ${font}`; sg.fillText('⚡', 256, 370); sg.fillStyle = '#c0392b'; sg.font = `84px ${font}`; sg.fillText('UPACARA', 256, 500); sg.fillText('BUBAR!', 256, 580);
  sg.strokeStyle = '#2b1b33'; sg.lineWidth = 10; sg.strokeRect(5, 5, 502, 630);
  const sign = new THREE.Group(); sign.position.set(-2.6, 0, -2.2);
  const panel = mk(new THREE.BoxGeometry(1.0, 1.25, 0.06), toon('#e9dfc6'), 0.004); panel.position.y = 1.15; sign.add(panel);
  const spanel = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.15), new THREE.MeshBasicMaterial({ map: tex(sc) })); spanel.position.set(0, 1.15, -0.034); spanel.rotation.y = Math.PI; sign.add(spanel);
  for (const x of [-0.4, 0.4]) { const l = mk(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), toon('#6e6e78'), 0.004); l.position.set(x, 0.45, 0); sign.add(l); }
  g.add(sign);

  // ---- tiang bendera ----
  const pole = new THREE.Group(); pole.position.set(POLE.x, 0, POLE.z); g.add(pole);
  const base = mk(new THREE.CylinderGeometry(0.2, 0.26, 0.22, 20), toon('#b8b8c2'), 0.005); base.position.y = 0.11; pole.add(base);
  const shaft = mk(new THREE.CylinderGeometry(0.045, 0.06, POLE.h, 14), toon('#d0d3dc'), 0.005); shaft.position.y = POLE.h / 2; pole.add(shaft);
  const ball = mk(new THREE.SphereGeometry(0.09, 16, 12), toon('#e6c43a'), 0.005); ball.position.y = POLE.h + 0.06; pole.add(ball);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, POLE.h - 0.4, 6), new THREE.MeshBasicMaterial({ color: '#f2efe6' })); rope.position.set(0.1, POLE.h / 2 - 0.1, 0); pole.add(rope);
  const [fcnv, fgx] = cnv(256, 170); fgx.fillStyle = '#d83a2f'; fgx.fillRect(0, 0, 256, 85); fgx.fillStyle = '#ffffff'; fgx.fillRect(0, 85, 256, 85); fgx.strokeStyle = '#2b1b33'; fgx.lineWidth = 8; fgx.strokeRect(2, 2, 252, 166);
  const flagGeo = new THREE.PlaneGeometry(1.3, 0.87, 16, 6), flagBase = flagGeo.attributes.position.array.slice();
  const flagMat = new THREE.MeshToonMaterial({ map: tex(fcnv), side: THREE.DoubleSide, color: '#ffffff' });
  const flag = new THREE.Mesh(flagGeo, flagMat); flag.castShadow = true; pole.add(flag);
  const flagPose = (t, y, amp, charred, sx = 1) => {
    const p = flagGeo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x0 = flagBase[i * 3] + 0.65, y0 = flagBase[i * 3 + 1];
      p.setXYZ(i, -(0.08 + x0) * sx, y0, amp * Math.sin(x0 * 5.0 - t * 6 + y0) * 0.1 * x0 + amp * 0.02 * Math.sin(t * 3)); p.setY(i, y0 - amp * 0.08 * x0 * x0 + (1 - Math.min(1, amp * 2)) * -0.28 * x0); }
    p.needsUpdate = true; flagGeo.computeVertexNormals(); flag.position.y = y; flagMat.color.set(charred ? '#3a332e' : '#ffffff'); };
  flagPose(0, 1.6, 1, 0);

  // ---- langit & awan ----
  const clouds = new THREE.Group(); scene.add(clouds); const cmats = [];
  const cloud = (x, y, z, s) => { const c = new THREE.Group(); const m = toon('#ffffff', { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.55 }); cmats.push(m);
    for (const [dx, dy, r] of [[0, 0, 1], [1.1, -0.1, 0.8], [-1.1, -0.05, 0.85], [0.5, 0.45, 0.8], [-0.5, 0.4, 0.75], [1.8, -0.2, 0.55], [-1.8, -0.2, 0.55]]) { const sp = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); sp.position.set(dx, dy, 0); sp.scale.y = 0.75; c.add(sp); }
    c.position.set(x, y, z); c.scale.setScalar(s); clouds.add(c); return c; };
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + rnd() * 0.2, r = 40 + rnd() * 12; cloud(Math.cos(a) * r, 10 + rnd() * 5, Math.sin(a) * r + 8, 5 + rnd() * 4); }
  for (let i = 0; i < 6; i++) cloud(-14 + (i % 3) * 14 + rnd() * 3, 24 + rnd() * 2, -6 + Math.floor(i / 3) * 14, 7 + rnd() * 3);
  const skyA = new THREE.Color('#8fd0ff'), skyB = new THREE.Color('#33405a'), skyC = new THREE.Color('#1c2233');
  const cloudA = new THREE.Color('#ffffff'), cloudB = new THREE.Color('#566079'), cloudC = new THREE.Color('#2f3547');
  const tmp = new THREE.Color();
  const mix3 = (out, a, b, c, k) => k < 1 ? out.copy(a).lerp(b, k) : out.copy(b).lerp(c, Math.min(1, k - 1));
  const applySky = (k) => { mix3(tmp, skyA, skyB, skyC, k); scene.background = scene.background || new THREE.Color(); scene.background.copy(tmp); if (scene.fog) scene.fog.color.copy(tmp);
    mix3(tmp, cloudA, cloudB, cloudC, k); cmats.forEach(m => { m.color.copy(tmp); m.emissive.copy(tmp); }); };
  scene.fog = new THREE.Fog('#8fd0ff', 34, 110);

  // ---- petir ----
  const bolts = [];
  function makeBolt(x0, y0, z0, x1, y1, z1, rad, jit, seedN) {
    let s2 = seedN; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    const grp = new THREE.Group(); const N = 14;
    const pts = [V(x0, y0, z0)]; for (let i = 1; i < N; i++) { const k = i / N; pts.push(V(x0 + (x1 - x0) * k + (r2() - 0.5) * jit * (1 - k * 0.3), y0 + (y1 - y0) * k, z0 + (z1 - z0) * k + (r2() - 0.5) * jit * 0.4)); } pts.push(V(x1, y1, z1));
    const core = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 80, rad, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }));
    const glow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 80, rad * 2.6, 6), new THREE.MeshBasicMaterial({ color: '#ffe86b', transparent: true, opacity: 0.45, fog: false, depthWrite: false }));
    grp.add(glow, core);
    for (let b = 0; b < 3; b++) { const i0 = 3 + Math.floor(r2() * 7), p0 = pts[i0], q = p0.clone().add(V((r2() - 0.5) * jit * 2.6, -(y0 - y1) * (0.18 + r2() * 0.2), (r2() - 0.5) * jit));
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p0.clone().lerp(q, 0.5).add(V((r2() - 0.5) * jit * 0.5, 0, 0)), q]), 12, rad * 0.55, 5), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }))); }
    grp.visible = false; scene.add(grp); return grp;
  }
  bolts.push(makeBolt(8, 17, 30, 6, 0, 28, 0.28, 3.0, 11), makeBolt(-5, 17, 22, -6, 0, 20, 0.2, 2.2, 23), makeBolt(3.5, 16, 12, 3, 0, 10, 0.15, 1.8, 37));
  const strike = makeBolt(1.4, 19, -2.2, 0.06, POLE.h + 0.1, POLE.z, 0.07, 1.4, 53); bolts.push(strike);

  // ---- hujan ----
  const RN = 900, rg = new THREE.BufferGeometry(), rp = new Float32Array(RN * 6), rs = []; for (let i = 0; i < RN; i++) rs.push([-8 + rnd() * 22, rnd() * 9, -7 + rnd() * 20, 0.5 + rnd() * 0.6]);
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.55, fog: false })); rain.frustumCulled = false; scene.add(rain);
  const rainSet = (count, phase, len) => { for (let i = 0; i < RN; i++) { const [x, y0, z, v] = rs[i], y = 9 - ((y0 + phase * v) % 9 + 9) % 9;
      rp.set([x, y, z, x - len * 0.08, y + len, z], i * 6); } rg.attributes.position.needsUpdate = true; rg.setDrawRange(0, Math.floor(count) * 2); };

  // ---- hangus, asap, percik ----
  const [sc2, sg2] = cnv(256, 256); const gr = sg2.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(15,10,10,0.95)'); gr.addColorStop(0.55, 'rgba(25,18,15,0.8)'); gr.addColorStop(1, 'rgba(25,18,15,0)'); sg2.fillStyle = gr; sg2.fillRect(0, 0, 256, 256);
  sg2.strokeStyle = 'rgba(10,6,6,0.9)'; sg2.lineWidth = 5; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; sg2.beginPath(); sg2.moveTo(128, 128); sg2.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a + 0.3) * 118); sg2.stroke(); }
  const scorch = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: tex(sc2), transparent: true, depthWrite: false })); scorch.rotation.x = -Math.PI / 2; scorch.position.set(0.3, 0.012, POLE.z); scorch.visible = false; scene.add(scorch);
  const smoke = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshBasicMaterial({ color: '#4a4a52', transparent: true, opacity: 0.6, depthWrite: false })); m.visible = false; scene.add(m); smoke.push(m); }
  const sparks = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#bfe8ff', fog: false })); m.visible = false; scene.add(m); sparks.push(m); }

  return { group: g, pole, ball, flagPose, applySky, bolts, strike, rainSet, scorch, smoke, sparks, sign, clouds,
    boltOn(i, on) { bolts[i].visible = on; } };
}
