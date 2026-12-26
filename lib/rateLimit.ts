import type { NextRequest } from "next/server";

interface BucketEntry {
  timestamps: number[];
}

const stores = new Map<string, Map<string, BucketEntry>>();
let lastCleanupAt = 0;

export function getClientIp(request: Request | NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(options: {
  namespace: string;
  key: string;
  limit: number;
  windowMs: number;
}): RateLimitResult {
  const { namespace, key, limit, windowMs } = options;
  const now = Date.now();
  const cutoff = now - windowMs;

  if (now - lastCleanupAt > 60_000) {
    lastCleanupAt = now;
    for (const nsStore of stores.values()) {
      for (const [k, entry] of nsStore.entries()) {
        if (
          entry.timestamps.length === 0 ||
          entry.timestamps[entry.timestamps.length - 1] < now - 3_600_000
        ) {
          nsStore.delete(k);
        }
      }
    }
  }

  let nsStore = stores.get(namespace);
  if (!nsStore) {
    nsStore = new Map();
    stores.set(namespace, nsStore);
  }

  const entry = nsStore.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

  if (entry.timestamps.length >= limit) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterMs = Math.max(1000, oldest + windowMs - now);
    nsStore.set(key, entry);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  entry.timestamps.push(now);
  nsStore.set(key, entry);

  return {
    allowed: true,
    remaining: Math.max(0, limit - entry.timestamps.length),
    retryAfterSeconds: 0,
  };
}
