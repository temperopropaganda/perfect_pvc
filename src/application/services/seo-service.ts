import { blogService } from "@src/application/services/blog-service";
import { dealersService } from "@src/application/services/dealers-service";
import { productsService } from "@src/application/services/products-service";
import { projectsService } from "@src/application/services/projects-service";
import { ProductCategoryEnum } from "@src/domain/enums/product-category-enum";
import type { BlogPostType } from "@src/domain/types/blog-post-type";
import type { PhotoType } from "@src/domain/types/photo-type";
import type { ProductType } from "@src/domain/types/product-type";
import type { HeadTagType, JsonLdType, SeoType } from "@src/domain/types/seo-type";
import { PRODUCTS_PATH, productPath } from "@src/lib/product-routes";
import { absoluteUrl, SITE, SITE_INDEXABLE } from "@src/lib/site-config";

const PAGE_KEYS = [
  "home",
  "produtos",
  "cases",
  "sobre",
  "ondeComprar",
  "arquitetos",
  "sejaRevendedor",
  "blog",
] as const;

export type StaticPageKey = (typeof PAGE_KEYS)[number];

type PageInfo = {
  path: string;
  title: string;
  description: string;
  breadcrumb?: string;
  pageType: string;
};

const DEFAULT_IMAGE = "/images/og/perfect-pvc.jpg";
const DEFAULT_IMAGE_ALT = "Sala com parede de vidro em esquadrias de PVC da Perfect ao entardecer";
const SITE_DESCRIPTION =
  "Portas e janelas em PVC com tecnologia alemã Kömmerling. Design sob medida, conforto térmico e acústico e atendimento técnico personalizado.";

const PAGES: Record<StaticPageKey, PageInfo> = {
  home: {
    path: "/",
    title: "Perfect · Esquadrias em PVC de alto padrão",
    description: SITE_DESCRIPTION,
    pageType: "WebPage",
  },
  produtos: {
    path: "/produtos",
    title: "Janelas e portas em PVC · Perfect",
    description:
      "Janelas e portas em PVC da Perfect, com perfis Kömmerling: correr, oscilo-batente, giro, maxim-ar, pivotante, camarão, alçante e fixo, com dados técnicos de cada sistema.",
    breadcrumb: "Produtos",
    pageType: "CollectionPage",
  },
  cases: {
    path: "/cases",
    title: "Cases · Perfect",
    description:
      "Projetos residenciais com esquadrias em PVC da Perfect: fotos, sistemas e acabamentos de cada obra.",
    breadcrumb: "Cases",
    pageType: "CollectionPage",
  },
  sobre: {
    path: "/sobre",
    title: "Sobre a Perfect · Esquadrias em PVC",
    description:
      "A Perfect nasceu em Arroio Trinta (SC) e transforma perfis Kömmerling em esquadrias de PVC de alto padrão.",
    breadcrumb: "Sobre",
    pageType: "AboutPage",
  },
  ondeComprar: {
    path: "/onde-comprar",
    title: "Onde comprar · Perfect",
    description:
      "Fábrica em Arroio Trinta (SC) e lojas parceiras Perfect em diversos estados do Brasil.",
    breadcrumb: "Onde comprar",
    pageType: "WebPage",
  },
  arquitetos: {
    path: "/arquitetos",
    title: "Para arquitetos · Perfect",
    description:
      "Kit do arquiteto, suporte da engenharia e especificação de esquadrias em PVC da Perfect.",
    breadcrumb: "Arquitetos",
    pageType: "WebPage",
  },
  sejaRevendedor: {
    path: "/seja-revendedor",
    title: "Seja um revendedor · Perfect",
    description:
      "Cadastre sua empresa para revender as esquadrias da Perfect, com perfis Kömmerling e fabricação sob medida.",
    breadcrumb: "Seja revendedor",
    pageType: "ContactPage",
  },
  blog: {
    path: "/blog",
    title: "Blog · Perfect",
    description:
      "Notícias, guias e novidades sobre esquadrias em PVC, vidros, acabamentos e a Perfect.",
    breadcrumb: "Blog",
    pageType: "Blog",
  },
};

const ORGANIZATION_ID = `${absoluteUrl("/")}#organizacao`;
const WEBSITE_ID = `${absoluteUrl("/")}#site`;

// Fotos com várias larguras ficam sem extensão no manifesto; a de 1400 px serve para os robôs.
const photoUrl = (photo: Pick<PhotoType, "src">) =>
  absoluteUrl(/\.(webp|jpe?g|png)$/i.test(photo.src) ? photo.src : `${photo.src}-1400.webp`);

