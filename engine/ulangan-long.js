// "Ulangan Mendadak" versi panjang (~31 s) dengan suara ElevenLabs: timeline, caption dan gerak mulut mengikuti audio.
// ulangan-long.html?w=720&h=1280  ->  window.frame(t) mengembalikan JPEG dataURL (seek-safe: tiap frame murni fungsi dari t), window.DUR = 15.
import * as THREE from 'three';
import { makeChar, CAST } from './ulangan-chars.js';
import { buildSet, COLS, ROWS, chairZ } from './ulangan-set.js';

const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eio = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const YA = V(0, 1, 0);

for (const [fam, url, w] of [['Anton', './node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', '400'], ['InterB', './node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2', '900']]) {
  try { const f = new FontFace(fam, `url(${url})`, { weight: w }); await f.load(); document.fonts.add(f); } catch (e) { console.log('font not available:', fam); }
}
const TL = await (await fetch('./film/ulangan-long-timeline.json')).json();
const ENV = await (await fetch('./film/ulangan-long-env.json')).json();
const C = TL.cues, DUR = TL.duration;

// ---------- renderer / cahaya ----------
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#d9cdb4');
const camera = new THREE.PerspectiveCamera(45, WW / HH, 0.03, 60);
const hemi = new THREE.HemisphereLight('#fff6e6', '#b59a78', 1.35); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d6', 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
sun.position.set(-7, 9, 3); sun.target.position.set(0, 0, 0.4); scene.add(sun, sun.target);
{ const sc = sun.shadow.camera; sc.left = sc.bottom = -7; sc.right = sc.top = 7; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix(); }

// ---------- dunia & tokoh ----------
const SET = buildSet(scene, 'Anton, InterB, sans-serif');
const SEATS = { budi: [0, 0], raka: [0, 1], dito: [0, 2], sinta: [1, 0], siti: [1, 1], bagas: [1, 2], rina: [2, 0], anto: [2, 1] };
const studs = {}; Object.entries(SEATS).forEach(([n, [r, c]], i) => { const ch = makeChar(CAST[n]); ch.name = n; ch.idx = i; ch.order = c * 0.9 + r; ch.root.position.set(COLS[c], 0, chairZ(ROWS[r])); scene.add(ch.root); studs[n] = ch; });
const ratna = makeChar(CAST.ratna); ratna.name = 'ratna'; scene.add(ratna.root);
const stack = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.28), new THREE.MeshToonMaterial({ color: '#f7f3e6' })); scene.add(stack);
const PAPERS = Object.values(studs).map(c => { const [r, cc] = SEATS[c.name]; const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.006, 0.3), new THREE.MeshToonMaterial({ color: '#ffffff' })); m.position.set(COLS[cc], 0.592, ROWS[r] + 0.1); m.rotation.y = (c.idx % 3 - 1) * 0.12; m.visible = false; m.receiveShadow = true; scene.add(m); return m; });
const ZS = [0, 1, 2].map(k => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.font = '110px Anton, InterB, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#2b1b33'; g.strokeText('Z', 64, 70); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 70); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.visible = false; scene.add(sp); return sp; });
const chalk = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.07), new THREE.MeshBasicMaterial({ color: '#ffffff' })); scene.add(chalk);

// ---------- jalur Bu Ratna (semua waktu dari timeline) ----------
const CHX0 = -0.8, CHX1 = 0.8, PI = Math.PI;
function ratnaPath(t) {
  if (t < C.walk1) { const s = clamp((t - C.walk0) / (C.walk1 - C.walk0)), x = lerp(5.4, 1.0, s); return { x, z: lerp(-1.9, -2.3, ease((2.0 - x) / 1.4)), yaw: lerp(-PI / 2, 0, ease((2.4 - x) / 1.5)) }; }
  if (t < C.to_board0) return { x: 1.0, z: -2.3, yaw: 0 };
  if (t < C.chalk_start) { const u = (t - C.to_board0) / (C.chalk_start - C.to_board0); return { x: lerp(1.0, -0.55, ease(u)), z: lerp(-2.3, -2.55, u), yaw: lerp(0, -PI, ease(u)) }; }
  if (t < C.chalk_end) { const p = clamp((t - C.chalk_start) / (C.chalk_end - C.chalk_start)); return { x: -0.55 + (CHX1 + 0.25 + 0.55) * p, z: -2.55, yaw: -PI }; }
  return { x: CHX1 + 0.25, z: -2.55, yaw: lerp(-PI, 0, ease((t - C.turn2) / 0.45)) };
}
const DT = 0.02, DIST = [0]; for (let i = 1; i <= Math.ceil(DUR / DT) + 2; i++) { const a = ratnaPath((i - 1) * DT), b = ratnaPath(i * DT); DIST.push(DIST[i - 1] + Math.hypot(b.x - a.x, b.z - a.z)); }
const distAt = t => { const f = clamp(t, 0, DUR) / DT, i = Math.floor(f); return lerp(DIST[i], DIST[i + 1] ?? DIST[i], f - i); };

