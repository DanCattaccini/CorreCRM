const windowMs = 60 * 1000;
const maxPerWindow = 30;
const store = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(identifier: string): { ok: boolean; remaining: number } {
  const now = Date.now();
  const entry = store.get(identifier);
  if (!entry) {
    store.set(identifier, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: maxPerWindow - 1 };
  }
  if (now > entry.resetAt) {
    store.set(identifier, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: maxPerWindow - 1 };
  }
  entry.count += 1;
  if (entry.count > maxPerWindow) {
    return { ok: false, remaining: 0 };
  }
  return { ok: true, remaining: maxPerWindow - entry.count };
}
