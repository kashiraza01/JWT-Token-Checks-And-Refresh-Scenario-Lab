export type ScenarioCategory = "hardening" | "operations" | "attacks";

export type ScenarioId =
  | "guide-overview"
  | "harden-dual-token"
  | "harden-httponly-cookie"
  | "harden-rotation"
  | "harden-hs256"
  | "harden-secure-session"
  | "harden-logout"
  | "login"
  | "refresh"
  | "me"
  | "logout"
  | "breach"
  | "health";

export interface Scenario {
  id: ScenarioId;
  category: ScenarioCategory;
  name: string;
  description: string;
  method: string;
  path: string;
  body?: Record<string, unknown>;
  requiresAuth?: boolean;
  requiresCookie?: boolean;
  isGuide?: boolean;
}

export const SCENARIO_GROUPS: { category: ScenarioCategory; label: string }[] = [
  { category: "hardening", label: "JWT Hardening (Do This)" },
  { category: "operations", label: "API Operations" },
  { category: "attacks", label: "Attack Lab" },
];

export const SCENARIOS: Scenario[] = [
  {
    id: "guide-overview",
    category: "hardening",
    name: "Hardening Overview",
    description: "Checklist of all five mitigations — read before running flows.",
    method: "GUIDE",
    path: "—",
    isGuide: true,
  },
  {
    id: "harden-dual-token",
    category: "hardening",
    name: "Dual-Token Issuance",
    description: "Proper login: short access in JSON, refresh in httpOnly cookie.",
    method: "POST",
    path: "/api/v1/auth/login",
    body: { userId: "user-alpha", role: "analyst" },
    isGuide: true,
  },
  {
    id: "harden-httponly-cookie",
    category: "hardening",
    name: "Secure Cookie Flags",
    description: "Login + verify httpOnly, SameSite, path-scoped refresh cookie.",
    method: "POST",
    path: "/api/v1/auth/login",
    body: { userId: "user-alpha", role: "analyst" },
    isGuide: true,
  },
  {
    id: "harden-rotation",
    category: "hardening",
    name: "Proper Rotation",
    description: "Login → cookie-only refresh. Old jti revoked; never replay stale.",
    method: "POST",
    path: "/api/v1/auth/refresh",
    requiresCookie: true,
    isGuide: true,
  },
  {
    id: "harden-hs256",
    category: "hardening",
    name: "HS256 Verify Gate",
    description: "Access /me with explicit algorithm pinning on the server.",
    method: "GET",
    path: "/api/v1/auth/me",
    requiresAuth: true,
    isGuide: true,
  },
  {
    id: "harden-secure-session",
    category: "hardening",
    name: "Full Secure Session",
    description: "Golden path: login → rotate → /me → logout (breach-safe).",
    method: "FLOW",
    path: "multi-step",
    isGuide: true,
  },
  {
    id: "harden-logout",
    category: "hardening",
    name: "Secure Logout",
    description: "Revoke refresh in Redis and clear httpOnly cookie.",
    method: "POST",
    path: "/api/v1/auth/logout",
    requiresCookie: true,
    isGuide: true,
  },
  {
    id: "login",
    category: "operations",
    name: "Issue Tokens",
    description: "Raw login — access in JSON, refresh via Set-Cookie.",
    method: "POST",
    path: "/api/v1/auth/login",
    body: { userId: "user-alpha", role: "analyst" },
  },
  {
    id: "refresh",
    category: "operations",
    name: "Rotate Refresh",
    description: "Single refresh call — old jti revoked, new pair issued.",
    method: "POST",
    path: "/api/v1/auth/refresh",
    requiresCookie: true,
  },
  {
    id: "me",
    category: "operations",
    name: "Protected /me",
    description: "Bearer access token required.",
    method: "GET",
    path: "/api/v1/auth/me",
    requiresAuth: true,
  },
  {
    id: "logout",
    category: "operations",
    name: "Logout",
    description: "Revoke refresh and clear cookie.",
    method: "POST",
    path: "/api/v1/auth/logout",
    requiresCookie: true,
  },
  {
    id: "health",
    category: "operations",
    name: "Health Check",
    description: "API + Redis connectivity.",
    method: "GET",
    path: "/api/v1/health",
  },
  {
    id: "breach",
    category: "attacks",
    name: "Simulate Breach",
    description: "Replay revoked refresh → family wipe (what NOT to do).",
    method: "POST",
    path: "/api/v1/auth/refresh",
    requiresCookie: true,
    isGuide: true,
  },
];

export const DEFAULT_EDITOR_CONTENT = `{
  "userId": "user-alpha",
  "role": "analyst"
}
`;

export function getScenarioById(id: ScenarioId): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}

export function getScenariosByCategory(
  category: ScenarioCategory
): Scenario[] {
  return SCENARIOS.filter((s) => s.category === category);
}

export function isEditorScenario(id: ScenarioId): boolean {
  return id === "login" || id === "harden-dual-token" || id === "harden-httponly-cookie";
}
