# Metode Blender (Cycles): tes adegan teras masjid siang hari + Raka (karakter 2D).
# python blender/masjid.py --chars DIR --assets DIR --out DIR [--res 720] [--samples 64] [--views lebar,sedang,dekat]
import bpy, bmesh, math, os, sys, random, time, argparse
from mathutils import Vector, Matrix, noise
ap = argparse.ArgumentParser(); ap.add_argument('--chars', required=True); ap.add_argument('--assets', default=''); ap.add_argument('--out', required=True)
ap.add_argument('--res', type=int, default=720); ap.add_argument('--samples', type=int, default=64); ap.add_argument('--views', default='lebar,sedang,dekat'); ap.add_argument('--bounces', type=int, default=6)
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
random.seed(7); R = random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

# koordinat sama dengan versi three.js: (x kanan, y atas, z ke arah kamera)
def P(x, y, z): return Vector((x, -z, y))
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c) + (1,)
def asset(n):
    p = os.path.join(A.assets, n) if A.assets else ''
    return p if p and os.path.exists(p) else None

def mat(name, color, rough=0.8, bump=0.0, scale=8.0, var=0.0, metal=0.0, tex=None, tex_scale=1.0, tint=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    tc = N.new('ShaderNodeTexCoord')
    if tex and asset(f'{tex}_col.jpg'):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (tex_scale,) * 3; L.new(tc.outputs['Object'], mp.inputs['Vector'])
        def img(kind, data):
            n = N.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(asset(f'{tex}_{kind}.jpg')); n.projection = 'BOX'; n.projection_blend = 0.25
            if data: n.image.colorspace_settings.name = 'Non-Color'
            L.new(mp.outputs['Vector'], n.inputs['Vector']); return n
        col = img('col', False)
        if tint:
            mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
            L.new(col.outputs['Color'], mx.inputs['A']); mx.inputs['B'].default_value = lin(tint); L.new(mx.outputs['Result'], b.inputs['Base Color'])
        else: L.new(col.outputs['Color'], b.inputs['Base Color'])
        if asset(f'{tex}_rgh.jpg'): L.new(img('rgh', True).outputs['Color'], b.inputs['Roughness'])
        if asset(f'{tex}_nor.jpg'):
            nm = N.new('ShaderNodeNormalMap'); L.new(img('nor', True).outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
        return m
    if var or bump:
        no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 8; L.new(tc.outputs['Object'], no.inputs['Vector'])
        if var:
            rp = N.new('ShaderNodeValToRGB'); c = lin(color)
            rp.color_ramp.elements[0].position = 0.35; rp.color_ramp.elements[0].color = tuple(v * (1 - var) for v in c[:3]) + (1,)
            rp.color_ramp.elements[1].position = 0.65; rp.color_ramp.elements[1].color = tuple(min(1, v * (1 + var)) for v in c[:3]) + (1,)
            L.new(no.outputs['Fac'], rp.inputs['Fac']); L.new(rp.outputs['Color'], b.inputs['Base Color'])
        if bump:
            bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1; bp.inputs['Distance'].default_value = bump
            L.new(no.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def obj(mesh, m=None, loc=(0, 0, 0), name='o'):
    o = bpy.data.objects.new(name, mesh); S.collection.objects.link(o); o.location = loc
    if m and not mesh.materials: mesh.materials.append(m)
    return o
def from_bm(bm, smooth=False):
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return me
def box(w, h, d, m, x, y, z, bevel=0.012, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    o = obj(from_bm(bm), m, P(x, y, z))
    if bevel: md = o.modifiers.new('b', 'BEVEL'); md.width = min(bevel, min(w, h, d) * 0.3); md.segments = 2
    if rot: o.rotation_euler = rot
    return o
def cyl(r, h, m, x, y, z, rt=None, seg=32, bevel=0.01, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if rt is None else rt, depth=h)
    o = obj(from_bm(bm), m, P(x, y, z))
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
    if bevel: md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'ANGLE'
    if rot: o.rotation_euler = rot
    return o
def ball(r, m, x, y, z, sx=1, sy=1, sz=1):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=r); bmesh.ops.scale(bm, vec=(sx, sz, sy), verts=bm.verts)
    return obj(from_bm(bm, True), m, P(x, y, z))
def inst(mesh, loc, rz=0, rx=0, ry=0, s=1):
    o = bpy.data.objects.new('i', mesh); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (rx, ry, rz); o.scale = (s, s, s) if isinstance(s, (int, float)) else s
    return o
def arch(w, h, depth, m, x, y, z):
    bm = bmesh.new(); r = w / 2
    pts = [(-r, 0)] + [(-r * math.cos(i / 24 * math.pi), h - r + r * math.sin(i / 24 * math.pi)) for i in range(25)] + [(r, 0)]
    f = bm.faces.new([bm.verts.new((px, 0, py)) for px, py in pts])
    e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, -depth, 0), verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj(from_bm(bm), m, P(x, y, z))

# ---------- material ----------
dirt = mat('tanah', '#b98b63', 0.95, 0.025, 9, 0.28, tex='tanah', tex_scale=0.55, tint='#f4eee6')
grassm = mat('rumput', '#5f9a3c', 0.9, 0.02, 5, 0.3)
wall = mat('tembok', '#f3e8cb', 0.85, 0.004, 26, 0.07)
green = mat('hijau', '#2f9671', 0.7, 0.004, 24, 0.12)
wood = mat('kayu', '#96562c', 0.55, 0.006, 40, 0.3, tex='kayu', tex_scale=1.2)
wood2 = mat('kayu2', '#6d3c1e', 0.55, 0.004, 40, 0.25)
gold = mat('emas', '#e8b33c', 0.28, metal=0.85)
dome_m = mat('kubah', '#1fa078', 0.3, 0.002, 30, 0.08, metal=0.35)
tiles = [mat(f'ubin{i}', c, 0.22, 0.0015, 14, 0.06) for i, c in enumerate(['#ece8da', '#d9e6d8', '#e4dfce'])]
grout = mat('nat', '#9a968a', 0.9)
roofs = [mat(f'genteng{i}', c, 0.65, 0.006, 30, 0.2) for i, c in enumerate(['#c4532f', '#b4472a', '#d0653a', '#a63f27'])]
clay = mat('pot', '#c96a3c', 0.75, 0.004, 30, 0.15)
leafs = [mat(f'daun{i}', c, 0.45, var=0.15, scale=20) for i, c in enumerate(['#4e9a2e', '#66b238', '#3b8128', '#85c244'])]
for m in leafs:
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Subsurface Weight'].default_value = 0.25; b.inputs['Subsurface Scale'].default_value = 0.02
trunk = mat('batang', '#6e4a2e', 0.95, 0.02, 14, 0.35)
rock = mat('batu', '#b39578', 0.95, 0.008, 30, 0.25)
dark = mat('gelap', '#1b1712', 0.9)
glass = mat('kaca', '#2c4a5e', 0.08, metal=0.2)
white = mat('putih', '#f4f0e6', 0.6)

# ---------- tanah, rumput, batu ----------
def ground(size, div, y, m, amp):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=div, y_segments=div, size=size)
    for v in bm.verts: v.co.z = noise.noise(v.co * 1.7) * amp
    obj(from_bm(bm, True), m, P(0, y, 0))
ground(90, 90, -0.06, grassm, 0.03)
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=200, y_segments=170, size=1); bmesh.ops.scale(bm, vec=(5, 4.2, 1), verts=bm.verts)
for v in bm.verts: v.co.z = noise.noise(v.co * 2.3) * 0.016 + noise.noise(v.co * 9) * 0.004
obj(from_bm(bm, True), dirt, P(0, -0.008, 2.4))
def blade_tuft(mi, n=26):
    bm = bmesh.new()
    for _ in range(n):
        a, lean, h, w = R(0, 6.3), R(0.1, 0.9), R(0.1, 0.24), R(0.006, 0.011)
        base = Vector((R(-0.05, 0.05), R(-0.05, 0.05), 0)); d = Vector((math.cos(a), math.sin(a), 0)); side = Vector((-d.y, d.x, 0)); prev = None
        for i in range(5):
            u = i / 4; c = base + d * (lean * h * u * u) + Vector((0, 0, h * (u - 0.3 * lean * u * u)))
            cur = (bm.verts.new(c - side * w * (1 - u * 0.9)), bm.verts.new(c + side * w * (1 - u * 0.9)))
            if prev: bm.faces.new((prev[0], prev[1], cur[1], cur[0]))
            prev = cur
    me = from_bm(bm, True); me.materials.append(leafs[mi]); return me
