import "server-only";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import {
  APICallError,
  JSONParseError,
  NoObjectGeneratedError,
  NoOutputGeneratedError,
  Output,
  RetryError,
  TypeValidationError,
  generateText,
} from "ai";
import { z } from "zod";
import { changesSchema, evaluateProposal } from "@/engine/proposals";
import { sectionDefinitions, sectionIds } from "@/engine/sections";
import { fontOptions, maxWidthOptions, navigationOptions, spacingOptions, themeOptions } from "@/engine/options";
import { assistantResponseSchema } from "../responseSchema";
import { buildInstructions } from "./prompt";

/*
 * Server-only AI service. Flow for one request:
 *   1. read + sanity-check the environment (key, model id)
 *   2. ask the model for a structured proposal (generateText + Output.object)
 *   3. validate it again ourselves: strict response schema, reorder rules,
 *      and evaluateProposal() against the visitor's current preferences
 *   4. return { message, changes, requiresApproval } or throw AssistantServiceError
 * The model's JSON is never trusted just because it parsed.
 */

export const MODEL_TIMEOUT_MS = 30_000;
const MAX_ATTEMPTS = 2; // first try + one corrective retry
const MODEL_ID_PATTERN = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._:~-]+$/;

export class AssistantServiceError extends Error {
  /**
   * @param {"not_configured"|"invalid_model"|"auth"|"rate_limited"|"timeout"|"provider"|"invalid_output"} code
   * @param {number} status HTTP status the route should answer with
   */
  constructor(code, status, detail) {
    super(detail ?? code);
    this.code = code;
    this.status = status;
  }
}

/*
 * What the model is asked to produce. This is deliberately NOT the partial
 * `changesSchema`: OpenRouter sends the schema as strict JSON-schema mode, and
 * strict mode (OpenAI-style providers) requires every property to be present.
 * So every field is required but nullable, where null means "no change", and
 * sections are a compact list. fromModelChanges() turns it back into a partial
 * change set, which is then validated by the real, strict changesSchema, so
 * the model's schema only shapes the output and is never what we trust.
 * requiresApproval is not here: the server decides it.
 */
const allSectionStyles = [...new Set(sectionIds.flatMap((id) => sectionDefinitions[id].variants))];
const nullable = (schema) => schema.nullable();

const modelOutputSchema = z
  .object({
    message: z.string(),
    changes: z
      .object({
        theme: nullable(z.enum(themeOptions)),
        accentColor: nullable(z.string()),
        fontFamily: nullable(z.enum(fontOptions)),
        layout: nullable(
          z
            .object({
              maxWidth: nullable(z.enum(maxWidthOptions)),
              spacing: nullable(z.enum(spacingOptions)),
              navigation: nullable(z.enum(navigationOptions)),
            })
            .strict()
        ),
        sections: z.array(
          z
            .object({
              id: z.enum(sectionIds),
              visible: nullable(z.boolean()),
              order: nullable(z.number().int()),
              style: nullable(z.enum(allSectionStyles)),
            })
            .strict()
        ),
      })
      .strict(),
  })
  .strict();

/**
 * Model output -> partial change set (null/absent = untouched). Pure.
 * Returns { changes } or { issue } (e.g. the same section listed twice).
 */
export function fromModelChanges(modelChanges) {
  const changes = {};

  for (const key of ["theme", "accentColor", "fontFamily"]) {
    if (modelChanges[key] != null) changes[key] = modelChanges[key];
  }

  const layout = {};
  for (const key of ["maxWidth", "spacing", "navigation"]) {
    if (modelChanges.layout?.[key] != null) layout[key] = modelChanges.layout[key];
  }
  if (Object.keys(layout).length > 0) changes.layout = layout;

  const sections = {};
  for (const item of modelChanges.sections) {
    if (sections[item.id]) return { issue: `Section "${item.id}" is listed more than once.` };
    const patch = {};
    for (const key of ["visible", "order", "style"]) {
      if (item[key] != null) patch[key] = item[key];
    }
    if (Object.keys(patch).length > 0) sections[item.id] = patch;
  }
  if (Object.keys(sections).length > 0) changes.sections = sections;

  return { changes };
}

/** Reads and checks the environment. Throws AssistantServiceError, never returns bad config. */
export function readConfig(env = process.env) {
  const apiKey = env.OPENROUTER_API_KEY?.trim();
  const modelId = env.OPENROUTER_MODEL?.trim();

  if (!apiKey || apiKey === "your_openrouter_api_key") {
    throw new AssistantServiceError("not_configured", 503, "OPENROUTER_API_KEY is not set");
  }
  if (!modelId || modelId === "your_selected_model_id") {
    throw new AssistantServiceError("not_configured", 503, "OPENROUTER_MODEL is not set");
  }
  if (!MODEL_ID_PATTERN.test(modelId)) {
    throw new AssistantServiceError("invalid_model", 503, "OPENROUTER_MODEL is not a valid model id");
  }
  return { apiKey, modelId };
}

/**
 * Reordering rule: if the proposal touches any "order", it must give every
 * section a unique position 0..n-1. Partial orders would collide with the
 * existing values (ties fall back to default page order), which silently
 * produces the wrong layout. Returns an error string or null.
 */
