"""Versão de estudo Cycles: perfis largos, vidro duplo e duas aberturas internas.

Usa as primitivas do construtor original, preservando janela.blend.
Executar no Blender com --python este_arquivo -- --out /caminho/janela-v2.blend.
"""
import importlib.util
import json
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("janela_base", Path(__file__).with_name("build_janela.py"))
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)
out = Path(base.args.out).resolve()
if out.name != "janela-v2.blend":
    raise RuntimeError("Esta versão só pode salvar como janela-v2.blend.")

base.FRAME_FACE = 0.068
base.SASH_GAP = 0.071
base.SASH_W = base.FRAME_W - 2 * base.SASH_GAP
base.SASH_H = base.FRAME_H - 2 * base.SASH_GAP
base.SASH_Y0, base.SASH_Y1 = 0.002, 0.078
base.HANDLE_INSET = 0.036
base.TILT_OUT, base.TURN_IN = False, True
base.TILT_PIVOT_Y = base.TURN_PIVOT_Y = base.SASH_Y0
base.TILT_ANGLE = math.radians(11)
base.TURN_ANGLE = math.radians(78)
base.SEGMENTOS_RAIO = 6
base.PROFILE_MARCO = [(0, 0), (0.060, 0), (0.068, 0.012), (0.068, 0.085), (0, 0.085)]
base.RAIOS_MARCO = [0.002, 0.002, 0.0012, 0.0015, 0.0015]
base.PROFILE_FOLHA = [(0, 0.002), (0.070, 0.002), (0.070, 0.078), (0, 0.078)]
base.RAIOS_FOLHA = [0.002, 0.0015, 0.0015, 0.002]
base.PROFILE_VED_MARCO = [(0.0675, 0.045), (0.069, 0.045), (0.069, 0.056), (0.0675, 0.056)]
base.PROFILE_VED_VIDRO_FRENTE = [(0.085, 0.020), (0.093, 0.020), (0.093, 0.025), (0.085, 0.025)]
base.PROFILE_VED_VIDRO_TRAS = [(0.085, 0.047), (0.093, 0.047), (0.093, 0.052), (0.085, 0.052)]
base.GLASS_INSET, base.GLASS_Y0, base.GLASS_Y1 = 0.085, 0.024, 0.028


def satin(material):
    nodes, links = material.node_tree.nodes, material.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    coord = nodes.new("ShaderNodeTexCoord")
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 850
    noise.inputs["Detail"].default_value = 2
    links.new(coord.outputs["Object"], noise.inputs["Vector"])
    rough = nodes.new("ShaderNodeMapRange")
    rough.inputs["To Min"].default_value = 0.29
    rough.inputs["To Max"].default_value = 0.39
    links.new(noise.outputs["Fac"], rough.inputs["Value"])
    links.new(rough.outputs["Result"], bsdf.inputs["Roughness"])
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.13
    bump.inputs["Distance"].default_value = 0.00008
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])


base.build()
scene = bpy.context.scene
scene["perfect_cycles_version"] = 2
scene["profile_note"] = "Estudo visual: marco 68 mm, folha + baguete 90 mm; sem CAD do fabricante."
coll = bpy.data.collections["Janela"]
folha = bpy.data.objects["Folha_Movel"]
shw, shh = base.SASH_W / 2, base.SASH_H / 2
off = Vector((shw, -base.TURN_PIVOT_Y, 0))
structure = bpy.data.materials["Estrutura_Antracita"]
satin(structure)
satin(bpy.data.materials["Macaneta_Antracita"])

# Baguetes separadas deixam um friso real entre a folha e o vidro.
beads = base.LoopMesh()
for points in (
    [(0.069, 0.007), (0.075, 0.007), (0.090, 0.019), (0.090, 0.023), (0.069, 0.023)],
    [(0.069, 0.049), (0.090, 0.049), (0.090, 0.053), (0.075, 0.069), (0.069, 0.069)],
):
    beads.add_loop(shw, shh, base.fillet_profile(points, 0.0007, 4), off)
base.make_object("Baguetes_Vidro", beads.to_mesh("Baguetes_Vidro", structure), coll, folha)

glass = bpy.data.materials["Vidro_Transparente"]
bsdf = glass.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (0.995, 0.999, 0.997, 1)
bsdf.inputs["IOR"].default_value = 1.52
bsdf.inputs["Roughness"].default_value = 0.008
bm = bmesh.new()
base.add_box(bm, off + Vector((0, 0.046, 0)),
             (base.SASH_W - 2 * base.GLASS_INSET, 0.004, base.SASH_H - 2 * base.GLASS_INSET))
base.make_object("Vidro_Externo", base.finish_mesh("Vidro_Externo", bm, glass), coll, folha)
spacer_mat = base.principled("Espacador_Aluminio", (0.085, 0.095, 0.10, 1), 0.32,
                             **{"Metallic": 0.65})
spacer = base.LoopMesh()
spacer.add_loop(shw, shh, base.fillet_profile(
    [(0.084, 0.028), (0.091, 0.028), (0.091, 0.044), (0.084, 0.044)], 0.0005, 3), off)
base.make_object("Espacador_Vidro_Duplo", spacer.to_mesh("Espacador", spacer_mat), coll, folha)

