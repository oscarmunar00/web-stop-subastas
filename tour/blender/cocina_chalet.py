# Prueba de concepto: cocina del chalet en Blender + Cycles (render fotorrealista)
import bpy, math, sys, os
from mathutils import Vector

D = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[-1] if sys.argv[-1].endswith('.png') else os.path.join(D, 'render.png')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------- utilidades ----------
def mat(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, emit=None, emit_str=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = emit_str
    return m

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

def box(name, size, loc, m, bevel=0.006, rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(0, 0, rot))
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = 2; bv.limit_method = 'ANGLE'
    o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o

def cyl(name, r, h, loc, m, verts=48, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts, rotation=rot)
    o = bpy.context.object; o.name = name; o.data.materials.append(m)
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = min(0.004, r / 4); bv.segments = 2; bv.limit_method = 'ANGLE'
    return o

def tex_mat(name, kind, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping')
    L.new(tc.outputs['Object'] if kind != 'image' else tc.outputs['Object'], mp.inputs['Vector'])
    if kind == 'tiles':  # baldosa 45x45 con junta
        bt = N.new('ShaderNodeTexBrick'); bt.offset = 0; bt.inputs['Scale'].default_value = 1
        bt.inputs['Brick Width'].default_value = k['size']; bt.inputs['Row Height'].default_value = k['size']
        bt.inputs['Mortar Size'].default_value = k.get('mortar', 0.004); bt.inputs['Mortar Smooth'].default_value = 0.2
        bt.inputs['Color1'].default_value = (*k['c1'], 1); bt.inputs['Color2'].default_value = (*k['c2'], 1); bt.inputs['Mortar'].default_value = (*k['grout'], 1)
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6; L.new(mp.outputs['Vector'], nz.inputs['Vector'])
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs['Factor'].default_value = 0.08
        L.new(mp.outputs['Vector'], bt.inputs['Vector']); L.new(bt.outputs['Color'], mix.inputs[6]); L.new(nz.outputs['Color'], mix.inputs[7])
        L.new(mix.outputs[2], b.inputs['Base Color'])
        rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = k.get('rough', 0.18); rr.inputs['To Max'].default_value = 0.8
        L.new(bt.outputs['Fac'], rr.inputs['Value']); L.new(rr.outputs['Result'], b.inputs['Roughness'])
        bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 0.35; bm.invert = True
        L.new(bt.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs['Normal'], b.inputs['Normal'])
    elif kind == 'image':
        im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(k['path']); im.projection = 'BOX'; im.projection_blend = 0.2
        mp.inputs['Scale'].default_value = (1 / 4.8, 1 / 4.8, 1 / 0.55)
        L.new(mp.outputs['Vector'], im.inputs['Vector']); L.new(im.outputs['Color'], b.inputs['Base Color'])
        bw = N.new('ShaderNodeRGBToBW'); L.new(im.outputs['Color'], bw.inputs['Color'])
        bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 0.8; bm.inputs['Distance'].default_value = 0.01
        L.new(bw.outputs['Val'], bm.inputs['Height']); L.new(bm.outputs['Normal'], b.inputs['Normal']); b.inputs['Roughness'].default_value = 0.75
    elif kind == 'ceiling':  # techo desmontable 60x60
        bt = N.new('ShaderNodeTexBrick'); bt.offset = 0; bt.inputs['Scale'].default_value = 1; bt.inputs['Brick Width'].default_value = 0.6; bt.inputs['Row Height'].default_value = 0.6
        bt.inputs['Mortar Size'].default_value = 0.012; bt.inputs['Color1'].default_value = (0.92, 0.92, 0.92, 1); bt.inputs['Color2'].default_value = (0.9, 0.9, 0.9, 1)
        bt.inputs['Mortar'].default_value = (0.55, 0.56, 0.58, 1); L.new(mp.outputs['Vector'], bt.inputs['Vector']); L.new(bt.outputs['Color'], b.inputs['Base Color'])
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 180; bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 0.15
        L.new(mp.outputs['Vector'], nz.inputs['Vector']); L.new(nz.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs['Normal'], b.inputs['Normal']); b.inputs['Roughness'].default_value = 0.9
    return m

# ---------- materiales ----------
W, Dp, H = 6.2, 5.4, 2.6
M = dict(
    wall=mat('pared', srgb('#e9ecee'), 0.9), magenta=mat('magenta', srgb('#6e1450'), 0.85),
    floor=tex_mat('suelo', 'tiles', size=0.45, c1=srgb('#d9cdbd'), c2=srgb('#d3c6b4'), grout=srgb('#b9ad9c')),
    ceil=tex_mat('techo', 'ceiling'), stone=tex_mat('piedra', 'image', path=os.path.join(D, 'stone.jpg'), scale=0.9),
    top=mat('encimera', srgb('#5d6166'), 0.22), cream=mat('mueble', srgb('#ece4cc'), 0.35), steel=mat('inox', srgb('#c9cdd2'), 0.22, 1.0),
    black=mat('vitro', srgb('#0b0b0c'), 0.05), glass=None, frame=mat('pvc', srgb('#f4f4f2'), 0.35), handle=mat('tirador', srgb('#b8bcc2'), 0.3, 1.0),
    led=mat('led', (1, 1, 1), 0.5, emit=(1, 0.95, 0.88), emit_str=25), dark=mat('oscuro', srgb('#1a1a1a'), 0.4), wood=mat('madera', srgb('#9b6a3f'), 0.5),
    red=mat('rojo', srgb('#b3262d'), 0.4), pan=mat('sarten', srgb('#222326'), 0.35, 0.3), purple_door=mat('puerta', srgb('#f6f5f1'), 0.4))
g = bpy.data.materials.new('vidrio'); g.use_nodes = True; gb = g.node_tree.nodes['Principled BSDF']
gb.inputs['Transmission Weight'].default_value = 1.0; gb.inputs['Roughness'].default_value = 0.02; gb.inputs['IOR'].default_value = 1.45; M['glass'] = g

# ---------- estancia ----------
box('suelo', (W, Dp, 0.02), (W / 2, Dp / 2, -0.01), M['floor'], 0)
box('techo', (W, Dp, 0.02), (W / 2, Dp / 2, H + 0.01), M['ceil'], 0)
T = 0.15
box('muro_N', (W + 2 * T, T, H), (W / 2, Dp + T / 2, H / 2), M['wall'], 0)
# muro oeste con ventana (z 1.1..2.1, y 0.9..1.9)
box('muro_O_a', (T, 2.5, H), (-T / 2, 1.25, H / 2), M['wall'], 0)
box('muro_O_b', (T, 1.0, 1.1), (-T / 2, 3.0, 0.55), M['wall'], 0)
box('muro_O_c', (T, 1.0, H - 2.1), (-T / 2, 3.0, 2.1 + (H - 2.1) / 2), M['wall'], 0)
box('muro_O_d', (T, Dp - 3.5, H), (-T / 2, 3.5 + (Dp - 3.5) / 2, H / 2), M['wall'], 0)
# ventana
for nm, sz, lc in [('v1', (0.07, 1.0, 0.06), (-0.04, 3.0, 1.13)), ('v2', (0.07, 1.0, 0.06), (-0.04, 3.0, 2.07)), ('v3', (0.07, 0.06, 1.0), (-0.04, 2.53, 1.6)), ('v4', (0.07, 0.06, 1.0), (-0.04, 3.47, 1.6)), ('v5', (0.07, 0.05, 0.95), (-0.04, 3.0, 1.6))]:
    box(nm, sz, lc, M['frame'], 0.004)
box('vidrio', (0.01, 0.9, 0.9), (-0.04, 3.0, 1.6), M['glass'], 0)
# muro este magenta con arco al lavadero (y 4.1..5.0)
box('muro_E1', (T, 4.1, H), (W + T / 2, 4.1 / 2, H / 2), M['magenta'], 0)
box('muro_E2', (T, 0.9, H - 2.15), (W + T / 2, 4.55, 2.15 + (H - 2.15) / 2), M['magenta'], 0)
box('muro_E3', (T, Dp - 5.0, H), (W + T / 2, 5.2, H / 2), M['magenta'], 0)
bpy.ops.mesh.primitive_cylinder_add(radius=0.45, depth=T, location=(W + T / 2, 4.55, 2.0), rotation=(0, math.pi / 2, 0), vertices=48)
arch = bpy.context.object; arch.data.materials.append(M['magenta'])
box('fondo_arco', (0.02, 0.9, 2.2), (W + T + 0.6, 4.55, 1.1), M['wall'], 0)
box('muro_S', (W + 2 * T, T, H), (W / 2, -T / 2, H / 2), M['wall'], 0)
# puerta blanca en muro este
box('puerta', (0.04, 0.82, 2.03), (W - 0.01, 2.6, 1.015), M['purple_door'], 0.004)
cyl('pomo', 0.012, 0.12, (W - 0.05, 2.28, 1.0), M['handle'], 16, (0, math.pi / 2, 0))

# ---------- cocina ----------
y0 = Dp - 0.31
box('bajos_N', (2.5, 0.6, 0.78), (0.6 + 1.25, y0, 0.08 + 0.39), M['cream'])
box('zocalo_N', (2.5, 0.55, 0.08), (0.6 + 1.25, y0 + 0.02, 0.04), M['dark'], 0)
box('encimera_N', (3.1, 0.64, 0.03), (1.55, Dp - 0.32, 0.875), M['top'], 0.004)
for i in range(4):
    x = 0.6 + 0.3 + i * 0.62
    box(f'tir{i}', (0.32, 0.015, 0.015), (x + 0.15, y0 - 0.31, 0.78), M['handle'], 0.003)
    box(f'tir2{i}', (0.32, 0.015, 0.015), (x + 0.15, y0 - 0.31, 0.5), M['handle'], 0.003)
box('lavavajillas', (0.6, 0.02, 0.76), (0.6 + 0.3, y0 - 0.3, 0.46), M['steel'], 0.003)
box('bajos_O', (0.6, 2.4, 0.78), (0.31, 3.6, 0.47), M['cream'])
box('encimera_O', (0.64, 2.5, 0.03), (0.32, 3.6, 0.875), M['top'], 0.004)
box('fregadero', (0.45, 0.7, 0.02), (0.32, 3.0, 0.885), M['steel'], 0.004)
cyl('grifo', 0.015, 0.32, (0.12, 3.0, 1.05), M['steel'], 16)
# estante con sartenes
box('estante', (1.8, 0.25, 0.025), (1.6, Dp - 0.13, 1.6), M['steel'], 0.003)
box('barra_sart', (1.8, 0.02, 0.02), (1.6, Dp - 0.04, 1.42), M['steel'], 0.003)
for i, r in enumerate([0.13, 0.11, 0.14, 0.1, 0.12]):
    cyl(f'sarten{i}', r, 0.03, (0.9 + i * 0.33, Dp - 0.07, 1.42 - r - 0.03), M['pan'], 40, (math.pi / 2, 0, 0))
for i, (r, h) in enumerate([(0.12, 0.16), (0.1, 0.12), (0.13, 0.2)]):
    cyl(f'olla{i}', r, h, (1.0 + i * 0.5, Dp - 0.14, 1.62 + h / 2), M['steel'], 40)
for i, (c, hh) in enumerate([(M['red'], 0.3), (M['dark'], 0.28), (M['frame'], 0.35)]):
    box(f'robot{i}', (0.2, 0.2, hh), (1.1 + i * 0.55, Dp - 0.38, 0.89 + hh / 2), c, 0.03)
# despensa con persiana y columna de hornos
box('despensa', (0.65, 0.6, 2.1), (3.43, y0, 1.05), M['cream'])
box('persiana', (0.55, 0.02, 1.0), (3.43, y0 - 0.31, 1.35), M['steel'], 0.002)
box('columna', (0.66, 0.6, 2.2), (4.1, y0, 1.1), M['cream'])
box('horno', (0.6, 0.02, 0.58), (4.1, y0 - 0.31, 0.95), M['steel'], 0.003)
box('horno_v', (0.48, 0.02, 0.34), (4.1, y0 - 0.322, 0.92), M['black'], 0.002)
box('micro', (0.6, 0.02, 0.38), (4.1, y0 - 0.31, 1.5), M['steel'], 0.003)
box('micro_v', (0.4, 0.02, 0.26), (4.05, y0 - 0.322, 1.52), M['black'], 0.002)
# frigorífico americano
box('frigo', (0.75, 0.92, 1.8), (W - 0.4, 3.3, 0.9), M['steel'], 0.02)
box('frigo_j', (0.01, 0.005, 1.7), (W - 0.78, 3.3, 0.9), M['dark'], 0)
# isla de piedra
box('isla', (2.5, 0.9, 0.88), (2.7, 2.75, 0.44), M['stone'], 0.004)
box('isla_top', (2.65, 1.05, 0.04), (2.7, 2.75, 0.9), M['top'], 0.006)
box('vitro', (0.62, 0.52, 0.006), (2.45, 2.75, 0.923), M['black'], 0.002)
cyl('cazo', 0.14, 0.1, (2.6, 2.7, 0.98), M['steel'], 48)
cyl('tapa', 0.145, 0.01, (2.6, 2.7, 1.035), M['steel'], 48)
cyl('pomo_t', 0.02, 0.05, (2.6, 2.7, 1.06), M['steel'], 16)
# campana isla
box('campana', (1.0, 0.6, 0.06), (2.45, 2.75, 1.85), M['steel'], 0.004)
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.55, radius2=0.2, depth=0.15, location=(2.45, 2.75, 1.955), rotation=(0, 0, math.pi / 4))
cn = bpy.context.object; cn.scale = (1.0, 0.65, 1); cn.data.materials.append(M['steel'])
box('chimenea', (0.3, 0.26, H - 2.03), (2.45, 2.75, 2.03 + (H - 2.03) / 2), M['steel'], 0.003)
# arcón y garrafa
box('arcon', (1.0, 0.6, 0.85), (4.7, 0.42, 0.425), M['frame'], 0.02)

# ---------- luces ----------
for i, (x, y) in enumerate([(1.4, 1.5), (4.2, 1.5), (1.4, 4.2), (4.2, 4.2), (2.7, 2.9)]):
    cyl(f'downlight{i}', 0.09, 0.01, (x, y, H - 0.006), M['led'], 32)
    bpy.ops.object.light_add(type='AREA', location=(x, y, H - 0.02)); l = bpy.context.object.data
    l.shape = 'DISK'; l.size = 0.18; l.energy = 70; l.color = (1, 0.93, 0.85)
w = bpy.data.worlds.new('mundo'); sc.world = w; w.use_nodes = True
sky = w.node_tree.nodes.new('ShaderNodeTexSky')
try: sky.sky_type = 'NISHITA'
except Exception: pass
try: sky.sun_elevation = math.radians(35); sky.sun_rotation = math.radians(250)
except Exception: pass
w.node_tree.links.new(sky.outputs['Color'], w.node_tree.nodes['Background'].inputs['Color'])
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(60), 0, math.radians(-75))); s = bpy.context.object.data; s.energy = 3.5; s.angle = math.radians(2)
bpy.ops.object.light_add(type='AREA', location=(-0.35, 3.0, 1.6), rotation=(0, math.radians(90), 0)); a = bpy.context.object.data; a.size = 1.0; a.energy = 60; a.color = (0.85, 0.92, 1)

# ---------- cámara (similar al fotograma 0:20 del vídeo) ----------
bpy.ops.object.camera_add(location=(3.35, 0.75, 1.55)); cam = bpy.context.object; sc.camera = cam
d = Vector((2.2, 5.4, 1.15)) - cam.location; cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = 15; cam.data.sensor_width = 36

# ---------- render ----------
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('SAMPLES', 96)); sc.cycles.use_denoising = True
try: sc.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
sc.cycles.max_bounces = 6; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in [i.identifier for i in bpy.types.ColorManagedViewSettings.bl_rna.properties['look'].enum_items] else 'None'
sc.view_settings.exposure = float(os.environ.get('EXPO', 0.3))
sc.render.resolution_x = int(os.environ.get('RX', 720)); sc.render.resolution_y = int(os.environ.get('RY', 1280)); sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('OK', OUT)
