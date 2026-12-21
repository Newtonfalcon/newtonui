import { z } from "zod";
import { preferencesSchema } from "@/engine/schema";
import { MAX_RESPONSE_MESSAGE, MAX_USER_INPUT } from "./responseSchema";

/*
 * Shape of what the browser may send to /api/assistant. Shared by the client
 * provider (to build the request) and the route handler (to validate it).
 * It carries UI preferences only: no portfolio content, and no field for
 * instructions, so the client can never override the server's rules.
 */
export const MAX_HISTORY_MESSAGES = 10;
export const MAX_REQUEST_BYTES = 24_000;

export const historyMessageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    text: z.string().trim().min(1).max(MAX_RESPONSE_MESSAGE),
  })
  .strict();

export const assistantRequestSchema = z
  .object({
    message: z.string().trim().min(1).max(MAX_USER_INPUT),
    history: z.array(historyMessageSchema).max(MAX_HISTORY_MESSAGES).default([]),
    preferences: preferencesSchema,
  })
  .strict();