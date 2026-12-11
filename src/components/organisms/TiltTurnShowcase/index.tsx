import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";

import { RevealText } from "@src/components/atoms/RevealText";
import { gsap, ScrollTrigger, useGSAP } from "@src/lib/gsap";
import { createScrollProgress } from "@src/lib/scroll-progress";
import { prefersReducedMotion } from "@src/lib/smooth-scroll";
import { cn } from "@src/lib/utils";
import { WINDOW_POSTER_URL } from "@src/lib/window-sequence";
import { windowStepAt } from "@src/lib/window-timeline";

// A sequência do Cycles começa a carregar quando a seção se aproxima da tela.
const WindowSequence = lazy(() =>
  import("@src/components/molecules/WindowSequence").then((module) => ({
    default: module.WindowSequence,
  })),
);

// Benefícios do sistema oscilo-batente no catálogo Perfect 2026.
// A ordem segue a maçaneta: para baixo fechada, na horizontal gira e para cima tomba.
const STEPS = [
  { label: "Fechada", text: "Vedação perimetral, com trava em todos os lados." },
  { label: "Gira", text: "Abertura total e limpeza pelo lado de dentro." },
  { label: "Tomba", text: "Abertura superior para controlar a ventilação." },
];

// Janela oscilo-batente em 3D: a sequência fechada, gira, fecha e tomba segue o scroll e termina
// tombada; subir o scroll toca o caminho de volta.
export const TiltTurnShowcase = () => {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [progress] = useState(() => createScrollProgress());
  // Etapa pelo scroll (enquanto só há o pôster) e pela janela que está tocando.
  const [scrollStep, setScrollStep] = useState(0);
  const [playingStep, setPlayingStep] = useState(0);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReady(false);
      setReducedMotion(preference.matches);
    };
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = stage.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setNear(true);
      },
      // Antecipa o download dos quadros antes de a seção fixar.
      { rootMargin: "150% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFailed(true), []);
  const playing = ready && !failed && !reducedMotion;
  // A janela anda no ritmo dela e pode ficar atrás do scroll: a lista acompanha o que ela mostra.
  const step = playing ? playingStep : scrollStep;

  useGSAP(
    () => {
      const update = (value: number) => {
        progress.set(value);
        setScrollStep(windowStepAt(value));
      };
      if (reducedMotion) {
        update(0);
        return undefined;
      }
      const mm = gsap.matchMedia();
      // onUpdate só dispara quando o progresso muda. Ao criar (ou recalcular) o gatilho com a
      // página já dentro ou depois da seção, o valor inicial é sincronizado à mão.
      const sync = (self: ScrollTrigger) => update(self.progress);
      mm.add("(min-width: 1024px)", () => {
        sync(
          ScrollTrigger.create({
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            onUpdate: sync,
            onRefresh: sync,
          }),
        );
      });
      mm.add("(max-width: 1023px)", () => {
        sync(
          ScrollTrigger.create({
            trigger: stage.current,
            start: "top 80%",
            end: "bottom 20%",
            onUpdate: sync,
            onRefresh: sync,
          }),
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="sistema-oscilo-batente"
      aria-labelledby="oscilo-titulo"
      className="bg-graphite-100 lg:h-[480svh] lg:motion-reduce:h-auto"
    >
      <div className="overflow-hidden py-24 lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center lg:py-0">
        <div className="site-container grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col gap-10 lg:col-span-5">
            <span id="oscilo-titulo" className="text-label text-muted-foreground">
              Sistema oscilo-batente
            </span>
            <RevealText
              as="h2"
              text="Ventilação e praticidade *ao seu alcance.*"
              className="text-display max-w-[13ch] text-[clamp(2.4rem,4.8vw,5.25rem)]"
              emphasisClassName="text-gold-600"
            />
            <ol className="flex flex-col">
              {STEPS.map((item, index) => (
                <li
                  key={item.label}
                  aria-current={index === step}
                  className={cn(
                    "flex items-baseline gap-5 border-t border-graphite-300 py-4 transition-opacity duration-700 ease-glide",
                    index === step ? "opacity-100" : "opacity-35",
                  )}
                >
                  <span className="font-display w-20 shrink-0 text-xl font-light tracking-[-0.02em]">
                    {item.label}
                  </span>
                  <span className="text-muted-foreground">{item.text}</span>
                </li>
              ))}
            </ol>
          </div>

          <div
            ref={stage}
            className="relative aspect-[5/6] w-full lg:col-span-6 lg:col-start-7 lg:aspect-auto lg:h-[78svh]"
          >
            {/* Os quadros já se dissolvem na cor do fundo nas bordas (export_sequence.py), então a
              imagem passa um pouco da área da janela sem mostrar onde termina: os 720 px de cima
              ocupam a altura do palco e o piso extra desce por baixo. */}
            <div className="absolute left-1/2 top-0 aspect-[27/35] w-full -translate-x-1/2 lg:w-[min(100%,70.2svh)]">
              <img
                src={WINDOW_POSTER_URL}
                alt="Janela em PVC antracita com abertura de giro e superior para dentro, apoiada no chão"
                width={648}
                height={840}
                loading="lazy"
                className={cn(
                  "absolute inset-0 size-full object-contain transition-opacity duration-700",
                  playing && "opacity-0",
                )}
              />
              {near && !failed && !reducedMotion && (
                <Suspense fallback={null}>
                  <WindowSequence
                    progress={progress}
                    onReady={handleReady}
                    onError={handleError}
                    onStep={setPlayingStep}
                    className={cn(
                      "absolute inset-0 size-full object-contain transition-opacity duration-700",
                      ready ? "opacity-100" : "opacity-0",
                    )}
                  />
                </Suspense>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
