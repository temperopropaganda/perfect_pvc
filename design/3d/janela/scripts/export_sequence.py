"""Converte os 41 renders Cycles em WebP para desktop e celular (Python + Pillow)."""
import argparse
import json
from pathlib import Path

from PIL import Image

root = Path(__file__).resolve().parents[4]
parser = argparse.ArgumentParser()
parser.add_argument("--source", type=Path, default=root / "design/3d/janela/renders/cycles-v2/web")
args = parser.parse_args()
args.source = args.source.resolve()
files = [args.source / f"frame-{frame:03d}.png" for frame in range(0, 121, 3)]
missing = [str(path) for path in files if not path.is_file()]
if missing:
    raise RuntimeError(f"Sequência incompleta: {missing}")
destination = root / "public/images/window-cycles-v2"
report = {"source": str(args.source.relative_to(root)), "frames": 41, "step": 3, "variants": {}}
for variant, size in (("desktop", (648, 720)), ("mobile", (324, 360))):
    output = destination / variant
    output.mkdir(parents=True, exist_ok=True)
    total = 0
    for source in files:
        with Image.open(source) as image:
            image = image.convert("RGB")
            image.thumbnail(size, Image.Resampling.LANCZOS)
            path = output / f"{source.stem.removeprefix('frame-')}.webp"
            image.save(path, "WEBP", quality=86, method=6)
            total += path.stat().st_size
    report["variants"][variant] = {"max_width": size[0], "bytes": total}
with Image.open(files[0]) as image:
    image.convert("RGB").save(destination / "poster.webp", "WEBP", quality=90, method=6)
(destination / "manifest.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report))
