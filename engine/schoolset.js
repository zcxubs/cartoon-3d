import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
// Blocky-style school campus (units: 1 ≈ 0.4 m; a character is ~2.5 tall). Origin = centre of the parade field, +z toward the street.
export function buildSchool(scene, opts = {}) {
  const G = new THREE.Group(); scene.add(G);
  const M = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
  const box = (w, h, d, col, x, y, z, o = {}) => { const g = o.r ? new RoundedBoxGeometry(w, h, d, 3, o.r) : new THREE.BoxGeometry(w, h, d); const m = new THREE.Mesh(g, o.mat || M(col, o.rough ?? 0.85)); m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = true; (o.parent || G).add(m); return m; };
  const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const CREAM = '#f0e4c4', TEAL = '#2f7d73', ROOF = '#c9482f', WHITE = '#f6f3ea', TRIM = '#e9d9ae', DOOR = '#7a4a2a';
  const glassMat = M('#9cc7e6', 0.15, { metalness: 0.1, emissive: '#223548', emissiveIntensity: 0.15 });

  // ---------- ground: paved yard, grass edge, asphalt court ----------
  const paveTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#dccfae'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9bb96'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(150,130,90,${0.04 + rnd(i) * 0.05})`; g.fillRect(rnd(i + 5) * w, rnd(i + 9) * h, 6 + rnd(i) * 18, 4 + rnd(i + 3) * 10); } }, [14, 12]);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(120, 90), new THREE.MeshStandardMaterial({ map: paveTex, roughness: 0.95 })); yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.0, 6); yard.receiveShadow = true; G.add(yard);
  const grass = (x, z, w, d) => { const g = box(w, 0.25, d, '#6fb04a', x, 0.12, z, { r: 0.1, rough: 1 }); const e = box(w + 0.5, 0.18, d + 0.5, '#c9bb96', x, 0.09, z, { r: 0.06, cast: false }); return g; };
  grass(-34, 4, 6, 40); grass(34, -2, 6, 26); grass(0, -17.2, 60, 3);
  // basketball court (right side)
  const court = new THREE.Mesh(new THREE.PlaneGeometry(26, 15), new THREE.MeshStandardMaterial({ map: tex(512, 300, (g, w, h) => { g.fillStyle = '#2e6fb5'; g.fillRect(0, 0, w, h); g.fillStyle = '#c94a2f'; g.fillRect(0, 0, w, 22); g.fillRect(0, h - 22, w, 22); g.fillRect(0, 0, 22, h); g.fillRect(w - 22, 0, 22, h); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(22, 22, w - 44, h - 44); g.beginPath(); g.moveTo(w / 2, 22); g.lineTo(w / 2, h - 22); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 40, 0, 7); g.stroke(); for (const sx of [0, 1]) { g.strokeRect(sx ? w - 22 - 90 : 22, h / 2 - 50, 90, 100); g.beginPath(); g.arc(sx ? w - 22 - 90 : 22 + 90, h / 2, 40, sx ? Math.PI / 2 : -Math.PI / 2, sx ? Math.PI * 1.5 : Math.PI / 2); g.stroke(); } }), roughness: 0.9 })); court.rotation.x = -Math.PI / 2; court.position.set(22, 0.03, 6); court.receiveShadow = true; G.add(court);
  const hoop = (x, z, dir) => { box(0.4, 7.4, 0.4, '#d8d8d8', x, 3.7, z, { r: 0.1 }); box(0.3, 0.3, 2.6, '#cfcfcf', x - dir * 1.3, 7.1, z, { cast: false }); box(0.15, 3.6, 5, '#f7f7f7', x - dir * 2.5, 7.9, z, { cast: false }); box(0.18, 1.9, 2.6, '#c94a2f', x - dir * 2.5, 7.4, z, { cast: false }); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.09, 8, 20), M('#e8602c')); ring.rotation.x = Math.PI / 2; ring.position.set(x - dir * 3.6, 6.9, z); G.add(ring); const net = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.5, 1.2, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#fff', side: THREE.DoubleSide, transparent: true, opacity: 0.6, wireframe: true })); net.position.set(x - dir * 3.6, 6.2, z); G.add(net); };
  hoop(9.4, 6, 1); hoop(34.6, 6, -1);
  // field markings (upacara lines)
  for (let i = -1; i <= 1; i++) box(0.2, 0.02, 30, '#f4efe0', i * 9, 0.02, 4, { cast: false, rough: 1 });
  // ---------- main building ----------
  const FL = 4.6, BZ = -14, BW = 54;
  const building = (cx, cz, width, floors, depth, face = 1) => {
    const g = new THREE.Group(); G.add(g); g.position.set(cx, 0, cz);
    const H = FL * floors; const wall = box(width, H, depth, CREAM, 0, H / 2, 0, { parent: g, rough: 0.9 });
    box(width + 0.4, 1.3, depth + 0.4, TEAL, 0, 0.65, 0, { parent: g });                         // teal plinth
    box(width + 2.0, 0.7, depth + 2.8, ROOF, 0, H + 0.35, 0, { parent: g, r: 0.08 });             // roof slab
    box(width + 1.4, 0.4, depth + 2.2, '#8a2f1e', 0, H + 0.9, 0, { parent: g, r: 0.06 });         // roof ridge
    const bays = Math.floor(width / 5.4), bw = width / bays;
    for (let f = 0; f < floors; f++) {
      const y0 = f * FL;
      box(width + 0.3, 0.4, depth + 3.0 * 1, TRIM, 0, y0 + 0.2 + (f ? 0 : 1.1), face * 0.0, { parent: g, cast: false });
      const wz = face * (depth / 2 + 1.4);
      box(width, 0.28, 2.8, WHITE, 0, y0 + 1.15 + (f === 0 ? 0 : 0), face * (depth / 2 + 1.4), { parent: g, r: 0.05 });  // balcony/corridor slab
      box(width, 1.0, 0.18, TEAL, 0, y0 + 1.8, face * (depth / 2 + 2.7), { parent: g, cast: false });           // railing panel
      box(width, 0.14, 0.28, WHITE, 0, y0 + 2.35, face * (depth / 2 + 2.7), { parent: g, cast: false });
      for (let i = 0; i < bays; i++) {
        const x = -width / 2 + bw * (i + 0.5), z = face * (depth / 2 + 0.02);
        if (i % 3 === 1) { box(1.6, 3.0, 0.2, DOOR, x - 0.0, y0 + 2.6 - 0.0, z + face * 0.1, { parent: g, r: 0.04 }); box(0.16, 0.5, 0.1, '#e9c04a', x + 0.5, y0 + 2.5, z + face * 0.25, { parent: g, cast: false }); box(1.3, 0.7, 0.1, glassMat.color.getStyle(), x, y0 + 3.5, z + face * 0.22, { parent: g, mat: glassMat, cast: false }); }
        else { for (const dx of [-0.95, 0.95]) { box(1.9, 2.2, 0.16, WHITE, x + dx, y0 + 3.0, z + face * 0.1, { parent: g, cast: false }); box(1.66, 1.96, 0.1, '#fff', x + dx, y0 + 3.0, z + face * 0.18, { parent: g, mat: glassMat, cast: false }); box(0.08, 2.0, 0.12, WHITE, x + dx, y0 + 3.0, z + face * 0.22, { parent: g, cast: false }); box(1.9, 0.08, 0.12, WHITE, x + dx, y0 + 3.0, z + face * 0.22, { parent: g, cast: false }); box(2.1, 0.1, 0.34, WHITE, x + dx, y0 + 1.85, z + face * 0.3, { parent: g, cast: false }); } }
        box(0.5, FL - 0.5, 0.5, WHITE, -width / 2 + bw * i, y0 + FL / 2 + 0.2, face * (depth / 2 + 2.7), { parent: g, r: 0.08 });     // columns
      }
      box(0.5, FL - 0.5, 0.5, WHITE, width / 2, y0 + FL / 2 + 0.2, face * (depth / 2 + 2.7), { parent: g, r: 0.08 });
    }
    return g;
  };
  const main = building(0, BZ, BW, 3, 9, 1);
  // central tower with sign + clock
  const tw = box(12, 6, 10, CREAM, 0, FL * 3 + 3.0, BZ + 0.6, { r: 0.1 }); box(13, 0.7, 11, ROOF, 0, FL * 3 + 6.3, BZ + 0.6, { r: 0.08 });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(11, 3.2), new THREE.MeshStandardMaterial({ map: tex(1024, 300, (g, w, h) => { g.fillStyle = '#1f4e8c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c94c'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#fff'; g.font = '800 120px Poppins, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SMA NEGERI 404', w / 2, h / 2 + 6); }), roughness: 0.6 })); sign.position.set(0, FL * 3 + 3.0, BZ + 5.7); G.add(sign);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshStandardMaterial({ map: tex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 10; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); g.stroke(); } g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 56); g.stroke(); g.beginPath(); g.moveTo(128, 128); g.lineTo(176, 150); g.stroke(); }) })); clock.position.set(0, FL * 3 + 7.8, BZ + 5.62); G.add(clock); box(2.6, 2.6, 0.3, '#f7f3ea', 0, FL * 3 + 7.8, BZ + 5.5, { r: 0.1 });
  // entrance porch (ground floor centre)
  box(9, 0.3, 5, '#e9dfc3', 0, 0.2, BZ + 7.2, { r: 0.06 }); for (const x of [-4, 4]) box(0.8, 4.2, 0.8, WHITE, x, 2.3, BZ + 9, { r: 0.1 }); box(10, 0.7, 5.6, ROOF, 0, 4.6, BZ + 7.2, { r: 0.08 });
  // side wings
  const wingL = building(-34, -2, 22, 2, 8, 1); wingL.rotation.y = Math.PI / 2; wingL.position.set(-33.5, 0, 0);
  const wingR = building(34, -2, 22, 1, 8, 1); wingR.rotation.y = -Math.PI / 2; wingR.position.set(40, 0, -3);
  // canteen sign
  const kan = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshStandardMaterial({ map: tex(512, 140, (g, w, h) => { g.fillStyle = '#e8602c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 90px Poppins, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KANTIN', w / 2, h / 2 + 4); }) })); kan.position.set(35.2, 4.9, -3); kan.rotation.y = -Math.PI / 2; G.add(kan);
  // ---------- flagpole + podium ----------
  box(1.6, 0.4, 1.6, '#cfc7b0', -14, 0.2, -4, { r: 0.08 }); box(0.28, 17, 0.28, '#d9d9d9', -14, 8.9, -4, { r: 0.1 }); const gold = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), M('#e9c04a', 0.3, { metalness: 0.5 })); gold.position.set(-14, 17.6, -4); G.add(gold);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.4, 20, 8), new THREE.MeshStandardMaterial({ map: tex(256, 170, (g, w, h) => { g.fillStyle = '#d62828'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#fff'; g.fillRect(0, h / 2, w, h / 2); }), side: THREE.DoubleSide, roughness: 0.9 })); flag.position.set(-11.4, 15.2, -4); G.add(flag);
  const flagBase = flag.geometry.attributes.position.array.slice();
  box(7, 0.5, 3.6, '#c9b98e', 5, 0.25, -10.4, { r: 0.08 }); box(1.9, 2.0, 1.1, '#7a4a2a', 5, 1.5, -10.9, { r: 0.08 });   // podium
  // ---------- trees, planters ----------
  const tree = (x, z, s = 1, col = '#4fa63b') => { const g = new THREE.Group(); const tr = new THREE.Mesh(new RoundedBoxGeometry(0.9, 4.4, 0.9, 3, 0.2), M('#6b4423')); tr.position.y = 2.2; tr.castShadow = true; g.add(tr); for (const [dx, dy, dz, r] of [[0, 6, 0, 3.0], [-1.4, 5.0, 0.3, 2.2], [1.5, 5.2, -0.4, 2.3], [0.2, 7.5, 0.2, 2.1]]) { const l = new THREE.Mesh(new RoundedBoxGeometry(r * 1.6, r * 1.4, r * 1.6, 4, r * 0.5), M(col, 0.9)); l.position.set(dx, dy, dz); l.castShadow = true; l.receiveShadow = true; g.add(l); } g.position.set(x, 0, z); g.scale.setScalar(s); G.add(g); return g; };
  [[-26, 8], [-26, -2], [-18, 14], [26, 20], [-30, 16], [46, 6], [12, -17.2], [-12, -17.2], [-20, -17.2], [20, -17.2], [30, -17.2]].forEach(([x, z], i) => tree(x, z, 0.9 + rnd(i) * 0.4, i % 3 ? '#4fa63b' : '#5db84a'));
  for (let i = -5; i <= 5; i++) { const x = i * 4.6; const p = box(1.4, 1.2, 1.4, '#b8643c', x, 0.7, BZ + 3.9, { r: 0.12 }); const l = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 10), M('#3f9a3a', 1)); l.position.set(x, 1.8, BZ + 3.9); l.scale.y = 0.8; l.castShadow = true; G.add(l); }
  // benches
  for (const x of [-22, -18]) { box(3.2, 0.3, 1.0, '#8a5a35', x, 1.2, 14, { r: 0.05 }); for (const dx of [-1.3, 1.3]) box(0.3, 1.1, 0.8, '#444', x + dx, 0.6, 14, { cast: false }); }
  // ---------- front fence + gate + guard post ----------
  const FZ = 26;
  for (let x = -40; x <= 40; x += 2) { if (Math.abs(x) < 6) continue; box(0.22, 3.4, 0.22, '#2f6b45', x, 1.7, FZ, { cast: false }); }
  box(34, 0.2, 0.2, '#2f6b45', -23, 3.0, FZ, { cast: false }); box(34, 0.2, 0.2, '#2f6b45', 23, 3.0, FZ, { cast: false }); box(34, 0.2, 0.2, '#2f6b45', -23, 0.7, FZ, { cast: false }); box(34, 0.2, 0.2, '#2f6b45', 23, 0.7, FZ, { cast: false });
  for (const x of [-6, 6]) { box(1.4, 5.4, 1.4, '#f0e4c4', x, 2.7, FZ, { r: 0.1 }); box(1.7, 0.5, 1.7, ROOF, x, 5.6, FZ, { r: 0.08 }); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) box(0.14, 3.2, 0.14, '#1d2a22', s * (7 + i * 0.0) * 0 + s * (6.6 + (s > 0 ? 1 : 1) * 0), 1.7, FZ + 0.01, { cast: false }); // (gate leaves drawn open below)
  const leaf = (s) => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) box(0.14, 3.2, 0.14, '#1d2a22', 0, 1.7, i * 0.9, { parent: g, cast: false }); box(0.16, 0.2, 5, '#1d2a22', 0, 3.1, 2.4, { parent: g, cast: false }); box(0.16, 0.2, 5, '#1d2a22', 0, 0.7, 2.4, { parent: g, cast: false }); g.position.set(s * 6.9, 0, FZ); g.rotation.y = s * -1.35; G.add(g); }; leaf(-1); leaf(1);
  box(5, 4.2, 4, '#e7d9b4', 11.5, 2.1, FZ - 3.6, { r: 0.1 }); box(5.8, 0.5, 4.8, ROOF, 11.5, 4.4, FZ - 3.6, { r: 0.08 }); box(3.6, 1.6, 0.2, '#9cc7e6', 11.5, 2.8, FZ - 1.55, { mat: glassMat, cast: false });
  // ---------- street, houses, city backdrop ----------
  const road = new THREE.Mesh(new THREE.PlaneGeometry(240, 16), new THREE.MeshStandardMaterial({ map: tex(512, 128, (g, w, h) => { g.fillStyle = '#4a4d55'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2d35a'; for (let x = 0; x < w; x += 64) g.fillRect(x + 8, h / 2 - 3, 40, 6); g.fillStyle = '#e8e8e8'; g.fillRect(0, 6, w, 4); g.fillRect(0, h - 10, w, 4); }, [6, 1]), roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, FZ + 11); road.receiveShadow = true; G.add(road);
  box(240, 0.4, 5, '#cfc7b0', 0, 0.15, FZ + 21.5, { cast: false }); box(240, 0.4, 5, '#cfc7b0', 0, 0.15, FZ + 3, { cast: false });
  const car = (x, z, col, dir = 1) => { const g = new THREE.Group(); const b = new THREE.Mesh(new RoundedBoxGeometry(5.2, 1.4, 2.4, 3, 0.4), M(col, 0.4, { metalness: 0.25 })); b.position.y = 1.1; b.castShadow = true; g.add(b); const c = new THREE.Mesh(new RoundedBoxGeometry(2.8, 1.2, 2.2, 3, 0.4), M(col, 0.4, { metalness: 0.25 })); c.position.set(-0.2, 2.2, 0); c.castShadow = true; g.add(c); const w = new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.8, 2.3, 3, 0.2), glassMat); w.position.set(-0.2, 2.25, 0); g.add(w); for (const [dx, dz] of [[-1.7, 1.2], [1.7, 1.2], [-1.7, -1.2], [1.7, -1.2]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 14), M('#18181c')); t.rotation.x = Math.PI / 2; t.position.set(dx, 0.55, dz); g.add(t); } g.position.set(x, 0, z); g.rotation.y = dir > 0 ? 0 : Math.PI; G.add(g); return g; };
  const cars = [car(-30, FZ + 8, '#d9382c', 1), car(14, FZ + 14, '#2c6fd9', -1), car(40, FZ + 8, '#f2c94c', 1), car(-6, FZ + 14, '#e8e8e8', -1)];
  const house = (x, z, w, h, col, roof) => { box(w, h, 8, col, x, h / 2, z, { r: 0.1 }); box(w + 1.4, 0.6, 9.4, roof, x, h + 0.3, z, { r: 0.08 }); const rf = new THREE.Mesh(new THREE.CylinderGeometry(0, (w + 2) * 0.75, 3, 4), M(roof)); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 8 / (w + 2)); rf.position.set(x, h + 1.8, z); rf.castShadow = true; G.add(rf); box(1.2, 2.4, 0.2, '#6b4423', x - w / 4, 1.2, z - 4.05, { cast: false }); box(2.2, 1.6, 0.2, '#9cc7e6', x + w / 5, 2.8, z - 4.05, { mat: glassMat, cast: false }); };
  [[-52, FZ + 36, 10, 6, '#f2c8a0', '#b5412e'], [-38, FZ + 38, 12, 7, '#cfe3c8', '#8a3b2e'], [-22, FZ + 36, 10, 6.5, '#f7e0a8', '#2f5a8a'], [24, FZ + 38, 12, 7, '#e8c4d0', '#b5412e'], [40, FZ + 36, 10, 6, '#cfd9ef', '#8a3b2e'], [56, FZ + 38, 12, 7, '#f2c8a0', '#2f5a8a']].forEach(a => house(...a));
  // tall city buildings far behind the school (and a few beside)
  const cityTex = (hue) => tex(256, 512, (g, w, h) => { g.fillStyle = `hsl(${hue},18%,${62 + rnd(hue) * 14}%)`; g.fillRect(0, 0, w, h); for (let y = 12; y < h - 10; y += 28) for (let x = 12; x < w - 12; x += 30) { g.fillStyle = rnd(x * 7 + y * 3 + hue) > 0.78 ? '#ffe9a8' : `hsl(205,${30 + rnd(y) * 20}%,${42 + rnd(x + y) * 24}%)`; g.fillRect(x, y, 18, 16); } });
  for (let i = 0; i < 22; i++) { const x = -150 + i * 14 + rnd(i) * 6, h = 40 + rnd(i + 4) * 70, w = 12 + rnd(i + 8) * 8; const t = cityTex(200 + (i % 5) * 12); t.repeat.set(Math.max(1, w / 14), Math.max(1, h / 28)); t.wrapS = t.wrapT = THREE.RepeatWrapping; box(w, h, w, '#fff', x, h / 2, -78 - rnd(i + 2) * 30, { mat: new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }) }); }
  for (let i = 0; i < 6; i++) { const h = 30 + rnd(i + 40) * 40; const t = cityTex(210 + i * 9); t.repeat.set(1, h / 28); t.wrapS = t.wrapT = THREE.RepeatWrapping; box(14, h, 14, '#fff', (i < 3 ? -1 : 1) * (80 + (i % 3) * 18), h / 2, -10 + (i % 3) * 20, { mat: new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }) }); }
  // sky + clouds
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.MeshBasicMaterial({ map: tex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fa8e8'); gr.addColorStop(0.55, '#a9d6f5'); gr.addColorStop(1, '#eaf6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), side: THREE.BackSide, fog: false })); G.add(sky);
  const clouds = new THREE.Group(); for (let i = 0; i < 9; i++) { const c = new THREE.Group(); for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new RoundedBoxGeometry(8 + (k % 3) * 3, 3 + (k % 2) * 1.5, 5, 3, 1.4), new THREE.MeshBasicMaterial({ color: '#fff' })); p.position.set(k * 7 - 14, (k % 2) * 1.8, 0); c.add(p); } c.position.set(-150 + i * 40 + rnd(i) * 10, 70 + rnd(i + 3) * 25, -140 - rnd(i) * 40); clouds.add(c); } G.add(clouds);
  return { group: G, tick(t) { const p = flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = flagBase[i * 3], y = flagBase[i * 3 + 1]; const k = (x + 2.6) / 5.2; p.array[i * 3 + 2] = Math.sin(t * 4 + x * 1.6 + y * 0.4) * 0.45 * k; } p.needsUpdate = true; flag.geometry.computeVertexNormals(); clouds.position.x = (t * 0.6) % 40; }, cars };
}
