import { useState } from "react";

import { FinishSwatch } from "@src/components/atoms/FinishSwatch";
import { OpeningIcon, type OpeningIconType } from "@src/components/atoms/OpeningIcon";
import type { PictureSource } from "@src/components/atoms/Picture";
import { Reveal } from "@src/components/atoms/Reveal";
import { CrossfadePicture } from "@src/components/molecules/CrossfadePicture";
import { cn } from "@src/lib/utils";

export type FinishOption = {
  slug: string;
  name: string;
  description: string;
};

type FinishConfiguratorProps = {
  finishes: FinishOption[];
  // Cores sob consulta, sem amostra no configurador.
  others?: string[];
};

const SYSTEMS: { type: OpeningIconType; name: string; detail: string }[] = [
  { type: "giro", name: "Giro", detail: "Abre para dentro sobre dobradiças laterais." },
  {
    type: "oscilo-batente",
    name: "Oscilo-batente",
    detail: "Combina abertura lateral e inclinação superior para ventilar.",
  },
  { type: "correr", name: "Correr", detail: "Duas folhas deslizam em trilhos paralelos." },
  { type: "maxim-ar", name: "Maxim-ar", detail: "Projeta para fora a partir do topo." },
  { type: "pivotante", name: "Pivotante", detail: "Gira sobre um eixo vertical central." },
];

// Renders do Cycles (design/3d/configurador), um por sistema e cor.
const RENDER_SIZE = 2400;

const renderOf = (system: (typeof SYSTEMS)[number], finish?: FinishOption): PictureSource => ({
  src: `/images/configurador/${system.type}-${finish?.slug ?? "branco"}`,
  width: RENDER_SIZE,
  height: RENDER_SIZE,
  alt: `Janela ${system.name.toLowerCase()} em PVC ${finish?.name.toLowerCase() ?? "branco"}, instalada na parede, vista de dentro`,
});

// Monte a sua: escolha o sistema e a cor. Cada sistema aparece no tamanho real de um vão comum.
export const FinishConfigurator = ({ finishes, others = [] }: FinishConfiguratorProps) => {
  const [system, setSystem] = useState<OpeningIconType>("giro");
  const [finishSlug, setFinishSlug] = useState(finishes[0]?.slug ?? "");
  const finish = finishes.find((item) => item.slug === finishSlug) ?? finishes[0];
  const current = SYSTEMS.find((item) => item.type === system) ?? SYSTEMS[0];

  return (
    <section
      aria-labelledby="configurador-titulo"
      className="bg-render-wall py-16 [--muted-foreground:var(--graphite-700)] md:py-24"
    >
      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5 md:grid md:grid-cols-[1.25fr_1fr] md:items-center md:gap-10 md:px-8">
        {/* No celular a janela fica presa no topo enquanto os botões passam por baixo dela, para a
            troca de sistema ou de cor acontecer à vista. */}
        <div className="sticky top-0 z-10 -mx-5 bg-render-wall after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-8 after:bg-linear-to-b after:from-render-wall after:to-transparent md:static md:mx-0 md:bg-transparent md:after:hidden">
          {current && (
            <CrossfadePicture
              source={renderOf(current, finish)}
              sizes="(min-width: 768px) 56vw, 78vw"
              className="edge-fade mx-auto aspect-square w-[78%] md:w-full"
            />
          )}
        </div>

        <div className="flex flex-col gap-10">
          <Reveal className="flex flex-col gap-4">
            <h2 id="configurador-titulo" className="text-title text-[clamp(2.2rem,4.4vw,4rem)]">
              Encontre o acabamento que expressa seu projeto.
            </h2>
          </Reveal>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-sm font-semibold">Sistema</legend>
            <div className="flex flex-wrap gap-2">
              {SYSTEMS.map((item) => {
                const active = item.type === system;
                return (
                  <button
                    key={item.type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSystem(item.type)}
                    className={cn(
                      "group flex h-12 items-center gap-2.5 rounded-full border pr-4 pl-2 text-[15px] font-medium transition-colors duration-300 max-md:scroll-mt-[calc(78vw+2rem)]",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:border-foreground/30",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-full",
                        active ? "bg-white/15" : "bg-muted",
                      )}
                    >
                      <OpeningIcon type={item.type} className="size-5" />
                    </span>
                    {item.name}
                  </button>
                );
              })}
            </div>
            <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">
              {current?.detail}
            </p>
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-sm font-semibold">Cor do perfil</legend>
            <div className="flex flex-wrap gap-4">
              {finishes.map((item) => {
                const active = item.slug === finishSlug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    aria-pressed={active}
                    aria-label={item.name}
                    onClick={() => setFinishSlug(item.slug)}
                    className="group flex flex-col items-center gap-2 max-md:scroll-mt-[calc(78vw+2rem)]"
                  >
                    <FinishSwatch
                      finish={item.slug}
                      className={cn(
                        "size-12 outline-2 outline-offset-4 outline-transparent transition-[translate,outline-color] duration-300 ease-glide group-hover:-translate-y-0.5",
                        active && "outline-primary",
                      )}
                    />
                    <span
                      className={cn(
                        "text-[13px]",
                        active ? "font-semibold" : "text-muted-foreground",
                      )}
                    >
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Tons ilustrativos. Confira no mostruário.
            </p>
          </fieldset>
          {others.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-border pt-6">
              <span className="text-label text-muted-foreground">Outras possibilidades</span>
              <p className="text-sm leading-relaxed text-muted-foreground">{others.join(" · ")}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
