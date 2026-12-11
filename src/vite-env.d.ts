/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_ORIGIN?: string;
  // Contêiner do Google Tag Manager (GTM-XXXXXXX). Sem ele, o site não carrega nenhuma tag.
  readonly VITE_GTM_ID?: string;
}
