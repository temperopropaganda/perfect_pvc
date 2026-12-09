export const PRODUCTS_PATH = "/produtos";

export const productPath = (slug: string) => `${PRODUCTS_PATH}/${slug}`;

// Estado de navegação dos cards do catálogo. Com ele, /produtos/:slug abre o produto em modal sobre
// a lista; sem ele (link direto, compartilhado ou vindo da home), abre a página do produto.
export const CATALOG_STATE = { fromCatalog: true } as const;

export const isFromCatalog = (state: unknown) =>
  typeof state === "object" &&
  state !== null &&
  "fromCatalog" in state &&
  state.fromCatalog === true;
