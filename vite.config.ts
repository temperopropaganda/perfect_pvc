import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// Subpasta onde o site é publicado (dev.temperopropaganda.com.br/perfect-pvc/). O dev roda na
// raiz; build e preview usam a subpasta. Ao mudar, atualizar o RewriteBase de public/.htaccess.
const BASE = "/perfect-pvc/";
const ORIGIN = "https://dev.temperopropaganda.com.br";

// WhatsApp, Facebook e LinkedIn só leem og:image com URL absoluta. No build, o caminho já com a
// subpasta ganha o domínio na frente.
const absoluteSocialImage = (): Plugin => ({
  name: "absolute-social-image",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler: (html) => html.replace(/(property="og:image" content=")(\/[^"]+)"/, `$1${ORIGIN}$2"`),
  },
});

export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? BASE : "/",
  plugins: [react(), tailwindcss(), absoluteSocialImage()],
  resolve: {
    alias: {
      "@src": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
}));
