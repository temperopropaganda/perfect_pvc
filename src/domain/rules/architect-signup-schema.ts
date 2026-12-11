import { z } from "zod";

import {
  consentField,
  emailField,
  optionalText,
  phoneField,
  requiredText,
} from "@src/domain/rules/contact-fields-rule";

// Cadastro no Espaço do Arquiteto. O registro profissional é opcional para não barrar estudantes e
// designers de interiores; a equipe confere o cadastro antes de liberar o acesso.
export const architectSignupSchema = z.object({
  name: requiredText(),
  office: optionalText(),
  registry: optionalText(),
  email: emailField(),
  whatsapp: phoneField(),
  location: requiredText(),
  wantsKit: z.boolean(),
  consent: consentField(),
});
