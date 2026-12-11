import { leadSubmissionService } from "@src/application/services/lead-submission-service";
import type {
  ArchitectSignupDraftType,
  ArchitectSignupType,
} from "@src/domain/types/architect-signup-type";
import type { FormFieldType } from "@src/domain/types/form-section-type";
import type { LeadReceiptType } from "@src/domain/types/lead-receipt-type";

type SignupField = keyof ArchitectSignupDraftType & string;

const FIELDS: FormFieldType<SignupField>[] = [
  { kind: "text", name: "name", label: "Nome", required: true, autoComplete: "name" },
  {
    kind: "text",
    name: "office",
    label: "Escritório",
    required: false,
    autoComplete: "organization",
  },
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
    name: "registry",
    label: "Registro CAU ou CREA",
    required: false,
  },
  {
    kind: "text",
    name: "location",
    label: "Cidade/UF",
    required: true,
    placeholder: "Ex.: Florianópolis/SC",
  },
];

export const architectSignupService = {
  fields: () => FIELDS,

  submit: (signup: ArchitectSignupType): Promise<LeadReceiptType> =>
    leadSubmissionService.simulate("ARQ", signup),
};
