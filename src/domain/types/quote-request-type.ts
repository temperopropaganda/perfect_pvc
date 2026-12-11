import type { z } from "zod";

import type { quoteRequestSchema } from "@src/domain/rules/quote-request-schema";

export type QuoteRequestDraftType = z.input<typeof quoteRequestSchema>;

export type QuoteRequestType = z.output<typeof quoteRequestSchema>;
