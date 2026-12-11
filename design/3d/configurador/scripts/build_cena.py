"""Cena do configurador: os cinco sistemas fechados, instalados numa parede, vistos de dentro.

    flatpak run org.blender.Blender --background --factory-startup \
        --python design/3d/configurador/scripts/build_cena.py -- --out design/3d/configurador/configurador.blend

Reaproveita as primitivas de design/3d/janela/scripts/build_janela.py (perfis varridos com
cantos arredondados). Convenções: Z para cima, metros; a face interna do marco fica em y = 0,
a câmera fica do lado de dentro (-Y) e o lado de fora é +Y. Cada sistema vive na coleção
Sistema_<slug>, com a parede e o vão do seu tamanho; render_provas.py mostra um por vez e troca
o acabamento nos materiais Perfil, Ferragem e Vedacao.
"""
import argparse
import importlib.util
import json
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--out", required=True)
args = ap.parse_args(argv)

# build_janela.py lê --out ao ser importado; recebe um valor qualquer só para carregar.
_janela = Path(__file__).resolve().parents[2] / "janela" / "scripts" / "build_janela.py"
_saved_argv = sys.argv
sys.argv = ["blender", "--", "--out", "nao-usado.blend"]
spec = importlib.util.spec_from_file_location("janela_base", _janela)
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)
sys.argv = _saved_argv

fillet_profile, add_box, add_cylinder = base.fillet_profile, base.add_box, base.add_cylinder
finish_mesh, make_object, collection = base.finish_mesh, base.make_object, base.collection


def lin(hex_color, alpha=1.0):
    h = hex_color.lstrip("#")
    return tuple(base.srgb_to_linear(int(h[i:i + 2], 16)) for i in (0, 2, 4)) + (alpha,)


# ---------------------------------------------------------------- medidas
# Vãos do configurador do site (window-systems.ts), em metros: largura x altura do marco.
SYSTEMS = {
    "giro": (0.80, 1.10),
    "oscilo-batente": (0.90, 1.10),
    "correr": (1.40, 1.00),
    "maxim-ar": (1.20, 0.80),
    "pivotante": (1.00, 1.10),
}

# Perfis de abrir: os mesmos da janela v2 da Home (marco 68 mm, folha 70 mm).
PROFILE_MARCO = [(0, 0), (0.060, 0), (0.068, 0.012), (0.068, 0.085), (0, 0.085)]
RAIOS_MARCO = [0.002, 0.002, 0.0012, 0.0015, 0.0015]
SASH_GAP = 0.071
PROFILE_FOLHA = [(0, 0.002), (0.070, 0.002), (0.070, 0.078), (0, 0.078)]
RAIOS_FOLHA = [0.002, 0.0015, 0.0015, 0.002]
BAGUETES = (
    [(0.069, 0.007), (0.075, 0.007), (0.090, 0.019), (0.090, 0.023), (0.069, 0.023)],
    [(0.069, 0.049), (0.090, 0.049), (0.090, 0.053), (0.075, 0.069), (0.069, 0.069)],
)
VED_MARCO = [(0.0675, 0.045), (0.069, 0.045), (0.069, 0.056), (0.0675, 0.056)]
VED_VIDRO = (
    [(0.085, 0.020), (0.093, 0.020), (0.093, 0.025), (0.085, 0.025)],
    [(0.085, 0.047), (0.093, 0.047), (0.093, 0.052), (0.085, 0.052)],
)
GLASS_INSET = 0.085

# Correr: marco mais fundo (dois trilhos) e folhas mais finas, uma em cada trilho.
PROFILE_MARCO_CORRER = [(0, 0), (0.046, 0), (0.052, 0.008), (0.052, 0.118), (0, 0.118)]
RAIOS_MARCO_CORRER = [0.002, 0.002, 0.0012, 0.0015, 0.0015]
FOLHA_CORRER_FACE = 0.072
SOBREPOSICAO_CORRER = 0.036  # metade da sobreposição das folhas no encontro central
TRILHO_INTERNO = (0.010, 0.056)
TRILHO_EXTERNO = (0.062, 0.108)

