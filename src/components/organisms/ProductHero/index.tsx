import { ArrowLeft, Check } from "lucide-react";
import { Link } from "react-router";

import { OpeningIcon, type OpeningIconType } from "@src/components/atoms/OpeningIcon";
import { Picture, type PictureSource } from "@src/components/atoms/Picture";
import { PillButton } from "@src/components/atoms/PillButton";
import { Reveal } from "@src/components/atoms/Reveal";
import { RevealText } from "@src/components/atoms/RevealText";

type ProductHeroProps = {
  name: string;
  categoryLabel: string;
  summary: string;
  highlights: string[];
  opening: OpeningIconType;
  photo: PictureSource;
  backTo: string;
  onQuote: () => void;
  catalogUrl: string;
};

export const ProductHero = ({
  name,
  categoryLabel,
  summary,
  highlights,
  opening,
  photo,
  backTo,
  onQuote,
  catalogUrl,
}: ProductHeroProps) => (
  <section className="bg-background pb-(--spacing-section) pt-32 md:pt-40">
    <div className="site-container grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-16">
      <div className="flex flex-col gap-8 lg:col-span-6 lg:pb-4">
        <Link
          to={backTo}
          className="group inline-flex items-center gap-2 self-start text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5"
          />
          Todos os produtos
        </Link>
        <span className="text-label text-muted-foreground">{categoryLabel}</span>
        <RevealText as="h1" text={name} className="text-display text-[clamp(3.4rem,9vw,8.5rem)]" />
        <Reveal delay={0.2} className="flex flex-col gap-8">
          <p className="text-lead max-w-[36ch] text-muted-foreground">{summary}.</p>
          <ul className="flex flex-col border-t border-border">
            {highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-center gap-3 border-b border-border py-3.5 text-[15px]"
              >
                <Check aria-hidden="true" className="size-4 shrink-0 text-blue-700" />
                {highlight}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <PillButton onClick={onQuote} size="lg">
              Solicitar orçamento
            </PillButton>
            <PillButton href={catalogUrl} variant="outline" size="lg" icon="external">
              Catálogo
            </PillButton>
          </div>
        </Reveal>
      </div>

      <div className="relative lg:col-span-6">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-graphite-200">
          <Picture {...photo} priority sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
        <div className="glass absolute bottom-4 left-4 flex items-center gap-3 rounded-2xl py-2.5 pl-2.5 pr-4 text-foreground">
          <span className="flex size-11 items-center justify-center rounded-xl bg-white/60">
            <OpeningIcon type={opening} autoplay className="size-7" />
          </span>
          <span className="text-sm font-medium">Como abre</span>
        </div>
      </div>
    </div>
  </section>
);
