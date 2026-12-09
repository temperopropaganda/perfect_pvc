import { useEffect, useRef } from "react";

import type { ScrollProgress } from "@src/lib/scroll-progress";
import { clipProgressAt } from "@src/lib/window-timeline";
import {
  WINDOW_FRAME_COUNT,
  WINDOW_FRAME_HEIGHT,
  WINDOW_FRAME_WIDTH,
  windowFrameUrl,
} from "@src/lib/window-sequence";

type WindowSequenceProps = {
  progress: ScrollProgress;
  reducedMotion: boolean;
  onReady: () => void;
  onError: () => void;
  className?: string;
};

export const WindowSequence = ({
  progress,
  reducedMotion,
  onReady,
  onError,
  className,
}: WindowSequenceProps) => {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) {
      onError();
      return undefined;
    }

    const small = window.matchMedia("(max-width: 767px)").matches;
    const frames = new Map<number, HTMLImageElement>();
    const requests = new Set<HTMLImageElement>();
    const timers = new Set<ReturnType<typeof setTimeout>>();
    let active = true;
    let ready = false;
    let raf = 0;
    let painted = -1;
    let completed = 0;

    const desiredFrame = () =>
      Math.round((reducedMotion ? 0 : clipProgressAt(progress.get())) * (WINDOW_FRAME_COUNT - 1));

    const draw = () => {
      raf = 0;
      if (!active || !frames.size) return;
      const desired = desiredFrame();
      // Durante o carregamento ou se um arquivo falhar, conserva a pose disponível mais próxima.
      let closest = -1;
      for (const index of frames.keys()) {
        if (closest < 0 || Math.abs(index - desired) < Math.abs(closest - desired)) closest = index;
      }
      const image = frames.get(closest);
      if (!image || closest === painted) return;
      context.clearRect(0, 0, WINDOW_FRAME_WIDTH, WINDOW_FRAME_HEIGHT);
      context.drawImage(image, 0, 0, WINDOW_FRAME_WIDTH, WINDOW_FRAME_HEIGHT);
      painted = closest;
      element.dataset["frame"] = String(closest * 3);
      if (!ready) {
        ready = true;
        onReady();
      }
    };
    const requestDraw = () => {
      if (active && !raf) raf = requestAnimationFrame(draw);
    };

    // Primeiro cobre a animação toda; depois preenche os intervalos, sem 41 downloads simultâneos.
    const allFrames = Array.from({ length: WINDOW_FRAME_COUNT }, (_, index) => index);
    const queue = reducedMotion
      ? [0]
      : [
          ...new Set([
            desiredFrame(),
            0,
            ...allFrames.filter((index) => index % 4 === 0),
            ...allFrames,
          ]),
        ];
    const total = queue.length;
    const loadNext = () => {
      if (!active) return;
      const index = queue.shift();
      if (index === undefined) return;
      const image = new Image();
      image.decoding = "async";
      requests.add(image);
      let settled = false;
      const finish = (success: boolean) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        timers.delete(timeout);
        image.onload = null;
        image.onerror = null;
        requests.delete(image);
        if (!active) return;
        if (success) frames.set(index, image);
        else image.removeAttribute("src");
        completed += 1;
        element.dataset["loadedFrames"] = String(frames.size);
        requestDraw();
        if (completed === total && !frames.size) onError();
        loadNext();
      };
      const timeout = setTimeout(() => finish(false), 15000);
      timers.add(timeout);
      image.onload = () => {
        void image.decode().then(
          () => finish(true),
          () => finish(false),
        );
      };
      image.onerror = () => finish(false);
      image.src = windowFrameUrl(index, small);
    };
    for (let i = 0; i < 3; i += 1) loadNext();
    const unsubscribe = reducedMotion ? undefined : progress.subscribe(requestDraw);

    return () => {
      active = false;
      unsubscribe?.();
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      requests.forEach((image) => {
        image.onload = null;
        image.onerror = null;
        image.removeAttribute("src");
      });
      frames.clear();
      requests.clear();
    };
  }, [progress, reducedMotion, onReady, onError]);

  return (
    <canvas
      ref={canvas}
      width={WINDOW_FRAME_WIDTH}
      height={WINDOW_FRAME_HEIGHT}
      className={className}
      data-window-sequence="cycles-v2"
      aria-hidden="true"
    />
  );
};