// gerak mulut dari volume suara asli: who = raka | dito | ratna
function mouthFor(who, t) {
  const L = TL.lines.find(l => l.who === who && t >= l.t0 && t < l.t1); if (!L) return null;
  const v = ENV[L.env][Math.floor((t - L.t0 + L.src0) * 100)] ?? 0;
  return v > 0.55 ? 'open' : v > 0.2 ? 'o' : 'flat';
}
const withMouth = (e, who, t) => { const m = mouthFor(who, t); return m ? e.split(':')[0] + ':' + m : e; };

function walkPose(c, t, speed, vel, yaw) {
  const P = c.P, phase = distAt(t) * Math.PI * 2 / 1.1, k = clamp(speed / 1.0);
  const dir = vel.clone().setY(0); if (dir.lengthSq() < 1e-6) return; dir.normalize().applyAxisAngle(YA, -yaw);
  const amp = 0.17 * k, lift = 0.085 * k;
  for (const [s, ph] of [['L', 0], ['R', Math.PI]]) {
    const q = phase + ph, base = V(s === 'L' ? -0.1 : 0.1, 0.035, 0.02);
    P['foot' + s].copy(base).addScaledVector(dir, amp * Math.sin(q)); P['foot' + s].y += lift * Math.max(0, Math.cos(q));
    P['hand' + s].z += 0.17 * k * Math.sin(q + Math.PI) * dir.z; P['hand' + s].x += 0.17 * k * Math.sin(q + Math.PI) * dir.x * 0.5;
  }
  P.bob = 0.014 * k * Math.abs(Math.sin(phase)); P.lean.x = 0.05 * k;
}

function poseRatna(t) {
  const c = ratna, p = ratnaPath(t), p2 = ratnaPath(t + 0.02); c.reset(); c.pallor = 0; c.sweat = 0;
  c.root.position.set(p.x, 0, p.z); c.P.yaw = p.yaw;
  const vel = V((p2.x - p.x) / 0.02, 0, (p2.z - p.z) / 0.02), speed = vel.length(), P = c.P;
  c.setExpr(withMouth(t >= C.smirk ? 'flat:smirk' : 'flat:flat', 'ratna', t));
  if (speed > 0.05) walkPose(c, t, speed, vel, p.yaw);
  const holding = t < C.to_board0 + 0.1;
  if (holding) { P.handR.set(0.22, 0.55, 0.22); P.poleArmR.set(0.7, -0.6, -0.3); const g = ease((t - C.say0 + 0.2) / 0.3) * (1 - ease((t - C.say1) / 0.3)); P.handR.lerp(V(0.2, 0.86, 0.26), g); }
  else { P.handR.set(0.2, 0.52, 0.2); P.poleArmR.set(0.7, -0.6, -0.3); }
  if (t >= C.chalk_start - 0.5 && t < C.turn2) {
    const raise = ease((t - (C.chalk_start - 0.4)) / 0.3) * (1 - ease((t - C.chalk_end) / 0.25));
    const pr = clamp((t - C.chalk_start) / (C.chalk_end - C.chalk_start)), cx = lerp(CHX0, CHX1, pr);
    c.update(t);
    const wt = V(cx, 1.2 + 0.07 * Math.sin(t * 15) + 0.03 * Math.sin(t * 37), -2.9), loc = c.worldToRig(wt);
    P.handL.lerp(loc, raise); P.poleArmL.set(-0.5, -1, -0.3);
  }
  if (t >= C.turn2) P.handL.set(-0.2, 0.5, 0.18);
  if (t >= C.say0 && t < C.say1) P.hp = 0.04 * Math.sin(t * 7);
  c.update(t);
  const w = V(); c.limbs.armL.end.getWorldPosition(w);
  chalk.visible = t >= C.chalk_start - 0.3 && t < C.turn2 + 0.3; chalk.position.copy(w).add(V(0, 0.02, 0)); chalk.rotation.set(0.5, 0, 0.4);
  stack.visible = holding && t > C.walk0 - 0.3; if (stack.visible) { const h = V(); c.limbs.armR.end.getWorldPosition(h); stack.position.copy(h).add(V(0, 0.05, 0.02)); stack.rotation.set(0, p.yaw + 0.3, 0.1); }
}

