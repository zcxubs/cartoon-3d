// "Tragedi Titanic" — 3D + 2D educational short (9:16). titanic.html?w=1080&h=1920  ->  window.frame(t) returns a JPEG dataURL (seek-safe: every frame is a pure function of t).
// Timing: film/titanic-timeline.json (narration alignment, word level) + film/titanic-cues.json (visual/SFX cues). No characters: ships, sea, ice, and 2D infographics.
import * as THREE from 'three';
import { makePost } from './post.js';

const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 1080), HH = +(Q.get('h') || 1920);
const K = WW / 720;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eio = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

for (const [fam, url] of [['Anton', './node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2'], ['InterB', './node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2']]) {
  try { const f = new FontFace(fam, `url(${url})`); await f.load(); document.fonts.add(f); } catch (e) { console.log('font not available:', fam); }
}
const TL = await (await fetch('./film/titanic-timeline.json')).json();
const CUE = await (await fetch('./film/titanic-cues.json')).json();
const DUR = TL.duration;
let LAND = null; try { const topo = await (await fetch('./node_modules/world-atlas/land-110m.json')).json(); LAND = topojson.feature(topo, topo.objects.land); } catch (e) { console.log('land data missing'); }

// ---------- renderer / light / post ----------
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, WW / HH, 0.05, 600);
const hemi = new THREE.HemisphereLight('#ffffff', '#445566', 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.4); scene.add(sun, sun.target);
const post = makePost({ renderer, scene, camera, W: WW, H: HH }); const U = post.grade.uniforms;
post.bloomPass.threshold = 0.85; post.bloomPass.strength = 0.5;
function look(p, tg, fov = 45, roll = 0) { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.aspect = WW / HH; camera.updateProjectionMatrix(); }
const shake = (t, a = 1) => V(Math.sin(t * 61) * 0.05 * a + Math.sin(t * 37 + 1) * 0.03 * a, Math.sin(t * 53 + 2) * 0.05 * a, Math.sin(t * 43) * 0.03 * a);

// ---------- toon material ----------
const GM = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: GM, ...o });
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });

// ---------- sky dome, stars, ocean, seabed ----------
const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: V(0, 0.2, 1) }, sunAmt: { value: 0 }, sunExp: { value: 30 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 top, mid, bot, sunCol, sunDir; uniform float sunAmt, sunExp; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(mid, top, pow(clamp(h, 0.0, 1.0), 0.5)) : mix(mid, bot, clamp(-h * 4.0, 0.0, 1.0)); c = h > 0.0 ? c : mix(mid, bot, clamp(-h * 4.0, 0.0, 1.0)); float s = pow(max(dot(normalize(vP), normalize(sunDir)), 0.0), sunExp); c += sunCol * s * sunAmt; gl_FragColor = vec4(c, 1.0); }' }));
sky.renderOrder = -10; scene.add(sky);
const STARS = (() => { const n = 2200, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = rnd(i * 3 + 1), v = rnd(i * 3 + 2), th = u * Math.PI * 2, y = 0.03 + v * 0.97, r = Math.sqrt(1 - y * y); p[i * 3] = Math.cos(th) * r * 280; p[i * 3 + 1] = y * 280; p[i * 3 + 2] = Math.sin(th) * r * 280; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(2.4, 2.4, 2.6), size: 2.4 * K, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.95 })); scene.add(m); return m; })();
const oceanGeo = new THREE.PlaneGeometry(520, 520, 170, 170); oceanGeo.rotateX(-Math.PI / 2);
const oPos = oceanGeo.attributes.position, oBase = Float32Array.from(oPos.array);
const ocean = new THREE.Mesh(oceanGeo, new THREE.MeshStandardMaterial({ color: '#1f5f94', roughness: 0.38, metalness: 0.15, flatShading: true })); scene.add(ocean);
function waves(t, amp = 1) { for (let i = 0; i < oPos.count; i++) { const x = oBase[i * 3], z = oBase[i * 3 + 2]; oPos.array[i * 3 + 1] = amp * (0.11 * Math.sin(x * 0.23 + t * 0.9) + 0.08 * Math.sin(z * 0.29 - t * 0.7) + 0.05 * Math.sin((x + z) * 0.55 + t * 1.6)); } oPos.needsUpdate = true; }
const seaGeo = new THREE.PlaneGeometry(260, 260, 90, 90); seaGeo.rotateX(-Math.PI / 2); { const p = seaGeo.attributes.position; for (let i = 0; i < p.count; i++) p.array[i * 3 + 1] = (rnd(i * 1.7) - 0.5) * 0.22 + Math.sin(p.array[i * 3] * 0.2) * 0.12; seaGeo.computeVertexNormals(); }
const seabed = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: '#4a4338', roughness: 1, flatShading: true })); seabed.position.y = -1.9; scene.add(seabed);

const ENVS = {
  day: { top: '#3a7fd0', mid: '#9fcdf0', bot: '#cfe4f2', fog: '#c0dcee', fn: 70, ff: 260, hs: '#ffffff', hg: '#4d6f8c', hi: 1.0, sc: '#fff0d6', si: 2.5, sd: [-0.45, 0.65, 0.6], oc: '#1d5f96', sunAmt: 0.45, sunCol: '#fff3c4', sunExp: 60, exp: 0.85, stars: 0, sat: 1.15, con: 1.08, warm: 0.04, vig: 0.75 },
  dusk: { top: '#1f3768', mid: '#e0825a', bot: '#f2b070', fog: '#d6906a', fn: 40, ff: 230, hs: '#ffcf9e', hg: '#38405e', hi: 0.8, sc: '#ffb070', si: 3.0, sd: [-0.8, 0.14, 0.55], oc: '#2f4f80', oe: '#c0684a', oi: 0.5, sunAmt: 1.6, sunCol: '#ffb460', sunExp: 24, exp: 0.8, stars: 0, sat: 1.2, con: 1.1, warm: 0.12, vig: 0.7 },
  night: { top: '#02040d', mid: '#0a1630', bot: '#0f2040', fog: '#0a1630', fn: 30, ff: 210, hs: '#5f80c0', hg: '#070c18', hi: 0.75, sc: '#8aaaf0', si: 1.1, sd: [0.3, 0.8, -0.4], oc: '#08142a', oe: '#17305c', oi: 0.55, sunAmt: 0, sunCol: '#000000', sunExp: 8, exp: 0.95, stars: 1, sat: 1.05, con: 1.12, warm: 0.0, vig: 0.65 },
  dawn: { top: '#3b5f95', mid: '#f2a47a', bot: '#fbd8a2', fog: '#e6b896', fn: 40, ff: 220, hs: '#ffe0c0', hg: '#3d4a66', hi: 0.9, sc: '#ffc890', si: 2.3, sd: [0.8, 0.16, -0.6], oc: '#3a5c8a', oe: '#d09070', oi: 0.45, sunAmt: 1.4, sunCol: '#ffc880', sunExp: 26, exp: 0.82, stars: 0.0, sat: 1.15, con: 1.08, warm: 0.1, vig: 0.7 },
  deep: { top: '#01090f', mid: '#01090f', bot: '#01090f', fog: '#021521', fn: 4, ff: 46, hs: '#2a5a78', hg: '#06121c', hi: 0.35, sc: '#0c2030', si: 0.1, sd: [0, 1, 0], oc: '#000', sunAmt: 0, sunCol: '#000000', sunExp: 8, exp: 1.0, stars: 0, sat: 1.0, con: 1.1, warm: 0.0, vig: 0.55 },
};
function setEnv(name) {
  const e = ENVS[name]; skyU.top.value.set(e.top); skyU.mid.value.set(e.mid); skyU.bot.value.set(e.bot); skyU.sunCol.value.set(e.sunCol); skyU.sunDir.value.set(...e.sd); skyU.sunAmt.value = e.sunAmt; skyU.sunExp.value = e.sunExp;
  scene.fog = new THREE.Fog(e.fog, e.fn, e.ff); scene.background = new THREE.Color(e.fog); hemi.color.set(e.hs); hemi.groundColor.set(e.hg); hemi.intensity = e.hi; sun.color.set(e.sc); sun.intensity = e.si; sun.position.set(...e.sd).multiplyScalar(60); sun.target.position.set(0, 0, 0);
  ocean.material.color.set(e.oc); ocean.material.emissive.set(e.oe || '#000000'); ocean.material.emissiveIntensity = e.oi || 0; ocean.visible = name !== 'deep'; sky.visible = name !== 'deep'; seabed.visible = name === 'deep'; STARS.visible = e.stars > 0; renderer.toneMappingExposure = e.exp;
  U.uSat.value = e.sat; U.uCon.value = e.con; U.uWarm.value = e.warm; U.uVig.value = e.vig; U.uTeal.value = name === 'night' || name === 'deep' ? 0.5 : 0.1;
}

