import { useEffect } from "react";
import { FormProvider } from "react-hook-form";

import { useQuoteRequestForm } from "@src/application/hooks/useQuoteRequestForm";
import { analyticsService } from "@src/application/services/analytics-service";
import { QuoteRequestForm } from "@src/components/organisms/QuoteRequestForm";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@src/components/ui/dialog";
import { closeQuote, useQuoteDialog, type QuoteRequestOrigin } from "@src/lib/quote-dialog";
import { pauseScroll, resumeScroll } from "@src/lib/smooth-scroll";

const QuoteRequestBody = ({ request }: { request: QuoteRequestOrigin }) => {
  const quote = useQuoteRequestForm(request);

  return (
    <FormProvider {...quote.form}>
      <QuoteRequestForm
        fields={quote.fields}
        onSubmit={quote.onSubmit}
        receipt={quote.receipt}
        failed={quote.failed}
        onRestart={quote.restart}
        onClose={closeQuote}
      />
    </FormProvider>
  );
};

// Modal "Solicitar orçamento", aberto por openQuote de qualquer página. Não é uma rota: o App o
// monta uma vez, carregado só na primeira abertura (junto com o zod do formulário).
export const QuoteDialog = () => {
  const { open, request, session } = useQuoteDialog();

  useEffect(() => {
    if (!open) return undefined;
    pauseScroll();
    return resumeScroll;
  }, [open]);

  useEffect(() => {
    if (session === 0) return;
    analyticsService.track({
      event: "quote_open",
      origin: request.origin,
      ...(request.product && { product: request.product }),
    });
  }, [session, request]);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && closeQuote()}>
      <DialogContent
        data-lenis-prevent
        className="max-h-[92dvh] gap-8 overflow-y-auto overscroll-contain rounded-3xl bg-background p-6 text-base text-foreground sm:max-w-2xl sm:p-10"
      >
        <div className="flex flex-col gap-3 pr-8">
          <DialogTitle className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
            Solicitar orçamento
          </DialogTitle>
          <DialogDescription className="max-w-[48ch] text-[15px] leading-relaxed text-muted-foreground">
            {request.product
              ? `Conte um pouco sobre a obra e o nosso time prepara o orçamento de ${request.product}.`
              : "Conte um pouco sobre a obra e o nosso time indica os sistemas e prepara o orçamento."}
          </DialogDescription>
        </div>
        <QuoteRequestBody key={session} request={request} />
      </DialogContent>
    </Dialog>
  );
};