// ---------- murid ----------
function poseStudent(c, t, i) {
  const n = c.name; c.reset().sit(); const P = c.P; P.yaw = PI; c.pallor = 0; c.sweat = 0;
  const al = ease((t - C.alert) / 0.3), S = c.S;
  P.lean.x = lerp(0.14, 0, al); P.hp = lerp(0.12, -0.04, al);
  P.bob = 0.004 * Math.sin(t * 1.9 + i * 1.3); P.hr = 0.02 * Math.sin(t * 0.9 + i * 2.1);
  // semua menoleh ke pintu saat terbuka, lalu menghadap depan setelah Bu Ratna sampai
  P.hy = -0.55 * ease((t - C.alert) / 0.35) * (1 - ease((t - C.face) / 0.5));
  let e = 'dot:flat';
  const slumpK = ease((t - C.slump - c.order * C.slump_step) / 0.45);
  if (n === 'raka') {
    const prop = V(-0.26, 0.84, 0.13);
    if (t < C.alert) { P.handL.copy(prop); P.hr = 0.2; P.hp = 0.05; P.lean.x = 0.08; e = 'closed:flat'; }
    else { P.handL.lerp(prop, 1 - al); e = 'flat:flat'; }
    if (t >= C.shock) {
      const j = Math.exp(-(t - C.shock) * 7); P.lean.x = -0.1 * j; P.hp = -0.12 * j; P.hy = 0; e = 'shock:o'; c.pallor = 0.85 * ease((t - C.shock) / 0.5);
      if (t >= C.drip) { e = 'worry:wavy'; c.sweat = 1; P.hr = 0.05 * Math.sin(t * 22) * ease((t - C.drip) / 0.2) * (t < C.whoosh ? 1 : 0.3); }
      if (t >= C.raka_say0 && t < C.raka_say1 + 0.15) { e = withMouth('worry:wavy', 'raka', t); P.hp = -0.03 + 0.05 * Math.sin(t * 9); }
      if (t >= C.whoosh) P.hy = -0.5 * ease((t - C.whoosh) / 0.4);
    }
  } else if (n === 'dito') {
    if (t >= C.dito_cocky && t < C.dito_shock) { e = 'happy:smirk'; P.handL.lerp(V(-0.13, 1.16, 0.25), ease((t - C.dito_cocky) / 0.3)); P.hr = -0.06; P.hy *= 0; }
    if (t >= C.dito_shock) {
      const k = ease((t - C.dito_shock) / 0.4); e = t < C.dito_shock + 0.5 ? 'shock:o' : 'worry:wavy'; c.pallor = 0.85 * k; if (t >= C.dito_shock + 0.5) c.sweat = 1; P.lean.x = -0.08 * Math.exp(-(t - C.dito_shock) * 7);
      if (t >= C.dito_say0 && t < C.dito_say1 + 0.1) { e = withMouth('worry:wavy', 'dito', t); P.hp = -0.03 + 0.05 * Math.sin(t * 9); }
    }
  } else if (n === 'budi') { e = (t > 0.7 && t < 1.9) ? 'closed:o' : 'dot:flat'; if (t < C.alert) P.hp = 0.12 - 0.08 * Math.sin((t - 0.7) * 2.4) * (t > 0.7 && t < 1.9 ? 1 : 0); }
  else if (n === 'sinta') e = t < C.alert ? 'happy:smile' : (t > C.chalk_start ? 'flat:flat' : 'dot:flat');
  else if (n === 'siti') e = t < C.alert ? 'happy:smile' : 'dot:flat';
  else if (n === 'bagas') { if (t < C.alert) { e = 'angry:smirk'; P.lean.x = -0.12; } else e = 'angry:flat'; }
  else if (n === 'rina') e = t > C.ulangan ? 'worry:wavy' : 'dot:flat';
  else if (n === 'anto') {
    if (t < C.alert) { e = 'closed:flat'; P.hp = 0.3 + 0.03 * Math.sin(t * 2); P.lean.x = 0.2 + 0.02 * Math.sin(t * 2); }
    else if (t < C.alert + 0.5) { e = 'shock:o'; P.lean.x = -0.06; P.hp = -0.08; } else e = 'dot:flat';
    if (t < C.alert + 0.35) { const k = ease((t - C.alert + 0.05) / 0.3); P.lean.x = lerp(0.2, -0.05, k); P.hp = lerp(0.3, -0.08, k); }
  }
  if (slumpK > 0) { P.lean.x = lerp(P.lean.x, 0.6, slumpK); P.hp = lerp(P.hp, 0.9, slumpK); P.hy = lerp(P.hy, 0, slumpK); P.hr = lerp(P.hr, 0.1 * (c.idx % 2 ? 1 : -1), slumpK); if (slumpK > 0.3) e = 'closed:sad'; c.sweat = 0; }
  c.setExpr(e); c.update(t);
  // selembar kertas muncul di meja saat Bu Ratna menyuruh
  const pp = PAPERS[i], tp = C.papers + c.order * 0.16; pp.visible = t >= tp; if (pp.visible) { const k = ease((t - tp) / 0.12); pp.scale.set(k, 1, k); }
}