tufts = [blade_tuft(i % 4) for i in range(7)]
def scatter_grass(cx, cz, rx, rz, n, s0=0.8, s1=1.5):
    for _ in range(n): inst(random.choice(tufts), P(cx + R(-rx, rx), 0, cz + R(-rz, rz)), R(0, 6.3), s=R(s0, s1))
scatter_grass(-2.7, 1.6, 1.2, 2.4, 260); scatter_grass(2.7, 1.6, 1.2, 2.4, 260); scatter_grass(-4.5, -1, 1.0, 1.4, 90, 1.2, 2); scatter_grass(4.5, -1, 1.0, 1.4, 90, 1.2, 2)
scatter_grass(0, -0.95, 3.6, 0.12, 60, 0.4, 0.75)
for side in (-1, 1): scatter_grass(side * 1.25, 1.6, 0.3, 2.2, 40, 0.35, 0.8)
def rock_mesh():
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
    for v in bm.verts: v.co *= 1 + noise.noise(v.co * 2 + Vector((R(0, 9),) * 3)) * 0.45
    me = from_bm(bm); me.materials.append(rock); return me
rocks = [rock_mesh() for _ in range(5)]
for _ in range(520): inst(random.choice(rocks), P(R(-3.8, 3.8), 0.002, R(-1, 4.6)), R(0, 6.3), s=R(0.004, 0.018) if random.random() < 0.97 else R(0.022, 0.04))
def leaf_mesh(mi, length=1.0, width=0.42):
    bm = bmesh.new(); prev = None
    for i in range(9):
        u = i / 8; w = math.sin(u * math.pi) ** 0.7 * width / 2; y = u * length; z = -0.28 * u * u * length
        cur = (bm.verts.new((-w, y, z + w * 0.35)), bm.verts.new((0, y, z)), bm.verts.new((w, y, z + w * 0.35)))
        if prev:
            bm.faces.new((prev[0], prev[1], cur[1], cur[0])); bm.faces.new((prev[1], prev[2], cur[2], cur[1]))
        prev = cur
    me = from_bm(bm, True); me.materials.append(leafs[mi]); return me
