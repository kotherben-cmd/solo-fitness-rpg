import bpy, bmesh, math, random
from mathutils import Vector, Matrix
PI = math.pi
ACC = (0.36, 0.88, 1.0)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global MATS; MATS = {}

def mat(name, color, metal=0.0, rough=0.5, emit=None, estr=0.0, alpha=1.0, coat=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    if emit is not None:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = estr
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
    if coat: b.inputs['Coat Weight'].default_value = coat
    MATS[name] = m; return m

def std_mats():
    mat('steel', (0.58, 0.62, 0.74), 1, 0.3)
    mat('steel2', (0.45, 0.49, 0.60), 1, 0.38)
    mat('dark', (0.07, 0.08, 0.17), 0.85, 0.36)
    mat('gold', (0.90, 0.66, 0.22), 1, 0.26)
    mat('leather', (0.30, 0.17, 0.10), 0, 0.78)
    mat('cloth', (0.07, 0.09, 0.30), 0, 0.8)
    mat('fur', (0.45, 0.48, 0.58), 0, 0.95)
    mat('bone', (0.80, 0.80, 0.76), 0, 0.55)
    mat('stone', (0.25, 0.26, 0.31), 0.2, 0.85)
    mat('glow', (0.2, 0.5, 0.6), 0.2, 0.3, emit=ACC, estr=2.0)
    mat('gem', (0.3, 0.7, 0.9), 0, 0.08, emit=ACC, estr=0.8, alpha=0.78)

def _finish(o, material, smooth=True, sub=0, bevel=0, bw=0.0, seg=2, disp=None):
    if material is not None: o.data.materials.append(MATS[material] if isinstance(material, str) else material)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if bevel:
        m = o.modifiers.new('bv', 'BEVEL'); m.width = bw; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(35)
    if sub:
        m = o.modifiers.new('sd', 'SUBSURF'); m.levels = sub; m.render_levels = sub
    if disp:
        t = bpy.data.textures.new('n', 'CLOUDS'); t.noise_scale = disp[1]
        m = o.modifiers.new('dp', 'DISPLACE'); m.texture = t; m.strength = disp[0]; m.mid_level = 0.5
    return o

def obj_from_bm(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o

def lathe(name, prof, material, seg=40, sub=0, loc=(0,0,0), rot=(0,0,0), scale=(1,1,1), disp=None, bevel=False):
    """prof: list of (r, z). Spin around Z."""
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0, z)) for r, z in prof]
    for a, b in zip(vs, vs[1:]): bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0,0,0), axis=(0,0,1), angle=2*PI, steps=seg, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(name, bm)
    o.location = loc; o.rotation_euler = rot; o.scale = scale
    return _finish(o, material, sub=sub, disp=disp)

def loft(name, secs, material, n=32, sub=1, loc=(0,0,0), rot=(0,0,0), scale=(1,1,1), cap=True, power=2.0, disp=None):
    """secs: (z, rx, ry, cx, cy) super-ellipse rings."""
    bm = bmesh.new(); rings = []
    for z, rx, ry, cx, cy in secs:
        ring = []
        for i in range(n):
            a = 2*PI*i/n; c, s = math.cos(a), math.sin(a)
            x = math.copysign(abs(c)**(2/power), c) * rx + cx; y = math.copysign(abs(s)**(2/power), s) * ry + cy
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
    for r0, r1 in zip(rings, rings[1:]):
        for i in range(n):
            bm.faces.new((r0[i], r0[(i+1) % n], r1[(i+1) % n], r1[i]))
    if cap:
        bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(name, bm); o.location = loc; o.rotation_euler = rot; o.scale = scale
    return _finish(o, material, sub=sub, disp=disp)

