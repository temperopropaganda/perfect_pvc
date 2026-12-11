import { useEffect } from "react";

import { analyticsService } from "@src/application/services/analytics-service";
import { SITE } from "@src/lib/site-config";

const dealerMethod = (url: URL): "telefone" | "email" | "instagram" | undefined => {
  if (url.hostname.endsWith("instagram.com")) return "instagram";
  if (url.protocol === "tel:") return "telefone";
  if (url.protocol === "mailto:") return "email";
  return undefined;
};

// Mede os cliques em links de contato do site inteiro (WhatsApp, catálogo, rota até a fábrica e
// contatos dos revendedores) sem que cada componente precise saber da medição. Os contatos de
// revendedor são reconhecidos pelo data-dealer do card em DealerDirectory.
export const useOutboundTracking = () => {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;

      const url = new URL(link.href, window.location.href);
      const dealer = link.closest<HTMLElement>("[data-dealer]")?.dataset["dealer"];
      const method = dealer ? dealerMethod(url) : undefined;

      if (dealer && method) {
        analyticsService.track({ event: "contact_dealer", method, dealer });
      } else if (url.hostname === "wa.me") {
        analyticsService.track({
          event: "contact_whatsapp",
          context: analyticsService.whatsappContext(url),
        });
      } else if (link.href === SITE.catalogUrl) {
        analyticsService.track({ event: "click_catalog" });
      } else if (link.href === SITE.mapsUrl) {
        analyticsService.track({ event: "click_directions" });
      }
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
};
