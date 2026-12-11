"""Converte os renders do configurador nas versões WebP que o site usa.

    python3 design/3d/configurador/scripts/export_site.py design/3d/configurador/renders/site

Cada <sistema>-<acabamento>.png vira public/images/configurador/<sistema>-<acabamento>-{800,1400,2400}.webp,
o padrão do componente Picture (o número é o lado maior).
"""
import sys
from pathlib import Path

from PIL import Image

EDGES = (800, 1400, 2400)
QUALITY = 84

source = Path(sys.argv[1]).resolve()
target = Path(__file__).resolve().parents[4] / "public" / "images" / "configurador"
target.mkdir(parents=True, exist_ok=True)
renders = sorted(source.glob("*.png"))
if not renders:
    raise SystemExit(f"nenhum PNG em {source}")
for path in renders:
    image = Image.open(path).convert("RGB")
    for edge in EDGES:
        scale = edge / max(image.size)
        size = (round(image.width * scale), round(image.height * scale))
        resized = image if size == image.size else image.resize(size, Image.Resampling.LANCZOS)
        out = target / f"{path.stem}-{edge}.webp"
        resized.save(out, "WEBP", quality=QUALITY, method=6)
        print(f"{out.name} {out.stat().st_size // 1024} KB")
