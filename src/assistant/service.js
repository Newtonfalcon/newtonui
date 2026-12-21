import { assistantResponseSchema } from "./responseSchema";
import * as mock from "./providers/mock";

/*
 * AI service layer. The chat UI only ever calls requestCustomization().
 * To go live, import ./providers/api and switch ACTIVE_PROVIDER: the UI,
 * the validation and the approval flow stay exactly as they are.
 */
const providers = {
  mock: { respond: mock.respond, label: "Mock assistant", simulated: true },
};
const ACTIVE_PROVIDER = "mock";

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
  } catch {
    throw new AssistantError("provider", "Something went wrong reaching the assistant. Please try again.");
  }

  const parsed = assistantResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AssistantError("invalid", "The assistant suggested a change that isn't allowed, so I ignored it. Nothing was changed.");
  }
  return parsed.data;
}