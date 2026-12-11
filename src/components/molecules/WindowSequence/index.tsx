import { useEffect, useRef } from "react";

import type { ScrollProgress } from "@src/lib/scroll-progress";
import {
  WINDOW_FRAME_COUNT,
  WINDOW_FRAME_HEIGHT,
  WINDOW_FRAME_WIDTH,
  windowFrameUrl,
} from "@src/lib/window-sequence";
import { windowFrameAt, windowPlayingStepAt } from "@src/lib/window-timeline";

// Ritmo em que a animação foi feita no Blender: 30 quadros por segundo, cada abertura em 1,2 s.
// É a única velocidade: nem o scroll rápido nem o fim da seção aceleram a janela.
const PLAYBACK_FPS = 30;
// Os quadros têm cerca de 8 KB; vários downloads em paralelo terminam a sequência rápido.
const PARALLEL_DOWNLOADS = 6;
const DOWNLOAD_TIMEOUT_MS = 15000;
// Poses das etapas primeiro, para a janela sempre ter onde parar; depois a animação na ordem em
// que é tocada.
const POSE_FRAMES = [0, 54, 150];

type WindowSequenceProps = {
  progress: ScrollProgress;
  onReady: () => void;
  onError: () => void;
  // Etapa que a janela está mostrando (windowPlayingStepAt), para a lista ao lado acompanhá-la.
  onStep: (step: number) => void;
  className?: string;
};

const downloadOrder = (start: number) => {
  const order = new Set<number>([start, ...POSE_FRAMES]);
  for (let frame = 0; frame < WINDOW_FRAME_COUNT; frame += 1) order.add(frame);
  return [...order];
};

// Sequência do Cycles desenhada num canvas, no modelo da página dos AirPods da Apple: o scroll
// escolhe a etapa (windowFrameAt) e a janela toca os quadros até a pose dela, um quadro inteiro
// por vez, sempre no ritmo do Blender. Nada de quadro semitransparente e nada de seguir o scroll
// quadro a quadro: rolar devagar ou rápido não muda a velocidade da animação, nem no fim da seção.
// Voltar o scroll toca o caminho de volta. Se o scroll passar na frente, a janela termina o
// caminho no mesmo ritmo, mesmo com a seção já saindo da tela.
export const WindowSequence = ({
  progress,
  onReady,
  onError,
  onStep,
  className,
}: WindowSequenceProps) => {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    // Os quadros são opacos: sem canal alfa, o navegador compõe o canvas mais rápido.
    const context = element?.getContext("2d", { alpha: false });
    if (!element || !context) {
      onError();
      return undefined;
    }

    const frames: (HTMLImageElement | undefined)[] = [];
    const requests = new Set<HTMLImageElement>();
    const timers = new Set<ReturnType<typeof setTimeout>>();
    let active = true;
    let ready = false;
    let raf = 0;
    let lastTime = 0;
    let budget = 0;
    let painted = -1;
    let step = -1;

    // Ao montar com a página já dentro ou depois da seção, começa direto na pose da etapa.
    let current = windowFrameAt(progress.get());

    const reportStep = (target: number) => {
      const next = windowPlayingStepAt(current, target);
      if (next === step) return;
      step = next;
      onStep(next);
    };
    reportStep(current);

    const nearestLoaded = (frame: number) => {
      for (let distance = 0; distance < WINDOW_FRAME_COUNT; distance += 1) {
        if (frames[frame - distance]) return frame - distance;
        if (frames[frame + distance]) return frame + distance;
      }
      return -1;
    };

    // Desenha o quadro atual (ou o carregado mais próximo); devolve false se ainda não há nenhum.
    const paint = () => {
      const frame = nearestLoaded(current);
      const image = frames[frame];
      if (!image) return false;
      if (frame !== painted) {
        context.drawImage(image, 0, 0, WINDOW_FRAME_WIDTH, WINDOW_FRAME_HEIGHT);
        painted = frame;
      }
      if (!ready) {
        ready = true;
        onReady();
      }
      return true;
    };

    const tick = (now: number) => {
      raf = 0;
      if (!active) return;
      const target = windowFrameAt(progress.get());
      const remaining = target - current;
      if (remaining === 0) {
        reportStep(target);
        paint();
        lastTime = 0;
        budget = 0;
        return;
      }
      const elapsed = lastTime ? Math.min(now - lastTime, 100) : 0;
      lastTime = now;
      budget += (elapsed * PLAYBACK_FPS) / 1000;
      const steps = Math.min(Math.floor(budget), Math.abs(remaining));
      if (steps > 0) {
        budget -= steps;
        current += Math.sign(remaining) * steps;
      }
      reportStep(target);
      // paint() só redesenha quando o quadro muda.
      paint();
      raf = requestAnimationFrame(tick);
    };
    // Só há laço enquanto a janela anda até a pose; parada, não gasta processamento.
    const wake = () => {
      if (active && !raf) raf = requestAnimationFrame(tick);
    };

    const queue = downloadOrder(current);
    const total = queue.length;
    let settled = 0;
    let loaded = 0;

    const loadNext = () => {
      if (!active) return;
      const frame = queue.shift();
      if (frame === undefined) return;
      const image = new Image();
      image.decoding = "async";
      requests.add(image);
      let done = false;
      const finish = (success: boolean) => {
        if (done) return;
        done = true;
        clearTimeout(timeout);
        timers.delete(timeout);
        image.onload = null;
        image.onerror = null;
        requests.delete(image);
        if (!active) return;
        settled += 1;
        if (success) {
          frames[frame] = image;
          loaded += 1;
          // Um quadro mais próximo do atual pode ter chegado: redesenha se a janela está parada.
          if (!raf) paint();
        } else {
          image.removeAttribute("src");
        }
        if (settled === total && !loaded) onError();
        loadNext();
      };
      const timeout = setTimeout(() => finish(false), DOWNLOAD_TIMEOUT_MS);
      timers.add(timeout);
      // decode() deixa o quadro pronto para desenhar: trocar de quadro não trava a animação.
      image.onload = () => {
        void image.decode().then(
          () => finish(true),
          () => finish(false),
        );
      };
      image.onerror = () => finish(false);
      image.src = windowFrameUrl(frame);
    };
    for (let i = 0; i < PARALLEL_DOWNLOADS; i += 1) loadNext();
    const unsubscribe = progress.subscribe(wake);

    return () => {
      active = false;
      unsubscribe();
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      requests.forEach((image) => {
        image.onload = null;
        image.onerror = null;
        image.removeAttribute("src");
      });
      requests.clear();
      frames.length = 0;
    };
  }, [progress, onReady, onError, onStep]);

  return (
    <canvas
      ref={canvas}
      width={WINDOW_FRAME_WIDTH}
      height={WINDOW_FRAME_HEIGHT}
      className={className}
      aria-hidden="true"
    />
  );
};
