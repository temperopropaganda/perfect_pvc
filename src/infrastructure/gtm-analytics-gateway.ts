import type {
  AnalyticsGatewayType,
  ConsentChoiceType,
} from "@src/domain/types/analytics-event-type";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const CONSENT_KEY = "perfect-consent";
const CONTAINER_ID = import.meta.env.VITE_GTM_ID;

// O Consent Mode exige que os comandos entrem no dataLayer como o objeto `arguments` (é o que o
// snippet oficial do gtag faz), por isso aqui é function e não arrow function.
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- a assinatura documenta os argumentos
const gtag = function (..._command: unknown[]) {
  window.dataLayer = window.dataLayer ?? [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
};

const consentState = (choice: ConsentChoiceType) => ({
  ad_storage: choice,
  ad_user_data: choice,
  ad_personalization: choice,
  analytics_storage: choice,
});

const readConsent = (): ConsentChoiceType | undefined => {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : undefined;
  } catch {
    return undefined;
  }
};

const loadContainer = (id: string) => {
  // LGPD: tudo começa negado até a pessoa aceitar no banner. As tags do Google funcionam em modo
  // sem cookies e as da Meta esperam o consentimento (configurado no GTM).
  gtag("consent", "default", { ...consentState("denied"), wait_for_update: 500 });
  const saved = readConsent();
  if (saved) gtag("consent", "update", consentState(saved));

  window.dataLayer?.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
};

export const createGtmAnalyticsGateway = (): AnalyticsGatewayType => {
  if (CONTAINER_ID) loadContainer(CONTAINER_ID);

  return {
    enabled: Boolean(CONTAINER_ID),
    push: (event) => {
      window.dataLayer = window.dataLayer ?? [];
      window.dataLayer.push(event);
      if (import.meta.env.DEV) console.info("[analytics]", event);
    },
    savedConsent: readConsent,
    setConsent: (choice) => {
      try {
        window.localStorage.setItem(CONSENT_KEY, choice);
      } catch {
        // Navegação privada sem storage: a escolha vale só para esta visita.
      }
      gtag("consent", "update", consentState(choice));
      // As tags que dependem de consentimento (Pixel da Meta) ficam bloqueadas até aqui e não
      // disparam sozinhas depois; este evento é o acionador delas no GTM.
      window.dataLayer?.push({ event: `consent_${choice}` });
    },
  };
};
