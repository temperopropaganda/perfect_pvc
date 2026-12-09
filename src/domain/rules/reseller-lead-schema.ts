import { z } from "zod";

import { isValidBrazilianPhone, isValidCnpj } from "@src/domain/rules/br-document-rule";

// Respostas fechadas do formulário de prospecção de revendedores (roteiro enviado pela Perfect em
// 2026-11). Os valores vão para o CRM; os textos de cada opção ficam em reseller-lead-service.ts.
export const BR_STATES = [
  "AC",
  "AL",
  "AM",
  "AP",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MG",
  "MS",
  "MT",
  "PA",
  "PB",
  "PE",
  "PI",
  "PR",
  "RJ",
  "RN",
  "RO",
  "RR",
  "RS",
  "SC",
  "SE",
  "SP",
  "TO",
] as const;

export const COMPANY_STATUS = ["constituida", "nao-constituida"] as const;

export const SEGMENT_EXPERIENCE = [
  "pvc",
  "aluminio",
  "outros-materiais",
  "diversos",
  "construcao-civil",
  "ingressar",
] as const;

export const CURRENT_SEGMENT = [
  "comercio-esquadrias",
  "industria-esquadrias",
  "vidracaria",
  "materiais-construcao",
  "arquitetura-engenharia",
  "construcao-incorporacao",
  "representacao-comercial",
  "outros",
  "sem-empresa",
] as const;

export const MARKET_TIME = [
  "menos-1-ano",
  "1-3-anos",
  "3-5-anos",
  "5-10-anos",
  "mais-10-anos",
  "iniciando",
] as const;

export const BRAND_KNOWLEDGE = [
  "ambos-trabalhou",
  "ambos-nunca-trabalhou",
  "so-perfect",
  "so-kommerling",
  "nao-conhece",
] as const;

export const STOREFRONT = [
  "loja-com-showroom",
  "loja-sem-showroom",
  "em-estruturacao",
  "pretende-investir",
  "nao-possui",
] as const;

export const TEAM_STATUS = [
  "propria",
  "terceirizada",
  "pretende-estruturar",
  "nao-possui",
] as const;

export const AUDIENCE = [
  "residencial-medio",
  "residencial-alto",
  "arquitetos-engenheiros",
  "construtoras-incorporadoras",
  "comercial-corporativo",
  "outros",
] as const;

export const START_TIMELINE = [
  "imediato",
  "ate-3-meses",
  "3-6-meses",
  "6-12-meses",
  "avaliando",
] as const;

const REQUIRED = "Campo obrigatório.";
const CHOOSE = "Selecione uma opção.";

const choice = <T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values, { error: CHOOSE });

const requiredText = (min = 2) => z.string({ error: REQUIRED }).trim().min(min, REQUIRED);

const baseSchema = z.object({
  contactName: requiredText(),
  role: z.string().trim().optional(),
  email: z.email({ error: "Informe um e-mail válido." }),
  whatsapp: z
    .string({ error: REQUIRED })
    .refine(isValidBrazilianPhone, "Informe o número com DDD, ex.: (49) 99999-9999."),
  website: z.string().trim().optional(),
  state: choice(BR_STATES),
  city: requiredText(1),
  region: requiredText(),
  segmentExperience: choice(SEGMENT_EXPERIENCE),
  currentSegment: choice(CURRENT_SEGMENT),
  marketTime: choice(MARKET_TIME),
  brandKnowledge: choice(BRAND_KNOWLEDGE),
  storefront: choice(STOREFRONT),
  salesTeam: choice(TEAM_STATUS),
  installationTeam: choice(TEAM_STATUS),
  audience: choice(AUDIENCE),
  startTimeline: choice(START_TIMELINE),
  message: z.string().trim().optional(),
  consent: z.literal(true, { error: "É preciso autorizar o contato para enviar." }),
});

// Nome da empresa e CNPJ só são obrigatórios quando a empresa já está constituída.
const companySchema = z.discriminatedUnion(
  "companyStatus",
  [
    z.object({
      companyStatus: z.literal("constituida"),
      companyName: requiredText(),
      cnpj: z.string({ error: REQUIRED }).refine(isValidCnpj, "Informe um CNPJ válido."),
    }),
    z.object({
      companyStatus: z.literal("nao-constituida"),
      companyName: z.string().optional(),
      cnpj: z.string().optional(),
    }),
  ],
  { error: CHOOSE },
);

export const resellerLeadSchema = z.intersection(companySchema, baseSchema);
