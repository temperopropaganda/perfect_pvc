import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

// O CSS global vem antes do App para que a ordem das camadas do Tailwind
// (theme, base, components, utilities) seja declarada antes do CSS dos componentes.
import "@src/index.css";
import { App } from "@src/App";
import { analyticsService } from "@src/application/services/analytics-service";
import { createGtmAnalyticsGateway } from "@src/infrastructure/gtm-analytics-gateway";

analyticsService.use(createGtmAnalyticsGateway());

const container = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Rota atual sem a base de publicação e sem barra no fim, no formato de data-route.
const currentRoute = () => {
  const base = import.meta.env.BASE_URL;
  const path = window.location.pathname;
  const route = path.startsWith(base) ? `/${path.slice(base.length)}` : path;
  return route.replace(/\/+$/, "") || "/";
};

// O build grava o HTML de cada rota (scripts/prerender.ts) e marca qual é em data-route; a 404 vem
// marcada com "*" e serve para qualquer endereço sem página. Se o servidor entregou o HTML de outra
// rota (o preview do Vite cai sempre no index.html), a página é montada do zero em vez de hidratada.
const prerendered = container.dataset["route"];
if (prerendered === "*" || prerendered === currentRoute()) {
  hydrateRoot(container, app);
} else {
  container.replaceChildren();
  createRoot(container).render(app);
}
