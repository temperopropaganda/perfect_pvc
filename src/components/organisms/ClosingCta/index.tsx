import { useRef } from "react";

import { PillButton } from "@src/components/atoms/PillButton";
import { Picture, type PictureSource } from "@src/components/atoms/Picture";
import { RevealText } from "@src/components/atoms/RevealText";
import { gsap, useGSAP } from "@src/lib/gsap";
import { FINE_POINTER } from "@src/lib/motion";
import { prefersReducedMotion } from "@src/lib/smooth-scroll";

type CtaAction = { label: string } & (
  | { to: string }
  | { href: string }
  // Ação na própria página, como abrir o modal de orçamento.
  | { onClick: () => void }
);

const CtaButton = ({ action, primary }: { action: CtaAction; primary: boolean }) => {
  const variant = primary ? "light" : "glass";
  if ("to" in action) {
    return (
      <PillButton to={action.to} variant={variant} size="lg">
        {action.label}
      </PillButton>
    );
  }
  if ("onClick" in action) {
    return (
      <PillButton onClick={action.onClick} variant={variant} size="lg">
        {action.label}
      </PillButton>
    );
  }
  return (
    <PillButton
      href={action.href}
      variant={variant}
      size="lg"
      icon={primary ? "arrow" : "external"}
    >
      {action.label}
    </PillButton>
  );
};

type ClosingCtaProps = {
  label: string;
  title: string;
  photo: PictureSource;
  primary: CtaAction;
  secondary: CtaAction;
};

export const ClosingCta = ({ label, title, photo, primary, secondary }: ClosingCtaProps) => {
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.matchMedia().add(FINE_POINTER, () => {
        gsap.fromTo(
          media.current,
          { yPercent: -10, scale: 1.12 },
          {
            yPercent: 6,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-nav="dark"
      className="dark relative flex min-h-[88svh] items-end overflow-hidden bg-background text-foreground"
    >
      <div ref={media} className="absolute inset-0 pointer-fine:will-change-transform">
        <Picture {...photo} sizes="100vw" />
      </div>
      <span className="absolute inset-0 bg-linear-to-t from-scrim/90 via-scrim/40 to-scrim/20" />
      <div className="site-container relative flex flex-col gap-10 pb-16 pt-40 md:pb-24">
        <span className="text-label text-graphite-200">{label}</span>
        <RevealText
          as="h2"
          text={title}
          className="text-display max-w-[14ch] text-[clamp(2.8rem,7.5vw,8rem)] text-white"
          emphasisClassName="text-gold-300"
        />
        <div className="flex flex-wrap gap-3">
          <CtaButton action={primary} primary />
          <CtaButton action={secondary} primary={false} />
        </div>
      </div>
    </section>
  );
};