const organization = (): JsonLdType => ({
  "@type": "HomeAndConstructionBusiness",
  "@id": ORGANIZATION_ID,
  name: SITE.name,
  description:
    "Fabricante de portas e janelas em PVC de alto padrão com perfis alemães Kömmerling, em Arroio Trinta (SC).",
  url: absoluteUrl("/"),
  logo: absoluteUrl("/brand/perfect-mark.png"),
  image: absoluteUrl(DEFAULT_IMAGE),
  foundingDate: "2016",
  telephone: SITE.phone,
  email: SITE.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${SITE.address.street}, ${SITE.address.district}`,
    addressLocality: SITE.address.city,
    addressRegion: SITE.address.state,
    postalCode: SITE.address.postalCode,
    addressCountry: "BR",
  },
  areaServed: { "@type": "Country", name: "Brasil" },
  knowsAbout: [
    "Esquadrias de PVC",
    "Janelas de PVC",
    "Portas de PVC",
    "Perfis Kömmerling",
    "Isolamento térmico e acústico",
  ],
  // O YouTube fica de fora até a Perfect confirmar o canal (ver site-config.ts).
  sameAs: [SITE.instagramUrl, SITE.facebookUrl],
});

const website = (): JsonLdType => ({
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE.name,
  url: absoluteUrl("/"),
  inLanguage: "pt-BR",
  publisher: { "@id": ORGANIZATION_ID },
});

const breadcrumb = (items: { name: string; path: string }[]): JsonLdType => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Início", path: "/" }, ...items].map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

const webPage = (info: PageInfo, extra: JsonLdType = {}): JsonLdType => ({
  "@type": info.pageType,
  "@id": `${absoluteUrl(info.path)}#pagina`,
  url: absoluteUrl(info.path),
  name: info.title,
  description: info.description,
  inLanguage: "pt-BR",
  isPartOf: { "@id": WEBSITE_ID },
  about: { "@id": ORGANIZATION_ID },
  ...(info.breadcrumb && {
    breadcrumb: breadcrumb([{ name: info.breadcrumb, path: info.path }]),
  }),
  ...extra,
});

const itemList = (items: JsonLdType[]): JsonLdType => ({
  "@type": "ItemList",
  numberOfItems: items.length,
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item,
  })),
});

const productSchema = (product: ProductType): JsonLdType => ({
  "@type": "Product",
  name: product.name,
  description: `${product.summary}. ${product.highlights.join(". ")}.`,
  category: product.categories.map(productsService.categoryLabel).join(", "),
  material: "PVC",
  image: absoluteUrl(product.photo),
  url: absoluteUrl(productPath(product.slug)),
  brand: { "@type": "Brand", name: "Perfect" },
  manufacturer: { "@id": ORGANIZATION_ID },
  additionalProperty: product.specs.map((spec) => ({
    "@type": "PropertyValue",
    name: spec.label,
    value: spec.value,
  })),
});

// Só entram as obras com texto validado; as de nome provisório ficam fora dos dados estruturados.
const projectsSchema = (): JsonLdType[] =>
  projectsService
    .list()
    .filter((project) => !project.pendingInfo)
    .map((project) => ({
      "@type": "CreativeWork",
      name: project.title ?? project.name,
      ...(project.summary && { description: project.summary }),
      ...(project.year && { dateCreated: String(project.year) }),
      locationCreated: { "@type": "Place", name: project.place },
      image: photoUrl(project.cover),
      url: absoluteUrl(`/cases?case=${project.slug}`),
      creator: { "@id": ORGANIZATION_ID },
    }));

const dealersSchema = (): JsonLdType[] =>
  dealersService.list().map((dealer) => ({
    "@type": "Store",
    name: dealer.name,
    address: {
      "@type": "PostalAddress",
      streetAddress: dealer.address,
      addressLocality: dealer.city,
      addressRegion: dealer.state,
      addressCountry: "BR",
    },
    telephone: dealer.phones,
    email: dealer.email,
    ...(dealer.instagram && { sameAs: [`https://instagram.com/${dealer.instagram}`] }),
  }));

const blogPostingSchema = (post: BlogPostType): JsonLdType => ({
  "@type": "BlogPosting",
  headline: post.title,
  description: post.excerpt,
  articleSection: post.category,
  datePublished: post.publishedAt,
  dateModified: post.publishedAt,
  timeRequired: `PT${post.readingMinutes}M`,
  inLanguage: "pt-BR",
  image: photoUrl(post.cover),
  url: absoluteUrl(`/blog/${post.slug}`),
  author: { "@id": ORGANIZATION_ID },
  publisher: { "@id": ORGANIZATION_ID },
});

