import { leadSubmissionService } from "@src/application/services/lead-submission-service";
import { productsService } from "@src/application/services/products-service";
import type { QUOTE_PROFILES, QUOTE_STAGES } from "@src/domain/rules/quote-request-schema";
import type { FormFieldType } from "@src/domain/types/form-section-type";
import type { LeadReceiptType } from "@src/domain/types/lead-receipt-type";
import type { QuoteRequestDraftType, QuoteRequestType } from "@src/domain/types/quote-request-type";

type QuoteField = keyof QuoteRequestDraftType & string;

type Labels<T extends readonly string[]> = Record<T[number], string>;

const PROFILE_LABELS: Labels<typeof QUOTE_PROFILES> = {
  "cliente-final": "Estou construindo ou reformando",
  arquiteto: "Sou arquiteto(a) ou designer",
  construtora: "Construtora ou incorporadora",
  outro: "Outro",
};

const STAGE_LABELS: Labels<typeof QUOTE_STAGES> = {
  projeto: "Em projeto",
  obra: "Obra em andamento",
  reforma: "Reforma",
};

const toOptions = <T extends string>(labels: Record<T, string>) =>
  Object.entries<string>(labels).map(([value, label]) => ({ value, label }));

const FIELDS: FormFieldType<QuoteField>[] = [
  { kind: "text", name: "name", label: "Nome", required: true, autoComplete: "name" },
  { kind: "email", name: "email", label: "E-mail", required: true, autoComplete: "email" },
  {
    kind: "tel",
    name: "whatsapp",
    label: "WhatsApp com DDD",
    required: true,
    autoComplete: "tel-national",
    placeholder: "(00) 00000-0000",
  },
  {
    kind: "text",
    name: "location",
    label: "Cidade/UF da obra",
    required: true,
    placeholder: "Ex.: Joaçaba/SC",
  },
  {
    kind: "select",
    name: "profile",
    label: "Você é",
    required: true,
    placeholder: "Selecione uma opção",
    options: toOptions(PROFILE_LABELS),
    wide: true,
  },
  {
    kind: "select",
    name: "product",
    label: "Produto de interesse",
    required: false,
    placeholder: "Ainda não sei",
    options: [
      { value: "", label: "Ainda não sei" },
      ...productsService.list().map((product) => ({ value: product.name, label: product.name })),
    ],
  },
  {
    kind: "select",
    name: "stage",
    label: "Etapa da obra",
    required: false,
    placeholder: "Selecione uma opção",
    options: toOptions(STAGE_LABELS),
  },
  {
    kind: "textarea",
    name: "message",
    label: "Conte sobre o projeto",
    required: false,
    placeholder: "Quantidade de aberturas, medidas aproximadas, prazo…",
    wide: true,
  },
];

export const quoteRequestService = {
  fields: () => FIELDS,

  submit: (request: QuoteRequestType): Promise<LeadReceiptType> =>
    leadSubmissionService.simulate("ORC", request),
};