# Parede: requadro de 11 cm até o marco, parede de 21 cm e folga de 6 mm para o selante.
WALL_IN, WALL_OUT = -0.11, 0.10
SEALANT_GAP = 0.006
WALL_EXTENT = 3.2

# Ambiente: piso a 1,55 m abaixo do centro da janela (peitoril em torno de 1 m).
FLOOR_Z, CEIL_Z = -1.55, 1.25
ROOM_X, ROOM_BACK = 2.6, -4.2

# Acabamentos: cores do site (tokens.css) convertidas para linear e ajustadas como material.
FINISHES = {
    "branco": dict(base="#ebe9e3", rough=0.34, hardware="#f1efea", hw_metal=0.0, gasket="#56595b"),
    "preto": dict(base="#252629", rough=0.42, hardware="#c9c6bf", hw_metal=0.85, gasket="#121314"),
    "cinza": dict(base="#3b444b", rough=0.40, hardware="#c9c6bf", hw_metal=0.85, gasket="#121314",
                  flake=0.08),
    "embero": dict(wood=("#4a2912", "#74431f", "#93603a"), rough=0.46, hardware="#c9c6bf",
                   hw_metal=0.85, gasket="#1c1714"),
    "nogal": dict(wood=("#2e1d0e", "#4c3119", "#6a4a2a"), rough=0.48, hardware="#c9c6bf",
                  hw_metal=0.85, gasket="#17120e"),
    "bronze": dict(base="#5e4e31", rough=0.36, metal=0.45, hardware="#d6d0c0", hw_metal=0.85,
                   gasket="#18150f", flake=0.14),
    "pirita": dict(base="#8a816c", rough=0.34, metal=0.45, hardware="#e2ded5", hw_metal=0.85,
                   gasket="#1d1b17", flake=0.24),
}


# ---------------------------------------------------------------- geometria
class BarLoop(base.LoopMesh):
    """LoopMesh que guarda, por face, se ela pertence a uma barra vertical.

    O veio de madeira corre ao longo de cada barra: o shader lê o atributo barra_vertical.
    """

    def __init__(self):
        super().__init__()
        self.vertical = []

    def add_loop(self, half_w, half_h, profile, offset=Vector((0, 0, 0))):
        before = len(self.faces)
        super().add_loop(half_w, half_h, profile, offset)
        per_side = (len(self.faces) - before) // 4
        for side in range(4):  # inferior, direito, superior, esquerdo
            self.vertical += [1.0 if side in (1, 3) else 0.0] * per_side

    def to_mesh(self, name, material):
        me = super().to_mesh(name, material)
        attr = me.attributes.new("barra_vertical", "FLOAT", "FACE")
        attr.data.foreach_set("value", self.vertical)
        return me


def rounded_box(name, center, size, material, coll, parent, bevel=0.002, vertical=0.0):
    bm = bmesh.new()
    add_box(bm, center, size)
    ob = make_object(name, finish_mesh(name, bm, material), coll, parent)
    base.add_bevel(ob, bevel, 3, angle=50.0)
    attr = ob.data.attributes.new("barra_vertical", "FLOAT", "FACE")
    attr.data.foreach_set("value", [vertical] * len(ob.data.polygons))
    return ob


def glass_pair(name, center, w, h, mats, coll, parent, y_front):
    """Vidro duplo: duas lâminas de 4 mm e o espaçador de alumínio entre elas."""
    bm = bmesh.new()
    for y in (y_front + 0.002, y_front + 0.024):
        add_box(bm, center + Vector((0, y, 0)), (w, 0.004, h))
    make_object(name, finish_mesh(name, bm, mats["vidro"]), coll, parent)
    spacer = BarLoop()
    spacer.add_loop(w / 2 + 0.002, h / 2 + 0.002, fillet_profile(
        [(0, y_front + 0.004), (0.008, y_front + 0.004), (0.008, y_front + 0.022),
         (0, y_front + 0.022)], 0.0005, 2), center)
    make_object(name + "_Espacador", spacer.to_mesh(name + "_Espacador", mats["espacador"]),
                coll, parent)


