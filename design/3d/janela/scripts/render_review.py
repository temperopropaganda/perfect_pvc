"""Renderiza vistas de revisão ou uma sequência reduzida, sem salvar a cena."""
import argparse
import json
import sys
import time
from pathlib import Path

import bpy

parser = argparse.ArgumentParser()
parser.add_argument("--out", required=True)
parser.add_argument("--animation", action="store_true")
parser.add_argument("--frames", nargs="+", type=int)
parser.add_argument("--width", type=int)
parser.add_argument("--samples", type=int)
# Altura final em px. Mantém a escala e a posição do enquadramento e só estende o quadro para
# baixo (mais piso), para a folha aberta no giro não encostar na borda.
parser.add_argument("--height", type=int)
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
out = Path(args.out).resolve()
out.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
scene.camera = bpy.data.objects["Camera_Site"]
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.use_denoising = True
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.resolution_x, scene.render.resolution_y = (324, 360) if args.animation else (648, 720)
scene.cycles.samples = 12 if args.animation else 64
if args.width:
    scene.render.resolution_x = args.width
    scene.render.resolution_y = round(args.width * 10 / 9)
if args.samples:
    scene.cycles.samples = args.samples
if args.height and args.height != scene.render.resolution_y:
    camera = scene.camera.data
    old_height = scene.render.resolution_y
    if scene.render.resolution_x > old_height or camera.sensor_fit == "HORIZONTAL":
        raise ValueError("--height supõe quadro vertical com sensor_fit VERTICAL ou AUTO.")
    # Em quadro vertical, o sensor (sensor_height com VERTICAL, sensor_width com AUTO) mede a
    # altura. Crescendo na mesma proporção da altura, cada pixel cobre o mesmo ângulo de antes. O
    # shift (em frações da dimensão maior) desce o centro para o topo continuar no mesmo lugar.
    sensor = camera.sensor_height if camera.sensor_fit == "VERTICAL" else camera.sensor_width
    camera.sensor_fit = "VERTICAL"
    camera.sensor_height = sensor * args.height / old_height
    camera.shift_x = camera.shift_x * old_height / args.height
    camera.shift_y = (camera.shift_y * old_height - (args.height - old_height) / 2) / args.height
    scene.render.resolution_y = args.height
# Poses da cena (build_janela_v2.py): fechada, giro aberto e tombada.
labels = {0: "fechada", 54: "giro", 150: "oscilobatente"}
last = scene.frame_end
selected = args.frames or (list(range(0, last + 1, 3)) if args.animation else list(labels))
if any(f < 0 or f > last for f in selected):
    raise ValueError(f"Os quadros devem estar entre 0 e {last}.")
frames = [(f, f"frame-{f:03d}" if args.animation else labels.get(f, f"frame-{f:03d}"))
          for f in selected]
report = []
for frame, name in frames:
    scene.frame_set(frame)
    scene.render.filepath = str(out / f"{name}.png")
    start = time.monotonic()
    bpy.ops.render.render(write_still=True)
    report.append({"frame": frame, "file": f"{name}.png", "seconds": round(time.monotonic() - start, 2)})
(out / f"render-report-{selected[0]:03d}-{selected[-1]:03d}.json").write_text(json.dumps(report, indent=2) + "\n")
print("REVIEW " + json.dumps(report))
