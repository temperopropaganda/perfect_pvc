#!/usr/bin/env bash
# Usa caminhos absolutos porque o launcher Flatpak muda o diretório de trabalho.
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
scene_dir="$(cd -- "$script_dir/.." && pwd)"
output_dir="$scene_dir/renders/cycles-test"

if command -v blender >/dev/null 2>&1; then
  blender_command=(blender)
elif command -v flatpak >/dev/null 2>&1 && flatpak info org.blender.Blender >/dev/null 2>&1; then
  blender_command=(flatpak run org.blender.Blender)
else
  echo 'Blender não encontrado. Instale o Blender, que já inclui o Cycles.' >&2
  exit 1
fi

mkdir -p "$output_dir"
for pose in fechada oscilobatente giro; do
  case "$pose" in
    fechada) frame=0 ;;
    oscilobatente) frame=30 ;;
    giro) frame=90 ;;
  esac

  "${blender_command[@]}" --background "$scene_dir/janela.blend" \
    --threads 4 --python-exit-code 1 \
    --python "$script_dir/render_preview.py" -- \
    --engine CYCLES --frame "$frame" --view site --scale 60 --samples 48 \
    --out "$output_dir/$pose.png"
done
