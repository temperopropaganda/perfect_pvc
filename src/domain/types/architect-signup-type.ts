import type { z } from "zod";

import type { architectSignupSchema } from "@src/domain/rules/architect-signup-schema";

export type ArchitectSignupDraftType = z.input<typeof architectSignupSchema>;

export type ArchitectSignupType = z.output<typeof architectSignupSchema>;
