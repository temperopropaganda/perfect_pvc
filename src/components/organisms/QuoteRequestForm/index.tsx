import { Check } from "lucide-react";
import type { FormEvent } from "react";

import { PillButton } from "@src/components/atoms/PillButton";
import { FormFieldControl, type FieldConfig } from "@src/components/molecules/FormFieldControl";
import { LeadFormFooter } from "@src/components/molecules/LeadFormFooter";

type QuoteRequestFormProps = {
  fields: FieldConfig[];
  onSubmit: (event?: FormEvent<HTMLFormElement>) => Promise<void>;
  receipt?: { protocol: string } | undefined;
  failed: boolean;
  onRestart: () => void;
  onClose: () => void;
};

// Conteúdo do modal "Solicitar orçamento". Precisa estar dentro de um FormProvider.
export const QuoteRequestForm = ({
  fields,
  onSubmit,
  receipt,
  failed,
  onRestart,
  onClose,
}: QuoteRequestFormProps) => {
  if (receipt) {
    return (
      <div role="status" className="flex flex-col items-start gap-6 py-4">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check aria-hidden="true" className="size-6" />
        </span>
        <p className="font-display text-3xl tracking-tight">Pedido recebido.</p>
        <p className="max-w-[44ch] leading-relaxed text-muted-foreground">
          Nossa equipe vai estudar o seu projeto e entrar em contato pelo WhatsApp ou pelo e-mail
          informados.
        </p>
        <p className="text-sm text-muted-foreground">
          Protocolo{" "}
          <span className="font-medium tabular-nums text-foreground">{receipt.protocol}</span>
        </p>
        <div className="flex flex-wrap gap-3">
          <PillButton onClick={onClose} size="lg" icon="none">
            Voltar ao site
          </PillButton>
          <PillButton onClick={onRestart} variant="outline" size="lg" icon="none">
            Enviar outro pedido
          </PillButton>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-8">
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        {fields.map((field) => (
          <FormFieldControl key={field.name} field={field} />
        ))}
      </div>
      <LeadFormFooter
        consentText="De acordo com a Lei Geral de Proteção de Dados, concordo em fornecer os dados acima para que a Perfect prepare o orçamento e entre em contato comigo."
        submitLabel="Solicitar orçamento"
        failed={failed}
      />
    </form>
  );
};