lm = [leaf_mesh(i) for i in range(4)]
def clump(mi, n=70):
    bm = bmesh.new(); src = lm[mi]
    for _ in range(n):
        u, a = R(-1, 1), R(0, 6.3); q = math.sqrt(1 - u * u); pos = Vector((q * math.cos(a), q * math.sin(a), u)) * R(0.65, 1.0)
        M = Matrix.Translation(pos) @ Matrix.Rotation(R(0, 6.3), 4, 'Z') @ Matrix.Rotation(R(-0.9, 0.9), 4, 'X') @ Matrix.Scale(R(0.28, 0.45), 4)
        vs = [bm.verts.new(M @ v.co) for v in src.vertices]
        for p in src.polygons: bm.faces.new([vs[i] for i in p.vertices])
    me = from_bm(bm, True); me.materials.append(leafs[mi]); return me
clumps = [clump(i) for i in (0, 1, 2, 0, 3)]
def tree(x, z, s):
    cyl(0.14 * s, 2.2 * s, trunk, x, 1.1 * s, z, rt=0.08 * s, seg=12, bevel=0)
    for _ in range(9):
        cx, cy, cz = x + R(-0.9, 0.9) * s, (2.4 + R(-0.4, 0.9)) * s, z + R(-0.6, 0.6) * s
        inst(random.choice(clumps), P(cx, cy, cz), R(0, 6.3), R(-0.4, 0.4), s=R(0.45, 0.75) * s)
def plant(x, z, s, y=0.0, n=18, big=False):
    for i in range(n):
        yaw = i * 2.4; tilt = R(0.35, 1.15)
        inst(random.choice(lm), P(x, y + i * (0.012 if not big else 0.05) * s, z), yaw, tilt, s=R(0.22, 0.34) * s if not big else (0.6 * s, 0.95 * s, 0.7 * s))
