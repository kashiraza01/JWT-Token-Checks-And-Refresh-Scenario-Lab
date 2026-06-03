# JWT Hardening Monorepo

Production-grade JWT authentication with Redis-backed refresh token rotation, breach detection (family wipe on reuse), and a Next.js security lab workspace.

## Repository structure

```text
JWT checks/
├── backend/     # Express + TypeScript + ioredis + jsonwebtoken
├── frontend/    # Next.js 15 sandbox UI
├── docker-compose.yml
└── package.json # npm workspaces orchestration
```

Frontend and backend are **fully separate** packages with their own dependencies and configs.

## Prerequisites

- Node.js 20+
- npm 10+
- Docker Desktop (optional, for real Redis) — or use `REDIS_MOCK=true` in `backend/.env` for local dev without Docker

## Quick start

```bash
# From repo root
npm install
npm run generate:secrets

# Option A: Real Redis
docker compose up -d
# Set REDIS_MOCK=false in backend/.env

# Option B: In-memory Redis (no Docker)
# REDIS_MOCK=true in backend/.env (default for local dev)

# Run both servers
npm run dev
```

- **API:** http://localhost:4000  
- **UI:** http://localhost:3000  
- **Workspace:** http://localhost:3000/workspace  

## Environment

### backend/.env

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default `4000`) |
| `REDIS_URL` | Redis connection string |
| `REDIS_MOCK` | `true` uses in-memory Redis for dev |
| `JWT_ACCESS_SECRET` | HS256 access signing key |
| `JWT_REFRESH_SECRET` | HS256 refresh signing key |
| `FRONTEND_URL` | CORS origin (default `http://localhost:3000`) |
| `NODE_ENV` | `development` or `production` |

### frontend/.env.local

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend URL (default `http://localhost:4000`) |

Copy examples:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
npm run generate:secrets
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/health` | Health + Redis status |
| `POST` | `/api/v1/auth/login` | Issue access + refresh (cookie) |
| `POST` | `/api/v1/auth/refresh` | Rotate refresh token |
| `POST` | `/api/v1/auth/logout` | Revoke + clear cookie |
| `GET` | `/api/v1/auth/me` | Protected route (Bearer access) |

## Workspace guides

Open http://localhost:3000/workspace. The sidebar has three sections:

### JWT Hardening (Do This)

| Scenario | Purpose |
|----------|---------|
| Hardening Overview | Checklist of all five mitigations |
| Dual-Token Issuance | Proper login (access JSON + refresh cookie) |
| Secure Cookie Flags | httpOnly, SameSite, path-scoped refresh |
| Proper Rotation | Cookie-only refresh; discard stale token |
| HS256 Verify Gate | Protected `/me` with algorithm pinning |
| Full Secure Session | Golden path: login → rotate → /me → logout |
| Secure Logout | Revoke Redis + clear cookie |

### Attack Lab

| Scenario | Purpose |
|----------|---------|
| Simulate Breach | Replay revoked refresh → family wipe (anti-pattern demo) |

**Recommended learning path:** Overview → Full Secure Session → Simulate Breach (contrast).

**Legacy quick breach demo:**

1. **Issue Tokens** (login)  
2. **Rotate Refresh**  
3. **Simulate Breach**  

In production, refresh tokens are **cookie-only** (`httpOnly`, `sameSite: strict`, path `/api/v1/auth/refresh`). Development exposes `labRefreshToken` and optional body override for the lab UI only.

## Security mitigations (Day 6 roadmap)

1. **Algorithm confusion** — `jwt.verify` with `algorithms: ['HS256']` only  
2. **XSS** — refresh token in `httpOnly` cookie  
3. **CSRF** — `sameSite: 'strict'`  
4. **Token reuse** — Redis `jti` tracking + family wipe  
5. **Info leakage** — sanitized errors in production  

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start backend + frontend |
| `npm run dev:backend` | Express API only |
| `npm run dev:frontend` | Next.js only |
| `npm run generate:secrets` | Bootstrap JWT secrets in `backend/.env` |
| `npm run docker:up` | Start Redis container |

## Manual API test (PowerShell)

```powershell
$body = '{"userId":"user-alpha","role":"analyst"}'
$login = Invoke-RestMethod -Uri "http://localhost:4000/api/v1/auth/login" -Method POST -Body $body -ContentType "application/json" -SessionVariable sess
$login.data.accessToken

Invoke-RestMethod -Uri "http://localhost:4000/api/v1/auth/refresh" -Method POST -WebSession $sess
$headers = @{ Authorization = "Bearer $($login.data.accessToken)" }
Invoke-RestMethod -Uri "http://localhost:4000/api/v1/auth/me" -Headers $headers
```

## Production notes

- Set `REDIS_MOCK=false` and run real Redis  
- Set `NODE_ENV=production` — generic auth errors, no `labRefreshToken`  
- Use TLS (`secure` cookies enabled automatically in production)  
