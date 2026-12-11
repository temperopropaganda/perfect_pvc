import { z } from "zod";

import {
  choiceField,
  consentField,
  emailField,
  optionalChoiceField,
  optionalText,
  phoneField,
  requiredText,
} from "@src/domain/rules/contact-fields-rule";

// Pedido de orçamento: um formulário só para cliente final, arquiteto e construtora. O perfil
// separa os leads no CRM e na medição; os textos de cada opção ficam em quote-request-service.ts.
export const QUOTE_PROFILES = ["cliente-final", "arquiteto", "construtora", "outro"] as const;

export const QUOTE_STAGES = ["projeto", "obra", "reforma"] as const;

export const quoteRequestSchema = z.object({
  name: requiredText(),
  email: emailField(),
  whatsapp: phoneField(),
  profile: choiceField(QUOTE_PROFILES),
  location: requiredText(),
  product: optionalText(),
  stage: optionalChoiceField(QUOTE_STAGES),
  message: optionalText(),
  consent: consentField(),
});
