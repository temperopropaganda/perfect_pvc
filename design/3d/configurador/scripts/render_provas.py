"""Renderiza combinações de sistema e acabamento da cena do configurador.

    flatpak run org.blender.Blender --background design/3d/configurador/configurador.blend \
        --python design/3d/configurador/scripts/render_provas.py -- \
        --sistemas oscilo-batente,correr --acabamentos branco,embero --tamanho 900 --amostras 96 \
        --saida design/3d/configurador/renders/provas

Sem --sistemas ou --acabamentos, renderiza todos. Com --pular-prontos, não refaz os PNGs que já
existem na saída (para retomar um lote interrompido). Não salva o .blend.
"""
import argparse
import sys
import time
from pathlib import Path

import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--sistemas", default="")
ap.add_argument("--acabamentos", default="")
ap.add_argument("--tamanho", type=int, default=1600)
ap.add_argument("--amostras", type=int, default=160)
ap.add_argument("--saida", required=True)
ap.add_argument("--pular-prontos", action="store_true")
args = ap.parse_args(argv)

SYSTEMS = ["giro", "oscilo-batente", "correr", "maxim-ar", "pivotante"]
FINISHES = ["branco", "preto", "cinza", "embero", "nogal", "bronze", "pirita"]
GASKETS = {"branco": "#56595b"}


def pick(value, options):
    chosen = [item for item in value.split(",") if item] or options
    unknown = set(chosen) - set(options)
    if unknown:
        raise SystemExit(f"desconhecido: {sorted(unknown)}")
    return chosen


def srgb(hex_color):
    h = hex_color.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def apply_finish(finish):
    profile = bpy.data.materials[f"Perfil_{finish}"]
    hardware = bpy.data.materials[f"Ferragem_{finish}"]
    for ob in bpy.data.objects:
        if ob.type != "MESH":
            continue
        for slot in ob.material_slots:
            name = slot.material.name if slot.material else ""
            if name.startswith("Perfil_"):
                slot.material = profile
            elif name.startswith("Ferragem_"):
                slot.material = hardware
    gasket = bpy.data.materials["Vedacao"].node_tree.nodes["Principled BSDF"]
    gasket.inputs["Base Color"].default_value = srgb(GASKETS.get(finish, "#141516"))


def show_only(system):
    for slug in SYSTEMS:
        bpy.data.collections[f"Sistema_{slug}"].hide_render = slug != system


scene = bpy.context.scene
scene.render.resolution_x = scene.render.resolution_y = args.tamanho
scene.cycles.samples = args.amostras
out_dir = Path(args.saida).resolve()
out_dir.mkdir(parents=True, exist_ok=True)
for system in pick(args.sistemas, SYSTEMS):
    show_only(system)
    for finish in pick(args.acabamentos, FINISHES):
        target = out_dir / f"{system}-{finish}.png"
        if args.pular_prontos and target.exists():
            continue
        apply_finish(finish)
        scene.render.filepath = str(target)
        start = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"RENDER {system}-{finish} {time.time() - start:.1f}s", flush=True)
