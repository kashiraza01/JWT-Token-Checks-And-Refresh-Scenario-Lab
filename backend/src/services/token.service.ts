import jwt from "jsonwebtoken";
import type { AuthUser, AccessTokenPayload, RefreshTokenPayload, TokenPairResponse } from "../types";
import { getRedisClient } from "../config/redis";
import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_MS,
} from "../constants/security";
import { generateJti } from "./crypto.service";
import { AppError } from "../middleware/error.middleware";

export type TokenStatus = "active" | "revoked";

function tokenKey(userId: string, jti: string): string {
  return `token:${userId}:${jti}`;
}

function userTokenPattern(userId: string): string {
  return `token:${userId}:*`;
}

function getAccessSecret(): string {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) {
    throw new AppError(500, "Server configuration error");
  }
  return secret;
}

function getRefreshSecret(): string {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) {
    throw new AppError(500, "Server configuration error");
  }
  return secret;
}

export async function setTokenStatus(
  userId: string,
  jti: string,
  status: TokenStatus
): Promise<void> {
  const redis = getRedisClient();
  const key = tokenKey(userId, jti);
  await redis.set(key, status, "PX", REFRESH_TOKEN_TTL_MS);
}

export async function getTokenStatus(
  userId: string,
  jti: string
): Promise<TokenStatus | null> {
  const redis = getRedisClient();
  const value = await redis.get(tokenKey(userId, jti));
  if (value === "active" || value === "revoked") {
    return value;
  }
  return null;
}

export async function revokeToken(userId: string, jti: string): Promise<void> {
  await setTokenStatus(userId, jti, "revoked");
}

export async function wipeUserTokens(userId: string): Promise<void> {
  const redis = getRedisClient();
  const pattern = userTokenPattern(userId);
  let cursor = "0";

  do {
    const [nextCursor, keys] = await redis.scan(
      cursor,
      "MATCH",
      pattern,
      "COUNT",
      100
    );
    cursor = nextCursor;
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } while (cursor !== "0");
}

export function signAccessToken(user: AuthUser): string {
  const payload: AccessTokenPayload = {
    userId: user.userId,
    role: user.role,
    type: "access",
  };
  return jwt.sign(payload, getAccessSecret(), {
    algorithm: "HS256",
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
  });
}

export function signRefreshToken(user: AuthUser, jti: string): string {
  const payload: RefreshTokenPayload = {
    userId: user.userId,
    role: user.role,
    jti,
    type: "refresh",
  };
  return jwt.sign(payload, getRefreshSecret(), {
    algorithm: "HS256",
    expiresIn: REFRESH_TOKEN_TTL_SECONDS,
  });
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const payload = jwt.verify(token, getRefreshSecret(), {
    algorithms: ["HS256"],
    allowInvalidAsymmetricKeyTypes: false,
  }) as RefreshTokenPayload;

  if (payload.type !== "refresh" || !payload.jti || !payload.userId) {
    throw new AppError(401, "Authentication failed");
  }

  return payload;
}

export async function createTokenPair(user: AuthUser): Promise<{
  pair: TokenPairResponse;
  refreshToken: string;
  jti: string;
}> {
  const jti = generateJti();
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, jti);
  await setTokenStatus(user.userId, jti, "active");

  return {
    pair: {
      accessToken,
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      tokenType: "Bearer",
    },
    refreshToken,
    jti,
  };
}

export async function rotateRefreshToken(
  incomingRefreshToken: string
): Promise<{
  pair: TokenPairResponse;
  refreshToken: string;
  breachDetected: boolean;
}> {
  let payload: RefreshTokenPayload;

  try {
    payload = verifyRefreshToken(incomingRefreshToken);
  } catch {
    throw new AppError(401, "Authentication failed");
  }

  const status = await getTokenStatus(payload.userId, payload.jti);

  if (status === null) {
    throw new AppError(401, "Authentication failed");
  }

  if (status === "revoked") {
    await wipeUserTokens(payload.userId);
    throw new AppError(401, "Token reuse detected. All sessions revoked.");
  }

  await revokeToken(payload.userId, payload.jti);

  const user: AuthUser = { userId: payload.userId, role: payload.role };
  const { pair, refreshToken } = await createTokenPair(user);

  return { pair, refreshToken, breachDetected: false };
}

export async function revokeRefreshFromCookie(
  refreshToken: string | undefined
): Promise<void> {
  if (!refreshToken) return;

  try {
    const payload = verifyRefreshToken(refreshToken);
    await revokeToken(payload.userId, payload.jti);
  } catch {
    return;
  }
}
