// Objeto JSON-LD (schema.org). O formato é livre: cada tipo do schema.org tem campos próprios.
export type JsonLdType = { [key: string]: unknown };

export type SeoType = {
  title: string;
  description: string;
  // Rota do site, sem a base de publicação (ex.: "/produtos").
  path: string;
  // Caminho em public/ (ex.: "/images/og/perfect-pvc.jpg").
  image: string;
  imageAlt: string;
  type: "website" | "article";
  jsonLd: JsonLdType[];
  // Página que não deve ir para buscadores (a 404): sai com noindex e sem canonical.
  noindex?: boolean;
};

// Uma tag do <head>. `attribute` diz qual atributo identifica a tag: description e twitter:* usam
// name, og:* usa property.
export type HeadTagType =
  | { tag: "meta"; attribute: "name" | "property"; key: string; content: string }
  | { tag: "link"; rel: string; href: string };
