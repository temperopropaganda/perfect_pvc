# Perfect PVC

Protótipo navegável do novo site da Perfect Esquadrias em PVC: home, produtos e cases.

## Comandos

```bash
npm install
npm run dev
npm run verify
npm run build
```

- `npm run dev`: servidor de desenvolvimento
- `npm run verify`: tipos, lint, formatação e build (tem que passar antes de commitar)
- `npm run build`: build de produção em `dist/`

## Páginas

- `/`: home (abertura, janela que abre no scroll, história da tecnologia, vitrine de sistemas,
  ambientes, credenciais, cases e parceria)
- `/produtos`: catálogo filtrável, configurador de cor e desempenho. O card abre o produto em modal
  sobre a lista, já com a URL `/produtos/<slug>`
- `/produtos/<slug>`: página própria de cada produto (link direto, compartilhamento, busca), com ficha
  técnica e outros sistemas
- 404: porta pivotante ilustrada que abre para uma parede (`PivotDoor`); qualquer URL sem página
- `/cases`: galeria com filtro e visualizador (`?case=slug`, setas do teclado navegam)

## SEO e GEO

- O `npm run build` gera o HTML pronto de cada rota (`scripts/prerender.ts`, a partir de
  `src/entry-server.tsx`): `produtos.html`, `blog/<slug>.html` etc. Buscadores e robôs de IA que não
  executam JavaScript leem o texto da página; no navegador, o React hidrata esse HTML.
- Título, descrição, canonical, Open Graph e JSON-LD (schema.org) de cada página vêm de
  `src/application/services/seo-service.ts` e são aplicados pelo hook `useSeo`. Página nova: criar a
  entrada lá e chamar `useSeo` na página.
- O build também grava `robots.txt`, `sitemap.xml` e `llms.txt`
  (`src/application/services/crawler-files-service.ts`).
- Só o endereço de produção é indexável. Sem `VITE_SITE_ORIGIN`, o build aponta para a homologação e
  sai com `noindex`. Para publicar em produção, ver `.env.example`.
- O `public/.htaccess` serve `/produtos` a partir de `produtos.html` e responde com status 404 (e o
  `404.html` gerado) para qualquer endereço sem página. Outro servidor precisa das mesmas regras.

## Design

Origem, decisões e pendências em [design/README.md](design/README.md).