for x, z, s in [(-6.4, -3.6, 1.5), (7.0, -3.2, 1.6), (-5.8, 2.4, 1.2), (6.2, 1.8, 1.0), (-10, -9, 2), (10, -10, 2), (-3.5, -11, 2.2), (4, -12, 2.3)]: tree(x, z, s)
for _ in range(46): tree(R(-30, 30), R(-32, -14), R(1.3, 2.4))
for x, z, s in [(-4.4, -1.9, 1.5), (4.3, -1.7, 1.4), (3.7, -0.7, 0.9)]:
    cyl(0.06 * s, 1.1 * s, leafs[2], x, 0.55 * s, z, rt=0.035 * s, seg=10); plant(x, z, s, 0.85 * s, 10, True)
for side in (-1, 1):
    for i in range(9): plant(side * R(1.6, 3.4), R(-0.8, 2.6), R(0.6, 1.0), 0, 14)
petal = mat('kelopak', '#fdfaf0', 0.5); heart = mat('sari', '#f4c430', 0.5)
for _ in range(34):
    x, z, h = random.choice((-1, 1)) * R(1.15, 2.7), R(-0.8, 2.8), R(0.1, 0.26)
    cyl(0.004, h, leafs[2], x, h / 2, z, seg=6, bevel=0)
    for k in range(5):
        an = k * 1.2566; ball(0.017, petal, x + math.cos(an) * 0.021, h, z + math.sin(an) * 0.021, 1, 0.35, 1)
    ball(0.01, heart, x, h + 0.007, z)

# ---------- masjid ----------
box(8.4, 3.4, 0.3, wall, 0, 1.7, -4.0)
box(8.46, 0.9, 0.06, green, 0, 0.69, -3.83); box(8.48, 0.07, 0.09, gold, 0, 1.17, -3.83)
box(8.4, 0.2, 2.3, grout, 0, 0.1, -2.65, 0)
for ix in range(28):
    for iz in range(8): box(0.292, 0.04, 0.279, tiles[(ix + iz) % 2], -4.05 + ix * 0.3, 0.22, -3.64 + iz * 0.2857, 0.005)
for y, z, w in [(0.06, -1.2, 4.0), (0.15, -1.4, 3.6)]:
    for i in range(int(w / 0.3)): box(0.29, 0.09 if y < 0.1 else 0.06, 0.3 if y < 0.1 else 0.24, tiles[2], -w / 2 + 0.15 + i * 0.3, y - (0.02 if y < 0.1 else 0), z, 0.008)
def framed_arch(x, y, w, h, door=False):
    arch(w + 0.2, h + 0.1, 0.1, gold, x, y, -3.86); arch(w + 0.1, h + 0.05, 0.12, wood2, x, y, -3.85)
    arch(w, h, 0.125, dark if door else glass, x, y, -3.85 + 0.001)
    if not door:
        for dx in (-w / 4, 0, w / 4): box(0.022, h - 0.1, 0.02, wood, x + dx, y + h / 2 - 0.03, -3.71, 0.003)
        for dy in (0.3, 0.62): box(w, 0.022, 0.02, wood, x, y + dy, -3.71, 0.003)
        box(w + 0.28, 0.07, 0.14, white, x, y - 0.03, -3.76)
framed_arch(0, 0.24, 1.18, 2.24, True)
for s in (-1, 1):
    d = box(0.55, 1.75, 0.05, wood, s * 0.72, 1.12, -3.6, rot=(0, 0, s * 0.6))
    for dy in (-0.45, 0.4):
        c = box(0.38, 0.6, 0.02, wood2, s * 0.72, 1.12 + dy, -3.6, rot=(0, 0, s * 0.6)); c.location += Vector((-s * 0.017, -0.026, 0))
for x in (-2.75, -1.6, 1.6, 2.75): framed_arch(x, 1.3, 0.62, 1.15)
for x in (-3.7, -2.15, 2.15, 3.7):
    box(0.36, 0.2, 0.36, green, x, 0.34, -1.75); box(0.29, 0.07, 0.29, gold, x, 0.47, -1.75)
    cyl(0.1, 2.25, wall, x, 1.62, -1.75, rt=0.085); box(0.27, 0.07, 0.27, gold, x, 2.76, -1.75); box(0.34, 0.1, 0.34, white, x, 2.84, -1.75)
