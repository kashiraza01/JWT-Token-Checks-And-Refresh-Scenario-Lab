import type { ScenarioId } from "./scenarios";

export interface HardeningGuide {
  title: string;
  subtitle: string;
  mitigates: string;
  steps: string[];
  doList: string[];
  dontList: string[];
  backendRef: string;
}

export const HARDENING_GUIDES: Partial<Record<ScenarioId, HardeningGuide>> = {
  "guide-overview": {
    title: "JWT Hardening Overview",
    subtitle: "Five controls that prevent the most common JWT breaches",
    mitigates: "Algorithm confusion, XSS theft, CSRF, refresh reuse, info leakage",
    steps: [
      "Issue short-lived access tokens (15m) in JSON only",
      "Store refresh tokens in httpOnly + SameSite=strict cookies",
      "Track every refresh jti in Redis as active | revoked",
      "Rotate on each refresh — revoke old jti before issuing new",
      "Verify access tokens with explicit algorithms: ['HS256'] only",
    ],
    doList: [
      "Use separate secrets for access vs refresh",
      "Scope refresh cookie path to /api/v1/auth/refresh",
      "Wipe all user tokens on reuse detection",
    ],
    dontList: [
      "Never store refresh tokens in localStorage",
      "Never accept alg:none or asymmetric confusion",
      "Never reuse a refresh token after rotation",
      "Never return stack traces in production errors",
    ],
    backendRef: "backend/src/services/token.service.ts, auth.middleware.ts",
  },
  "harden-dual-token": {
    title: "Dual-Token Pattern",
    subtitle: "Stateless access + stateful refresh with Redis jti tracking",
    mitigates: "Long-lived stolen access tokens, session fixation",
    steps: [
      "POST /auth/login with userId + role",
      "Receive accessToken in response body (15 min TTL)",
      "Receive refreshToken only via Set-Cookie (7 day TTL)",
      "Redis stores token:{userId}:{jti} → active",
    ],
    doList: [
      "Keep access payload minimal: userId, role, type",
      "Generate cryptographically random jti per refresh",
    ],
    dontList: [
      "Do not put refresh tokens in JSON responses in production",
      "Do not use one secret for both token types",
    ],
    backendRef: "backend/src/controllers/auth.controller.ts",
  },
  "harden-httponly-cookie": {
    title: "Secure Cookie Delivery",
    subtitle: "Refresh token isolated from JavaScript and CSRF",
    mitigates: "XSS document.cookie theft, cross-site cookie sending",
    steps: [
      "httpOnly: true — blocks JS reads",
      "sameSite: 'strict' — blocks cross-origin attach",
      "path: '/api/v1/auth/refresh' — limits when browser sends cookie",
      "secure: true in production — TLS only",
    ],
    doList: [
      "Let the browser send the cookie only on refresh requests",
      "Clear cookie on logout with maxAge: 0",
    ],
    dontList: [
      "Do not expose refresh to frontend state or localStorage",
      "Do not use sameSite: 'none' without strict need",
    ],
    backendRef: "backend/src/constants/security.ts",
  },
  "harden-rotation": {
    title: "Proper Refresh Rotation",
    subtitle: "One-time use refresh tokens with Redis state machine",
    mitigates: "Refresh token reuse attacks (stolen token replay)",
    steps: [
      "Verify incoming refresh JWT signature (HS256)",
      "Read Redis: token:{userId}:{jti}",
      "If active → mark revoked, mint new pair, store new jti active",
      "If revoked → BREACH: wipe all token:{userId}:* keys",
      "Client uses only the latest cookie — never replay old refresh",
    ],
    doList: [
      "Rotate on every refresh call",
      "Set Redis TTL = refresh token lifespan (7 days)",
    ],
    dontList: [
      "Do not allow the same jti to refresh twice",
      "Do not keep stale refresh tokens after rotation",
    ],
    backendRef: "backend/src/services/token.service.ts → rotateRefreshToken()",
  },
  "harden-hs256": {
    title: "Algorithm Pinning (HS256)",
    subtitle: "Explicit verify options block algorithm confusion",
    mitigates: "RS256→HS256 confusion, alg:none attacks",
    steps: [
      "Parse Authorization: Bearer header",
      "jwt.verify(token, ACCESS_SECRET, { algorithms: ['HS256'] })",
      "allowInvalidAsymmetricKeyTypes: false",
      "Attach req.user only after successful verify",
    ],
    doList: [
      "Whitelist exactly one algorithm",
      "Reject tokens with wrong type claim",
    ],
    dontList: [
      "Never call jwt.verify without algorithms option",
      "Never trust the alg header alone",
    ],
    backendRef: "backend/src/middleware/auth.middleware.ts",
  },
  "harden-secure-session": {
    title: "Full Secure Session (Golden Path)",
    subtitle: "End-to-end hardened flow with no breach vectors",
    mitigates: "All five Day-6 JWT vulnerability classes",
    steps: [
      "1. Login — dual tokens issued correctly",
      "2. Refresh — cookie-only rotation, old jti revoked",
      "3. /me — access verified with HS256",
      "4. Logout — revoke + clear cookie",
      "5. Confirm stale refresh is discarded (not replayed)",
    ],
    doList: [
      "Run this path after every auth change in your app",
      "Monitor Redis for unexpected family wipes",
    ],
    dontList: [
      "Skip rotation and reuse refresh tokens",
      "Store tokens in browser storage",
    ],
    backendRef: "Full backend auth pipeline",
  },
  "harden-logout": {
    title: "Secure Logout",
    subtitle: "Revoke refresh in Redis and clear httpOnly cookie",
    mitigates: "Session persistence after user signs out",
    steps: [
      "Read refresh from cookie",
      "Mark jti revoked in Redis",
      "Clear Set-Cookie with maxAge: 0",
      "Client discards access token from memory",
    ],
    doList: [
      "Always call logout server-side before clearing UI state",
    ],
    dontList: [
      "Only clear client state without server revocation",
    ],
    backendRef: "backend/src/controllers/auth.controller.ts → logout()",
  },
  breach: {
    title: "Simulate Breach (What Goes Wrong)",
    subtitle: "Replay a revoked refresh to trigger family wipe",
    mitigates: "N/A — this demonstrates attack detection",
    steps: [
      "Attacker steals refresh token before rotation",
      "Victim legitimately rotates (old jti → revoked)",
      "Attacker replays stolen token",
      "Server detects revoked reuse → wipes ALL sessions",
    ],
    doList: [
      "Use this lab to verify detection works",
      "Alert security team on family wipe events in prod",
    ],
    dontList: [
      "This is the anti-pattern — never replay stale refresh",
    ],
    backendRef: "token.service.ts → breach branch in rotateRefreshToken()",
  },
};

export function getHardeningGuide(id: ScenarioId): HardeningGuide | undefined {
  return HARDENING_GUIDES[id];
}