def handle(name, at, mats, coll, parent, lever="down"):
    """Maçaneta de esquadria: espelho com cantos arredondados, haste e alavanca."""
    reach = {"down": Vector((0, 0, -1)), "right": Vector((1, 0, 0)), "left": Vector((-1, 0, 0))}
    direction = reach[lever]
    upright = lever == "down"
    rose_size = (0.030, 0.011, 0.078) if upright else (0.078, 0.011, 0.030)
    rose = rounded_box(name + "_Espelho", at + Vector((0, -0.005, 0)), rose_size,
                       mats["ferragem"], coll, parent, bevel=0.0045)
    # A haste fica perto da ponta do espelho oposta à alavanca.
    axis = at - direction * 0.010
    bm = bmesh.new()
    add_cylinder(bm, axis + Vector((0, -0.019, 0)), 0.0085, 0.020, "Y", 24)
    neck = make_object(name + "_Haste", finish_mesh(name + "_Haste", bm, mats["ferragem"],
                                                    smooth_angle=40), coll, parent)
    neck.data.attributes.new("barra_vertical", "FLOAT", "FACE")
    grip_len = 0.118
    center = axis + Vector((0, -0.032, 0)) + direction * (grip_len / 2 - 0.008)
    size = (0.0135, 0.013, grip_len) if upright else (grip_len, 0.013, 0.0135)
    rounded_box(name + "_Alavanca", center, size, mats["ferragem"], coll, parent, bevel=0.0055)
    return rose


def casement(slug, fw, fh, mats, coll, root):
    """Janela de abrir de uma folha (giro, oscilo-batente, maxim-ar, pivotante)."""
    hw, hh = fw / 2, fh / 2
    sw, sh = fw - 2 * SASH_GAP, fh - 2 * SASH_GAP
    shw, shh = sw / 2, sh / 2

    frame = BarLoop()
    frame.add_loop(hw, hh, fillet_profile(PROFILE_MARCO, RAIOS_MARCO, 6))
    make_object(f"{slug}_Marco", frame.to_mesh(f"{slug}_Marco", mats["perfil"]), coll, root)
    gasket = BarLoop()
    gasket.add_loop(hw, hh, fillet_profile(VED_MARCO, 0.0004, 1))

    sash = BarLoop()
    sash.add_loop(shw, shh, fillet_profile(PROFILE_FOLHA, RAIOS_FOLHA, 6))
    for points in BAGUETES:
        sash.add_loop(shw, shh, fillet_profile(points, 0.0007, 4))
    make_object(f"{slug}_Folha", sash.to_mesh(f"{slug}_Folha", mats["perfil"]), coll, root)
    for points in VED_VIDRO:
        gasket.add_loop(shw, shh, fillet_profile(points, 0.0004, 1))
    make_object(f"{slug}_Vedacao", gasket.to_mesh(f"{slug}_Vedacao", mats["vedacao"]), coll, root)

    gw, gh = sw - 2 * GLASS_INSET, sh - 2 * GLASS_INSET
    glass_pair(f"{slug}_Vidro", Vector((0, 0, 0)), gw, gh, mats, coll, root, 0.022)

    # Ferragens aparentes de cada sistema, na face interna.
    hx = shw - 0.036
    if slug == "maxim-ar":
        handle(f"{slug}_Macaneta", Vector((0, 0.002, -shh + 0.036)), mats, coll, root, "right")
    else:
        handle(f"{slug}_Macaneta", Vector((hx, 0.002, -0.04)), mats, coll, root, "down")
    gap_x = -(hw - 0.0695)  # meio da folga entre marco e folha, do lado das dobradiças
    if slug == "giro":
        for z in (shh - 0.11, -shh + 0.11):
            bm = bmesh.new()
            add_cylinder(bm, Vector((gap_x, -0.004, z)), 0.0085, 0.082, "Z", 24)
            ob = make_object(f"{slug}_Dobradica_{'sup' if z > 0 else 'inf'}",
                             finish_mesh("Dobradica", bm, mats["ferragem"], smooth_angle=40),
                             coll, root)
            base.add_bevel(ob, 0.002, 2, angle=50.0)
            ob.data.attributes.new("barra_vertical", "FLOAT", "FACE")
    elif slug == "oscilo-batente":
        # Capas da ferragem de canto (embaixo) e do braço do compasso (em cima), sobre a folga.
        rounded_box(f"{slug}_Canto_inf", Vector((gap_x, -0.006, -shh + 0.05)),
                    (0.024, 0.012, 0.082), mats["ferragem"], coll, root, bevel=0.005)
        rounded_box(f"{slug}_Canto_sup", Vector((gap_x, -0.005, shh - 0.04)),
                    (0.020, 0.010, 0.052), mats["ferragem"], coll, root, bevel=0.0045)
    elif slug == "pivotante":
        for z, name in ((hh - 0.0695, "sup"), (-hh + 0.0695, "inf")):
            rounded_box(f"{slug}_Pivo_{name}", Vector((0, -0.005, z)), (0.046, 0.010, 0.018),
                        mats["ferragem"], coll, root, bevel=0.004)