# lisplang + atap genteng satu per satu
box(8.9, 0.2, 0.16, green, 0, 2.98, -1.55); box(8.94, 0.035, 0.18, gold, 0, 2.87, -1.55)
for i in range(34): 
    x = -4.34 + i * 0.263
    o = obj(from_bm(bmesh.new()), gold)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=4, radius1=0.085, radius2=0, depth=0.16); o.data = from_bm(bm); o.data.materials.append(gold); o.location = P(x, 2.79, -1.47); o.rotation_euler = (math.pi, 0, 0)
def tile_mesh(i):
    bm = bmesh.new(); prev = None
    for k in range(9):
        a = k / 8 * math.pi; x, z = -math.cos(a) * 0.072, math.sin(a) * 0.05
        cur = (bm.verts.new((x, -0.15, z + 0.012)), bm.verts.new((x, 0.15, z - 0.006)))
        if prev: bm.faces.new((prev[0], cur[0], cur[1], prev[1]))
        prev = cur
    me = from_bm(bm, True); me.materials.append(roofs[i]); return me
rt_ = [tile_mesh(i) for i in range(4)]
def tiled_slope(cx, y0, z0, width, length, pitch):
    nx, nz = int(width / 0.15), int(length / 0.25)
    for j in range(nz):
        d = j * 0.25 + 0.12
        for i in range(nx):
            o = inst(random.choice(rt_), P(cx - width / 2 + 0.075 + i * 0.15, y0 + d * math.sin(pitch), z0 - d * math.cos(pitch)), rx=pitch + R(-0.02, 0.02))
    box(width, 0.05, length, wood2, cx, y0 + length / 2 * math.sin(pitch) - 0.035, z0 - length / 2 * math.cos(pitch), 0, rot=(pitch, 0, 0))
tiled_slope(0, 3.07, -1.45, 9.0, 2.6, 0.42)
def dome(x, y, z, s):
    cyl(0.76 * s, 0.46 * s, wall, x, y, z); cyl(0.82 * s, 0.07 * s, gold, x, y + 0.24 * s, z)
    for k in range(10):
        a = k / 10 * 6.283; arch(0.16 * s, 0.3 * s, 0.02, glass, x + math.sin(a) * 0.765 * s, y - 0.17 * s, z + math.cos(a) * 0.765 * s).rotation_euler = (0, 0, a)
    bm = bmesh.new(); prof = [(0.8, 0.0), (0.9, 0.18), (0.92, 0.4), (0.86, 0.62), (0.72, 0.84), (0.52, 1.02), (0.3, 1.16), (0.12, 1.27), (0.02, 1.38)]
    vs = [bm.verts.new((r * s, 0, h * s)) for r, h in prof]; es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=6.2832, steps=56, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.001); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj(from_bm(bm, True), dome_m, P(x, y + 0.27 * s, z))
    cyl(0.03 * s, 0.5 * s, gold, x, y + 1.85 * s, z); ball(0.11 * s, gold, x, y + 1.75 * s, z); ball(0.06 * s, gold, x, y + 2.1 * s, z)
dome(0, 4.35, -4.6, 1.25); dome(-3.0, 4.0, -4.6, 0.62); dome(3.0, 4.0, -4.6, 0.62)
box(8.4, 1.4, 1.2, wall, 0, 3.6, -4.55)
cyl(0.34, 5.6, wall, 5.1, 2.8, -4.2, rt=0.27)
for y in (3.9, 5.4): cyl(0.48, 0.14, green, 5.1, y, -4.2); cyl(0.49, 0.04, gold, 5.1, y + 0.09, -4.2)
dome(5.1, 5.75, -4.2, 0.45)
# beduk
bx, bz = -2.75, -0.55
for dx in (-0.42, 0.42): box(0.09, 0.95, 0.5, wood2, bx + dx, 0.47, bz)
bm = bmesh.new(); vs = [bm.verts.new((0.36 + math.sin(i / 16 * math.pi) * 0.07, 0, -0.55 + i * 0.06875)) for i in range(17)]; es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(16)]
bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=6.2832, steps=48, use_merge=True); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.001); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
obj(from_bm(bm, True), wood, P(bx, 0.95, bz)).rotation_euler = (0, math.pi / 2, 0)
skin = mat('kulit', '#e9d3a4', 0.55, 0.002, 60, 0.08)
for s in (-1, 1):
    cyl(0.355, 0.03, skin, bx + s * 0.55, 0.95, bz, rot=(0, math.pi / 2, 0))
    for k in range(20):
        a = k / 20 * 6.283; ball(0.018, gold, bx + s * 0.54, 0.95 + math.sin(a) * 0.365, bz + math.cos(a) * 0.365)
