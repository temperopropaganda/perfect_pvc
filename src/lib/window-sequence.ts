import { publicUrl } from "@src/lib/public-url";

export const WINDOW_FRAME_COUNT = 41;
export const WINDOW_FRAME_WIDTH = 648;
export const WINDOW_FRAME_HEIGHT = 720;

export const windowFrameUrl = (index: number, small = false) =>
  publicUrl(
    `/images/window-cycles-v2/${small ? "mobile" : "desktop"}/${String(index * 3).padStart(3, "0")}.webp`,
  );

export const WINDOW_POSTER_URL = publicUrl("/images/window-cycles-v2/poster.webp");