def sliding(slug, fw, fh, mats, coll, root):
    """Correr de duas folhas: a da direita corre no trilho interno, à frente da outra."""
    hw, hh = fw / 2, fh / 2
    face = PROFILE_MARCO_CORRER[1][0]
    frame = BarLoop()
    frame.add_loop(hw, hh, fillet_profile(PROFILE_MARCO_CORRER, RAIOS_MARCO_CORRER, 6))
    make_object(f"{slug}_Marco", frame.to_mesh(f"{slug}_Marco", mats["perfil"]), coll, root)

    inner_hw, inner_hh = hw - face, hh - face
    # As folhas entram 14 mm no canal do marco, escondidas atrás da aba.
    sash_h = 2 * (inner_hh + 0.014)
    sash_w = inner_hw + 0.014 + SOBREPOSICAO_CORRER
    gasket = BarLoop()
    for side, (y0, y1) in (("esq", TRILHO_EXTERNO), ("dir", TRILHO_INTERNO)):
        sign = -1 if side == "esq" else 1
        center = Vector((sign * (inner_hw + 0.014 - sash_w / 2), 0, 0))
        profile = [(0, y0), (FOLHA_CORRER_FACE, y0), (FOLHA_CORRER_FACE, y1), (0, y1)]
        sash = BarLoop()
        sash.add_loop(sash_w / 2, sash_h / 2, fillet_profile(profile, [0.002, 0.0015, 0.0015, 0.002], 6),
                      center)
        bead = [(FOLHA_CORRER_FACE - 0.001, y0 + 0.004), (FOLHA_CORRER_FACE + 0.006, y0 + 0.004),
                (FOLHA_CORRER_FACE + 0.014, y0 + 0.014), (FOLHA_CORRER_FACE + 0.014, y0 + 0.018),
                (FOLHA_CORRER_FACE - 0.001, y0 + 0.018)]
        sash.add_loop(sash_w / 2, sash_h / 2, fillet_profile(bead, 0.0007, 4), center)
        make_object(f"{slug}_Folha_{side}", sash.to_mesh(f"{slug}_Folha_{side}", mats["perfil"]),
                    coll, root)
        inset = FOLHA_CORRER_FACE + 0.012
        gasket.add_loop(sash_w / 2, sash_h / 2, fillet_profile(
            [(inset - 0.004, y0 + 0.017), (inset + 0.004, y0 + 0.017),
             (inset + 0.004, y0 + 0.021), (inset - 0.004, y0 + 0.021)], 0.0004, 1), center)
        glass_pair(f"{slug}_Vidro_{side}", center, sash_w - 2 * inset, sash_h - 2 * inset,
                   mats, coll, root, y0 + 0.015)
    make_object(f"{slug}_Vedacao", gasket.to_mesh(f"{slug}_Vedacao", mats["vedacao"]), coll, root)

    # Fecho no montante de encontro da folha interna e puxador embutido na mesma folha.
    meeting_x = -SOBREPOSICAO_CORRER + FOLHA_CORRER_FACE / 2
    rounded_box(f"{slug}_Fecho", Vector((meeting_x, TRILHO_INTERNO[0] - 0.0055, 0.0)),
                (0.026, 0.012, 0.092), mats["ferragem"], coll, root, bevel=0.005)
    rounded_box(f"{slug}_Fecho_Alavanca", Vector((meeting_x, TRILHO_INTERNO[0] - 0.015, 0.018)),
                (0.012, 0.010, 0.044), mats["ferragem"], coll, root, bevel=0.0045)


