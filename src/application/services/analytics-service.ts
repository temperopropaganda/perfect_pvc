import type {
  AnalyticsEventType,
  AnalyticsGatewayType,
  ConsentChoiceType,
  WhatsappContextType,
} from "@src/domain/types/analytics-event-type";

const NOOP_GATEWAY: AnalyticsGatewayType = {
  push: () => undefined,
  savedConsent: () => undefined,
  setConsent: () => undefined,
  enabled: false,
};

// O App registra o gateway do GTM na inicialização; até lá (e no prerender) os eventos são ignorados.
let gateway = NOOP_GATEWAY;

// As mensagens prontas do WhatsApp (whatsappWith) dizem de onde veio o clique.
const WHATSAPP_CONTEXTS: [RegExp, WhatsappContextType][] = [
  [/showroom/i, "showroom"],
  [/arquitet/i, "arquiteto"],
  [/construtora/i, "construtora"],
  [/revender/i, "revendedor"],
  [/produto/i, "produto"],
];

const pagePath = () => (typeof window === "undefined" ? "/" : window.location.pathname);

// O GTM guarda o último valor de cada chave do dataLayer: sem zerar as que o evento não usa, um
// lead de arquiteto herdaria o lead_profile do pedido de orçamento anterior.
const EVENT_PARAMS = [
  "form_type",
  "lead_profile",
  "product",
  "wants_kit",
  "origin",
  "context",
  "method",
  "dealer",
] as const;

const CLEARED_PARAMS = Object.fromEntries(EVENT_PARAMS.map((key) => [key, undefined]));

export const analyticsService = {
  use: (next: AnalyticsGatewayType) => {
    gateway = next;
  },

  track: (event: AnalyticsEventType) =>
    gateway.push({ ...CLEARED_PARAMS, ...event, page_path: pagePath() }),

  consentPending: () => gateway.enabled && gateway.savedConsent() === undefined,

  setConsent: (choice: ConsentChoiceType) => gateway.setConsent(choice),

  whatsappContext: (url: URL): WhatsappContextType => {
    const text = url.searchParams.get("text") ?? "";
    return WHATSAPP_CONTEXTS.find(([pattern]) => pattern.test(text))?.[1] ?? "geral";
  },
};
