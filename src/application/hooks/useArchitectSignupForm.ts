import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";

import { analyticsService } from "@src/application/services/analytics-service";
import { architectSignupService } from "@src/application/services/architect-signup-service";
import { architectSignupSchema } from "@src/domain/rules/architect-signup-schema";
import type {
  ArchitectSignupDraftType,
  ArchitectSignupType,
} from "@src/domain/types/architect-signup-type";
import type { LeadReceiptType } from "@src/domain/types/lead-receipt-type";

const DEFAULT_VALUES: Partial<ArchitectSignupDraftType> = {
  name: "",
  office: "",
  registry: "",
  email: "",
  whatsapp: "",
  location: "",
  wantsKit: true,
};

export const useArchitectSignupForm = () => {
  const form = useForm<ArchitectSignupDraftType, unknown, ArchitectSignupType>({
    resolver: zodResolver(architectSignupSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: false,
  });
  const [receipt, setReceipt] = useState<LeadReceiptType>();
  const [failed, setFailed] = useState(false);

  const fields = architectSignupService.fields();
  const fieldOrder = [...fields.map((field) => field.name), "consent" as const];

  const focusFirstError = (errors: FieldErrors<ArchitectSignupDraftType>) => {
    const first = fieldOrder.find((name) => name in errors);
    if (first) form.setFocus(first, { shouldSelect: false });
  };

  const onSubmit = form.handleSubmit(async (signup) => {
    setFailed(false);
    try {
      setReceipt(await architectSignupService.submit(signup));
      analyticsService.track({
        event: "generate_lead",
        form_type: "arquiteto",
        wants_kit: signup.wantsKit,
      });
    } catch {
      setFailed(true);
    }
  }, focusFirstError);

  const restart = () => {
    form.reset(DEFAULT_VALUES);
    setReceipt(undefined);
  };

  return { form, fields, onSubmit, receipt, failed, restart };
};