// ---------- kamera ----------
function look(p, tg, fov = 45, roll = 0) { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix(); }
const shake = (t, a) => V(Math.sin(t * 61) * a, Math.sin(t * 73 + 1) * a, 0);
function cameraFor(t) {
  const rp = ratna.root.position, hv = V();
  if (t < C.zzz_start) { const u = t / C.zzz_start; look(V(lerp(-2.5, -1.9, u), lerp(1.9, 1.7, u), lerp(-2.4, -2.1, u)), V(0.3, 0.9, 0.8), 60); }
  else if (t < 4.57) { const u = (t - C.zzz_start) / (4.57 - C.zzz_start); studs.anto.head.getWorldPosition(hv); look(V(lerp(0.45, 0.35, u), 1.3, lerp(2.0, 1.88, u)), hv.add(V(0, -0.05, 0)), 58); }
  else if (t < 9.3) { const tg = V(3.2, 1.15, -1.9).lerp(V(rp.x, 1.15, rp.z), ease((t - (C.walk0 + 1.3)) / 1.6)); look(V(-1.0, 2.0, 1.8), tg, 55); }
  else if (t < C.chalk_start) { const u = clamp((t - 9.3) / 3.2); look(V(lerp(0.15, 0.3, u), 1.5, lerp(-0.85, -0.9, u)), V(rp.x, 1.38, rp.z), lerp(44, 41, u)); }
  else if (t < C.turn2) { const pr = clamp((t - C.chalk_start) / (C.chalk_end - C.chalk_start)), cx = lerp(CHX0, CHX1, pr), u = (t - C.chalk_start) / (C.turn2 - C.chalk_start); look(V(lerp(-1.5, -1.0, u), 1.5, -1.3), V(cx * 0.45 + 0.15, 1.3, -2.9), 50); }
  else if (t < C.turn2 + 0.65) { const u = (t - C.turn2) / 0.65; look(V(lerp(0.2, 0.05, u), 1.65, lerp(-0.7, -0.9, u)), V(0.0, 1.25, -2.95), 68); }
  else if (t < C.shock - 0.1) { look(V(0.3, 1.5, -0.6), V(rp.x, 1.4, rp.z), 36); }
  else if (t < C.whoosh) { const u = clamp((t - C.shock) / 3.9), z = lerp(-1.75, -1.55, u) - (t >= C.raka_say0 ? 0.12 * ease((t - C.raka_say0) / 0.4) : 0), s = t > C.shock ? shake(t, 0.006 * Math.exp(-(t - C.shock) * 3) + (t >= C.raka_say0 && t < C.raka_say1 ? 0.003 : 0)) : V(); look(V(0.12, 1.2, z).add(s), V(0, 1.02, -0.05), 38); }
  else if (t < C.slump) { const w = eio((t - C.whoosh) / 0.35), cx = lerp(0.12, 1.42, w), u = clamp((t - C.whoosh - 0.35) / 3.5); look(V(cx, 1.16, lerp(-1.75, -1.55, u)), V(cx + 0.05, 1.0, -0.05), 38, 0.07 * Math.sin(w * PI)); }
  else if (t < C.slump + 1.7) { const u = (t - C.slump) / 1.7; look(V(-2.6, 1.6, lerp(-2.5, -2.2, u)), V(0.1, 0.9, 0.6), 60); }
  else { const u = (t - C.slump - 1.7) / (DUR - C.slump - 1.7); look(V(0, 2.0, lerp(3.55, 3.3, u)), V(0.55, 1.25, -2.4), 58); }
}

