import type { LeadReceiptType } from "@src/domain/types/lead-receipt-type";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const protocolFor = (prefix: string, date: Date) => {
  const day = date.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${day}-${suffix}`;
};

export const leadSubmissionService = {
  // Envio simulado: no protótipo os dados não saem do navegador. A integração com o CRM ou o
  // e-mail da Perfect substitui este corpo na versão de produção.
  simulate: async (prefix: string, payload: unknown): Promise<LeadReceiptType> => {
    await wait(900);
    const now = new Date();
    if (import.meta.env.DEV) console.info(`[lead ${prefix}] envio simulado`, payload);
    return { protocol: protocolFor(prefix, now), receivedAt: now.toISOString() };
  },
};
