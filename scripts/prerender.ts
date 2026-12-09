// Gera o HTML estático de cada rota depois do build, para que buscadores e robôs de IA que não
// executam JavaScript leiam o conteúdo, os metadados e os dados estruturados de cada página.
// Precisa rodar depois de `vite build` e de `vite build --ssr src/entry-server.tsx` (npm run build).
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

type HeadTag =
  | { tag: "meta"; attribute: "name" | "property"; key: string; content: string }
  | { tag: "link"; rel: string; href: string };

type Route = { title: string; path: string; noindex?: boolean };

type ServerEntry = {
  renderRoute: (path: string) => Promise<string>;
  prerenderRoutes: () => Route[];
  notFoundRoute: () => Route;
  headTags: (route: Route) => HeadTag[];
  jsonLdText: (route: Route) => string;
  crawlerFiles: () => { name: string; content: string }[];
};

const DIST = resolve("dist");
const SSR_DIST = resolve("dist-ssr");
const SEO_BLOCK = /<!-- seo -->[\s\S]*?<!-- \/seo -->/;
const HERO_PRELOAD = /\s*<link rel="preload" as="image"[^>]*>/;
const EMPTY_ROOT = '<div id="root"></div>';

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// data-seo marca as tags que o hook useSeo atualiza ou remove ao trocar de página.
const tagHtml = (tag: HeadTag) =>
  tag.tag === "meta"
    ? `<meta ${tag.attribute}="${tag.key}" content="${escapeHtml(tag.content)}" data-seo />`
    : `<link rel="${tag.rel}" href="${escapeHtml(tag.href)}" data-seo />`;

const headHtml = (entry: ServerEntry, route: Route) =>
  [
    `<title>${escapeHtml(route.title)}</title>`,
    ...entry.headTags(route).map(tagHtml),
    `<script type="application/ld+json" id="seo-jsonld">${entry.jsonLdText(route)}</script>`,
  ].join("\n    ");

// /produtos vira produtos.html; o .htaccess serve o arquivo sem a extensão na URL.
const fileFor = (path: string) => (path === "/" ? "index.html" : `${path.slice(1)}.html`);

const isDirectory = (path: string) =>
  stat(path).then(
    (info) => info.isDirectory(),
    () => false,
  );

const run = async () => {
  const entry: ServerEntry = await import(pathToFileURL(join(SSR_DIST, "entry-server.js")).href);
  const template = await readFile(join(DIST, "index.html"), "utf8");
  if (!SEO_BLOCK.test(template) || !template.includes(EMPTY_ROOT)) {
    throw new Error('index.html sem o bloco <!-- seo --> ou sem <div id="root"></div>.');
  }

  // data-route diz ao main.tsx para qual rota o HTML foi gerado; "*" (a 404) vale para qualquer
  // endereço sem página.
  const pageHtml = async (route: Route, dataRoute: string) => {
    const body = await entry.renderRoute(route.path);
    // A foto pré-carregada no index.html é a do topo da home; nas outras páginas ela só atrasaria.
    const page = route.path === "/" ? template : template.replace(HERO_PRELOAD, "");
    return page
      .replace(SEO_BLOCK, () => headHtml(entry, route))
      .replace(EMPTY_ROOT, () => `<div id="root" data-route="${dataRoute}">${body}</div>`);
  };

  const pages = new Map<string, string>();
  for (const route of entry.prerenderRoutes()) {
    const html = await pageHtml(route, route.path);
    const file = join(DIST, fileFor(route.path));
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
    pages.set(route.path, html);
    console.log(`prerender ${route.path} -> ${fileFor(route.path)}`);
  }

  // /produtos também é pasta (produtos/pivotante.html). Uma cópia em produtos/index.html atende
  // quem chega por /produtos/, com barra no fim.
  for (const [path, html] of pages) {
    if (path === "/" || !(await isDirectory(join(DIST, path.slice(1))))) continue;
    await writeFile(join(DIST, path.slice(1), "index.html"), html);
    console.log(`prerender ${path}/ -> ${path.slice(1)}/index.html`);
  }

  await writeFile(join(DIST, "404.html"), await pageHtml(entry.notFoundRoute(), "*"));
  console.log("prerender 404 -> 404.html");

  for (const file of entry.crawlerFiles()) {
    await writeFile(join(DIST, file.name), file.content);
    console.log(`prerender ${file.name}`);
  }

  await rm(SSR_DIST, { recursive: true, force: true });
};

await run();
