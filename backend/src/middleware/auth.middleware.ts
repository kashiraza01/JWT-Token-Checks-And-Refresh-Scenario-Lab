import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { AccessTokenPayload } from "../types";
import { AppError } from "./error.middleware";

export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new AppError(401, "Authentication failed"));
    return;
  }

  const token = authHeader.slice(7).trim();
  const secret = process.env.JWT_ACCESS_SECRET;

  if (!secret) {
    next(new AppError(500, "Server configuration error"));
    return;
  }

  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      allowInvalidAsymmetricKeyTypes: false,
    }) as AccessTokenPayload;

    if (payload.type !== "access" || !payload.userId) {
      next(new AppError(401, "Authentication failed"));
      return;
    }

    req.user = {
      userId: payload.userId,
      role: payload.role,
    };
    next();
  } catch {
    next(new AppError(401, "Authentication failed"));
  }
}