export function checkOrderChanges(changes) {
  const patches = changes?.sections ?? {};
  const touched = sectionIds.filter((id) => patches[id]?.order !== undefined);
  if (touched.length === 0) return null;

  if (touched.length !== sectionIds.length) {
    return `When reordering, "order" must be given for all ${sectionIds.length} sections (${sectionIds.join(", ")}).`;
  }
  const values = touched.map((id) => patches[id].order).sort((a, b) => a - b);
  if (!values.every((value, index) => value === index)) {
    return `The "order" values must be a unique permutation of 0 to ${sectionIds.length - 1}.`;
  }
  return null;
}

/**
 * Independent validation of a model candidate against the visitor's current
 * preferences. Pure: returns { ok: true, response } or { ok: false, issue }.
 */
export function validateCandidate(candidate, preferences) {
  const changes = candidate?.changes ?? {};
  const parsed = assistantResponseSchema.safeParse({
    message: typeof candidate?.message === "string" ? candidate.message.trim() : candidate?.message,
    changes,
    // policy: every proposal with changes needs the visitor's approval; the model cannot waive it
    requiresApproval: Object.keys(changes).length > 0,
  });
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { ok: false, issue: `Invalid response (${first.path.join(".") || "root"}: ${first.message}).` };
  }

  const response = parsed.data;
  if (Object.keys(response.changes).length === 0) return { ok: true, response };

  const orderIssue = checkOrderChanges(response.changes);
  if (orderIssue) return { ok: false, issue: orderIssue };

  const evaluated = evaluateProposal(preferences, response.changes);
  if (!evaluated.ok) return { ok: false, issue: evaluated.error };

  if (evaluated.items.length === 0) {
    // everything proposed already matches the current configuration
    return {
      ok: true,
      response: {
        message: "Your site is already set up that way, so there's nothing to change.",
        changes: {},
        requiresApproval: false,
      },
    };
  }
  return { ok: true, response };
}

function toServiceError(error) {
  if (error instanceof AssistantServiceError) return error;

  // retryable failures (429, 5xx, network) arrive wrapped once the SDK's retries are spent
  if (RetryError.isInstance(error) && error.lastError) return toServiceError(error.lastError);

  if (error?.name === "TimeoutError" || error?.name === "AbortError") {
    return new AssistantServiceError("timeout", 504, "model request timed out");
  }
  if (APICallError.isInstance(error)) {
    const status = error.statusCode;
    if (status === 401 || status === 403) return new AssistantServiceError("auth", 503, `provider rejected credentials (${status})`);
    if (status === 429) return new AssistantServiceError("rate_limited", 429, "provider rate limit");
    if (status === 400 || status === 404) return new AssistantServiceError("invalid_model", 503, `provider rejected the request or model (${status})`);
    return new AssistantServiceError("provider", 502, `provider error (${status ?? "no status"})`);
  }
  if (
    NoObjectGeneratedError.isInstance(error) ||
    NoOutputGeneratedError.isInstance(error) ||
    TypeValidationError.isInstance(error) ||
    JSONParseError.isInstance(error)
  ) {
    return new AssistantServiceError("invalid_output", 502, "model output did not match the schema");
  }
  return new AssistantServiceError("provider", 502, "unexpected provider failure");
}

/**
 * Generates a validated customization proposal.
 * @param {{ message: string, history: {role: "user"|"assistant", text: string}[], preferences: object }} input
 *   already validated by assistantRequestSchema
 * @param {{ model?: object }} [options] `model` lets tests inject a mock language model
 */
export async function generateProposal({ message, history, preferences }, options = {}) {
  let model = options.model;
  if (!model) {
    const { apiKey, modelId } = readConfig();
    model = createOpenRouter({ apiKey })(modelId);
  }

  const instructions = buildInstructions(preferences);
  const conversation = [
    ...history.map((m) => ({ role: m.role, content: m.text })),
    { role: "user", content: message },
  ];

  let correction = [];
  let lastIssue = "model output did not validate";

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let candidate;
    try {
      const result = await generateText({
        model,
        instructions,
        messages: [...conversation, ...correction],
        output: Output.object({
          schema: modelOutputSchema,
          name: "website_customization_proposal",
          description: "A short reply and a partial set of UI preference changes.",
        }),
        temperature: 0.2,
        maxOutputTokens: 1200,
        maxRetries: 1,
        abortSignal: AbortSignal.timeout(MODEL_TIMEOUT_MS),
      });
      candidate = result.output;
    } catch (error) {
      const serviceError = toServiceError(error);
      if (serviceError.code !== "invalid_output" || attempt === MAX_ATTEMPTS) throw serviceError;
      lastIssue = "The output was not valid JSON for the required schema.";
      correction = [
        { role: "user", content: `Your previous reply could not be parsed. Reply again with a valid object for my last request.` },
      ];
      continue;
    }

    const converted = fromModelChanges(candidate.changes);
    const checked = converted.issue
      ? { ok: false, issue: converted.issue }
      : validateCandidate({ message: candidate.message, changes: converted.changes }, preferences);
    if (checked.ok) return checked.response;

    lastIssue = checked.issue;
    correction = [
      { role: "assistant", content: JSON.stringify(candidate) },
      { role: "user", content: `That proposal was rejected by the application: ${checked.issue} Reply again with a corrected proposal for my previous request.` },
    ];
  }

  throw new AssistantServiceError("invalid_output", 502, lastIssue);
}