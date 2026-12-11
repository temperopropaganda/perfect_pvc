import { useRef } from "react";

import { Picture, type PictureSource } from "@src/components/atoms/Picture";
import { RevealText } from "@src/components/atoms/RevealText";
import { ScrollCue } from "@src/components/atoms/ScrollCue";
import { gsap, useGSAP } from "@src/lib/gsap";
import { FINE_POINTER } from "@src/lib/motion";
import { prefersReducedMotion } from "@src/lib/smooth-scroll";

type HomeHeroProps = {
  photo: PictureSource;
};

const TITLE_DELAY = 1.15;

// A foto se abre como uma janela: começa num vão estreito e se expande até a tela inteira.
export const HomeHero = ({ photo }: HomeHeroProps) => {
  const root = useRef<HTMLElement>(null);
  const parallax = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.matchMedia().add(FINE_POINTER, () => {
        // O parallax fica numa camada própria para não disputar o zoom da abertura.
        gsap.to(parallax.current, {
          yPercent: 14,
          scale: 1.1,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        gsap.to(content.current, {
          yPercent: -18,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "35% top",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-nav="dark"
      className="dark relative h-[100svh] min-h-[640px] overflow-hidden bg-scrim text-foreground"
    >
      <div className="animate-hero-open absolute inset-0 overflow-hidden">
        <div ref={parallax} className="absolute inset-0 pointer-fine:will-change-transform">
          <div className="animate-hero-zoom absolute inset-0 scale-[1.12]">
            <Picture {...photo} priority sizes="100vw" className="object-[42%_50%]" />
          </div>
        </div>
        <span className="absolute inset-0 bg-linear-to-t from-scrim/85 via-scrim/20 to-scrim/35" />
        <span className="absolute inset-y-0 left-0 w-2/3 bg-linear-to-r from-scrim/45 to-transparent" />
      </div>

      <div
        ref={content}
        className="site-container relative flex h-full flex-col justify-end pb-10 md:pb-14"
      >
        <span
          className="text-label animate-intro-rise mb-6 text-graphite-200 md:mb-8"
          style={{ animationDelay: "1.6s" }}
        >
          Esquadrias em PVC · Tecnologia alemã
        </span>
        <RevealText
          as="h1"
          mode="intro"
          delay={TITLE_DELAY}
          text={"Conforto\npara viver."}
          className="text-display max-w-[11ch] text-[clamp(3.4rem,9.4vw,10rem)] text-white"
        />
        <div className="mt-10 flex items-end justify-between gap-8 border-t border-white/15 pt-6 md:mt-14">
          <p
            className="text-lead animate-intro-rise max-w-[36ch] text-graphite-200"
            style={{ animationDelay: "1.72s" }}
          >
            Design, proteção e tecnologia Kömmerling para viver bem em casa.
          </p>
          <div
            className="animate-intro-rise hidden items-end gap-10 md:flex"
            style={{ animationDelay: "1.84s" }}
          >
            <ScrollCue className="text-white" />
          </div>
        </div>
      </div>
    </section>
  );
};
