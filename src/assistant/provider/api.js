import { MAX_HISTORY_MESSAGES } from "../requestSchema";
import { MAX_RESPONSE_MESSAGE } from "../responseSchema";

/*
 * Browser-side provider for the real assistant. It only talks to this app's
 * own /api/assistant route: the model and the OpenRouter key live on the
 * server. It sends the visitor's message, a bounded slice of the chat and the
 * current UI preferences (no portfolio content), and nothing else.
 *
 * Request:  { message, history: [{ role, text }], preferences }
 * Response: { message, changes, requiresApproval }
 */
const REQUEST_TIMEOUT_MS = 45_000;

export class AssistantRequestError extends Error {
  constructor(userMessage) {
    super(userMessage);
    this.userMessage = userMessage;
  }
}

export async function respond({ message, history, preferences }) {
  const body = JSON.stringify({
    message,
    history: history
      .slice(-MAX_HISTORY_MESSAGES)
      .map((m) => ({ role: m.role, text: String(m.text).slice(0, MAX_RESPONSE_MESSAGE) }))
      .filter((m) => m.text.trim()),
    preferences,
  });

  let response;
  try {
    response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new AssistantRequestError("I couldn't reach the assistant. Check your connection and try again.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // non-JSON body: handled below
  }

  if (!response.ok) {
    throw new AssistantRequestError(
      typeof data?.error?.message === "string" ? data.error.message : "Something went wrong reaching the assistant. Please try again."
    );
  }
  return data;
}