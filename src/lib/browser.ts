// Safari (macOS e iOS) e qualquer navegador no iOS, que usa o mesmo motor (WebKit).
// O WebKit pinta filtros (blur, grayscale, filtros SVG) na CPU quando eles mudam a cada quadro, o
// que derruba o fps. Nesses navegadores as animações trocam o filtro por opacidade e movimento.
export const isWebKit = (() => {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isIOS = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isDesktopSafari =
    /Safari\//.test(ua) && !/(Chrome|Chromium|CriOS|FxiOS|Edg|OPR)\//.test(ua);
  return isIOS || isDesktopSafari;
})();

// Desfoque para estados de animação do Motion. No WebKit vira um objeto vazio e a animação fica só
// com opacidade e movimento.
export const softBlur = (px: number): { filter?: string } =>
  isWebKit ? {} : { filter: `blur(${px}px)` };