// ---------- grading & teks ----------
const out2 = document.createElement('canvas'); out2.width = WW; out2.height = HH; const og = out2.getContext('2d');
const SUB = px => `900 ${px}px InterB, "DejaVu Sans", Arial, sans-serif`;
function drawSubs(t) {
  const S = TL.subs.find(s => t >= s.t0 && t < s.t1); if (!S) return;
  const k = WW / 1080, px = 78 * k, lh = px * 1.25, fade = clamp((S.t1 - t) / 0.08);
  og.save(); og.globalAlpha = fade; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  S.lines.forEach((ln, li) => {
    const ws = ln.map(([w, , hl]) => { og.font = SUB(hl ? px * 1.15 : px); return { w, hl, width: og.measureText(w).width }; }), gap = px * 0.3;
    let x = (WW - (ws.reduce((a, b) => a + b.width, 0) + gap * (ws.length - 1))) / 2; const y = HH * 0.13 + li * lh;
    ln.forEach(([w, tw, hl], i) => {
      const o = ws[i]; if (t >= tw) { const a = ease((t - tw) / 0.1), s = 0.72 + 0.28 * a; og.save(); og.translate(x + o.width / 2, y); og.scale(s, s); og.globalAlpha = fade * a; og.font = SUB(hl ? px * 1.15 : px);
        og.lineWidth = 14 * k; og.strokeStyle = '#17101c'; og.strokeText(w, 0, 0); og.fillStyle = hl ? '#ffe21f' : '#ffffff'; og.fillText(w, 0, 0); og.restore(); }
      x += o.width + gap;
    });
  });
  og.restore();
}
function grade(t) {
  const warm = ease((t - (C.shock - 0.3)) / 0.6) * 0.3, cold = (1 - ease((t - C.alert) / 0.6)) * 0.12;
  og.save(); og.globalCompositeOperation = 'soft-light'; if (warm > 0) { og.fillStyle = `rgba(255,140,50,${warm})`; og.fillRect(0, 0, WW, HH); } if (cold > 0) { og.fillStyle = `rgba(120,150,190,${cold})`; og.fillRect(0, 0, WW, HH); } og.restore();
  const g = og.createRadialGradient(WW / 2, HH / 2, Math.min(WW, HH) * 0.35, WW / 2, HH / 2, HH * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,5,15,0.42)'); og.fillStyle = g; og.fillRect(0, 0, WW, HH);
}

// ---------- frame ----------
function frame(t) {
  SET.setDoor(-1.55 * ease((t - C.door_open) / 0.55)); SET.clock(t);
  Object.values(studs).forEach(c => poseStudent(c, t, c.idx)); poseRatna(t);
  // huruf Z di atas kepala Anto yang tertidur
  studs.anto.head.getWorldPosition(ZS[0].position); const hp0 = ZS[0].position.clone();
  ZS.forEach((z, k) => { const r = ((t * 0.45 + k / 3) % 1); z.visible = t < C.alert && t > 0.4; z.position.copy(hp0).add(V(0.22 + 0.12 * r * (k + 1) * 0.6, 0.36 + r * 0.45, 0)); z.scale.setScalar(0.12 + 0.08 * k); z.material.opacity = Math.sin(r * PI); });
  SET.drawBoard(clamp((t - C.chalk_start) / (C.chalk_end - C.chalk_start)));
  cameraFor(t); renderer.render(scene, camera);
  og.clearRect(0, 0, WW, HH); og.drawImage(canvas, 0, 0); grade(t); drawSubs(t);
  return out2.toDataURL('image/jpeg', 0.92);
}
window.DUR = Math.min(DUR, +(Q.get('dur') || 1e9)); window.frame = frame; window.ready = true;
