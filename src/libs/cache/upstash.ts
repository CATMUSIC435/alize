import { Env } from '@/libs/Env';

type UpstashConfig = {
  restUrl: string;
  token: string;
};

type UpstashCommandResponse = {
  result?: unknown;
  error?: string;
};

/**
 * Resolves Upstash Redis HTTPS REST endpoint and Bearer token from either:
 * - UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN, or
 * - UPSTASH_REDIS_URL (redis:// or rediss://default:<token>@<host>:6379)
 * @returns Resolved REST URL and Bearer token, or null if Upstash is not configured.
 */
function resolveUpstashConfig(): UpstashConfig | null {
  if (Env.UPSTASH_REDIS_REST_URL && Env.UPSTASH_REDIS_REST_TOKEN) {
    return {
      restUrl: Env.UPSTASH_REDIS_REST_URL.replace(/\/+$/u, ''),
      token: Env.UPSTASH_REDIS_REST_TOKEN,
    };
  }

  if (Env.UPSTASH_REDIS_URL) {
    try {
      const normalized = Env.UPSTASH_REDIS_URL.replace(/^rediss?:\/\//iu, 'https://');
      const parsed = new URL(normalized);
      const token = decodeURIComponent(parsed.password);
      if (parsed.hostname && token) {
        return {
          restUrl: `https://${parsed.hostname}`,
          token,
        };
      }
    } catch {
      return null;
    }
  }

  return null;
}

function parseUpstashResponse(raw: unknown): UpstashCommandResponse {
  if (typeof raw !== 'object' || raw === null) {
    return { error: 'Invalid response' };
  }
  const error = 'error' in raw && typeof raw.error === 'string' ? raw.error : undefined;
  const result = 'result' in raw ? raw.result : undefined;
  return { result, error };
}

function toFiniteNumber(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return fallback;
}

async function execRedisCommand(command: string[], timeoutMs = 1500): Promise<unknown> {
  const config = resolveUpstashConfig();
  if (!config) {
    return null;
  }

  try {
    const response = await fetch(config.restUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      return null;
    }

    const raw: unknown = await response.json();
    const payload = parseUpstashResponse(raw);
    if (payload.error) {
      return null;
    }

    return payload.result ?? null;
  } catch {
    return null;
  }
}

async function execRedisPipeline(
  commands: string[][],
  timeoutMs = 1500,
): Promise<UpstashCommandResponse[] | null> {
  const config = resolveUpstashConfig();
  if (!config) {
    return null;
  }

  try {
    const response = await fetch(`${config.restUrl}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commands),
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      return null;
    }

    const raw: unknown = await response.json();
    if (!Array.isArray(raw)) {
      return null;
    }

    return raw.map((item) => parseUpstashResponse(item));
  } catch {
    return null;
  }
}

/**
 * Reads and parses a cached JSON value from Upstash Redis. Fails open (returns null) on timeout/error.
 * @param key - Redis cache key to read.
 * @returns Parsed JSON value, or null on cache miss or error.
 */
export async function redisGetJson(key: string): Promise<unknown> {
  const raw = await execRedisCommand(['GET', key], 1500);
  if (typeof raw !== 'string' || raw === '') {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Writes a JSON value to Upstash Redis with an explicit TTL (seconds).
 * @param key - Redis cache key to write.
 * @param value - JSON-serializable value to store.
 * @param ttlSeconds - Expiration time in seconds (minimum 60).
 * @returns True if Redis acknowledged the write with OK.
 */
export async function redisSetJson(
  key: string,
  value: unknown,
  ttlSeconds = 3600,
): Promise<boolean> {
  const serialized = JSON.stringify(value);
  const res = await execRedisCommand(
    ['SET', key, serialized, 'EX', String(Math.max(60, Math.floor(ttlSeconds)))],
    1500,
  );
  return res === 'OK';
}

function parseScanCursor(value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    return String(value);
  }
  return '0';
}

/**
 * Purges all Upstash Redis keys matching a prefix (used by /api/revalidate on WP publish/update).
 * @param prefix - Key prefix to match with SCAN.
 * @returns Total number of keys deleted.
 */
export async function redisDeleteByPrefix(prefix: string): Promise<number> {
  let cursor = '0';
  let deleted = 0;
  let iterations = 0;

  do {
    iterations += 1;
    const scanRes = await execRedisCommand(
      ['SCAN', cursor, 'MATCH', `${prefix}*`, 'COUNT', '100'],
      2000,
    );

    if (!Array.isArray(scanRes) || scanRes.length < 2) {
      break;
    }

    const [rawCursor, rawKeys] = scanRes;
    cursor = parseScanCursor(rawCursor);
    const keys = Array.isArray(rawKeys)
      ? rawKeys.filter((item): item is string => typeof item === 'string')
      : [];

    if (keys.length > 0) {
      const delCount = await execRedisCommand(['DEL', ...keys], 2000);
      deleted += typeof delCount === 'number' ? delCount : keys.length;
    }
  } while (cursor !== '0' && iterations < 20);

  return deleted;
}

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
};

/**
 * Fixed-window distributed rate limiter backed by Upstash Redis.
 * Fails open if Redis is not configured or temporarily unreachable.
 * @param identifier - Unique rate-limit bucket identifier (e.g., route and IP).
 * @param limit - Maximum number of requests allowed within the window.
 * @param windowSeconds - Duration of the fixed rate-limit window in seconds.
 * @returns Rate-limit decision, remaining quota, and window reset time.
 */
export async function redisCheckRateLimit(
  identifier: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const key = `alize:ratelimit:${identifier}`;
  const pipe = await execRedisPipeline([
    ['INCR', key],
    ['TTL', key],
  ]);

  if (!pipe || pipe.length < 2) {
    return { allowed: true, remaining: limit, resetInSeconds: windowSeconds };
  }

  const count = toFiniteNumber(pipe[0]?.result, 1);
  let ttl = toFiniteNumber(pipe[1]?.result, -1);

  if (count === 1 || ttl < 0) {
    await execRedisCommand(['EXPIRE', key, String(windowSeconds)], 1500);
    ttl = windowSeconds;
  }

  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    resetInSeconds: ttl > 0 ? ttl : windowSeconds,
  };
}
