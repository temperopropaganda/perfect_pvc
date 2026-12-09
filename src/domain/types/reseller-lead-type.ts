import type { z } from "zod";

import type { resellerLeadSchema } from "@src/domain/rules/reseller-lead-schema";

// O que o formulário guarda enquanto a pessoa preenche (campos ainda vazios ou inválidos).
export type ResellerLeadDraftType = z.input<typeof resellerLeadSchema>;

// Cadastro validado, pronto para envio.
export type ResellerLeadType = z.output<typeof resellerLeadSchema>;

export type ResellerLeadReceiptType = {
  protocol: string;
  receivedAt: string;
};