# pot, kotak amal, rak sandal
for x, z, s in [(-1.9, -1.55, 1), (1.9, -1.55, 1), (-3.25, -2.2, 1.3), (3.25, -2.2, 1.3)]:
    cyl(0.11 * s, 0.26 * s, clay, x, 0.24 + 0.13 * s, z, rt=0.16 * s); cyl(0.17 * s, 0.035 * s, clay, x, 0.24 + 0.26 * s, z); plant(x, z, s, 0.24 + 0.24 * s, 22)
box(0.34, 0.45, 0.3, wood, -1.0, 0.47, -3.45); box(0.18, 0.02, 0.05, dark, -1.0, 0.71, -3.4)
for y in (0.34, 0.56): box(0.9, 0.035, 0.28, wood, 2.95, y, -3.6)
for x in (2.52, 3.38): box(0.04, 0.5, 0.26, wood2, x, 0.48, -3.6)
# sandal di anak tangga
sandal_c = ['#2f7fd8', '#e0483c', '#35a860', '#e8b02c', '#9a5ac8']
strap = mat('tali', '#f4f1e8', 0.4)
for i, c in enumerate(sandal_c):
    m = mat(f'sandal{i}', c, 0.45)
    x = -1.5 + i * 0.2 if i < 3 else 0.95 + (i - 3) * 0.2
    for k in (0, 1):
        o = box(0.075, 0.03, 0.2, m, x + k * 0.085, 0.03, -0.98 + R(-0.02, 0.02), 0.03, rot=(0, 0, R(-0.15, 0.15)))
        for s in (-1, 1): box(0.012, 0.012, 0.085, strap, x + k * 0.085 + s * 0.018, 0.058, -1.0, 0.004, rot=(0, 0, s * 0.45))
# umbul-umbul + lampu
flag = [mat(f'bendera{i}', c, 0.7) for i, c in enumerate(['#e8463c', '#f7f3e6', '#f2b424', '#2f8fd8'])]
for x0, z0, x1, z1 in [(-6, 1.0, -2.15, -1.7), (6, 1.0, 2.15, -1.7)]:
    n = 16
    for i in range(n):
        u = (i + 0.5) / n; x, z, y = x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, 2.75 - math.sin(u * math.pi) * 0.3
        bm = bmesh.new(); bm.faces.new([bm.verts.new(v) for v in [(-0.09, 0, 0), (0.09, 0, 0), (0, 0, -0.2)]]); obj(from_bm(bm), flag[i % 4], P(x, y, z)).rotation_euler = (0, 0, math.atan2(-(z1 - z0), x1 - x0))
for x in (-6, 6): cyl(0.045, 2.9, wood2, x, 1.45, 1.0)
# rumah tetangga
house_c = [mat(f'rumah{i}', c, 0.85, 0.004, 20, 0.1) for i, c in enumerate(['#efe6d0', '#f2d28c', '#bfdbe6', '#f0c2a6'])]
def house(x, z, w):
    box(w, 2.1, 2.8, random.choice(house_c), x, 1.05, z)
    for dx in (-w * 0.25, w * 0.25): box(0.66, 0.76, 0.06, wood2, x + dx, 1.2, z + 1.41); box(0.54, 0.64, 0.07, glass, x + dx, 1.2, z + 1.415); box(0.03, 0.64, 0.02, white, x + dx, 1.2, z + 1.46)
    tiled_slope(x, 2.1, z + 1.75, w + 0.4, 2.1, 0.5)
for x in (-9.6, 9.8): house(x, -5.0, 3.4)
for x in (-16, -11, -6.5, 8, 13, 18): house(x + R(-0.5, 0.5), R(-19, -15), R(3, 4))

