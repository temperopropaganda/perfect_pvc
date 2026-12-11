// Linguagem de movimento única do site. Todas as animações usam estes valores.
export const MOTION = {
  ease: "expo.out",
  easeInOut: "power3.inOut",
  duration: 1.3,
  stagger: 0.07,
} as const;

// Mesma curva do expo.out para o Motion, igual à --ease-glide de tokens.css.
export const EASE_GLIDE = [0.16, 1, 0.3, 1] as const;

// Mouse ou trackpad: o Lenis conduz a rolagem e o parallax anda junto com ela. No toque, a rolagem
// nativa corre fora da thread principal e um efeito preso ao scroll tremeria atrás dela.
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";
