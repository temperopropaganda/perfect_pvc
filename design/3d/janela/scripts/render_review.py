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
labels = {0: "fechada", 30: "oscilobatente", 90: "giro"}
selected = args.frames or (list(range(0, 121, 3)) if args.animation else [0, 30, 90])
if any(f < 0 or f > 120 for f in selected):
    raise ValueError("Os quadros devem estar entre 0 e 120.")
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
