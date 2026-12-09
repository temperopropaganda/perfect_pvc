import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router";

import { AppRoutes } from "@src/App";
import { crawlerFilesService } from "@src/application/services/crawler-files-service";
import { seoService } from "@src/application/services/seo-service";

// Entrada do build de servidor, usada só por scripts/prerender.ts para gerar o HTML de cada rota.
// O prerender espera as rotas lazy carregarem, então o HTML sai com o conteúdo da página.
// A rota recebe a base de publicação para os links saírem iguais aos do BrowserRouter: na
// hidratação o React não corrige atributos diferentes, então um href errado ficaria na página.
export const renderRoute = async (path: string) => {
  const base = import.meta.env.BASE_URL;
  const { prelude } = await prerender(
    <StaticRouter basename={base} location={`${base}${path.slice(1)}`}>
      <AppRoutes />
    </StaticRouter>,
  );
  return new Response(prelude).text();
};

export const prerenderRoutes = seoService.prerenderRoutes;
export const notFoundRoute = seoService.notFound;
export const headTags = seoService.headTags;
export const jsonLdText = seoService.jsonLdText;
export const crawlerFiles = crawlerFilesService.files;
