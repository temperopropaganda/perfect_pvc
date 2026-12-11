import { z } from "zod";

import { isValidBrazilianPhone } from "@src/domain/rules/br-document-rule";

// Regras de campo comuns aos formulários de contato (orçamento e Espaço do Arquiteto).
export const REQUIRED = "Campo obrigatório.";
export const CHOOSE = "Selecione uma opção.";

export const requiredText = (min = 2) => z.string({ error: REQUIRED }).trim().min(min, REQUIRED);

export const optionalText = () => z.string().trim().optional();

export const emailField = () => z.email({ error: "Informe um e-mail válido." });

export const phoneField = () =>
  z
    .string({ error: REQUIRED })
    .refine(isValidBrazilianPhone, "Informe o número com DDD, ex.: (49) 99999-9999.");

export const choiceField = <T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values, { error: CHOOSE });

// Select opcional: sem escolha, o campo chega vazio.
export const optionalChoiceField = <T extends readonly [string, ...string[]]>(values: T) =>
  z.union([z.enum(values), z.literal("")]).optional();

export const consentField = () =>
  z.literal(true, { error: "É preciso autorizar o contato para enviar." });