// ---------- ships ----------
const winTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#fff'; for (let i = 0; i < 96; i++) x.fillRect(i * 10.66 + 2, 7, 6.5, 17); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
function stripGeo(len, h) { const g = new THREE.PlaneGeometry(len, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 8); return g; }
const BOATGEO = new THREE.SphereGeometry(0.5, 14, 8);
function buildShip(o = {}) {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g); scene.add(root);
  const S = { root, g, win: [], boats: [], smoke: [], lights: 1 };
  const hullC = o.hull || '#16181e', whiteC = o.white || '#eee8da', deckC = o.deck || '#d9c9a0', funC = o.fun || '#d9993a', topC = o.top || '#101114';
  const sh = new THREE.Shape(); sh.moveTo(-12.8, -1.3); sh.lineTo(-13.5, -0.8); sh.lineTo(-13.5, 0.8); sh.lineTo(-12.8, 1.3); sh.lineTo(6, 1.4); sh.quadraticCurveTo(11, 1.25, 13.7, 0); sh.quadraticCurveTo(11, -1.25, 6, -1.4); sh.lineTo(-12.8, -1.3);
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 14 }); hg.rotateX(-Math.PI / 2); hg.translate(0, -0.7, 0);
  g.add(new THREE.Mesh(hg, toon(hullC)));
  const red = new THREE.Mesh(hg, toon(o.red || '#8a2a22')); red.scale.set(1.001, 0.32, 1.001); red.position.y = -0.7 + 0.0; red.position.y = -0.7 * 0.0 - 0.7 * 0.68; g.add(red);
  const dg = new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: false, curveSegments: 14 }); dg.rotateX(-Math.PI / 2); dg.translate(0, 1.7, 0); g.add(new THREE.Mesh(dg, toon(deckC)));
  const bx = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(c)); m.position.set(x, y, z); g.add(m); return m; };
  const win = (len, h, x, y, z, ry = 0) => { const m = new THREE.Mesh(stripGeo(len, h), new THREE.MeshBasicMaterial({ map: winTex, transparent: true, alphaTest: 0.5, color: '#ffd890', side: THREE.DoubleSide, fog: true })); m.position.set(x, y, z); if (ry) m.rotation.y = ry; g.add(m); S.win.push(m.material); };
  bx(17, 0.34, 2.1, whiteC, -0.5, 2.12, 0); bx(15.5, 0.34, 1.85, whiteC, -0.8, 2.46, 0); bx(12, 0.3, 1.5, whiteC, -1.2, 2.78, 0); bx(1.7, 0.5, 1.9, whiteC, 7.4, 2.54, 0);
  for (const s of [1, -1]) { win(16.4, 0.12, -0.5, 2.12, s * 1.055); win(14.9, 0.11, -0.8, 2.46, s * 0.93); win(11.4, 0.1, -1.2, 2.78, s * 0.755); win(15, 0.07, -2.5, 1.25, s * 1.415); win(1.4, 0.12, 7.4, 2.58, s * 0.955); }
  const nF = o.nF || 4;
  for (let i = 0; i < nF; i++) { const x = nF === 1 ? 1 : -4.8 + i * 3.2; const f = new THREE.Group(); f.position.set(x, 2.93, 0); f.rotation.z = 0.07; g.add(f);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 2.4, 20), toon(funC)); c.position.y = 1.2; c.scale.z = 0.9; f.add(c);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.45, 20), toon(topC)); t.position.y = 2.4; t.scale.z = 0.9; f.add(t); S.funnels = S.funnels || []; S.funnels.push(f); }
  const mast = (x, h) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, h, 8), toon('#3a3f48')); m.position.set(x, 1.95 + h / 2, 0); g.add(m); };
  mast(8.5, 3.8); mast(-10.5, 3.2); bx(0.26, 0.28, 0.26, '#2a2e36', 8.5, 4.9, 0);
  if (o.boats !== false) { for (let s of [1, -1]) for (let j = 0; j < 10; j++) { const b = new THREE.Group(); const m = new THREE.Mesh(BOATGEO, toon('#efe6cf')); m.scale.set(1.2, 0.38, 0.44); b.add(m); const cov = new THREE.Mesh(BOATGEO, toon('#c9b88f')); cov.scale.set(0.8, 0.2, 0.3); cov.position.y = 0.06; b.add(cov);
      const lam = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), basic(new THREE.Color(3, 2.2, 1.1))); lam.position.set(0.5, 0.2, 0); b.add(lam); b.position.set(-7 + j * 1.5, 2.95, s * 0.88); g.add(b); S.boats.push({ b, side: s, slot: j, lamp: lam }); } }
  // smoke + wake
  const smg = new THREE.SphereGeometry(0.5, 10, 8); for (let fi = 0; fi < Math.min(3, nF); fi++) for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(smg, new THREE.MeshBasicMaterial({ color: '#2a2d36', transparent: true, opacity: 0.5, depthWrite: false })); g.add(m); S.smoke.push({ m, fi, i }); }
  const ws = new THREE.Shape(); ws.moveTo(-12.5, -1.2); ws.lineTo(-40, -7); ws.lineTo(-40, 7); ws.lineTo(-12.5, 1.2); S.wake = new THREE.Mesh(new THREE.ShapeGeometry(ws), new THREE.MeshBasicMaterial({ color: '#dff0ff', transparent: true, opacity: 0.3, depthWrite: false })); S.wake.rotation.x = -Math.PI / 2; S.wake.position.y = 0.06; root.add(S.wake);
  S.setLights = k => { S.lights = k; S.win.forEach(m => m.color.setRGB(lerp(0.12, 2.0, k), lerp(0.14, 1.45, k), lerp(0.18, 0.62, k))); S.boats.forEach(b => b.lamp.visible = k > 0.5); };
  S.updateSmoke = (t, spd = 1) => S.smoke.forEach(({ m, fi, i }) => { const a = (t * 0.28 * spd + i / 7 + fi * 0.21) % 1, f = S.funnels[fi]; m.visible = spd > 0; m.position.set(f.position.x - 0.3 - 7.5 * a, 5.45 + 1.3 * a + 0.1 * Math.sin(a * 6 + fi), 0.2 * Math.sin(a * 4 + i)); m.scale.setScalar(0.55 + 1.9 * a); m.material.opacity = 0.55 * Math.pow(1 - a, 1.3) * clamp(a * 8); });
  S.place = (x, y, z, yaw = 0, roll = 0, pitch = 0) => { root.position.set(x, y, z); root.rotation.set(0, yaw, 0); g.rotation.set(roll, 0, pitch); };
  S.setLights(1); return S;
}
const TITANIC = buildShip();
const CARP = buildShip({ nF: 1, boats: false, hull: '#14161c', white: '#e9e4d6', fun: '#d85a2a', top: '#111', red: '#7a2a22' }); CARP.root.scale.setScalar(0.62);
const WRECK = buildShip({ hull: '#7a4128', white: '#5e4e44', deck: '#4e4036', red: '#5a3220', boats: false, nF: 4 });
const WRECK_PLANE = new THREE.Plane(V(1, 0, 0), 3);
WRECK.g.traverse(o => { if (o.material) o.material.clippingPlanes = [WRECK_PLANE]; }); WRECK.wake.visible = false; WRECK.smoke.forEach(s => s.m.visible = false); WRECK.setLights(0);
WRECK.funnels.forEach((f, i) => { f.visible = i === 0; f.rotation.z = 0.5; f.position.y = 2.7; }); // one funnel left, collapsed
{ const cap = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.0, 2.9), toon('#2a1a12')); cap.position.set(-3, 0.7, 0); WRECK.g.add(cap); }
// iceberg
function buildIce(sx, sy, sz, seed = 1) { const geo = new THREE.IcosahedronGeometry(1, 3), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + 0.22 * Math.sin(x * 3.1 + y * 2.3 + seed) * Math.cos(z * 2.7 + seed * 2) + 0.12 * Math.sin(x * 7 + z * 5 + seed); p.setXYZ(i, x * n * sx, (y > 0 ? y * (1 + 0.25 * Math.sin(x * 4 + seed)) : y * 0.6) * sy, z * n * sz); } geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#e2f0fb', roughness: 0.55, flatShading: true, emissive: '#1d3350', emissiveIntensity: 0.55 })); scene.add(m); return m; }
const ICE = buildIce(3.8, 2.6, 2.0, 1);
const ICE_FAR = [buildIce(2.4, 1.6, 2.0, 3), buildIce(3.2, 2.4, 2.2, 5), buildIce(1.6, 1.2, 1.4, 7)];
const SHARDS = Array.from({ length: 30 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16 + rnd(i) * 0.2, 0.12 + rnd(i + 9) * 0.16, 0.16 + rnd(i + 4) * 0.2), new THREE.MeshStandardMaterial({ color: '#f2f9ff', emissive: '#4a6a90', emissiveIntensity: 0.6, flatShading: true })); scene.add(m); return m; });
// lifeboats drifting in the water (sinking scene) + survivors' boats (Carpathia scene)
const drift = Array.from({ length: 14 }, (_, i) => { const b = new THREE.Group(); const m = new THREE.Mesh(BOATGEO, toon('#efe6cf')); m.scale.set(0.95, 0.3, 0.34); b.add(m); const lam = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), basic(new THREE.Color(3, 2.3, 1.2))); lam.position.set(0.5, 0.22, 0); b.add(lam); b.userData.lamp = lam;
  for (let k = 0; k < 3; k++) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), toon('#2a2730')); h.position.set(-0.2 + k * 0.2, 0.2, 0.02 * k); h.userData.head = true; b.add(h); } scene.add(b); return b; });
