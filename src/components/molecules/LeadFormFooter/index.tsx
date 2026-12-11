import { LoaderCircle } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";

import { cn } from "@src/lib/utils";

type LeadFormFooterProps = {
  consentText: string;
  submitLabel: string;
  failed: boolean;
};

// Aceite da LGPD, botão de envio e resumo dos erros dos formulários de contato. Precisa estar
// dentro de um FormProvider com um campo booleano "consent".
export const LeadFormFooter = ({ consentText, submitLabel, failed }: LeadFormFooterProps) => {
  const { register, formState } = useFormContext();
  const consented = useWatch({ name: "consent" }) === true;
  const canSubmit = consented && !formState.isSubmitting;
  const errorCount =
    formState.submitCount > 0
      ? Object.keys(formState.errors).filter((name) => name !== "consent").length
      : 0;

  return (
    <div className="flex flex-col gap-6">
      <label className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
        <input
          type="checkbox"
          className="mt-0.5 size-4 shrink-0 accent-primary"
          aria-required="true"
          {...register("consent")}
        />
        <span>
          {consentText}
          <span aria-hidden="true" className="ml-1 text-destructive">
            *
          </span>
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <button
          type="submit"
          disabled={!canSubmit}
          className={cn(
            "inline-flex h-13 items-center justify-center gap-2.5 rounded-btn px-7 text-[15px] font-medium transition-[transform,background-color,color] duration-500 ease-glide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            canSubmit &&
              "bg-primary text-primary-foreground hover:bg-primary/88 active:scale-[0.97]",
            !consented && "cursor-not-allowed bg-muted text-muted-foreground",
            formState.isSubmitting && "cursor-wait bg-primary text-primary-foreground opacity-70",
          )}
        >
          {formState.isSubmitting && (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          )}
          {formState.isSubmitting ? "Enviando…" : submitLabel}
        </button>
        <p aria-live="polite" className="text-sm text-destructive empty:hidden">
          {errorCount === 1 && "Falta 1 campo obrigatório, destacado em vermelho."}
          {errorCount > 1 && `Faltam ${errorCount} campos obrigatórios, destacados em vermelho.`}
          {failed && "Não foi possível enviar agora. Tente de novo em instantes."}
        </p>
      </div>
    </div>
  );
};
