import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";

import { analyticsService } from "@src/application/services/analytics-service";
import { quoteRequestService } from "@src/application/services/quote-request-service";
import { quoteRequestSchema } from "@src/domain/rules/quote-request-schema";
import type { LeadReceiptType } from "@src/domain/types/lead-receipt-type";
import type { QuoteRequestDraftType, QuoteRequestType } from "@src/domain/types/quote-request-type";
import type { QuoteRequestOrigin } from "@src/lib/quote-dialog";

const defaultsFor = (request: QuoteRequestOrigin): Partial<QuoteRequestDraftType> => ({
  name: "",
  email: "",
  whatsapp: "",
  location: "",
  product: request.product ?? "",
  stage: "",
  message: "",
});

export const useQuoteRequestForm = (request: QuoteRequestOrigin) => {
  const form = useForm<QuoteRequestDraftType, unknown, QuoteRequestType>({
    resolver: zodResolver(quoteRequestSchema),
    defaultValues: defaultsFor(request),
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: false,
  });
  const [receipt, setReceipt] = useState<LeadReceiptType>();
  const [failed, setFailed] = useState(false);

  const fields = quoteRequestService.fields();
  const fieldOrder = [...fields.map((field) => field.name), "consent" as const];

  const focusFirstError = (errors: FieldErrors<QuoteRequestDraftType>) => {
    const first = fieldOrder.find((name) => name in errors);
    if (first) form.setFocus(first, { shouldSelect: false });
  };

  const onSubmit = form.handleSubmit(async (quote) => {
    setFailed(false);
    try {
      setReceipt(await quoteRequestService.submit(quote));
      analyticsService.track({
        event: "generate_lead",
        form_type: "orcamento",
        lead_profile: quote.profile,
        ...(quote.product && { product: quote.product }),
      });
    } catch {
      setFailed(true);
    }
  }, focusFirstError);

  const restart = () => {
    form.reset(defaultsFor(request));
    setReceipt(undefined);
  };

  return { form, fields, onSubmit, receipt, failed, restart };
};
