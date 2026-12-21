import "server-only";

/*
 * Small in-memory sliding-window limiter, per client key. It protects the
 * (paid) model from a runaway loop or casual abuse on a single server
 * instance. It is NOT shared across serverless instances; for hard limits put
 * a shared store (e.g. Redis/Upstash) or the platform's firewall in front.
 */
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;
const MAX_KEYS = 5_000;

const hits = new Map();

export function checkRateLimit(key, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);

  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.max(1, Math.ceil((WINDOW_MS - (now - recent[0])) / 1000)) };
  }

  recent.push(now);
  hits.set(key, recent);

  if (hits.size > MAX_KEYS) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return { ok: true };
}

export const RATE_LIMIT = { windowMs: WINDOW_MS, max: MAX_REQUESTS };