export interface DecodedJwtPayload {
  userId?: string;
  role?: string;
  jti?: string;
  type?: string;
  exp?: number;
  iat?: number;
}

export function decodeJwtPayload(token: string): DecodedJwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const json = atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json) as DecodedJwtPayload;
  } catch {
    return null;
  }
}

export function formatTokenClaims(token: string): string[] {
  const payload = decodeJwtPayload(token);
  if (!payload) return ["Could not decode token payload"];

  const lines: string[] = [];
  if (payload.type) lines.push(`  type: ${payload.type}`);
  if (payload.userId) lines.push(`  userId: ${payload.userId}`);
  if (payload.role) lines.push(`  role: ${payload.role}`);
  if (payload.jti) lines.push(`  jti: ${payload.jti}`);
  if (payload.exp) {
    lines.push(
      `  exp: ${new Date(payload.exp * 1000).toISOString()} (${payload.exp})`
    );
  }
  if (payload.iat) {
    lines.push(`  iat: ${new Date(payload.iat * 1000).toISOString()}`);
  }
  return lines;
}
