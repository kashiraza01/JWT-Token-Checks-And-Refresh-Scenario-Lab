import type { Request, Response } from "express";
import type { LoginRequestBody } from "../types";
import {
  REFRESH_COOKIE_NAME,
  getRefreshCookieOptions,
  getClearRefreshCookieOptions,
} from "../constants/security";
import {
  createTokenPair,
  rotateRefreshToken,
  revokeRefreshFromCookie,
} from "../services/token.service";
import { AppError } from "../middleware/error.middleware";

export async function login(
  req: Request,
  res: Response
): Promise<void> {
  const body = req.body as LoginRequestBody;

  if (!body?.userId || typeof body.userId !== "string") {
    throw new AppError(400, "userId is required");
  }
  if (!body?.role || typeof body.role !== "string") {
    throw new AppError(400, "role is required");
  }

  const user = { userId: body.userId.trim(), role: body.role.trim() };
  const { pair, refreshToken } = await createTokenPair(user);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
  const response: Record<string, unknown> = {
    status: 200,
    data: pair,
    user: { userId: user.userId, role: user.role },
  };
  if (process.env.NODE_ENV !== "production") {
    response.labRefreshToken = refreshToken;
  }
  res.status(200).json(response);
}

export async function refresh(
  req: Request,
  res: Response
): Promise<void> {
  let refreshToken = req.cookies[REFRESH_COOKIE_NAME] as string | undefined;

  if (
    !refreshToken &&
    process.env.NODE_ENV !== "production" &&
    typeof req.body?.refreshToken === "string"
  ) {
    refreshToken = req.body.refreshToken;
  }

  if (!refreshToken) {
    throw new AppError(401, "Authentication failed");
  }

  const { pair, refreshToken: newRefresh } =
    await rotateRefreshToken(refreshToken);

  res.cookie(REFRESH_COOKIE_NAME, newRefresh, getRefreshCookieOptions());
  res.status(200).json({
    status: 200,
    data: pair,
  });
}

export async function logout(
  req: Request,
  res: Response
): Promise<void> {
  const refreshToken = req.cookies[REFRESH_COOKIE_NAME] as string | undefined;
  await revokeRefreshFromCookie(refreshToken);

  res.clearCookie(REFRESH_COOKIE_NAME, getClearRefreshCookieOptions());
  res.status(200).json({
    status: 200,
    message: "Logged out successfully",
  });
}

export async function me(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError(401, "Authentication failed");
  }

  res.status(200).json({
    status: 200,
    data: req.user,
  });
}

export async function health(_req: Request, res: Response): Promise<void> {
  const { checkRedisHealth } = await import("../config/redis");
  const redisOk = await checkRedisHealth();

  res.status(redisOk ? 200 : 503).json({
    status: redisOk ? 200 : 503,
    redis: redisOk ? "connected" : "disconnected",
  });
}
