import Redis from "ioredis";
import RedisMock from "ioredis-mock";

let redisClient: Redis | null = null;

const MAX_RETRIES = 3;

export function getRedisClient(): Redis {
  if (redisClient) {
    return redisClient;
  }

  if (process.env.REDIS_MOCK === "true") {
    redisClient = new RedisMock() as unknown as Redis;
    console.log("[Redis] Using in-memory mock (REDIS_MOCK=true)");
    return redisClient;
  }

  const url = process.env.REDIS_URL ?? "redis://localhost:6379";

  redisClient = new Redis(url, {
    maxRetriesPerRequest: MAX_RETRIES,
    retryStrategy(times: number): number | null {
      if (times > MAX_RETRIES) {
        return null;
      }
      return Math.min(times * 200, 2000);
    },
    lazyConnect: false,
  });

  redisClient.on("error", (err: Error) => {
    console.error("[Redis] Connection error:", err.message);
  });

  redisClient.on("connect", () => {
    console.log("[Redis] Connected");
  });

  return redisClient;
}

export async function checkRedisHealth(): Promise<boolean> {
  try {
    const client = getRedisClient();
    const result = await client.ping();
    return result === "PONG";
  } catch {
    return false;
  }
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}
