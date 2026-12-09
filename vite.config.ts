import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Subpasta onde o site é publicado (dev.temperopropaganda.com.br/perfect-pvc/). O dev roda na
// raiz; build e preview usam a subpasta. Ao mudar, atualizar o RewriteBase e o ErrorDocument de
// public/.htaccess.
const BASE = "/perfect-pvc/";

export default defineConfig(({ command, isPreview, isSsrBuild }) => ({
  base: command === "build" || isPreview ? BASE : "/",
  plugins: [react(), tailwindcss()],
  // O build de servidor só serve para gerar o HTML das rotas (scripts/prerender.ts); as imagens
  // de public/ já vão para dist/ no build do navegador.
  build: { copyPublicDir: !isSsrBuild },
  resolve: {
    alias: {
      "@src": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
}));
