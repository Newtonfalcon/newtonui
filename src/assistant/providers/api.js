/*
 * FUTURE real provider (not connected, not used). The browser must never hold
 * an API key: this will POST to a Next.js route handler (e.g. app/api/assistant)
 * that calls the model server-side and returns JSON in the shape of
 * assistantResponseSchema. The service layer validates whatever comes back.
 *
 * Request:  { message, history: [{ role, text }], preferences }
 * Response: { message, changes, requiresApproval }
 */
export async function respond() {
  throw new Error("The AI backend is not connected yet.");
}