# A alavanca deve terminar o giro antes de a folha começar a abrir.
tilt = bpy.data.objects["Pivo_Oscilobatente"]
lever = bpy.data.objects["Macaneta_Alavanca"]
for ob in (tilt, folha, lever):
    ob.animation_data_clear()
    ob.rotation_euler = (0, 0, 0)
base.keyframe_rot(tilt, "V2_Oscilobatente", 0,
                 [(0, 0), (10, 0), (30, base.TILT_ANGLE), (36, base.TILT_ANGLE),
                  (50, 0), (120, 0)])
base.keyframe_rot(folha, "V2_Giro", 2,
                 [(0, 0), (70, 0), (90, -base.TURN_ANGLE), (96, -base.TURN_ANGLE),
                  (110, 0), (120, 0)])
down = -math.pi / 2
base.keyframe_rot(lever, "V2_Trinco", 1,
                 [(0, 0), (10, down), (50, down), (60, 0), (70, down), (110, down), (120, 0)])

# Softboxes retangulares, sem o grande reflexo circular da primeira versão.
for name, loc, energy, size, size_y, color in (
    ("Luz_Key", (-3, -4, 3.5), 480, 3.0, 4.0, (1.0, 0.95, 0.87)),
    ("Luz_Fill", (2.5, -1.5, 1.6), 160, 1.2, 3.5, (0.86, 0.93, 1.0)),
    ("Luz_Rim", (1, 2, 3), 550, 2.0, 3.0, (1.0, 0.97, 0.93)),
):
    light = bpy.data.objects[name]
    light.location = loc
    light.rotation_euler = (-light.location).to_track_quat("-Z", "Y").to_euler()
    light.data.shape = "RECTANGLE"
    light.data.energy, light.data.size, light.data.size_y = energy, size, size_y
    light.data.color = color

nodes, links = scene.world.node_tree.nodes, scene.world.node_tree.links
nodes.clear()
background = nodes.new("ShaderNodeBackground")
background.inputs["Color"].default_value = (0.68, 0.73, 0.80, 1)
background.inputs["Strength"].default_value = 0.35
output = nodes.new("ShaderNodeOutputWorld")
links.new(background.outputs[0], output.inputs["Surface"])

studio = base.collection("Estudio_Render")
floor_mat = base.principled("Estudio_Marfim", (0.73, 0.72, 0.69, 1), 0.8)
# Fundo infinito curvo: evita uma linha de horizonte atravessando o vidro.
floor_z = -0.727
section = [(-20, floor_z), (1, floor_z)]
section += [(1 + 2 * math.sin(i * math.pi / 64),
             floor_z + 2 * (1 - math.cos(i * math.pi / 64))) for i in range(1, 33)]
section.append((3, 12))
mesh = bpy.data.meshes.new("Estudio_Fundo_Curvo")
mesh.from_pydata([(x, y, z) for y, z in section for x in (-20, 20)], [],
                 [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(section)-1)])
mesh.materials.append(floor_mat)
for poly in mesh.polygons:
    poly.use_smooth = True
base.make_object("Estudio_Fundo_Curvo", mesh, studio)
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.cycles.samples = 96
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 16
scene.cycles.transmission_bounces = 12
scene.cycles.transparent_max_bounces = 12
scene.cycles.blur_glossy = 0.3


def validate_motion():
    moving = [ob for ob in coll.objects if ob.type == "MESH" and ob not in (
        bpy.data.objects["Frame_Fixo"], bpy.data.objects["Vedacao_Marco"])]
    fixed = [bpy.data.objects["Frame_Fixo"], bpy.data.objects["Vedacao_Marco"]]
    failures = []
    for frame in range(121):
        scene.frame_set(frame)
        dg = bpy.context.evaluated_depsgraph_get()
        trees = {}
        for ob in moving + fixed:
            ev = ob.evaluated_get(dg)
            mesh = ev.to_mesh()
            trees[ob.name] = BVHTree.FromPolygons(
                [ob.matrix_world @ v.co for v in mesh.vertices],
                [list(p.vertices) for p in mesh.polygons])
            ev.to_mesh_clear()
        for ob in moving:
            for wall in fixed:
                if trees[ob.name].overlap(trees[wall.name]):
                    failures.append((frame, ob.name, wall.name))
        assert not (abs(tilt.rotation_euler.x) > 1e-5 and abs(folha.rotation_euler.z) > 1e-5)
        if abs(tilt.rotation_euler.x) > 1e-5 or abs(folha.rotation_euler.z) > 1e-5:
            assert abs(lever.rotation_euler.y - down) < 1e-5
    assert not failures, f"Colisões: {failures[:10]}"
    for frame in (0, 60, 120):
        scene.frame_set(frame)
        assert abs(lever.rotation_euler.y) < 1e-5
    scene.frame_set(30)
    assert tilt.rotation_euler.x > 0
    scene.frame_set(90)
    assert folha.rotation_euler.z < 0
    scene.frame_set(0)
    return {"frames_checked": 121, "collisions": 0, "handle": "left -> down, both openings"}


report = base.validate()
report["motion_validation"] = validate_motion()
out.parent.mkdir(parents=True, exist_ok=True)
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
bpy.ops.wm.save_as_mainfile(filepath=str(out), compress=True)
print("REPORT " + json.dumps(report))
