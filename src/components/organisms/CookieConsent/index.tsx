import { PillButton } from "@src/components/atoms/PillButton";

type CookieConsentProps = {
  onAccept: () => void;
  onReject: () => void;
};

// Aviso de cookies (LGPD). Só aparece quando o GTM está configurado e a pessoa ainda não escolheu.
export const CookieConsent = ({ onAccept, onReject }: CookieConsentProps) => (
  <div
    role="region"
    aria-label="Aviso de cookies"
    className="glass-strong fixed inset-x-4 bottom-4 z-40 flex flex-col gap-5 rounded-3xl p-6 text-foreground md:left-auto md:max-w-md"
  >
    <p className="text-sm leading-relaxed">
      Usamos cookies para medir as visitas e melhorar os anúncios da Perfect. Você pode aceitar ou
      seguir só com os essenciais.
    </p>
    <div className="flex flex-wrap gap-3">
      <PillButton onClick={onAccept} icon="none">
        Aceitar cookies
      </PillButton>
      <PillButton onClick={onReject} variant="outline" icon="none">
        Só os essenciais
      </PillButton>
    </div>
  </div>
);