def prism(name, outline, depth, material, bw=0.04, seg=3, loc=(0,0,0), rot=(0,0,0), scale=(1,1,1), sub=0, plane='XZ'):
    """outline in (x,z), extruded along Y (centered)."""
    bm = bmesh.new(); vs = [bm.verts.new((x, 0, z)) for x, z in outline]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    ext = [v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, depth, 0), verts=ext)
    bmesh.ops.translate(bm, vec=(0, -depth/2, 0), verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(name, bm); o.location = loc; o.rotation_euler = rot; o.scale = scale
    return _finish(o, material, smooth=False, bevel=True, bw=bw, seg=seg, sub=sub)

def prim(kind, material, loc=(0,0,0), rot=(0,0,0), scale=(1,1,1), name='p', sub=0, smooth=True, **kw):
    if kind == 'sphere': bpy.ops.mesh.primitive_uv_sphere_add(segments=kw.get('seg', 28), ring_count=kw.get('rings', 16), radius=kw.get('r', 1))
    elif kind == 'ico': bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=kw.get('s', 1), radius=kw.get('r', 1))
    elif kind == 'cyl': bpy.ops.mesh.primitive_cylinder_add(vertices=kw.get('seg', 28), radius=kw.get('r', 1), depth=kw.get('d', 1))
    elif kind == 'cone': bpy.ops.mesh.primitive_cone_add(vertices=kw.get('seg', 20), radius1=kw.get('r', 1), radius2=kw.get('r2', 0), depth=kw.get('d', 1))
    elif kind == 'torus': bpy.ops.mesh.primitive_torus_add(major_segments=kw.get('seg', 48), minor_segments=kw.get('mseg', 14), major_radius=kw.get('r', 1), minor_radius=kw.get('t', 0.2))
    elif kind == 'box': bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object
    if kind == 'box':
        for v in o.data.vertices: v.co = (v.co.x*scale[0]*kw.get('r',1), v.co.y*scale[1]*kw.get('r',1), v.co.z*scale[2]*kw.get('r',1))
        scale = (1,1,1)
    o.location = loc; o.rotation_euler = rot; o.scale = scale; o.name = name
    bpy.context.view_layer.objects.active = o
    return _finish(o, material, smooth=smooth, sub=sub, bevel=(kind == 'box'), bw=kw.get('bw', 0.03), seg=3)

def gem(material, loc, r=1.0, scale=(1,1,1), rot=(0,0,0)):
    o = prim('ico', material, loc, rot, scale, s=1, smooth=False, r=r); return o

def studs(points, r, material, sub=0):
    for i, p in enumerate(points): prim('sphere', material, p, (0,0,0), (1,1,0.7), seg=12, rings=8, r=r)

def ring_of(n, rad, fn, z=0, a0=0):
    for i in range(n):
        a = a0 + 2*PI*i/n; fn(i, a, Vector((math.cos(a)*rad, math.sin(a)*rad, z)))

def tube(name, pts, r, material, seg=10, sub=0):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = seg//2; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    o.data.materials.append(MATS[material]); return o

def export(path):
    # convert curves to mesh, apply modifiers via export_apply
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_apply=True, export_yup=True, export_texcoords=False, export_cameras=False, export_lights=False, export_materials='EXPORT', export_draco_mesh_compression_enable=False)

def tris():
    dg = bpy.context.evaluated_depsgraph_get(); n = 0
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE'):
            e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); n += len(me.loop_triangles); e.to_mesh_clear()
    return n

def render(path, size=192, samples=24, accent=None, rotz=0.55, rotx=0.0, bg=True):
    sc = bpy.context.scene
    objs = [o for o in sc.objects if o.type in ('MESH', 'CURVE')]
    mn = Vector((1e9,)*3); mx = Vector((-1e9,)*3)
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        for c in o.evaluated_get(dg).bound_box:
            w = o.matrix_world @ Vector(c); mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
    ctr = (mn + mx) / 2; ext = max((mx - mn).x, (mx - mn).y, (mx - mn).z)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = ext * 1.3
    d = Vector((math.sin(rotz)*math.cos(0.25), -math.cos(rotz)*math.cos(0.25), math.sin(0.25))) * ext * 4
    cam.location = ctr + d; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    def light(kind, loc, e, col=(1,1,1), size=None):
        l = bpy.data.lights.new('l', kind); l.energy = e; l.color = col
        if size: l.size = size
        o = bpy.data.objects.new('l', l); o.location = ctr + Vector(loc) * ext; sc.collection.objects.link(o)
        o.rotation_euler = (ctr - o.location).to_track_quat('-Z', 'Y').to_euler()
    light('AREA', (-1.5, -2, 2.5), 500 * ext * ext, (1, 0.97, 0.92), ext * 2)
    light('AREA', (2, 1, 1), 250 * ext * ext, accent or ACC, ext * 2)
    light('AREA', (0, 2, -1), 120 * ext * ext, (0.6, 0.7, 1), ext * 2)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.20, 0.24, 0.40, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.45
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
    sc.render.resolution_x = sc.render.resolution_y = size; sc.render.film_transparent = True
    sc.view_settings.view_transform = 'AgX'
    sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    bpy.ops.render.render(write_still=True)
def M(n): return MATS[n]
