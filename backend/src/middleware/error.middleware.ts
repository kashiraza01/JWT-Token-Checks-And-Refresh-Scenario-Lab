import type { Request, Response, NextFunction } from "express";
import { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly isOperational = true
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    const message =
      isProduction() && err.statusCode >= 500
        ? "Internal server error"
        : err.message;
    res.status(err.statusCode).json({
      status: err.statusCode,
      error: message,
    });
    return;
  }

  if (err instanceof TokenExpiredError || err instanceof JsonWebTokenError) {
    res.status(401).json({
      status: 401,
      error: isProduction() ? "Authentication failed" : err.message,
    });
    return;
  }

  console.error("[Error]", err);

  res.status(500).json({
    status: 500,
    error: isProduction() ? "Internal server error" : err.message,
  });
}
