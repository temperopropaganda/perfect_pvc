import { Check } from "lucide-react";
import { useEffect, useRef, type FormEvent } from "react";
import { useFormContext } from "react-hook-form";

import { PillButton } from "@src/components/atoms/PillButton";
import { RevealText } from "@src/components/atoms/RevealText";
import { FormFieldControl, type FieldConfig } from "@src/components/molecules/FormFieldControl";
import { LeadFormFooter } from "@src/components/molecules/LeadFormFooter";

export const ARCHITECT_SIGNUP_ID = "espaco-do-arquiteto";

const BENEFITS = [
  "Kit de amostras entregue no escritório",
  "Suporte da engenharia na especificação",
  "Visita ao showroom com a nossa equipe",
];

type ArchitectSignupSectionProps = {
  fields: FieldConfig[];
  onSubmit: (event?: FormEvent<HTMLFormElement>) => Promise<void>;
  receipt?: { protocol: string } | undefined;
  failed: boolean;
  onRestart: () => void;
  contactUrl: string;
};

// Cadastro no Espaço do Arquiteto, na página /arquitetos. Precisa estar dentro de um FormProvider.
export const ArchitectSignupSection = ({
  fields,
  onSubmit,
  receipt,
  failed,
  onRestart,
  contactUrl,
}: ArchitectSignupSectionProps) => {
  const { register } = useFormContext();
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!receipt) return;
    statusRef.current?.focus({ preventScroll: true });
  }, [receipt]);

  return (
    <section
      id={ARCHITECT_SIGNUP_ID}
      aria-labelledby="espaco-do-arquiteto-titulo"
      data-nav="dark"
      className="dark scroll-mt-24 overflow-hidden bg-background py-(--spacing-section) text-foreground"
    >
      <div className="site-container grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="flex flex-col gap-8 md:col-span-5">
          <span className="text-label text-graphite-300">Espaço do Arquiteto</span>
          <div id="espaco-do-arquiteto-titulo">
            <RevealText
              as="h2"
              text="Cadastre seu escritório *no Espaço do Arquiteto.*"
              className="text-title text-[clamp(2rem,3.6vw,3.5rem)] text-white"
              emphasisClassName="text-gold-300"
            />
          </div>
          <p className="max-w-[40ch] text-[17px] leading-relaxed text-graphite-300">
            Um canal direto com a Perfect para especificar esquadrias com segurança. Depois do
            cadastro, nossa equipe entra em contato para liberar o seu acesso.
          </p>
          <ul className="flex flex-col border-t border-white/15">
            {BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className="flex items-center gap-3 border-b border-white/15 py-3.5 text-[15px] text-white"
              >
                <Check aria-hidden="true" className="size-4 shrink-0 text-gold-300" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-6 md:col-start-7 md:self-center">
          {receipt ? (
            <div
              ref={statusRef}
              role="status"
              tabIndex={-1}
              className="flex flex-col items-start gap-6 rounded-3xl border border-white/15 p-8 outline-none md:p-10"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-gold-300 text-graphite-950">
                <Check aria-hidden="true" className="size-6" />
              </span>
              <p className="font-display text-3xl tracking-tight text-white">Cadastro recebido.</p>
              <p className="max-w-[44ch] leading-relaxed text-graphite-300">
                Nossa equipe vai conferir os seus dados e entrar em contato para liberar o acesso ao
                Espaço do Arquiteto.
              </p>
              <p className="text-sm text-graphite-400">
                Protocolo{" "}
                <span className="font-medium tabular-nums text-white">{receipt.protocol}</span>
              </p>
              <div className="flex flex-wrap gap-3">
                <PillButton href={contactUrl} variant="light" size="lg" icon="external">
                  Falar com a engenharia
                </PillButton>
                <PillButton onClick={onRestart} variant="outline-light" size="lg" icon="none">
                  Novo cadastro
                </PillButton>
              </div>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={(event) => void onSubmit(event)}
              className="flex flex-col gap-8"
            >
              <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
                {fields.map((field) => (
                  <FormFieldControl key={field.name} field={field} />
                ))}
              </div>
              <label className="flex gap-3 text-[15px] leading-relaxed text-white">
                <input
                  type="checkbox"
                  className="mt-1 size-4 shrink-0 accent-primary"
                  {...register("wantsKit")}
                />
                Quero receber o kit de amostras Perfect no meu escritório.
              </label>
              <LeadFormFooter
                consentText="De acordo com a Lei Geral de Proteção de Dados, concordo em fornecer os dados acima para que a Perfect avalie meu cadastro no Espaço do Arquiteto e entre em contato comigo."
                submitLabel="Cadastrar no Espaço do Arquiteto"
                failed={failed}
              />
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