const debris = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5 + rnd(i) * 1.1, 0.07, 0.14 + rnd(i + 3) * 0.2), toon(rnd(i + 5) > 0.5 ? '#6b4a2f' : '#cfc7b4')); scene.add(m); return m; });
const foam = new THREE.Mesh(new THREE.RingGeometry(0.7, 1, 48), new THREE.MeshBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); foam.rotation.x = -Math.PI / 2; scene.add(foam);
// flares
const FL = CUE.flares.map(() => ({ rocket: new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), basic(new THREE.Color(4, 1.2, 0.8))), trail: Array.from({ length: 7 }, () => new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.1, 0.7), transparent: true }))), burst: new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 1.3, 1.1), transparent: true, depthWrite: false })) }));
FL.forEach(f => { scene.add(f.rocket, f.burst, ...f.trail); });
const flash = new THREE.PointLight('#ff9a80', 0, 70, 1.4); scene.add(flash);
const rig = new THREE.PointLight('#ffc77a', 0, 60, 1.6); scene.add(rig);
const rov = new THREE.SpotLight('#dff2ff', 0, 60, 0.6, 0.85, 1.2); scene.add(rov, rov.target);
const SNOW = (() => { const n = 700, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfe8ff', size: 2.6 * K, sizeAttenuation: false, transparent: true, opacity: 0.55, depthWrite: false })); m.frustumCulled = false; scene.add(m); return m; })();
function snow(t, c) { const p = SNOW.geometry.attributes.position, R = 16; for (let i = 0; i < p.count; i++) { const bx = (rnd(i * 3 + 1) - 0.5) * 2 * R, by = (rnd(i * 3 + 2) - 0.5) * 2 * R, bz = (rnd(i * 3 + 3) - 0.5) * 2 * R; const wr = (v, base) => ((v - base) % (2 * R) + 3 * R) % (2 * R) - R; p.setXYZ(i, c.x + wr(bx + Math.sin(t * 0.3 + i) * 0.5, c.x), c.y + wr(by - t * 0.35, c.y), c.z + wr(bz + Math.cos(t * 0.27 + i) * 0.5, c.z)); } p.needsUpdate = true; }

const ALLHIDE = () => { [TITANIC, CARP, WRECK].forEach(s => { s.root.visible = false; }); ICE.visible = false; ICE_FAR.forEach(m => m.visible = false); SHARDS.forEach(m => m.visible = false); drift.forEach(m => m.visible = false); debris.forEach(m => m.visible = false); foam.visible = false; FL.forEach(f => { f.rocket.visible = f.burst.visible = false; f.trail.forEach(m => m.visible = false); }); SNOW.visible = false; flash.intensity = 0; rig.intensity = 0; rov.intensity = 0; };
const spd = 1.2;

// ================= 3D scenes =================
function hook3d(t) {
  setEnv('dusk'); const sx = spd * t; TITANIC.root.visible = true; TITANIC.place(sx, 0, 0, 0, 0.012 * Math.sin(t * 0.8), 0.008 * Math.sin(t * 0.6)); TITANIC.setLights(0.8); TITANIC.updateSmoke(t); TITANIC.wake.visible = true; waves(t);
  const u = ease(t / 2.65); look(V(sx + lerp(34, 29, u), lerp(3.4, 3.0, u), lerp(14, 11.5, u)), V(sx + lerp(4, 6, u), 2.6, 0), 45, 0.02);
}
function ship3d(t) {
  setEnv('day'); const sx = spd * t; TITANIC.root.visible = true; TITANIC.place(sx, 0, 0, 0, 0.01 * Math.sin(t * 0.7), 0.006 * Math.sin(t * 0.5)); TITANIC.setLights(0.0); TITANIC.updateSmoke(t); TITANIC.wake.visible = true; waves(t);
  const u = eio((t - 16.8) / 7.8); look(V(sx + lerp(-56, 18, u), lerp(21, 4.2, u), lerp(22, 24, u)), V(sx + lerp(0, 5, u), 2.5, 0), 46);
}
function night3d(t) {
  setEnv('night'); const sx = spd * t; TITANIC.root.visible = true; TITANIC.place(sx, 0, 0, 0, 0.006 * Math.sin(t * 0.7), 0.004 * Math.sin(t * 0.5)); TITANIC.setLights(1); TITANIC.updateSmoke(t); TITANIC.wake.visible = true; waves(t, 0.8);
  rig.intensity = 35; rig.position.set(sx + 2, 4.5, 3.4);
  const u = ease((t - 32.5) / 5.5); look(V(sx + lerp(26, 15, u), lerp(2.0, 2.6, u), lerp(17, 19, u)), V(sx + lerp(5, 1.5, u), 2.3, 0), 50, 0.01);
}
function hit3d(t) {
  setEnv('night'); const tc = CUE.collision, x = 2.2 + 1.6 * (t - tc), after = clamp((t - tc) / 0.9), yaw = 0.02 * ease((t - tc) / 1.6); TITANIC.root.visible = true; ICE.visible = true;
  TITANIC.place(x, 0, 0, yaw, 0.03 * ease((t - tc) / 0.8) * Math.exp(-(t - tc) * 0.3), -0.004); TITANIC.setLights(1); TITANIC.updateSmoke(t); TITANIC.wake.visible = true; waves(t, 0.8);
  ICE.position.set(12, 0.35, -3.3); ICE.rotation.y = 0.5; rig.intensity = 40; rig.position.set(x + 4, 4.5, 3);
  if (t > tc) { SHARDS.forEach((m, i) => { const a = t - tc - rnd(i) * 0.15; if (a < 0 || a > 3.5) return; m.visible = true; const sp = 1.4 + rnd(i + 2) * 2.4; m.position.set(8.5 + 3.5 * rnd(i + 5) + 0.6 * a * (rnd(i + 7) - 0.3), Math.max(0.1, 2.2 + 2.6 * a * rnd(i + 3) - 4.9 * a * a * 0.5), -1.7 + (-0.4 - rnd(i + 11)) * a * 0.8 * (i % 3 ? 1 : -0.6)); m.rotation.set(a * sp, a * sp * 0.7, a); }); }
  const sh = t > tc && t < tc + 1.5 ? shake(t, 2.4 * (1 - (t - tc) / 1.5)) : V(0, 0, 0);
  if (t < tc - 0.2) { const u = (t - 40.95) / 2.6; look(V(x + lerp(5, 9, u), lerp(11, 8.5, u), lerp(13, 11, u)).add(sh), V(x + 9, 1.6, -1.8), 44); }
  else { const u = clamp((t - tc) / 1.6); look(V(x + lerp(19, 17, u), lerp(7, 5.2, u), lerp(-1, 1, u)).add(sh), V(x + 8.6, 1.6, -1.7), 46, 0.04 * Math.sin(t * 40) * (1 - u) * (t > tc ? 1 : 0)); }
}
function boats3d(t) {
  setEnv('night'); const x = 6; TITANIC.root.visible = true; TITANIC.place(x, -0.05, 0, 0.03, 0.06, -0.035); TITANIC.setLights(1); TITANIC.updateSmoke(t, 0.35); TITANIC.wake.visible = false; waves(t, 0.7); rig.intensity = 45; rig.position.set(x + 1, 5, 4);
  TITANIC.boats.forEach(({ b, side, slot }) => { const order = (9 - slot) * 2 + (side > 0 ? 1 : 0), ts = CUE.boatStart + order * 0.38, p = clamp((t - ts) / 3.0); const sway = Math.sin(t * 2 + slot) * 0.03 * ease(p) * (1 - clamp((t - ts - 3) / 1));
    b.position.set(-7 + slot * 1.5 + 0.0, 2.95 - 2.6 * eio(p) + (t > ts + 3 ? 0.03 * Math.sin(t * 1.5 + slot) : 0), side * (0.9 + 1.5 * ease(p)) + (t > ts + 3 ? side * (t - ts - 3) * 0.35 : 0)); b.rotation.set(sway, 0, sway * 0.7); });
  CUE.flares.forEach((t0, i) => { const f = FL[i], a = t - t0, r = a / 1.9; const bx = x + 5 - i * 3.1; f.rocket.visible = a > 0 && a < 1.9; f.burst.visible = a >= 1.9 && a < 3.6; const yy = 3 + 7 * (1 - Math.pow(1 - clamp(r), 2));
    f.rocket.position.set(bx + 0.4 * Math.sin(a * 4), yy, 0.5 + 0.15 * i); f.trail.forEach((m, k) => { const tr = Math.max(0, r - 0.04 * (k + 1)); m.visible = f.rocket.visible && tr > 0; m.position.set(bx + 0.4 * Math.sin((tr * 1.9) * 4), 3 + 7 * (1 - Math.pow(1 - tr, 2)), 0.5 + 0.15 * i); m.scale.setScalar(1 - k * 0.12); m.material.opacity = 0.8 - k * 0.11; });
    if (f.burst.visible) { const b = (a - 1.9) / 1.7; f.burst.position.set(bx + 0.8, 10.5, 0.5); f.burst.scale.setScalar(0.3 + 1.0 * eout(b)); f.burst.material.opacity = 1 - b; if (b < 0.6) { flash.position.set(bx, 9, 8); flash.intensity = Math.max(flash.intensity, 120 * (1 - b / 0.6)); } } });
  const u = ease((t - 45) / 7.5); look(V(x + lerp(11, -3, u), lerp(2.6, 3.0, u), lerp(15.5, 15, u)), V(x + lerp(7, -1, u), 2.5, 0.2), 52, 0.015);
}
function sink3d(t) {
  setEnv('night'); const s0 = CUE.sinkStart, tf = CUE.lightsFlicker, tl = CUE.lightsOut, ts = CUE.slide, tg = CUE.gone;
  const th = t < tf ? 0.10 * ease((t - s0) / (tf - s0)) : t < ts ? lerp(0.10, 0.85, eio((t - tf) / (ts - tf))) : lerp(0.85, 1.5, eio((t - ts) / (tg - ts)));
  const yy = t < tf ? -0.8 * ease((t - s0) / (tf - s0)) : t < ts ? lerp(-0.8, -2.2, ease((t - tf) / (ts - tf))) : lerp(-2.2, -26, Math.pow(clamp((t - ts) / (tg - ts + 0.6)), 1.6));
  TITANIC.root.visible = t < tg + 0.7; TITANIC.place(0, yy, 0, 0.0, 0.05, -th); TITANIC.updateSmoke(t, 0); TITANIC.wake.visible = false;
  const fl = t < tf ? 1 : t < tl ? (Math.sin(t * 40) > -0.2 ? 1 : 0.1) * (1 - (t - tf) / (tl - tf) * 0.6) : 0; TITANIC.setLights(fl); rig.intensity = 40 * fl; rig.position.set(0, 4, 5); waves(t, 0.6);
  foam.visible = t > tg - 0.3; if (foam.visible) { const a = t - (tg - 0.3); foam.position.set(3.5, 0.08, 0); foam.scale.setScalar(1 + a * 3.4); foam.material.opacity = 0.5 * Math.exp(-a * 0.5); }
  drift.forEach((b, i) => { b.visible = true; b.scale.setScalar(2.4); const ang = i * 0.9, d = 10 + (i % 5) * 4.5; b.position.set(Math.cos(ang) * d * 0.9, 0.05 + 0.04 * Math.sin(t * 1.3 + i), 5 + Math.abs(Math.sin(ang)) * d * 0.9); b.rotation.set(0, ang * 2, 0.03 * Math.sin(t + i)); b.children.forEach(c => { if (c.userData.head) c.visible = false; }); b.userData.lamp.visible = true; });
  debris.forEach((m, i) => { m.visible = t > tg - 0.5; m.position.set(2 + (rnd(i) - 0.5) * 16, 0.04 + 0.03 * Math.sin(t + i), (rnd(i + 4) - 0.5) * 10 + 1); m.rotation.y = rnd(i + 8) * 3; });
  const u = clamp((t - 58.7) / 8.5); const tgY = lerp(3.5, 5 + 6 * ease((t - tf) / 2.5), 1) * (t > tf ? 1 : 1);
  look(V(1, lerp(2.2, 3.4, u), lerp(46, 40, u)), V(0.5, t < tf ? 4.2 : lerp(4.2, 8.2, ease((t - tf) / 3)), 0), 42);
}
function carp3d(t) {
  setEnv('dawn'); const x = -12 + (t - 67.6) * 2.4; CARP.root.scale.setScalar(0.8); CARP.root.visible = true; CARP.place(x, 0, -24, 0, 0.005 * Math.sin(t), 0.004 * Math.sin(t * 0.8)); CARP.setLights(0); CARP.updateSmoke(t, 0.7); CARP.wake.visible = true; waves(t, 0.8);
  ICE_FAR.forEach((m, i) => { m.visible = true; m.position.set([14, 30, -6][i], 0.2, [-55, -80, -70][i]); m.rotation.y = i; });
  drift.slice(0, 7).forEach((b, i) => { b.visible = true; b.scale.setScalar(1); b.position.set(-3 + i * 1.6 - (i % 2) * 1.0, 0.05 + 0.04 * Math.sin(t * 1.2 + i), -1.5 - (i % 3) * 2.4 + (i > 4 ? -3 : 0)); b.rotation.set(0.03 * Math.sin(t + i), 0.4 + i * 0.5, 0.03 * Math.cos(t + i)); b.userData.lamp.visible = false; b.children.forEach(c => { if (c.userData.head) c.visible = true; }); });
  look(V(0.5 + 0.4 * Math.sin(t * 0.4), 1.15, 6.2), V(x * 0.3 - 2, 2.8, -24), 42, 0.01);
}
function deep3d(t) {
  setEnv('deep'); WRECK.root.visible = true; WRECK.place(5, -1.1, 0, 0, 0.1, -0.05); WRECK_PLANE.constant = 3 + 5; WRECK.setLights(0);
  const a = clamp((t - 76.7) / 3.3), b = clamp((t - 80) / 4.5), c = clamp((t - 84.5) / 4.3);
  const pos = V(lerp(14, 24, eio(a)), lerp(20, 7, eio(a)), lerp(10, 13, a)).lerp(V(26, 3.6, 8.5), ease(b)).lerp(V(31, 9.5, 21), ease(c));
  const tg = V(12, lerp(-1, 0.4, ease(a)), 0).lerp(V(16, 1.6, 0), ease(b));
  look(pos, tg, 48, 0.04 * Math.sin(t * 0.3)); rov.visible = true; rov.intensity = 300 * (0.96 + 0.04 * Math.sin(t * 7)); rov.position.copy(pos).add(V(0.4, 0.3, 0)); rov.target.position.copy(tg); rov.angle = 0.62; SNOW.visible = true; snow(t, pos); rig.intensity = 3; rig.color.set('#8fd0ff'); rig.position.copy(pos); rig.distance = 18;
}

// ================= 2D scenes (design space 720x1280) =================
const og = (() => { const c = document.createElement('canvas'); c.width = WW; c.height = HH; return c.getContext('2d'); })(); const out2 = og.canvas;
function T2(s, x, y, px, fill = '#fff', o = {}) { og.save(); og.font = `${o.fam === 'I' ? '800 ' : ''}${px}px ${o.fam === 'I' ? 'InterB, "DejaVu Sans"' : 'Anton'}, Impact, sans-serif`; og.textAlign = o.align || 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  if (o.fit) { while (og.measureText(s).width > o.fit && px > 14) { px -= 2; og.font = og.font.replace(/\d+(\.\d+)?px/, px + 'px'); } }
  if (o.alpha != null) og.globalAlpha = o.alpha; if (o.sw !== 0) { og.lineWidth = o.sw || px * 0.16; og.strokeStyle = o.stroke || '#0a0f1c'; og.strokeText(s, x, y); } og.fillStyle = fill; og.fillText(s, x, y); og.restore(); return px; }
const grad = (a, b, y0 = 0, y1 = 1280) => { const g = og.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); og.fillStyle = g; og.fillRect(0, y0, 720, y1 - y0); };
const rr = (x, y, w, h, r) => { og.beginPath(); og.moveTo(x + r, y); og.arcTo(x + w, y, x + w, y + h, r); og.arcTo(x + w, y + h, x, y + h, r); og.arcTo(x, y + h, x, y, r); og.arcTo(x, y, x + w, y, r); og.closePath(); };
const pop = (t, t0, d = 0.25) => { const k = clamp((t - t0) / d); return k < 1 ? ease(k) * 1.12 - 0.12 * ease(k) * ease(k) * 0 : 1; };
function wordT(i, re) { const w = TL.sentences[i].words.find(x => re.test(x.w)); return w ? w.t0 : TL.sentences[i].t0; }
function seaLine(y, t, col = '#0a2038') { og.fillStyle = col; og.beginPath(); og.moveTo(0, 1280); og.lineTo(0, y); for (let x = 0; x <= 720; x += 20) og.lineTo(x, y + 6 * Math.sin(x * 0.03 + t * 1.6)); og.lineTo(720, 1280); og.closePath(); og.fill(); }
function silShip(len = 520, col = '#05070f', lit = false) { const s = len / 27; og.fillStyle = col; og.beginPath(); og.moveTo(-13.5 * s, -2.1 * s); og.lineTo(-13.5 * s, 0.3 * s); og.lineTo(-12.8 * s, 0.8 * s); og.lineTo(12.0 * s, 0.8 * s); og.quadraticCurveTo(13.6 * s, 0.1 * s, 13.8 * s, -2.1 * s); og.closePath(); og.fill();
  og.fillRect(-9 * s, -3.0 * s, 17 * s, 0.9 * s); og.fillRect(-8 * s, -3.8 * s, 15.5 * s, 0.8 * s); og.fillRect(-6 * s, -4.4 * s, 12 * s, 0.6 * s); for (let i = 0; i < 4; i++) og.fillRect((-5.2 + i * 3.2) * s, -8.6 * s, 0.9 * s, 4.3 * s); og.fillRect(8 * s, -8 * s, 0.12 * s, 6 * s);
  if (lit) { og.fillStyle = '#ffd890'; for (let i = 0; i < 40; i++) og.fillRect((-9 + i * 0.4) * s, -2.8 * s, 0.18 * s, 0.14 * s); } }

function num2d(t) {
  grad('#050a18', '#10263f'); og.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { og.globalAlpha = 0.25 + 0.5 * rnd(i + 3) * (0.6 + 0.4 * Math.sin(t * 2 + i)); og.fillRect(rnd(i) * 720, rnd(i + 20) * 700, 2, 2); } og.globalAlpha = 1;
  const sk = ease((t - 5.4) / 4.0), th = 1.35 * sk; og.save(); og.translate(360 + 30 * sk, 960 + 300 * sk * sk); og.rotate(th); og.translate(0, 0); silShip(540, '#03050c', t < 6.0); og.restore(); seaLine(960, t);
  og.fillStyle = 'rgba(180,220,255,0.15)'; og.fillRect(0, 962, 720, 2);
  if (t > 3.0) T2('HANYA DALAM', 360, 235, 46, '#bfe4ff', { fam: 'I', alpha: clamp((t - 3.0) / 0.2) });
  if (t > 3.7) { const p = clamp((t - 3.7) / 1.5), m = 160 * ease(p), h = Math.floor(m / 60), mm = Math.floor(m % 60), fin = p >= 1; T2(`${h} JAM ${mm} MENIT`, 360, 340, 112, fin ? '#ffd23f' : '#fff', { fit: 650 }); }
  if (t > 7.0) { const p = clamp((t - 7.0) / 2.0), n = 1500 * eout(p), sc = 1 + 0.08 * Math.max(0, 1 - (t - 9.0) * 4) * (p >= 1); og.save(); og.translate(360, 560); og.scale(sc, sc); T2(fmt(n) + (p >= 1 ? '+' : ''), 0, 0, 210, '#ff5a47', { fit: 640 }); og.restore(); }
  if (t > 8.95) T2('NYAWA', 360, 705, 84, '#ffffff', { alpha: clamp((t - 8.95) / 0.2) });
}
function map2d(t) {
  grad('#06101f', '#0b2038'); const pr = clamp((t - 12.9) / 3.7), rot = [lerp(34, 38, ease((t - 9.8) / 7)), lerp(-44, -46, ease((t - 9.8) / 7))], sc = lerp(430, 520, ease((t - 9.8) / 7)); const proj = d3.geoOrthographic().rotate(rot).scale(sc).translate([360, 610]).clipAngle(90); const path = d3.geoPath(proj, og);
  og.save(); og.shadowColor = 'rgba(80,160,255,0.55)'; og.shadowBlur = 40; og.fillStyle = '#0f3a63'; og.beginPath(); path({ type: 'Sphere' }); og.fill(); og.restore();
  og.strokeStyle = 'rgba(160,210,255,0.12)'; og.lineWidth = 1; og.beginPath(); path(d3.geoGraticule10()); og.stroke();
  if (LAND) { og.fillStyle = '#2f5d49'; og.strokeStyle = '#7fc8a0'; og.lineWidth = 1.5; og.beginPath(); path(LAND); og.fill(); og.stroke(); }
  const A = [-1.4, 50.9], B = [-74.0, 40.7], itp = d3.geoInterpolate(A, B); const pts = []; for (let i = 0; i <= 60; i++) pts.push(proj(itp(i / 60)));
  og.lineWidth = 7; og.lineCap = 'round'; og.setLineDash([2, 16]); og.strokeStyle = 'rgba(255,255,255,0.55)'; og.beginPath(); pts.forEach((p, i) => i ? og.lineTo(p[0], p[1]) : og.moveTo(p[0], p[1])); og.stroke(); og.setLineDash([]);
  og.strokeStyle = '#ffd23f'; og.lineWidth = 8; og.beginPath(); const n = Math.floor(pr * 60); for (let i = 0; i <= n; i++) i ? og.lineTo(pts[i][0], pts[i][1]) : og.moveTo(pts[i][0], pts[i][1]); const pe = proj(itp(pr)), pe2 = proj(itp(Math.min(1, pr + 0.01))); og.lineTo(pe[0], pe[1]); og.stroke();
  for (const [nm, c, dx, dy] of [['SOUTHAMPTON', A, -20, -38], ['NEW YORK', B, 22, 38]]) { const p = proj(c); og.fillStyle = '#ff5a47'; og.strokeStyle = '#fff'; og.lineWidth = 5; og.beginPath(); og.arc(p[0], p[1], 13, 0, 7); og.fill(); og.stroke(); T2(nm, p[0] + dx, p[1] + dy, 32, '#fff', { fam: 'I', align: nm[0] === 'S' ? 'right' : 'left' }); }
  if (t > 12.9) { const ang = Math.atan2(pe2[1] - pe[1], pe2[0] - pe[0]); og.save(); og.translate(pe[0], pe[1]); og.rotate(ang); og.fillStyle = '#fff'; og.strokeStyle = '#0a0f1c'; og.lineWidth = 6; og.beginPath(); og.moveTo(-34, -11); og.lineTo(18, -11); og.quadraticCurveTo(40, -6, 42, 0); og.quadraticCurveTo(40, 6, 18, 11); og.lineTo(-34, 11); og.closePath(); og.stroke(); og.fill(); og.fillStyle = '#d9993a'; for (let i = 0; i < 4; i++) og.fillRect(-22 + i * 12, -6, 6, 12); og.restore(); }
}
function myth2d(t) {
  grad('#0b2a4d', '#041020'); og.save(); og.globalAlpha = 0.5; for (let k = 0; k < 4; k++) { og.strokeStyle = `rgba(120,190,255,${0.14 - k * 0.02})`; og.lineWidth = 3; og.beginPath(); for (let x = 0; x <= 720; x += 12) { const y = 1040 + k * 40 + 14 * Math.sin(x * 0.018 + t * 1.3 + k); x ? og.lineTo(x, y) : og.moveTo(x, y); } og.stroke(); } og.restore();
  const t1 = wordT(5, /practically/), t2 = wordT(5, /praktis/), t3 = wordT(6, /mustahil/);
  if (t > t1 - 0.1) { const a = clamp((t - t1) / 0.3); og.save(); og.translate(360, 330); og.scale(0.8 + 0.2 * eout(a), 0.8 + 0.2 * eout(a)); T2('PRACTICALLY', 0, -40, 120, '#ffffff', { fit: 660, alpha: a }); T2('UNSINKABLE', 0, 80, 120, '#bfe4ff', { fit: 660, alpha: a }); og.restore(); }
  if (t > t2 - 0.1) T2('praktis tidak bisa tenggelam', 360, 505, 40, '#ffd23f', { fam: 'I', fit: 640, alpha: clamp((t - t2) / 0.3) });
  if (t > t3 - 0.2) { const a = clamp((t - t3 + 0.2) / 0.3); og.save(); og.translate(360, 740); og.scale(0.8 + 0.2 * eout(a), 0.8 + 0.2 * eout(a)); rr(-310, -160, 620, 320, 36); og.fillStyle = `rgba(14,10,20,${0.85 * a})`; og.fill(); og.lineWidth = 8; og.strokeStyle = `rgba(255,90,71,${a})`; og.stroke(); T2('BUKAN', 0, -112, 52, '#ff8a7a', { fam: 'I', alpha: a }); T2('MUSTAHIL', 0, -2, 130, '#ffffff', { fit: 560, alpha: a }); T2('TENGGELAM', 0, 100, 74, '#ffffff', { fit: 560, alpha: a });
    const s = clamp((t - t3 - 0.7) / 0.35); og.strokeStyle = '#ff3b2f'; og.lineWidth = 16; og.lineCap = 'round'; og.beginPath(); og.moveTo(-290, 40); og.lineTo(-290 + 580 * eout(s), 40 - 90 * eout(s)); og.stroke(); og.restore(); }
}
function tele2d(t) {
  grad('#0c0a10', '#17161f'); og.fillStyle = 'rgba(255,200,80,0.05)'; for (let y = 0; y < 1280; y += 8) og.fillRect(0, y, 720, 2);
  const L = ['TELEGRAM NIRKABEL', 'PERINGATAN: ES DI JALUR PELAYARAN', 'SEGERA WASPADA']; CUE.telegram.forEach((t0, i) => { const a = clamp((t - t0) / 0.28); if (a <= 0) return; const e = eout(a); og.save(); og.translate(lerp(900, 360 + (i % 2 ? 22 : -22), e), 330 + i * 150); og.rotate((i % 2 ? 1 : -1) * 0.05 + (1 - e) * 0.25); og.shadowColor = 'rgba(0,0,0,0.6)'; og.shadowBlur = 24; og.shadowOffsetY = 10; rr(-300, -62, 600, 124, 10); og.fillStyle = '#efe3c2'; og.fill(); og.shadowColor = 'transparent';
    og.fillStyle = '#b8a67a'; og.fillRect(-300, -62, 600, 26); T2(L[0], -285, -49, 22, '#3a2f1a', { fam: 'I', align: 'left', sw: 0 }); T2(L[1], 0, 2, 33, '#1c1a14', { fam: 'I', fit: 560, sw: 0 }); T2('— · — · · — ·  ' + L[2] + '  · — · ·', 0, 40, 20, '#6a5a38', { fam: 'I', sw: 0 }); og.fillStyle = '#c22b1f'; og.beginPath(); og.moveTo(262, -28); og.lineTo(288, 20); og.lineTo(236, 20); og.closePath(); og.fill(); og.restore(); });
  const k = pop(t, 39.9, 0.3); if (t > 39.9) T2('BEBERAPA KALI', 360, 960, 78, '#ffd23f', { fit: 620, alpha: clamp((t - 39.9) / 0.2) });
}
function cap2d(t) {
  grad('#08121f', '#102a45'); const c1 = clamp((t - 52.6) / 1.6), c2 = clamp((t - 55.0) / 1.2);
  og.save(); T2('KAPASITAS SEKOCI', 360, 215, 40, '#bfe4ff', { fam: 'I' }); rr(60, 250, 600, 62, 31); og.fillStyle = '#122a44'; og.fill(); og.save(); rr(60, 250, 600, 62, 31); og.clip(); og.fillStyle = '#38d6c4'; og.fillRect(60, 250, 600 * (1178 / 2200) * eout(c1), 62); og.restore(); T2(fmt(1178 * eout(c1)), 360, 281, 52, '#fff', { sw: 8 });
  T2('ORANG DI KAPAL', 360, 395, 40, '#bfe4ff', { fam: 'I' }); rr(60, 430, 600, 62, 31); og.fillStyle = '#122a44'; og.fill(); og.save(); rr(60, 430, 600, 62, 31); og.clip(); og.fillStyle = '#ff6a4a'; og.fillRect(60, 430, 600 * eout(clamp((t - 53.4) / 1.6)), 62); og.restore(); T2(fmt(2200 * eout(clamp((t - 53.4) / 1.6))) + (t > 55.3 ? '+' : ''), 360, 461, 52, '#fff', { sw: 8 });
  // people icons: 22 = 2.200, 12 teal ≈ capacity
  for (let i = 0; i < 22; i++) { const x = 60 + 27 + (i % 11) * 54.5, y = 590 + Math.floor(i / 11) * 100, a = clamp((t - 54.0 - i * 0.05) / 0.2); if (a <= 0) continue; const ok = i < 12; og.save(); og.translate(x, y); og.scale(a, a); og.fillStyle = ok ? '#38d6c4' : '#ff6a4a'; og.globalAlpha = t > 56.1 && !ok ? 1 : 1; og.beginPath(); og.arc(0, -22, 12, 0, 7); og.fill(); rr(-14, -6, 28, 40, 12); og.fill(); og.restore(); }
  if (t > 56.1) { const a = clamp((t - 56.1) / 0.3); og.save(); og.translate(360, 810); og.scale(0.85 + 0.15 * eout(a), 0.85 + 0.15 * eout(a)); T2('HANYA CUKUP', 0, -50, 54, '#fff', { fam: 'I', alpha: a }); T2('UNTUK SEPARUH', 0, 30, 100, '#ffd23f', { fit: 640, alpha: a }); og.restore(); }
  og.restore();
}
function surv2d(t) {
  grad('#06101c', '#0b1e33'); const COLS = 44, ROWS = 50, cell = 11.8, x0 = 360 - COLS * cell / 2, y0 = 150; const ts = CUE.survivors, a = clamp((t - 70.3) / 0.9), sw = clamp((t - ts) / 1.4);
  for (let i = 0; i < 2200; i++) { const cx = x0 + (i % COLS) * cell + cell / 2, cy = y0 + Math.floor(i / COLS) * cell + cell / 2 + 0; const row = Math.floor(i / COLS), survive = i < 700; let col = '#3a4a62', r = 4.2; if (sw > 0 && survive && (i / 700) < sw) { col = '#38e0a0'; r = 5.2; } else if (t > ts - 3.8 && !survive) col = '#7a3a3a';
    og.globalAlpha = a * clamp((t - 70.3 - row * 0.012) / 0.2); og.fillStyle = col; og.beginPath(); og.arc(cx, cy, r, 0, 7); og.fill(); } og.globalAlpha = 1;
  T2('SEKITAR 700', 360, 825, 120, '#38e0a0', { alpha: clamp((t - 70.5) / 0.3), fit: 640 }); T2('ORANG SELAMAT', 360, 920, 50, '#fff', { alpha: clamp((t - ts) / 0.3) }); T2('dari 2.200+ orang di kapal', 360, 85, 34, '#9fbad6', { fam: 'I', alpha: a, sw: 0 });
}
function rules2d(t) {
  grad('#0a1830', '#050b16'); const a = clamp((t - 73.4) / 0.4); og.save(); og.translate(360, 330); og.scale(0.62 + 0.28 * eout(a), 0.62 + 0.28 * eout(a)); og.globalAlpha = a;
  og.beginPath(); og.moveTo(0, -190); og.bezierCurveTo(130, -160, 200, -150, 200, -110); og.bezierCurveTo(200, 70, 120, 150, 0, 210); og.bezierCurveTo(-120, 150, -200, 70, -200, -110); og.bezierCurveTo(-200, -150, -130, -160, 0, -190); og.closePath(); og.fillStyle = '#12365e'; og.fill(); og.lineWidth = 12; og.strokeStyle = '#38d6c4'; og.stroke();
  og.lineWidth = 36; for (let i = 0; i < 4; i++) { og.strokeStyle = i % 2 ? '#fff' : '#ff5a47'; og.beginPath(); og.arc(0, 0, 76, i * Math.PI / 2 + 0.05, (i + 1) * Math.PI / 2 - 0.05); og.stroke(); } og.lineWidth = 10; og.strokeStyle = '#05101e'; og.beginPath(); og.arc(0, 0, 94, 0, 7); og.stroke(); og.beginPath(); og.arc(0, 0, 58, 0, 7); og.stroke(); og.restore(); og.globalAlpha = 1;
  const w = [[74.0, 'ATURAN', '#fff', 108], [74.8, 'KESELAMATAN', '#ffd23f', 104], [75.4, 'PELAYARAN', '#fff', 100], [75.9, 'INTERNASIONAL', '#bfe4ff', 76]]; w.forEach(([tt, s, c, px], i) => { const k = clamp((t - tt) / 0.22); if (k > 0) T2(s, 360, 600 + i * 96, px * 0.9, c, { fit: 640, alpha: k }); });
}

// ================= overlays / cards / subtitles =================
const CARDS = [[0.15, 2.5, 'NYARIS TAK BISA TENGGELAM', ''], [10.15, 12.6, '10 APRIL 1912', ''], [12.85, 16.7, 'PELAYARAN PERDANA', 'Southampton – New York'], [17.3, 19.1, 'BELFAST', 'tempat Titanic dibangun'], [21.0, 24.6, 'TERBESAR & TERMEWAH', 'di zamannya'],
  [32.7, 34.6, '14 APRIL 1912', ''], [36.3, 38.0, 'ATLANTIK UTARA', ''], [43.4, 45.0, 'TABRAKAN!', ''], [45.05, 46.5, 'EVAKUASI', ''], [47.7, 52.4, '20 SEKOCI', 'kapasitas ±1.178 orang'],
  [58.85, 62.1, '15 APRIL 1912', '02.20 dini hari'], [62.2, 64.3, 'TENGGELAM', ''], [67.75, 70.1, 'RMS CARPATHIA', 'datang menolong'], [76.8, 79.9, '1 SEPTEMBER 1985', 'ekspedisi gabungan AS – Prancis']];
function drawCard() { return; }
function card(t) { const c = CARDS.find(c => t >= c[0] && t < c[1]); if (!c) return; const [big, sub] = [c[2], c[3]]; const p = 0.8 + 0.2 * Math.min(1, ease((t - c[0]) / 0.18) * 1.15), fade = clamp((c[1] - t) / 0.12) * clamp((t - c[0]) / 0.06 + 0.2);
  og.save(); og.globalAlpha = fade; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.translate(WW / 2, HH * 0.13); og.scale(p, p); let px = 104 * K; og.font = `${px}px Anton, Impact, sans-serif`; while (og.measureText(big).width > WW * 0.9 && px > 30) { px -= 4; og.font = `${px}px Anton, Impact, sans-serif`; }
  og.lineWidth = 16 * K; og.strokeStyle = '#14121a'; og.strokeText(big, 0, 0); og.fillStyle = '#fff'; og.fillText(big, 0, 0); if (sub) { og.font = `800 ${34 * K}px InterB, "DejaVu Sans", sans-serif`; og.lineWidth = 9 * K; og.strokeStyle = '#14121a'; og.strokeText(sub, 0, px * 0.78); og.fillStyle = '#ffe9a6'; og.fillText(sub, 0, px * 0.78); } og.restore(); }
const toScreen = v => { const p = v.clone().project(camera); return [(p.x * 0.5 + 0.5) * WW, (-p.y * 0.5 + 0.5) * HH, p.z]; };
function bigK(s, x, y, px, col, alpha = 1, sub = '') { og.save(); og.globalAlpha = alpha; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.font = `${px * K}px Anton, Impact, sans-serif`; og.lineWidth = px * 0.16 * K; og.strokeStyle = '#14121a'; og.strokeText(s, x * K, y * K); og.fillStyle = col; og.fillText(s, x * K, y * K); if (sub) { og.font = `800 ${32 * K}px InterB, "DejaVu Sans", sans-serif`; og.lineWidth = 9 * K; og.strokeText(sub, x * K, (y + px * 0.72) * K); og.fillStyle = '#ffe9a6'; og.fillText(sub, x * K, (y + px * 0.72) * K); } og.restore(); }
function overlay3d(id, t) {
  if (id === 'ship3d' && t > 19.2 && t < 24.4) { const a = clamp((t - 19.2) / 0.4) * clamp((24.4 - t) / 0.3), s = TITANIC.root.position.x; const P = x => toScreen(V(s + x, 5.6, 0)), pa = P(-13.5), pb = P(13.7); og.save(); og.globalAlpha = a; og.strokeStyle = '#ffd23f'; og.lineWidth = 6 * K; og.lineCap = 'round'; og.beginPath(); og.moveTo(pa[0], pa[1]); og.lineTo(pb[0], pb[1]); og.stroke(); for (const p of [pa, pb]) { og.beginPath(); og.arc(p[0], p[1], 9 * K, 0, 7); og.fillStyle = '#ffd23f'; og.fill(); } const mx = (pa[0] + pb[0]) / 2, my = (pa[1] + pb[1]) / 2 - 70 * K; og.restore(); bigK('269 M', Math.min(560, Math.max(160, mx / K)), Math.min(1000, Math.max(360, my / K)), 92, '#ffd23f', a); }
  if (id === 'night3d' && t > 34.7 && t < 38.0) { const a = clamp((t - 34.7) / 0.25) * clamp((38.0 - t) / 0.2); og.save(); og.globalAlpha = a; og.translate(360 * K, 470 * K); const w = 330 * K, h = 150 * K; og.fillStyle = 'rgba(8,14,28,0.78)'; og.strokeStyle = '#38d6c4'; og.lineWidth = 6 * K; og.beginPath(); og.roundRect(-w / 2, -h / 2, w, h, 28 * K); og.fill(); og.stroke(); og.font = `${112 * K}px Anton, Impact, sans-serif`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillStyle = '#7ff5e4'; og.fillText('23:40', 0, 6 * K); og.restore(); }
  if (id === 'hit3d') { const tc = CUE.collision; if (t > tc - 0.05 && t < tc + 0.16) { og.fillStyle = `rgba(255,255,255,${0.7 * (1 - (t - tc + 0.05) / 0.21)})`; og.fillRect(0, 0, WW, HH); } if (t > 41.9 && t < tc - 0.25) { const p = toScreen(V(12, 3.4, -3.3)); if (p[2] < 1) bigK('GUNUNG ES', Math.min(560, Math.max(160, p[0] / K)), Math.min(720, Math.max(260, p[1] / K - 40)), 62, '#cfe9ff', clamp((t - 41.9) / 0.3)); } }
  if (id === 'sink3d' && t > 64.3 && t < 67.6) { const p = clamp((t - 64.4) / 2.0), n = 1500 * eout(p); bigK(fmt(n) + (p >= 1 ? '+' : ''), 360, 330, 190, '#ff5a47', clamp((t - 64.3) / 0.2) * clamp((67.65 - t) / 0.15)); bigK('MENINGGAL DUNIA', 360, 470, 66, '#ffffff', clamp((t - 66.2) / 0.25) * clamp((67.65 - t) / 0.15)); }
  if (id === 'deep3d') { if (t > 77.2 && t < 84.2) { const p = clamp((t - 77.2) / (82.6 - 77.2)), d = 3800 * ease(p), a = clamp((t - 77.2) / 0.3) * clamp((84.2 - t) / 0.3); og.save(); og.globalAlpha = a; const x = 640 * K; og.strokeStyle = 'rgba(180,230,255,0.5)'; og.lineWidth = 3 * K; og.beginPath(); og.moveTo(x, 330 * K); og.lineTo(x, 1020 * K); og.stroke(); for (let i = 0; i <= 8; i++) { og.beginPath(); og.moveTo(x - 10 * K, (330 + i * 86) * K); og.lineTo(x + 10 * K, (330 + i * 86) * K); og.stroke(); } og.fillStyle = '#ffd23f'; og.beginPath(); const yy = (330 + 690 * p) * K; og.moveTo(x - 36 * K, yy); og.lineTo(x - 12 * K, yy - 16 * K); og.lineTo(x - 12 * K, yy + 16 * K); og.fill(); og.restore(); bigK(fmt(d) + ' M', 330, 330, 120, '#9fe8ff', a * 0 + clamp((t - 79.0) / 0.3) * clamp((84.2 - t) / 0.3), t > 82.6 ? 'kedalaman' : 'turun ke dasar laut'); }
    if (t > 84.55) { const ws = TL.sentences[20].words, a = clamp((t - 84.55) / 0.25); bigK('APA PELAJARAN', 360, 300, 104, '#fff', a); bigK('TERBESARNYA?', 360, 420, 118, '#ffd23f', clamp((t - 85.7) / 0.25)); if (t > 87.9) { const k = clamp((t - 87.9) / 0.3), b = 8 * Math.sin(t * 9); bigK('TULIS DI KOMENTAR', 360, 590, 66, '#fff', k); og.save(); og.globalAlpha = k; og.fillStyle = '#ffd23f'; og.strokeStyle = '#14121a'; og.lineWidth = 8 * K; og.translate(360 * K, (690 + b) * K); og.beginPath(); og.moveTo(-50 * K, -30 * K); og.lineTo(50 * K, -30 * K); og.lineTo(0, 30 * K); og.closePath(); og.stroke(); og.fill(); og.restore(); } } }
}
// chunks of ≤4 words that end at punctuation
const CHUNKS = []; for (const s of TL.sentences) { let cur = []; const flush = () => { if (cur.length) { CHUNKS.push({ words: cur, t0: cur[0].t0, sent: s }); cur = []; } };
  s.words.forEach(w => { cur.push(w); if (cur.length >= 4 || /[,:.?]$/.test(w.w) || (cur.length >= 3 && /[,:]$/.test(w.w))) flush(); }); flush(); }
CHUNKS.forEach((c, i) => { const n = CHUNKS[i + 1]; c.t1 = n && n.sent === c.sent ? n.t0 : c.sent.t1 + 0.35; });
function drawSubs(t) {
  const ch = CHUNKS.find(c => t >= c.t0 - 0.02 && t < c.t1); if (!ch) return; const px = 58 * K, fade = clamp((ch.t1 - t) / 0.08) * clamp((t - ch.t0) / 0.06 + 0.3);
  og.save(); og.globalAlpha = fade; og.font = `800 ${px}px InterB, Inter, "DejaVu Sans", sans-serif`; og.textBaseline = 'middle'; og.lineJoin = 'round';
  const ws = ch.words.map(w => w.w), sp = px * 0.3, widths = ws.map(w => og.measureText(w).width); let lines = [[]], lw0 = 0; ws.forEach((w, i) => { const add = (lines[lines.length - 1].length ? sp : 0) + widths[i]; if (lw0 + add > WW * 0.86 && lines[lines.length - 1].length) { lines.push([i]); lw0 = widths[i]; } else { lines[lines.length - 1].push(i); lw0 += add; } });
  const lh = px * 1.22, y0 = HH * 0.79 - (lines.length - 1) * lh / 2;
  lines.forEach((ln, li) => { const lw = ln.reduce((a, i) => a + widths[i], 0) + sp * (ln.length - 1); let x = WW / 2 - lw / 2; for (const i of ln) { const w = ch.words[i], act = t >= w.t0 && t < w.t1, past = t >= w.t1, pp = act ? 1.08 : 1; og.save(); og.translate(x + widths[i] / 2, y0 + li * lh); og.scale(pp, pp); og.textAlign = 'center'; og.lineWidth = 14 * K; og.strokeStyle = '#111'; og.strokeText(ws[i], 0, 0); og.fillStyle = act ? '#ffd23f' : past ? '#ffffff' : 'rgba(255,255,255,0.92)'; og.fillText(ws[i], 0, 0); og.restore(); x += widths[i] + sp; } });
  og.restore();
}

// ================= frame =================
const SC = [[0, 2.65, 'hook3d'], [2.65, 9.8, 'num2d'], [9.8, 16.8, 'map2d'], [16.8, 24.6, 'ship3d'], [24.6, 32.5, 'myth2d'], [32.5, 38.0, 'night3d'], [38.0, 40.95, 'tele2d'], [40.95, 45.0, 'hit3d'], [45.0, 52.4, 'boats3d'], [52.4, 58.6, 'cap2d'], [58.6, 67.6, 'sink3d'], [67.6, 70.2, 'carp3d'], [70.2, 73.3, 'surv2d'], [73.3, 76.7, 'rules2d'], [76.7, 1e9, 'deep3d']];
const S3 = { hook3d, ship3d, night3d, hit3d, boats3d, sink3d, carp3d, deep3d }, S2 = { num2d, map2d, myth2d, tele2d, cap2d, surv2d, rules2d };
function frame(t) {
  const id = SC.find(s => t >= s[0] && t < s[1])[2]; og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, WW, HH);
  if (S3[id]) { ALLHIDE(); TITANIC.wake.visible = false; S3[id](t); if (Q.get('env')) setEnv(Q.get('env')); if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); look(V(c[0], c[1], c[2]), V(c[3], c[4], c[5]), c[6] || 45); } U.uTime.value = t; U.uFade.value = 0; post.render(); og.drawImage(canvas, 0, 0); overlay3d(id, t); }
  else { og.save(); og.scale(K, K); S2[id](t); og.restore(); }
  card(t); drawSubs(t);
  if (t > CUE.fade) { og.fillStyle = `rgba(0,0,0,${clamp((t - CUE.fade) / (DUR - CUE.fade))})`; og.fillRect(0, 0, WW, HH); }
  return out2.toDataURL('image/jpeg', 0.93);
}
window.DUR = Math.min(DUR, +(Q.get('dur') || 1e9)); window.frame = frame; window.ready = true;