def wall_with_opening(slug, fw, fh, mats, coll):
    ohw, ohh = fw / 2 + SEALANT_GAP, fh / 2 + SEALANT_GAP
    # A parede é um anel em volta do vão: o requadro é a face interna do anel.
    wall = BarLoop()
    wall.add_loop(ohw + WALL_EXTENT, ohh + WALL_EXTENT, fillet_profile(
        [(0, WALL_IN), (WALL_EXTENT, WALL_IN), (WALL_EXTENT, WALL_OUT), (0, WALL_OUT)],
        [0.0005, 0.004, 0.004, 0.0005], 4))
    make_object(f"{slug}_Parede", wall.to_mesh(f"{slug}_Parede", mats["reboco"]), coll)

    # Selante entre o marco e o reboco, rente à face interna do marco.
    sealant = BarLoop()
    sealant.add_loop(ohw, ohh, fillet_profile(
        [(0, -0.002), (SEALANT_GAP + 0.003, -0.002), (SEALANT_GAP + 0.003, 0.004), (0, 0.004)],
        [0.0008, 0.0025, 0.0008, 0.0008], 3))
    make_object(f"{slug}_Selante", sealant.to_mesh(f"{slug}_Selante", mats["selante"]), coll)

    # Peitoril de pedra no requadro de baixo, avançando 2,5 cm da parede.
    rounded_box(f"{slug}_Peitoril", Vector((0, (WALL_IN - 0.025 + 0.004) / 2, -ohh - 0.011)),
                (2 * ohw + 0.08, 0.004 - WALL_IN + 0.025, 0.022), mats["pedra"], coll, None,
                bevel=0.003)


def room(mats, coll):
    bm = bmesh.new()
    width, depth, height = 2 * ROOM_X, WALL_IN - ROOM_BACK, CEIL_Z - FLOOR_Z
    cy = (WALL_IN + ROOM_BACK) / 2
    add_box(bm, Vector((0, cy, FLOOR_Z - 0.05)), (width + 0.2, depth, 0.1))
    make_object("Ambiente_Piso", finish_mesh("Ambiente_Piso", bm, mats["piso"]), coll)
    bm = bmesh.new()
    add_box(bm, Vector((0, cy, CEIL_Z + 0.05)), (width + 0.2, depth, 0.1))
    add_box(bm, Vector((-ROOM_X - 0.05, cy, (FLOOR_Z + CEIL_Z) / 2)), (0.1, depth, height))
    add_box(bm, Vector((ROOM_X + 0.05, cy, (FLOOR_Z + CEIL_Z) / 2)), (0.1, depth, height))
    add_box(bm, Vector((0, ROOM_BACK - 0.05, (FLOOR_Z + CEIL_Z) / 2)), (width + 0.2, 0.1, height))
    make_object("Ambiente_Paredes", finish_mesh("Ambiente_Paredes", bm, mats["reboco"]), coll)