# ---------- karakter 2D (warna asli, tetap punya bayangan) ----------
def character(name, x, z, yaw=0.0):
    img = bpy.data.images.load(os.path.join(A.chars, name + '.png'))
    PX = 1021; CW, CH = 900, 1730; w, h = CW / PX, CH / PX; pivot = (40 + CH - 1749 - 29) / PX
    me = bpy.data.meshes.new('k'); me.from_pydata([(-w / 2, 0, -pivot), (w / 2, 0, -pivot), (w / 2, 0, h - pivot), (-w / 2, 0, h - pivot)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; N.remove(N['Principled BSDF'])
    t = N.new('ShaderNodeTexImage'); t.image = img; t.extension = 'CLIP'
    em = N.new('ShaderNodeEmission'); tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
    L.new(t.outputs['Color'], em.inputs['Color']); L.new(t.outputs['Alpha'], mx.inputs['Fac']); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N['Material Output'].inputs['Surface'])
    o = obj(me, m, P(x, 0.012, z)); o.rotation_euler = (0, 0, yaw)
    o.visible_diffuse = False; o.visible_glossy = False
    return o
raka = character('raka', -0.35, 0.15)

# ---------- langit + matahari ----------
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links; bg = N['Background']
if asset('langit.hdr'):
    e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(asset('langit.hdr')); L.new(e.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.85; sun_e = 2.6
else:
    tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sx.inputs[0])
    rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = lin('#d5ecfb'); rp.color_ramp.elements[1].position = 0.45; rp.color_ramp.elements[1].color = lin('#3f8fe0'); L.new(sx.outputs['Z'], rp.inputs['Fac'])
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 2.6); L.new(tc.outputs['Generated'], mp.inputs['Vector'])
    no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.2; no.inputs['Detail'].default_value = 12; no.inputs['Roughness'].default_value = 0.62; L.new(mp.outputs[0], no.inputs['Vector'])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = 0.48; cr.color_ramp.elements[1].position = 0.68; L.new(no.outputs['Fac'], cr.inputs['Fac'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(cr.outputs['Color'], mx.inputs['Factor']); L.new(rp.outputs['Color'], mx.inputs['A']); mx.inputs['B'].default_value = (1.05, 1.06, 1.1, 1)
    L.new(mx.outputs['Result'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.95; sun_e = 3.6
sl = bpy.data.lights.new('s', 'SUN'); sl.energy = sun_e; sl.color = (1.0, 0.9, 0.74); sl.angle = math.radians(1.2)
so = bpy.data.objects.new('s', sl); S.collection.objects.link(so)
so.rotation_euler = P(-0.55, 0.75, 0.6).normalized().to_track_quat('Z', 'Y').to_euler()

# ---------- kamera + render ----------
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; cam.lens = 18 / math.tan(math.radians(34 / 2))
S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = A.samples; C.use_adaptive_sampling = True; C.adaptive_threshold = 0.03
C.use_denoising = True; C.max_bounces = A.bounces; C.diffuse_bounces = min(3, A.bounces); C.transparent_max_bounces = 8
S.render.resolution_x = A.res; S.render.resolution_y = A.res * 16 // 9; S.render.use_persistent_data = True
S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 93
S.view_settings.view_transform = 'Standard'; S.view_settings.exposure = 0.12
# [target, jarak, sudut, tinggi]
VIEWS = {'lebar': ((0, 2.1, -1.8), 14.5, -0.3, 2.2), 'sedang': ((-0.2, 1.0, 0), 4.6, 0.14, 0.35), 'dekat': ((-0.35, 1.22, 0.1), 2.45, -0.12, 0.08)}
os.makedirs(A.out, exist_ok=True)
for name in A.views.split(','):
    q, d, a, h = VIEWS[name]; q = Vector(q)
    pos = P(q.x + math.sin(a) * d, q.y + h, q.z + math.cos(a) * d); tgt = P(*q)
    co.location = pos; co.rotation_euler = (pos - tgt).to_track_quat('Z', 'Y').to_euler()
    raka.rotation_euler = (0, 0, a)
    cam.dof.use_dof = True; cam.dof.focus_distance = (Vector(P(-0.35, q.y, 0.15)) - pos).length if name != 'lebar' else (tgt - pos).length; cam.dof.aperture_fstop = 1.1 if name == 'dekat' else 1.6
    t = time.time(); S.render.filepath = os.path.join(A.out, name + '.jpg'); bpy.ops.render.render(write_still=True)
    print(f'WAKTU {name}: {time.time() - t:.1f} detik', flush=True)
