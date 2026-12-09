import { blogService } from "@src/application/services/blog-service";
import { productsService } from "@src/application/services/products-service";
import { seoService } from "@src/application/services/seo-service";
import { productPath } from "@src/lib/product-routes";
import { absoluteUrl, SITE, SITE_INDEXABLE } from "@src/lib/site-config";

// Arquivos de texto para robôs de busca e de IA, gerados no build por scripts/prerender.ts.
// robots.txt e sitemap.xml só valem na raiz do domínio, ou seja, em produção.

// Robôs de IA liberados de forma explícita: o site quer ser citado por assistentes e buscadores
// generativos, não só pelo Google.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
];

const robotsTxt = () => {
  if (!SITE_INDEXABLE) return "User-agent: *\nDisallow: /\n";
  const aiRules = AI_CRAWLERS.map((agent) => `User-agent: ${agent}\nAllow: /\n`).join("\n");
  return `User-agent: *\nAllow: /\n\n${aiRules}\nSitemap: ${absoluteUrl("/sitemap.xml")}\n`;
};

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const sitemapXml = () => {
  const lastModified = new Map(
    blogService.list().map((post) => [`/blog/${post.slug}`, post.publishedAt]),
  );
  const urls = seoService.prerenderRoutes().map((route) => {
    const date = lastModified.get(route.path);
    const lastmod = date ? `<lastmod>${date}</lastmod>` : "";
    return `  <url><loc>${escapeXml(absoluteUrl(route.path))}</loc>${lastmod}</url>`;
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
};

// Resumo em Markdown do site para assistentes de IA (padrão llms.txt). Usa os mesmos dados das
// páginas, então muda junto com elas.
const llmsTxt = () => {
  const pages = seoService
    .prerenderRoutes()
    .filter((route) => !route.path.startsWith("/blog/") && !route.path.startsWith("/produtos/"))
    .map((route) => `- [${route.title}](${absoluteUrl(route.path)}): ${route.description}`);

  const products = productsService.list().map((product) => {
    const categories = product.categories.map(productsService.categoryLabel).join(", ");
    const specs = product.specs.map((spec) => `  - ${spec.label}: ${spec.value}`);
    return [
      `### ${product.name} (${categories})`,
      "",
      `${product.summary}. ${product.highlights.join(". ")}.`,
      "",
      ...specs,
      `  - Página: ${absoluteUrl(productPath(product.slug))}`,
    ].join("\n");
  });

  const posts = blogService
    .list()
    .map((post) => `- [${post.title}](${absoluteUrl(`/blog/${post.slug}`)}): ${post.excerpt}`);

  return [
    `# ${SITE.name}`,
    "",
    "> Fabricante de portas e janelas em PVC de alto padrão em Arroio Trinta (SC), com perfis alemães Kömmerling. Atende projetos residenciais e corporativos pela fábrica e por lojas parceiras em diversos estados do Brasil.",
    "",
    "## Fatos principais",
    "",
    "- Fábrica e showroom: " + SITE.addressLines.join(", "),
    "- Perfis: exclusivamente Kömmerling (tecnologia alemã)",
    "- Garantia: 10 anos",
    "- Fundação oficial em 2016; primeiros estudos com PVC em 2011",
    "- Parque fabril com showroom em terreno de 10 mil m²",
    `- Contato: WhatsApp ${SITE.whatsappLabel}, ${SITE.email}`,
    `- Instagram: ${SITE.instagramUrl}`,
    "",
    "## Páginas",
    "",
    ...pages,
    "",
    "## Produtos e dados técnicos",
    "",
    ...products.flatMap((product) => [product, ""]),
    "## Blog",
    "",
    ...posts,
    "",
  ].join("\n");
};

export const crawlerFilesService = {
  files: (): { name: string; content: string }[] => [
    { name: "robots.txt", content: robotsTxt() },
    { name: "sitemap.xml", content: sitemapXml() },
    { name: "llms.txt", content: llmsTxt() },
  ],
};