# ---------------------------------------------------------------- materiais
def nodes_of(material):
    if material.node_tree is None:
        material.use_nodes = True
    return material.node_tree.nodes, material.node_tree.links


def add_grain(material, scale, strength):
    """Textura fina na superfície: rugosidade irregular e relevo quase invisível."""
    nodes, links = nodes_of(material)
    bsdf = nodes.get("Principled BSDF")
    coord = nodes.new("ShaderNodeTexCoord")
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 3
    links.new(coord.outputs["Object"], noise.inputs["Vector"])
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    bump.inputs["Distance"].default_value = 0.0001
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return noise


def glass_material():
    """Vidro que deixa a luz do sol passar: nos raios de sombra ele vira transparente."""
    mat = bpy.data.materials.new("Vidro")
    nodes, links = nodes_of(mat)
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    glass = nodes.new("ShaderNodeBsdfPrincipled")
    glass.inputs["Base Color"].default_value = (0.96, 0.985, 0.975, 1)
    glass.inputs["Roughness"].default_value = 0.0
    glass.inputs["IOR"].default_value = 1.52
    glass.inputs["Transmission Weight"].default_value = 1.0
    clear = nodes.new("ShaderNodeBsdfTransparent")
    clear.inputs["Color"].default_value = (0.92, 0.95, 0.94, 1)
    path = nodes.new("ShaderNodeLightPath")
    mix = nodes.new("ShaderNodeMixShader")
    links.new(path.outputs["Is Shadow Ray"], mix.inputs["Fac"])
    links.new(glass.outputs["BSDF"], mix.inputs[1])
    links.new(clear.outputs["BSDF"], mix.inputs[2])
    links.new(mix.outputs["Shader"], out.inputs["Surface"])
    mat["managed"] = True
    return mat


