import { lazy, Suspense, useEffect, useRef } from "react";
import { BrowserRouter, Route, Routes, useLocation, useParams } from "react-router";

import { useSmoothScroll } from "@src/application/hooks/useSmoothScroll";
import { blogService } from "@src/application/services/blog-service";
import { productsService } from "@src/application/services/products-service";
import { isFromCatalog, PRODUCTS_PATH } from "@src/lib/product-routes";
import { HomePage } from "@src/pages/HomePage";

const ProdutosPage = lazy(() =>
  import("@src/pages/ProdutosPage").then((module) => ({ default: module.ProdutosPage })),
);
const SobrePage = lazy(() =>
  import("@src/pages/SobrePage").then((module) => ({ default: module.SobrePage })),
);
const CasesPage = lazy(() =>
  import("@src/pages/CasesPage").then((module) => ({ default: module.CasesPage })),
);
const OndeComprarPage = lazy(() =>
  import("@src/pages/OndeComprarPage").then((module) => ({ default: module.OndeComprarPage })),
);
const ArquitetosPage = lazy(() =>
  import("@src/pages/ArquitetosPage").then((module) => ({ default: module.ArquitetosPage })),
);
// O gateway do IBGE (e o zod que valida as respostas) só carrega junto com o formulário.
const SejaRevendedorPage = lazy(async () => {
  const [{ SejaRevendedorPage: Page }, { ibgeLocalitiesGateway }] = await Promise.all([
    import("@src/pages/SejaRevendedorPage"),
    import("@src/infrastructure/ibge-localities-gateway"),
  ]);
  return { default: () => <Page localities={ibgeLocalitiesGateway} /> };
});
const BlogPage = lazy(() =>
  import("@src/pages/BlogPage").then((module) => ({ default: module.BlogPage })),
);
const BlogPostPage = lazy(() =>
  import("@src/pages/BlogPostPage").then((module) => ({ default: module.BlogPostPage })),
);

const ProdutoPage = lazy(() =>
  import("@src/pages/ProdutoPage").then((module) => ({ default: module.ProdutoPage })),
);
const NotFoundPage = lazy(() =>
  import("@src/pages/NotFoundPage").then((module) => ({ default: module.NotFoundPage })),
);

// /produtos/:slug vindo de um card do catálogo abre o modal sobre a lista; vindo de qualquer outro
// lugar, abre a página do produto. Slug inexistente cai na 404.
const ProdutosRoute = () => {
  const { slug } = useParams();
  const { state } = useLocation();
  if (!slug) return <ProdutosPage />;
  if (!productsService.findBySlug(slug)) return <NotFoundPage />;
  return isFromCatalog(state) ? <ProdutosPage /> : <ProdutoPage />;
};

const BlogPostRoute = () => {
  const { slug = "" } = useParams();
  return blogService.findBySlug(slug) ? <BlogPostPage /> : <NotFoundPage />;
};

export const AppRoutes = () => {
  const { pathname, hash, state } = useLocation();
  // Abrir e fechar o modal de produto muda a URL, mas a página continua a mesma: sem voltar ao topo.
  const page = isFromCatalog(state) ? PRODUCTS_PATH : pathname;
  useSmoothScroll(page, hash);

  // Liga o esmaecer das trocas de rota (base.css) depois da primeira página.
  const firstPage = useRef(page);
  useEffect(() => {
    if (page !== firstPage.current) document.documentElement.dataset["navigated"] = "";
  }, [page]);

  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-background" />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/produtos/:slug?" element={<ProdutosRoute />} />
        <Route path="/cases" element={<CasesPage />} />
        <Route path="/sobre" element={<SobrePage />} />
        <Route path="/onde-comprar" element={<OndeComprarPage />} />
        <Route path="/arquitetos" element={<ArquitetosPage />} />
        <Route path="/seja-revendedor" element={<SejaRevendedorPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostRoute />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export const App = () => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppRoutes />
    </BrowserRouter>
  );
};
