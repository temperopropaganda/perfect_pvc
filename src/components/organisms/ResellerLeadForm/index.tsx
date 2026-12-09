import { Check, LoaderCircle } from "lucide-react";
import { useEffect, useRef, type FormEvent } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { PillButton } from "@src/components/atoms/PillButton";
import { RevealText } from "@src/components/atoms/RevealText";
import { cn } from "@src/lib/utils";
import {
  FormFieldControl,
  type DynamicOptions,
  type FieldConfig,
} from "@src/components/molecules/FormFieldControl";

type FormSection = {
  id: string;
  title: string;
  description?: string;
  fields: FieldConfig[];
};

type ResellerLeadFormProps = {
  sections: FormSection[];
  dynamicOptions?: Record<string, DynamicOptions>;
  onSubmit: (event?: FormEvent<HTMLFormElement>) => Promise<void>;
  receipt?: { protocol: string } | undefined;
  failed: boolean;
  onRestart: () => void;
  contactUrl: string;
};

// Precisa estar dentro de um FormProvider do react-hook-form (a página monta o formulário).
export const ResellerLeadForm = ({
  sections,
  dynamicOptions = {},
  onSubmit,
  receipt,
  failed,
  onRestart,
  contactUrl,
}: ResellerLeadFormProps) => {
  const { register, formState } = useFormContext();
  const statusRef = useRef<HTMLDivElement>(null);
  // O envio só fica liberado depois do aceite da LGPD; os demais campos são conferidos no envio.
  const consented = useWatch({ name: "consent" }) === true;
  const canSubmit = consented && !formState.isSubmitting;
  const errorCount =
    formState.submitCount > 0
      ? Object.keys(formState.errors).filter((name) => name !== "consent").length
      : 0;

  useEffect(() => {
    if (!receipt) return;
    statusRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    statusRef.current?.focus({ preventScroll: true });
  }, [receipt]);

  return (
    <section
      id="cadastro"
      aria-labelledby="cadastro-titulo"
      className="bg-background pb-(--spacing-section) pt-36 text-foreground md:pt-48"
    >
      <div className="site-container grid gap-14 md:grid-cols-12 md:gap-8">
        <aside className="flex flex-col gap-8 md:col-span-4 md:self-start md:sticky md:top-32">
          <span className="text-label text-graphite-500">Seja um revendedor</span>
          <div id="cadastro-titulo">
            <RevealText
              as="h1"
              text="Leve a Perfect *para a sua região.*"
              className="text-title text-[clamp(2rem,3.6vw,3.25rem)]"
              emphasisClassName="text-graphite-400"
            />
          </div>
          <p className="max-w-[38ch] text-[17px] leading-relaxed text-graphite-600">
            Conte sobre a sua empresa e a região em que você quer atuar. Nossa equipe comercial
            analisa as respostas e entra em contato. O preenchimento leva cerca de cinco minutos.
          </p>
        </aside>

        <div className="md:col-span-7 md:col-start-6">
          {receipt ? (
            <div
              ref={statusRef}
              role="status"
              tabIndex={-1}
              className="flex flex-col items-start gap-6 rounded-3xl border border-border bg-card p-8 outline-none md:p-12"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check aria-hidden="true" className="size-6" />
              </span>
              <p className="font-display text-3xl tracking-tight">Cadastro recebido.</p>
              <p className="max-w-[48ch] leading-relaxed text-graphite-600">
                Nossa equipe comercial vai analisar suas respostas e entrar em contato pelo WhatsApp
                ou pelo e-mail informados.
              </p>
              <p className="text-sm text-graphite-500">
                Protocolo{" "}
                <span className="font-medium tabular-nums text-foreground">{receipt.protocol}</span>
              </p>
              <div className="flex flex-wrap gap-3">
                <PillButton href={contactUrl} variant="primary" size="lg" icon="external">
                  Falar com a equipe
                </PillButton>
                <PillButton onClick={onRestart} variant="outline" size="lg" icon="none">
                  Enviar outro cadastro
                </PillButton>
              </div>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={(event) => void onSubmit(event)}
              className="flex flex-col gap-16"
            >
              <p className="-mb-8 text-sm text-graphite-500">
                Campos marcados com <span className="text-destructive">*</span> são obrigatórios.
              </p>
              {sections.map((section) => (
                <fieldset
                  key={section.id}
                  className="flex flex-col gap-8 border-t border-border pt-8"
                >
                  <legend className="float-left w-full font-display text-2xl tracking-tight">
                    {section.title}
                  </legend>
                  {section.description && (
                    <p className="text-graphite-600">{section.description}</p>
                  )}
                  <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
                    {section.fields.map((field) => (
                      <FormFieldControl
                        key={field.name}
                        field={field}
                        dynamic={dynamicOptions[field.name]}
                      />
                    ))}
                  </div>
                </fieldset>
              ))}

              <div className="flex flex-col gap-6 border-t border-border pt-8">
                <label className="flex gap-3 text-sm leading-relaxed text-graphite-600">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 shrink-0 accent-primary"
                    aria-required="true"
                    {...register("consent")}
                  />
                  <span>
                    De acordo com a Lei Geral de Proteção de Dados, concordo em fornecer os dados
                    acima para que a Perfect avalie meu interesse em revender seus produtos e entre
                    em contato comigo.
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
                      !consented && "cursor-not-allowed bg-graphite-200 text-graphite-500",
                      formState.isSubmitting &&
                        "cursor-wait bg-primary text-primary-foreground opacity-70",
                    )}
                  >
                    {formState.isSubmitting && (
                      <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                    )}
                    {formState.isSubmitting ? "Enviando…" : "Enviar cadastro"}
                  </button>
                  <p aria-live="polite" className="text-sm text-destructive empty:hidden">
                    {errorCount === 1 && "Falta 1 campo obrigatório, destacado em vermelho."}
                    {errorCount > 1 &&
                      `Faltam ${errorCount} campos obrigatórios, destacados em vermelho.`}
                    {failed && "Não foi possível enviar agora. Tente de novo em instantes."}
                  </p>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