def profile_material(slug, spec):
    """Material do perfil num acabamento. Madeira: veio que corre ao longo de cada barra."""
    mat = base.principled(f"Perfil_{slug}", (0.5, 0.5, 0.5, 1), spec["rough"],
                          **{"Specular IOR Level": 0.5})
    nodes, links = nodes_of(mat)
    bsdf = nodes.get("Principled BSDF")
    if "wood" in spec:
        dark, mid, light = (lin(c) for c in spec["wood"])
        coord = nodes.new("ShaderNodeTexCoord")
        sep = nodes.new("ShaderNodeSeparateXYZ")
        links.new(coord.outputs["Object"], sep.inputs["Vector"])
        vertical = nodes.new("ShaderNodeAttribute")
        vertical.attribute_name = "barra_vertical"
        along = nodes.new("ShaderNodeMix")
        across = nodes.new("ShaderNodeMix")
        for node, a, b in ((along, "X", "Z"), (across, "Z", "X")):
            node.data_type = "FLOAT"
            links.new(vertical.outputs["Fac"], node.inputs["Factor"])
            links.new(sep.outputs[a], node.inputs["A"])
            links.new(sep.outputs[b], node.inputs["B"])
        comb = nodes.new("ShaderNodeCombineXYZ")
        links.new(along.outputs["Result"], comb.inputs["X"])
        links.new(sep.outputs["Y"], comb.inputs["Y"])
        links.new(across.outputs["Result"], comb.inputs["Z"])
        # Duas camadas esticadas ao longo da barra: faixas largas e irregulares (o desenho do
        # veio) e poros finos, mais fracos, por cima.
        def layer(scale, detail, distortion):
            mapping = nodes.new("ShaderNodeMapping")
            mapping.inputs["Scale"].default_value = scale
            links.new(comb.outputs["Vector"], mapping.inputs["Vector"])
            noise = nodes.new("ShaderNodeTexNoise")
            noise.inputs["Scale"].default_value = 1.0
            noise.inputs["Detail"].default_value = detail
            noise.inputs["Roughness"].default_value = 0.55
            noise.inputs["Distortion"].default_value = distortion
            links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
            return noise

        figure = layer((0.5, 7.0, 7.0), 4, 0.8)
        pores = layer((3.0, 150.0, 150.0), 2, 0.2)
        blend = nodes.new("ShaderNodeMix")
        blend.data_type = "FLOAT"
        blend.inputs["Factor"].default_value = 0.22
        links.new(figure.outputs["Fac"], blend.inputs["A"])
        links.new(pores.outputs["Fac"], blend.inputs["B"])
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.36
        ramp.color_ramp.elements[0].color = dark
        ramp.color_ramp.elements[1].position = 0.66
        ramp.color_ramp.elements[1].color = light
        middle = ramp.color_ramp.elements.new(0.5)
        middle.color = mid
        links.new(blend.outputs["Result"], ramp.inputs["Fac"])
        links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.04
        bump.inputs["Distance"].default_value = 0.0002
        links.new(pores.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    else:
        bsdf.inputs["Base Color"].default_value = lin(spec["base"])
        bsdf.inputs["Metallic"].default_value = spec.get("metal", 0.0)
        flake = spec.get("flake", 0.0)
        add_grain(mat, 2600 if flake else 900, 0.05 + flake)
    return mat


def hardware_material(slug, spec):
    return base.principled(f"Ferragem_{slug}", lin(spec["hardware"]),
                           0.22 if spec["hw_metal"] else 0.3,
                           **{"Metallic": spec["hw_metal"], "Specular IOR Level": 0.5})


def build_materials():
    mats = {
        "reboco": base.principled("Reboco", lin("#e4e1da"), 0.88),
        "selante": base.principled("Selante", lin("#e8e5de"), 0.5),
        "pedra": base.principled("Pedra_Peitoril", lin("#d9d4ca"), 0.22),
        "piso": base.principled("Piso", lin("#dcd6cc"), 0.6),
        "vidro": glass_material(),
        "espacador": base.principled("Espacador", lin("#5d6366"), 0.35, **{"Metallic": 0.7}),
        "vedacao": base.principled("Vedacao", lin(FINISHES["branco"]["gasket"]), 0.75),
    }
    add_grain(mats["reboco"], 160, 0.08)
    add_grain(mats["pedra"], 420, 0.02)
    for slug, spec in FINISHES.items():
        # Sem usuário, o Blender descarta o material ao salvar; o fake user o mantém no arquivo.
        profile_material(slug, spec).use_fake_user = True
        hardware_material(slug, spec).use_fake_user = True
    # Os objetos usam estes três; render_provas.py troca pelo acabamento da vez.
    mats["perfil"] = bpy.data.materials["Perfil_branco"]
    mats["ferragem"] = bpy.data.materials["Ferragem_branco"]
    return mats


# ---------------------------------------------------------------- luz e câmera
def lighting(scene, coll):
    world = scene.world or bpy.data.worlds.new("Ceu")
    scene.world = world
    nodes, links = nodes_of(world)
    nodes.clear()
    out = nodes.new("ShaderNodeOutputWorld")
    bg = nodes.new("ShaderNodeBackground")
    coord = nodes.new("ShaderNodeTexCoord")
    sep = nodes.new("ShaderNodeSeparateXYZ")
    links.new(coord.outputs["Generated"], sep.inputs["Vector"])
    # Céu claro e liso: mais branco no horizonte, levemente azul para cima. Sem paisagem.
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0.92, 0.94, 0.96, 1)
    ramp.color_ramp.elements[1].position = 0.6
    ramp.color_ramp.elements[1].color = (0.62, 0.74, 0.90, 1)
    links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 3.0
    links.new(bg.outputs["Background"], out.inputs["Surface"])

    sun = bpy.data.lights.new("Sol", "SUN")
    sun.energy = 11.0
    sun.angle = math.radians(1.2)
    sun.color = (1.0, 0.95, 0.88)
    ob = bpy.data.objects.new("Sol", sun)
    coll.objects.link(ob)
    # Vem de fora, alto e da esquerda: entra pelo vidro e desenha a sombra da folha no
    # peitoril e no requadro da direita.
    ob.rotation_euler = Vector((0.75, -0.55, -1.0)).to_track_quat("-Z", "Y").to_euler()

    fill = bpy.data.lights.new("Luz_Ambiente", "AREA")
    # Outra janela, na parede da esquerda: a parede ganha um degradê suave e os perfis, volume.
    fill.shape = "RECTANGLE"
    fill.size, fill.size_y = 1.6, 1.4
    fill.energy = 150
    fill.color = (0.97, 0.98, 1.0)
    ob = bpy.data.objects.new("Luz_Ambiente", fill)
    coll.objects.link(ob)
    ob.location = (-ROOM_X + 0.05, WALL_IN - 1.1, 0.25)
    target = Vector((0.2, WALL_IN - 0.2, -0.1))
    ob.rotation_euler = (target - ob.location).to_track_quat("-Z", "Y").to_euler()

    bounce = bpy.data.lights.new("Luz_Rebatida", "AREA")
    bounce.shape = "RECTANGLE"
    bounce.size, bounce.size_y = 3.0, 2.0
    bounce.energy = 60
    bounce.color = (1.0, 0.96, 0.9)
    ob = bpy.data.objects.new("Luz_Rebatida", bounce)
    coll.objects.link(ob)
    ob.location = (0.3, ROOM_BACK + 0.3, 0.4)
    ob.rotation_euler = (Vector((0, WALL_IN, 0)) - ob.location).to_track_quat("-Z", "Y").to_euler()
    return sun


