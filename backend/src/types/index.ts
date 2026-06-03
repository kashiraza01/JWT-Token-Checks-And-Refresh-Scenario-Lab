import type { Request } from "express";

export interface AuthUser {
  userId: string;
  role: string;
}

export interface AccessTokenPayload extends AuthUser {
  type: "access";
}

export interface RefreshTokenPayload {
  userId: string;
  role: string;
  jti: string;
  type: "refresh";
}

export interface LoginRequestBody {
  userId: string;
  role: string;
}

export interface TokenPairResponse {
  accessToken: string;
  expiresIn: number;
  tokenType: "Bearer";
}

export type AsyncRequestHandler = (
  req: Request,
  res: import("express").Response,
  next: import("express").NextFunction
) => Promise<void>;

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
