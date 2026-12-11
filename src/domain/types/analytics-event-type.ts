// Eventos de medição do site, no formato que o GTM recebe pelo dataLayer. Os nomes seguem os
// eventos recomendados do GA4 quando existe um (generate_lead); os demais são próprios da Perfect.
// Nenhum evento leva dado pessoal (nome, e-mail, telefone): só o tipo de contato e o contexto.
export type LeadFormType = "orcamento" | "revendedor" | "arquiteto";

export type WhatsappContextType =
  "geral" | "produto" | "showroom" | "arquiteto" | "construtora" | "revendedor";

export type AnalyticsEventType =
  | {
      event: "generate_lead";
      form_type: LeadFormType;
      lead_profile?: string;
      product?: string;
      wants_kit?: boolean;
    }
  | { event: "quote_open"; origin: string; product?: string }
  | { event: "contact_whatsapp"; context: WhatsappContextType }
  | { event: "contact_dealer"; method: "telefone" | "email" | "instagram"; dealer: string }
  | { event: "click_catalog" }
  | { event: "click_directions" };

export type ConsentChoiceType = "granted" | "denied";

// Implementado na infraestrutura (GTM). A aplicação só conhece esta interface.
export type AnalyticsGatewayType = {
  push: (event: AnalyticsEventType & { page_path: string }) => void;
  // Escolha de cookies já feita pela pessoa, ou undefined se ela ainda não respondeu.
  savedConsent: () => ConsentChoiceType | undefined;
  setConsent: (choice: ConsentChoiceType) => void;
  // Falso quando o site roda sem contêiner do GTM configurado (o banner de cookies não aparece).
  enabled: boolean;
};