def camera(scene, coll):
    cam = bpy.data.cameras.new("Camera")
    cam.lens = 60
    cam.sensor_width = 36
    cam.clip_end = 50
    distance, offset_x = 2.86, -0.6
    ob = bpy.data.objects.new("Camera", cam)
    coll.objects.link(ob)
    # Câmera paralela à parede (verticais retas) e deslocada para a esquerda; o shift recentra
    # a janela e o deslocamento mostra o requadro da direita.
    ob.location = (offset_x, -distance, -0.02)
    ob.rotation_euler = (math.radians(90), 0, 0)
    cam.shift_x = -offset_x * cam.lens / distance / cam.sensor_width
    scene.camera = ob


def render_settings(scene):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 160
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 8
    scene.cycles.transparent_max_bounces = 8
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.cycles.blur_glossy = 0.5
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = -0.2
    scene.render.resolution_x = scene.render.resolution_y = 1600
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"


# ---------------------------------------------------------------- montagem
def build():
    base.reset_scene()
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    mats = build_materials()
    env = collection("Ambiente")
    room(mats, env)
    lighting(scene, env)
    camera(scene, env)
    render_settings(scene)
    for slug, (fw, fh) in SYSTEMS.items():
        coll = collection(f"Sistema_{slug}")
        root = bpy.data.objects.new(f"{slug}_Raiz", None)
        root["managed"] = True
        coll.objects.link(root)
        if slug == "correr":
            sliding(slug, fw, fh, mats, coll, root)
        else:
            casement(slug, fw, fh, mats, coll, root)
        wall_with_opening(slug, fw, fh, mats, coll)
        coll.hide_render = slug != "oscilo-batente"
    scene["configurador_version"] = 1


def validate():
    report = {}
    for slug in SYSTEMS:
        coll = bpy.data.collections[f"Sistema_{slug}"]
        meshes = [ob for ob in coll.objects if ob.type == "MESH"]
        assert meshes, slug
        for ob in meshes:
            assert len(ob.data.polygons) > 0, ob.name
            if ob.data.materials[0].name.startswith("Perfil"):
                assert ob.data.attributes.get("barra_vertical") is not None, ob.name
        report[slug] = {"objetos": len(meshes),
                        "faces": sum(len(ob.data.polygons) for ob in meshes)}
    return report


build()
report = validate()
out = Path(args.out).resolve()
out.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out), compress=True)
print("REPORT " + json.dumps(report))
