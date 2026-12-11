import { useRef, type CSSProperties, type ElementType } from "react";

import { gsap, useGSAP } from "@src/lib/gsap";
import { MOTION } from "@src/lib/motion";
import { prefersReducedMotion } from "@src/lib/smooth-scroll";
import { cn } from "@src/lib/utils";

type RevealTextProps = {
  // Trechos entre *asteriscos* recebem emphasisClassName. "\n" quebra a linha.
  text: string;
  as?: ElementType;
  id?: string;
  className?: string;
  emphasisClassName?: string;
  // "scroll": o GSAP revela ao entrar na tela. "intro": abertura da página, em CSS, que toca desde
  // a primeira pintura.
  mode?: "scroll" | "intro";
  delay?: number;
  stagger?: number;
};

type Word = { value: string; emphasis: boolean; breakAfter: boolean };

const parseWords = (text: string): Word[] => {
  const words: Word[] = [];
  let emphasis = false;
  text.split("\n").forEach((line, lineIndex, lines) => {
    const tokens = line.split(/\s+/).filter(Boolean);
    tokens.forEach((token, tokenIndex) => {
      const opens = token.startsWith("*");
      const closes = token.endsWith("*") && (token.length > 1 || !opens);
      if (opens) emphasis = true;
      words.push({
        value: token.replace(/\*/g, ""),
        emphasis,
        breakAfter: tokenIndex === tokens.length - 1 && lineIndex < lines.length - 1,
      });
      if (closes) emphasis = false;
    });
  });
  return words;
};

export const RevealText = ({
  text,
  as: Tag = "p",
  id,
  className,
  emphasisClassName = "text-muted-foreground",
  mode = "scroll",
  delay = 0,
  stagger = MOTION.stagger,
}: RevealTextProps) => {
  const root = useRef<HTMLElement>(null);
  const words = parseWords(text);
  const intro = mode === "intro";

  useGSAP(
    () => {
      if (intro || prefersReducedMotion() || !root.current) return;
      gsap.fromTo(
        root.current.querySelectorAll("[data-reveal-word]"),
        // y: 0 substitui o deslocamento inicial que vem do CSS (base.css), em vez de somar a ele.
        { y: 0, yPercent: 115 },
        {
          yPercent: 0,
          duration: MOTION.duration,
          ease: MOTION.ease,
          stagger,
          delay,
          // O fim no máximo da página faz a revelação tocar mesmo quando a rolagem pula direto
          // para depois do título (âncora, rolagem rápida, título numa seção presa).
          scrollTrigger: { trigger: root.current, start: "top 88%", end: "max", once: true },
        },
      );
    },
    { scope: root, dependencies: [intro] },
  );

  const introDelay = (index: number): CSSProperties | undefined =>
    intro ? { animationDelay: `${delay + index * stagger}s` } : undefined;

  return (
    <Tag ref={root} id={id} className={className}>
      <span className="sr-only">{text.replace(/\*/g, "")}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <span key={`${word.value}-${index}`}>
            <span className="-my-[0.16em] inline-block overflow-hidden py-[0.16em] align-top">
              <span
                data-reveal-word
                style={introDelay(index)}
                className={cn(
                  "inline-block",
                  intro && "animate-intro-word",
                  word.emphasis && emphasisClassName,
                )}
              >
                {word.value}
              </span>
            </span>
            {word.breakAfter ? <br /> : index < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Tag>
  );
};
