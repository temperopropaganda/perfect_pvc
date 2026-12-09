import { lazy, Suspense, useCallback, useEffect, useState } from "react";

import { PillButton } from "@src/components/atoms/PillButton";
import { Reveal } from "@src/components/atoms/Reveal";
import { RevealText } from "@src/components/atoms/RevealText";
import { PivotDoor } from "@src/components/molecules/PivotDoor";
import { prefersReducedMotion } from "@src/lib/smooth-scroll";
import { cn } from "@src/lib/utils";
import { canUseWebGL } from "@src/lib/webgl";

// three.js e a cena só são baixados no navegador, depois que a página aparece.
const PivotDoorScene = lazy(() =>
  import("@src/components/molecules/PivotDoorScene").then((module) => ({
    default: module.PivotDoorScene,
  })),
);

const DIGIT_CLASSES =
  "text-display select-none text-[clamp(9rem,50vw,27rem)] leading-[0.74] text-graphite-300";

// O "0" de 404 é a porta: os dois "4" ficam ao lado dela, com a base no piso (a linha de baixo). A
// altura da porta acompanha a altura de maiúscula da fonte (cerca de 0,73 do tamanho). O desenho
// estático fica no lugar até a cena 3D desenhar o primeiro quadro.
export const NotFoundHero = () => {
  const [scene, setScene] = useState<{ reducedMotion: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (canUseWebGL()) setScene({ reducedMotion: prefersReducedMotion() });
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFailed(true), []);
  const showScene = scene && !failed;

  return (
    <section className="flex min-h-[100svh] flex-col justify-center gap-14 overflow-hidden bg-graphite-100 pb-20 pt-32 md:gap-20 md:pt-40">
      <div className="site-container flex flex-col items-center gap-14 md:gap-16">
        <div className="flex w-full max-w-[1080px] items-end justify-center gap-[3vw] border-b border-graphite-300">
          <span aria-hidden="true" className={DIGIT_CLASSES}>
            4
          </span>
          <div className="relative z-10 aspect-[5/9] h-[clamp(6.5rem,36.4vw,19.6rem)]">
            <PivotDoor
              className={cn(
                "absolute! inset-0 transition-opacity duration-500",
                showScene && ready && "opacity-0",
              )}
            />
            {showScene && (
              <Suspense fallback={null}>
                <PivotDoorScene
                  reducedMotion={scene.reducedMotion}
                  onReady={handleReady}
                  onError={handleError}
                  className={cn(
                    "transition-opacity duration-500",
                    ready ? "opacity-100" : "opacity-0",
                  )}
                />
              </Suspense>
            )}
          </div>
          <span aria-hidden="true" className={DIGIT_CLASSES}>
            4
          </span>
        </div>

        <div className="flex max-w-[640px] flex-col items-center gap-6 text-center">
          <span className="text-label text-muted-foreground">Erro 404 · Página não encontrada</span>
          <RevealText
            as="h1"
            text="Esta porta abre para *lugar nenhum.*"
            className="text-title text-[clamp(2.4rem,5vw,4.25rem)] text-balance"
            emphasisClassName="text-graphite-400"
          />
          <Reveal delay={0.2} className="flex flex-col items-center gap-8">
            <p className="text-lead max-w-[44ch] text-muted-foreground">
              O endereço que você procura não existe ou mudou de lugar. Escolha outra entrada.
            </p>
            <PillButton to="/">Voltar ao início</PillButton>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
