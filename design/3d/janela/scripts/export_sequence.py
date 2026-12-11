"""Converte os 151 renders Cycles da janela em WebP para o site (Python + Pillow).

As bordas de cada quadro se dissolvem na cor de fundo da seção (token --graphite-100), para a
imagem não mostrar onde termina. A cor é lida de src/styles/tokens.css: se o token mudar, basta
exportar de novo.
"""
import argparse
import json
import re
import shutil
from pathlib import Path

from PIL import Image, ImageStat

FRAME_COUNT = 151
SIZE = (648, 840)
# Larguras, em px, das faixas que se dissolvem no fundo: esquerda, direita, topo e base. A janela
# fica entre x 120 e 524 e entre y 57 e 727 em todos os quadros; a base leva o piso e a sombra.
FADE = {"left": 110, "right": 125, "top": 60, "bottom": 118}
# Trecho só de fundo (à esquerda da janela, longe da borda do marco e da sombra dela) usado para
# acertar o tom do estúdio com o da página.
BACKGROUND_SAMPLE = (30, 100, 95, 400)

root = Path(__file__).resolve().parents[4]
parser = argparse.ArgumentParser()
parser.add_argument("--source", type=Path, default=root / "design/3d/janela/renders/cycles-v2/web")
parser.add_argument("--quality", type=int, default=86)
args = parser.parse_args()
args.source = args.source.resolve()
files = [args.source / f"frame-{frame:03d}.png" for frame in range(FRAME_COUNT)]
missing = [str(path) for path in files if not path.is_file()]
if missing:
    raise RuntimeError(f"Sequência incompleta: {missing}")

tokens = (root / "src/styles/tokens.css").read_text()
match = re.search(r"--graphite-100:\s*#([0-9a-fA-F]{6})", tokens)
if not match:
    raise RuntimeError("Token --graphite-100 não encontrado em src/styles/tokens.css.")
background = tuple(int(match.group(1)[i : i + 2], 16) for i in (0, 2, 4))


def smoothstep(value: float) -> float:
    value = min(1.0, max(0.0, value))
    return value * value * (3 - 2 * value)


# Máscara multiplicativa (horizontal x vertical): os cantos somem mais que as laterais.
width, height = SIZE
columns = [
    smoothstep(x / FADE["left"]) * smoothstep((width - 1 - x) / FADE["right"]) for x in range(width)
]
rows = [
    smoothstep(y / FADE["top"]) * smoothstep((height - 1 - y) / FADE["bottom"]) for y in range(height)
]
mask = Image.new("L", SIZE)
mask.putdata([round(255 * row * column) for row in rows for column in columns])
backdrop = Image.new("RGB", SIZE, background)


def channel_means(image: Image.Image) -> list[float]:
    return ImageStat.Stat(image.crop(BACKGROUND_SAMPLE)).mean


# O fundo do estúdio sai um pouco mais quente que o cinza da página. Um ganho por canal, calculado
# no primeiro quadro, leva o fundo para o tom da página; na janela, a mudança é de 1% a 2%.
gains: list[float] = []


def blend_into_page(image: Image.Image) -> Image.Image:
    if image.size != SIZE:
        raise RuntimeError(f"Quadro com {image.size}; esperado {SIZE} (render com --height 840).")
    if not gains:
        gains.extend(target / max(mean, 1) for target, mean in zip(background, channel_means(image)))
    bands = [
        band.point(lambda value, gain=gain: min(255, round(value * gain)))
        for band, gain in zip(image.split(), gains)
    ]
    return Image.composite(Image.merge("RGB", bands), backdrop, mask)


destination = root / "public/images/window-cycles-v2"
# Versões antigas (41 quadros, separadas em desktop e celular) saem: o site usa só frames/.
for old in ("desktop", "mobile"):
    shutil.rmtree(destination / old, ignore_errors=True)
output = destination / "frames"
output.mkdir(parents=True, exist_ok=True)
# Quadros de uma sequência anterior mais longa não podem sobrar na pasta publicada.
for stale in output.glob("*.webp"):
    if not stale.stem.isdigit() or int(stale.stem) >= FRAME_COUNT:
        stale.unlink()

total = 0
for source in files:
    with Image.open(source) as image:
        image = blend_into_page(image.convert("RGB"))
        path = output / f"{source.stem.removeprefix('frame-')}.webp"
        image.save(path, "WEBP", quality=args.quality, method=6)
        total += path.stat().st_size
with Image.open(files[0]) as image:
    blend_into_page(image.convert("RGB")).save(destination / "poster.webp", "WEBP", quality=90, method=6)

report = {
    "source": str(args.source.relative_to(root)),
    "frames": FRAME_COUNT,
    "step": 1,
    "size": list(SIZE),
    "quality": args.quality,
    "background": "#" + match.group(1).lower(),
    "fade": FADE,
    "gains": [round(gain, 4) for gain in gains],
    "bytes": total,
}
(destination / "manifest.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report))
