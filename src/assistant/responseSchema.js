import { z } from "zod";
import { changesSchema } from "@/engine/proposals";

export const MAX_RESPONSE_MESSAGE = 700;
export const MAX_USER_INPUT = 500;

/**
 * The contract every provider (mock now, real AI later) must satisfy.
 * `changes` is a strict partial of the preferences schema, so a response can
 * only describe approved UI preferences. Anything else is rejected outright.
 */
export const assistantResponseSchema = z
  .object({
    message: z.string().trim().min(1).max(MAX_RESPONSE_MESSAGE),
    changes: changesSchema.default({}),
    requiresApproval: z.boolean(),
  })
  .strict();