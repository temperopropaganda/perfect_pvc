import { Check } from "lucide-react";
import { useState, type FormEvent } from "react";

import { RevealText } from "@src/components/atoms/RevealText";

const INPUT_CLASS =
  "h-12 border-b border-white/30 bg-transparent text-base text-white outline-none transition-colors focus:border-white";
const LABEL_CLASS = "flex flex-col gap-2 text-sm text-graphite-300";

const FIELDS = [
  { name: "nome", label: "Nome", type: "text", autoComplete: "name" },
  { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
  { name: "whatsapp", label: "WhatsApp", type: "tel", autoComplete: "tel" },
  { name: "cidade", label: "Cidade/UF", type: "text", autoComplete: "address-level2" },
] as const;

type ArchitectSignupFormProps = {
  professions: { value: string; label: string }[];
};

// Cadastro gratuito do Espaço do Arquiteto. No protótipo o envio só confirma na tela: o
// back-end (cadastro, confirmação de e-mail e login) entra na versão de produção. O número de
// CAU/CREA fica registrado para a verificação manual do perfil profissional.
export const ArchitectSignupForm = ({ professions }: ArchitectSignupFormProps) => {
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <section
      id="cadastro"
      data-nav="dark"
      className="dark overflow-hidden bg-background py-(--spacing-section) text-foreground"
    >
      <div className="site-container grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6">
          <RevealText
            as="h2"
            text={"Cadastre-se no\n*Espaço do\nArquiteto*"}
            className="text-title text-[clamp(2.5rem,5vw,6rem)] text-white md:-mt-[0.1em]"
            emphasisClassName="text-gold-300"
          />
        </div>

        <div className="md:col-span-6 md:col-start-7">
          {sent ? (
            <div
              role="status"
              className="flex flex-col items-start gap-6 rounded-3xl border border-white/15 p-8 md:p-10"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-gold-300 text-graphite-950">
                <Check aria-hidden="true" className="size-6" />
              </span>
              <p className="font-display text-2xl text-white">Cadastro recebido.</p>
              <p className="text-graphite-300">
                Enviaremos uma mensagem ao seu e-mail para confirmar o cadastro e liberar o acesso.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-8">
              <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                {FIELDS.map((field) => (
                  <label key={field.name} className={LABEL_CLASS}>
                    {field.label}
                    <input
                      required
                      name={field.name}
                      type={field.type}
                      autoComplete={field.autoComplete}
                      className={INPUT_CLASS}
                    />
                  </label>
                ))}
                <label className={LABEL_CLASS}>
                  Profissão
                  <select
                    required
                    name="profissao"
                    defaultValue={professions[0]?.value}
                    className={`${INPUT_CLASS} [&>option]:text-graphite-950`}
                  >
                    {professions.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={LABEL_CLASS}>
                  Número do CAU ou CREA
                  <input required name="registro" autoComplete="off" className={INPUT_CLASS} />
                </label>
                <label className={`${LABEL_CLASS} sm:col-span-2`}>
                  Senha
                  <input
                    required
                    name="senha"
                    type="password"
                    minLength={8}
                    autoComplete="new-password"
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
              <div className="flex flex-col gap-4">
                <label className="flex gap-3 text-xs leading-relaxed text-graphite-400">
                  <input
                    required
                    type="checkbox"
                    name="lgpd"
                    className="mt-0.5 size-4 shrink-0 accent-white"
                  />
                  De acordo com a Lei Geral de Proteção de Dados, concordo em fornecer os dados
                  acima para a criação da minha conta e aceito a política de privacidade.
                </label>
                <label className="flex gap-3 text-xs leading-relaxed text-graphite-400">
                  <input
                    type="checkbox"
                    name="marketing"
                    className="mt-0.5 size-4 shrink-0 accent-white"
                  />
                  Quero receber novidades e contatos da Perfect por e-mail, WhatsApp ou telefone.
                </label>
              </div>
              <button
                type="submit"
                className="inline-flex h-13 items-center justify-center self-start rounded-btn bg-white px-7 text-[15px] font-medium text-graphite-950 transition-colors duration-500 ease-glide hover:bg-sky-50"
              >
                Criar conta
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
