import { assistantResponseSchema } from "./responseSchema";
import * as api from "./providers/api";

/*
 * AI service layer. The chat UI only ever calls requestCustomization().
 * The active provider posts to this app's /api/assistant route, which calls
 * OpenRouter on the server. (./providers/mock is kept for offline testing but
 * is not wired in.) Whatever comes back is validated here before the UI sees it.
 */
const providers = {
  api: { respond: api.respond, label: "AI assistant", simulated: false },
};
const ACTIVE_PROVIDER = "api";

export const providerInfo = {
  id: ACTIVE_PROVIDER,
  label: providers[ACTIVE_PROVIDER].label,
  simulated: providers[ACTIVE_PROVIDER].simulated,
};

export class AssistantError extends Error {
  constructor(kind, message) {
    super(message);
    this.kind = kind; // "provider" | "invalid"
  }
}

/**
 * Asks the active provider for a customization proposal and validates the
 * response at the boundary. Throws AssistantError; never returns unvalidated data.
 */
export async function requestCustomization({ message, history, preferences }) {
  let raw;
  try {
    raw = await providers[ACTIVE_PROVIDER].respond({ message, history, preferences });
  } catch (error) {
    // providers attach a safe, user-facing message (e.g. "not set up yet"); anything else is generic
    const safe = typeof error?.userMessage === "string" ? error.userMessage : null;
    throw new AssistantError("provider", safe ?? "Something went wrong reaching the assistant. Please try again.");
  }

  const parsed = assistantResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AssistantError("invalid", "The assistant suggested a change that isn't allowed, so I ignored it. Nothing was changed.");
  }
  return parsed.data;
}