import { useEffect } from "react";

import { seoService } from "@src/application/services/seo-service";
import type { HeadTagType, SeoType } from "@src/domain/types/seo-type";

const JSON_LD_ID = "seo-jsonld";
// Marca as tags controladas por aqui, para tirar as que a página nova não usa (ex.: canonical na 404).
const MANAGED = "data-seo";

const selectorFor = (tag: HeadTagType) =>
  tag.tag === "meta" ? `meta[${tag.attribute}="${tag.key}"]` : `link[rel="${tag.rel}"]`;

const upsertTag = (tag: HeadTagType) => {
  const element =
    document.head.querySelector(selectorFor(tag)) ??
    document.head.appendChild(document.createElement(tag.tag));
  element.setAttribute(MANAGED, "");
  if (tag.tag === "meta") {
    element.setAttribute(tag.attribute, tag.key);
    element.setAttribute("content", tag.content);
  } else {
    element.setAttribute("rel", tag.rel);
    element.setAttribute("href", tag.href);
  }
};

const upsertJsonLd = (text: string) => {
  const script =
    document.getElementById(JSON_LD_ID) ??
    document.head.appendChild(Object.assign(document.createElement("script"), { id: JSON_LD_ID }));
  script.setAttribute("type", "application/ld+json");
  script.textContent = text;
};

// Atualiza título, metas, canonical e JSON-LD a cada troca de rota. No build, as mesmas tags já
// saem no HTML de cada página (scripts/prerender.ts); aqui elas só são mantidas em dia.
export const useSeo = (seo: SeoType) => {
  useEffect(() => {
    document.title = seo.title;
    const tags = seoService.headTags(seo);
    const selectors = tags.map(selectorFor);
    document.head.querySelectorAll(`[${MANAGED}]`).forEach((element) => {
      if (!selectors.some((selector) => element.matches(selector))) element.remove();
    });
    tags.forEach(upsertTag);
    upsertJsonLd(seoService.jsonLdText(seo));
  }, [seo]);
};
