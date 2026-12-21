import { assistantRequestSchema, MAX_REQUEST_BYTES } from "@/assistant/requestSchema";
import { AssistantServiceError, generateProposal } from "@/assistant/server/ai";
import { checkRateLimit } from "@/assistant/server/rateLimit";

/*
 * POST /api/assistant
 * Body: { message, history, preferences }  ->  { message, changes, requiresApproval }
 *
 * The browser only ever talks to this route; the OpenRouter key stays on the
 * server. The body is size-limited and strictly validated, has no field for
 * instructions, and the model's answer is validated again before it is
 * returned. Error responses carry a stable code and a safe, generic message.
 */

const SAFE_MESSAGES = {
  bad_request: "That request wasn't valid.",
  forbidden: "This request isn't allowed.",
  too_large: "That request is too large.",
  rate_limited: "You're sending requests too quickly. Please wait a moment and try again.",
  not_configured: "The AI assistant isn't set up on this site yet.",
  invalid_model: "The AI assistant is misconfigured right now. Please try again later.",
  auth: "The AI assistant is misconfigured right now. Please try again later.",
  timeout: "The assistant took too long to respond. Please try again.",
  provider: "The assistant is unavailable right now. Please try again.",
  invalid_output: "The assistant suggested a change that isn't allowed, so I ignored it. Nothing was changed.",
  internal: "Something went wrong. Please try again.",
};

function fail(code, status, headers) {
  return Response.json({ error: { code, message: SAFE_MESSAGES[code] ?? SAFE_MESSAGES.internal } }, { status, headers });
}

/** Browsers always send Origin on cross-origin POSTs; reject anything not from this site. */
function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser client (curl, server-to-server): no browser to protect
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const clientKey = (request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "local";

export async function POST(request) {
  if (!isSameOrigin(request)) return fail("forbidden", 403);

  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return fail("bad_request", 415);
  }

  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_REQUEST_BYTES) return fail("too_large", 413);

  const limit = checkRateLimit(clientKey(request));
  if (!limit.ok) return fail("rate_limited", 429, { "Retry-After": String(limit.retryAfter) });

  let input;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).length > MAX_REQUEST_BYTES) return fail("too_large", 413);
    const parsed = assistantRequestSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return fail("bad_request", 400);
    input = parsed.data;
  } catch {
    return fail("bad_request", 400);
  }

  try {
    const proposal = await generateProposal(input);
    return Response.json(proposal, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AssistantServiceError) {
      // detail is server-side only; it never contains the key and is never sent to the browser
      console.error(`[assistant] ${error.code}: ${error.message}`);
      return fail(error.code, error.status);
    }
    console.error("[assistant] unexpected failure:", error?.name ?? "Error");
    return fail("internal", 500);
  }
}