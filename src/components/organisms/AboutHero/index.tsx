import { useRef } from "react";

import { Picture, type PictureSource } from "@src/components/atoms/Picture";
import { PillButton } from "@src/components/atoms/PillButton";
import { RevealText } from "@src/components/atoms/RevealText";
import { gsap, useGSAP } from "@src/lib/gsap";
import { FINE_POINTER } from "@src/lib/motion";
import { prefersReducedMotion } from "@src/lib/smooth-scroll";

type AboutHeroProps = {
  title: string;
  photo: PictureSource;
  // Opcionais: sem eles, o banner mostra só o título sobre a foto.
  label?: string;
  text?: string;
  meta?: string[];
  // Desfoque da foto em px (0 deixa a foto nítida).
  blur?: number;
  // Chamada principal logo abaixo do título (ex.: âncora para um formulário da página).
  action?: { label: string; to: string };
};

const fadeAt = (index: number) => ({ animationDelay: `${0.6 + index * 0.1}s` });

// Abertura da página Sobre: a foto ocupa a tela inteira, desfocada, e o texto fica por cima.
export const AboutHero = ({
  label,
  title,
  text,
  meta = [],
  photo,
  blur = 6,
  action,
}: AboutHeroProps) => {
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.matchMedia().add(FINE_POINTER, () => {
        // Na saída, a foto desce mais devagar que o texto.
        const scroll = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(media.current, { yPercent: 12, ease: "none", scrollTrigger: scroll });
        gsap.to(content.current, {
          yPercent: -10,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: scroll,
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-nav="dark"
      className="dark relative flex min-h-[100svh] overflow-hidden bg-scrim text-foreground"
    >
      <div
        ref={media}
        aria-hidden="true"
        className="animate-hero-fade-zoom absolute inset-0 scale-[1.17] will-change-transform"
      >
        <Picture
          {...photo}
          alt=""
          priority
          sizes="100vw"
          className="absolute inset-0"
          style={blur > 0 ? { filter: `blur(${blur}px)` } : undefined}
        />
      </div>
      <span className="absolute inset-0 bg-linear-to-t from-scrim/90 via-scrim/55 to-scrim/45" />
      <span className="absolute inset-y-0 left-0 w-3/4 bg-linear-to-r from-scrim/50 to-transparent" />

      <div
        ref={content}
        className="site-container relative flex w-full flex-col justify-end gap-12 pb-12 pt-36 md:gap-16 md:pb-16"
      >
        <div className="flex flex-col gap-8">
          {label && (
            <span className="text-label animate-intro-rise text-graphite-300" style={fadeAt(0)}>
              {label}
            </span>
          )}
          <RevealText
            as="h1"
            mode="intro"
            delay={0.2}
            text={title}
            className="text-display max-w-[13ch] text-[clamp(3rem,8.6vw,9.5rem)] text-white"
            emphasisClassName="text-graphite-300"
          />
          {action && (
            <div className="animate-intro-rise" style={fadeAt(1)}>
              <PillButton to={action.to} variant="light" size="lg">
                {action.label}
              </PillButton>
            </div>
          )}
        </div>
        {(text || meta.length > 0) && (
          <div className="grid gap-8 border-t border-white/20 pt-8 md:grid-cols-12">
            <p
              className="text-lead animate-intro-rise max-w-[44ch] text-graphite-200 md:col-span-6"
              style={fadeAt(1)}
            >
              {text}
            </p>
            <ul
              className="animate-intro-rise flex flex-wrap gap-x-8 gap-y-2 md:col-span-5 md:col-start-8 md:justify-end"
              style={fadeAt(2)}
            >
              {meta.map((item) => (
                <li key={item} className="text-label text-graphite-300">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};
