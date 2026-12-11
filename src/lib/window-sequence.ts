import { publicUrl } from "@src/lib/public-url";

// Sequência renderizada no Cycles (design/3d/janela): os 151 quadros da animação do Blender,
// gerados por design/3d/janela/scripts/export_sequence.py.
export const WINDOW_FRAME_COUNT = 151;
export const WINDOW_FRAME_WIDTH = 648;
export const WINDOW_FRAME_HEIGHT = 840;

export const windowFrameUrl = (frame: number) =>
  publicUrl(`/images/window-cycles-v2/frames/${String(frame).padStart(3, "0")}.webp`);

export const WINDOW_POSTER_URL = publicUrl("/images/window-cycles-v2/poster.webp");