const pageExtras = (key: StaticPageKey): JsonLdType => {
  if (key === "produtos") {
    return { mainEntity: itemList(productsService.list().map(productSchema)) };
  }
  if (key === "cases") return { mainEntity: itemList(projectsSchema()) };
  if (key === "sobre") return { mainEntity: { "@id": ORGANIZATION_ID } };
  if (key === "ondeComprar") return { mainEntity: itemList(dealersSchema()) };
  if (key === "blog") return { blogPost: blogService.list().map(blogPostingSchema) };
  return {};
};

const page = (key: StaticPageKey): SeoType => {
  const info = PAGES[key];
  return {
    title: info.title,
    description: info.description,
    path: info.path,
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
    type: "website",
    jsonLd: [organization(), website(), webPage(info, pageExtras(key))],
  };
};

const blogPost = (post: BlogPostType): SeoType => {
  const path = `/blog/${post.slug}`;
  const info: PageInfo = {
    path,
    title: `${post.title} · Blog Perfect`,
    description: post.excerpt,
    pageType: "WebPage",
  };
  return {
    title: info.title,
    description: info.description,
    path,
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
    type: "article",
    jsonLd: [
      organization(),
      website(),
      webPage(info, {
        breadcrumb: breadcrumb([
          { name: "Blog", path: "/blog" },
          { name: post.title, path },
        ]),
        mainEntity: blogPostingSchema(post),
      }),
    ],
  };
};

const categoriesOf = (product: ProductType) =>
  product.categories.map(productsService.categoryLabel).join(" e ");

// Junta uma lista em português: "a, b e c".
const joinList = (items: string[]) =>
  items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} e ${items.at(-1)}`;

// Portas e janelas são esquadrias em perfil Kömmerling; acessórios (persianas, telas...) não.
const product = (item: ProductType): SeoType => {
  const path = productPath(item.slug);
  const frame = !item.categories.includes(ProductCategoryEnum.Acessorios);
  const summary = `${item.summary.toLowerCase()}. ${joinList(item.highlights)}.`;
  const info: PageInfo = {
    path,
    title: frame
      ? `${item.name} · ${categoriesOf(item)} em PVC · Perfect`
      : `${item.name} · ${categoriesOf(item)} · Perfect`,
    description: frame
      ? `${item.name} Perfect com perfis Kömmerling: ${summary}`
      : `${item.name} Perfect: ${summary}`,
    pageType: "ItemPage",
  };
  return {
    title: info.title,
    description: info.description,
    path,
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
    type: "website",
    jsonLd: [
      organization(),
      website(),
      webPage(info, {
        breadcrumb: breadcrumb([
          { name: "Produtos", path: PRODUCTS_PATH },
          { name: item.name, path },
        ]),
        mainEntity: productSchema(item),
      }),
    ],
  };
};

const notFound = (): SeoType => ({
  title: "Página não encontrada · Perfect",
  description: "A página que você procura não existe ou mudou de endereço.",
  path: "/404",
  image: DEFAULT_IMAGE,
  imageAlt: DEFAULT_IMAGE_ALT,
  type: "website",
  jsonLd: [organization(), website()],
  noindex: true,
});

const headTags = (seo: SeoType): HeadTagType[] => {
  const url = absoluteUrl(seo.path);
  const image = absoluteUrl(seo.image);
  const meta = (attribute: "name" | "property", key: string, content: string): HeadTagType => ({
    tag: "meta",
    attribute,
    key,
    content,
  });
  const indexable = SITE_INDEXABLE && !seo.noindex;
  const address: HeadTagType[] = seo.noindex
    ? []
    : [{ tag: "link", rel: "canonical", href: url }, meta("property", "og:url", url)];
  return [
    meta("name", "description", seo.description),
    meta("name", "robots", indexable ? "index, follow, max-image-preview:large" : "noindex"),
    ...address,
    meta("property", "og:type", seo.type),
    meta("property", "og:site_name", SITE.name),
    meta("property", "og:locale", "pt_BR"),
    meta("property", "og:title", seo.title),
    meta("property", "og:description", seo.description),
    meta("property", "og:image", image),
    meta("property", "og:image:alt", seo.imageAlt),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", seo.title),
    meta("name", "twitter:description", seo.description),
    meta("name", "twitter:image", image),
  ];
};

// Fecha o JSON dentro de <script>: "</script>" no texto encerraria a tag antes da hora.
const jsonLdText = (seo: SeoType) =>
  JSON.stringify({ "@context": "https://schema.org", "@graph": seo.jsonLd }).replace(
    /</g,
    "\\u003c",
  );

// Rotas geradas como HTML estático no build (scripts/prerender.ts).
const prerenderRoutes = (): SeoType[] => [
  ...PAGE_KEYS.map(page),
  ...productsService.list().map(product),
  ...blogService.list().map(blogPost),
];

export const seoService = {
  page,
  product,
  blogPost,
  notFound,
  headTags,
  jsonLdText,
  prerenderRoutes,
};
