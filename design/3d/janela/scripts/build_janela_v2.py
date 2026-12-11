"""Versão de estudo Cycles: perfis largos, vidro duplo e duas aberturas internas.

Marco de 1,10 x 1,55 m com face de 117 mm em volta da folha (0,858 x 1,308 m). Sequência da
maçaneta como numa oscilo-batente de verdade: para baixo fechada, horizontal para o giro e para
cima (180°) para tombar. Ordem: fechada, giro, fechada e tomba; termina tombada.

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

# O marco cresce para fora: a folha continua com 0,858 x 1,308 m. A folga até o marco é de 4 mm:
# no começo do giro, o canto de fora da folha avança até 3,35 mm na direção do batente oposto.
base.FRAME_W, base.FRAME_H = 1.10, 1.55
base.FRAME_FACE = 0.117
base.SASH_GAP = 0.121
base.SASH_W = base.FRAME_W - 2 * base.SASH_GAP
base.SASH_H = base.FRAME_H - 2 * base.SASH_GAP
base.SASH_Y0, base.SASH_Y1 = 0.002, 0.078
base.HANDLE_INSET = 0.036
base.TILT_OUT, base.TURN_IN = False, True
base.TILT_PIVOT_Y = base.TURN_PIVOT_Y = base.SASH_Y0
base.TILT_ANGLE = math.radians(11)
base.TURN_ANGLE = math.radians(78)
base.SEGMENTOS_RAIO = 6
base.PROFILE_MARCO = [(0, 0), (0.109, 0), (0.117, 0.012), (0.117, 0.085), (0, 0.085)]
base.RAIOS_MARCO = [0.002, 0.002, 0.0012, 0.0015, 0.0015]
base.PROFILE_FOLHA = [(0, 0.002), (0.070, 0.002), (0.070, 0.078), (0, 0.078)]
base.RAIOS_FOLHA = [0.002, 0.0015, 0.0015, 0.002]
base.PROFILE_VED_MARCO = [(0.1165, 0.045), (0.118, 0.045), (0.118, 0.056), (0.1165, 0.056)]
base.PROFILE_VED_VIDRO_FRENTE = [(0.085, 0.020), (0.093, 0.020), (0.093, 0.025), (0.085, 0.025)]
base.PROFILE_VED_VIDRO_TRAS = [(0.085, 0.047), (0.093, 0.047), (0.093, 0.052), (0.085, 0.052)]
base.GLASS_INSET, base.GLASS_Y0, base.GLASS_Y1 = 0.085, 0.024, 0.028

# Linha do tempo a 30 quadros por segundo: maçaneta em 0,6 s, cada abertura e o fechamento do giro
# em 1,2 s e uma pausa curta no giro aberto. A animação termina tombada: no site, voltar o scroll
# toca o caminho de volta.
F_GIRA_DESTRAVA, F_GIRA, F_GIRA_FECHA = 18, 54, 60
F_GIRA_FECHADA, F_TOMBA_DESTRAVA, F_TOMBA = 96, 114, 150
F_FIM = F_TOMBA
base.F_FECHADA_1, base.F_GIRO, base.F_FECHADA_2 = 0, F_GIRA, F_GIRA_FECHADA
base.F_OSCILO, base.F_FECHADA_3, base.FRAME_END = F_TOMBA, F_FIM, F_FIM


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
scene["profile_note"] = "Estudo visual: marco 117 mm, folha + baguete 90 mm; sem CAD do fabricante."
coll = bpy.data.collections["Janela"]
folha = bpy.data.objects["Folha_Movel"]
shw, shh = base.SASH_W / 2, base.SASH_H / 2
off = Vector((shw, -base.TURN_PIVOT_Y, 0))
structure = bpy.data.materials["Estrutura_Antracita"]
satin(structure)
# Maçaneta em prata metálica (a mesma ferragem do configurador), em destaque sobre o antracita.
handle_mat = bpy.data.materials["Macaneta_Antracita"]
handle_mat.name = "Macaneta_Prata"
handle_bsdf = handle_mat.node_tree.nodes["Principled BSDF"]
handle_bsdf.inputs["Base Color"].default_value = (0.584, 0.565, 0.521, 1)
handle_bsdf.inputs["Metallic"].default_value = 0.85
handle_bsdf.inputs["Roughness"].default_value = 0.22
handle_mat.diffuse_color = handle_bsdf.inputs["Base Color"].default_value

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

# A maçaneta termina de girar antes de a folha se mover: para baixo fechada, sobe 90° até a
# horizontal e a folha gira; com a folha fechada, sobe mais 90° (ponta para cima) e a folha tomba.
tilt = bpy.data.objects["Pivo_Oscilobatente"]
lever = bpy.data.objects["Macaneta_Alavanca"]
for ob in (tilt, folha, lever):
    ob.animation_data_clear()
    ob.rotation_euler = (0, 0, 0)
down, horizontal, up = -math.pi / 2, 0.0, math.pi / 2
base.keyframe_rot(folha, "V2_Giro", 2,
                 [(0, 0), (F_GIRA_DESTRAVA, 0), (F_GIRA, -base.TURN_ANGLE),
                  (F_GIRA_FECHA, -base.TURN_ANGLE), (F_GIRA_FECHADA, 0), (F_FIM, 0)])
base.keyframe_rot(tilt, "V2_Oscilobatente", 0,
                 [(0, 0), (F_TOMBA_DESTRAVA, 0), (F_TOMBA, base.TILT_ANGLE)])
base.keyframe_rot(lever, "V2_Trinco", 1,
                 [(0, down), (F_GIRA_DESTRAVA, horizontal), (F_GIRA_FECHADA, horizontal),
                  (F_TOMBA_DESTRAVA, up), (F_FIM, up)])
scene.frame_start, scene.frame_end = 0, F_FIM

# Com o marco maior, a janela ocupa x 114 a 518 e y 47 a 717 no quadro de 648 x 840. O shift
# (em frações dos 720 px do quadro base) desce o conteúdo 10 px e o leva 6 px para a direita,
# para nada entrar no fade das bordas (export_sequence.py) sem afastar a câmera.
site_camera = bpy.data.objects["Camera_Site"].data
site_camera.shift_x, site_camera.shift_y = -6 / 720, 10 / 720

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
floor_z = -base.FRAME_H / 2 - 0.002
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
    for frame in range(F_FIM + 1):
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
        tilted, turned = abs(tilt.rotation_euler.x) > 1e-5, abs(folha.rotation_euler.z) > 1e-5
        assert not (tilted and turned), f"giro e tomba juntos no quadro {frame}"
        if turned:
            assert abs(lever.rotation_euler.y - horizontal) < 1e-5, f"giro sem maçaneta horizontal: {frame}"
        if tilted:
            assert abs(lever.rotation_euler.y - up) < 1e-5, f"tomba sem maçaneta para cima: {frame}"
    assert not failures, f"Colisões: {failures[:10]}"
    scene.frame_set(0)
    assert abs(lever.rotation_euler.y - down) < 1e-5
    assert abs(tilt.rotation_euler.x) < 1e-5 and abs(folha.rotation_euler.z) < 1e-5
    scene.frame_set(F_GIRA)
    assert abs(folha.rotation_euler.z + base.TURN_ANGLE) < 1e-5
    scene.frame_set(F_TOMBA)
    assert abs(tilt.rotation_euler.x - base.TILT_ANGLE) < 1e-5
    assert abs(lever.rotation_euler.y - up) < 1e-5 and abs(folha.rotation_euler.z) < 1e-5
    scene.frame_set(0)
    return {"frames_checked": F_FIM + 1, "collisions": 0,
            "handle": "down closed, horizontal turn, up tilt", "poses": [0, F_GIRA, F_TOMBA]}


report = base.validate()
report["motion_validation"] = validate_motion()
out.parent.mkdir(parents=True, exist_ok=True)
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
bpy.ops.wm.save_as_mainfile(filepath=str(out), compress=True)
print("REPORT " + json.dumps(report))
