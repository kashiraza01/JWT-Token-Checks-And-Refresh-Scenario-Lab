import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import * as authController from "./controllers/auth.controller";
import { authMiddleware } from "./middleware/auth.middleware";
import { asyncHandler, errorMiddleware } from "./middleware/error.middleware";
import { getRedisClient } from "./config/redis";

const app = express();
const PORT = parseInt(process.env.PORT ?? "4000", 10);
const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:3000";

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());
app.use(cookieParser());

getRedisClient();

app.get("/api/v1/health", asyncHandler(authController.health));

app.post("/api/v1/auth/login", asyncHandler(authController.login));
app.post("/api/v1/auth/refresh", asyncHandler(authController.refresh));
app.post("/api/v1/auth/logout", asyncHandler(authController.logout));
app.get("/api/v1/auth/me", authMiddleware, asyncHandler(authController.me));

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`JWT Hardening API listening on http://localhost:${PORT}`);
});

export default app;
