"use client";

import { apiRequest } from "./api-client";
import type { ApiLogEntry } from "./api-client";
import { formatTokenClaims } from "./jwt-utils";
import { getScenarioById, type ScenarioId } from "./scenarios";
import { useWorkspaceStore } from "./store";

interface LoginResponse {
  status: number;
  data?: {
    accessToken: string;
    expiresIn: number;
    tokenType: string;
  };
  user?: { userId: string; role: string };
  labRefreshToken?: string;
  error?: string;
}

interface RefreshResponse {
  status: number;
  data?: { accessToken: string };
  error?: string;
}

function log(
  level: ApiLogEntry["level"],
  message: string
): ApiLogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    level,
    message,
  };
}

export async function executeScenario(
  scenarioId: ScenarioId,
  editorBody?: string
): Promise<void> {
  const store = useWorkspaceStore.getState();
  const scenario = getScenarioById(scenarioId);
  if (!scenario) return;

  store.setStatus("running");
  store.appendLogs([log("info", scenario.name)]);

  if (scenarioId === "guide-overview") {
    store.setStatus("success");
    return;
  }

  if (scenarioId === "breach") {
    await executeBreachSimulation();
    return;
  }

  if (scenarioId === "harden-secure-session") {
    await executeGoldenPath();
    return;
  }

  if (scenarioId === "harden-rotation") {
    await executeProperRotation();
    return;
  }

  if (scenarioId === "harden-httponly-cookie") {
    await executeLoginFlow(scenarioId, editorBody, true);
    return;
  }

  if (scenarioId === "harden-dual-token" || scenarioId === "login") {
    await executeLoginFlow(
      scenarioId,
      editorBody,
      scenarioId === "harden-dual-token"
    );
    return;
  }

  if (scenarioId === "harden-hs256") {
    await executeHs256Gate();
    return;
  }

  if (scenarioId === "harden-logout") {
    await executeSecureLogout();
    return;
  }

  await executeBasicRequest(scenarioId, editorBody);
}

async function executeLoginFlow(
  scenarioId: ScenarioId,
  editorBody: string | undefined,
  showClaims: boolean
): Promise<void> {
  const store = useWorkspaceStore.getState();
  const scenario = getScenarioById(scenarioId)!;
  let body = scenario.body;

  if (editorBody) {
    try {
      body = JSON.parse(editorBody) as Record<string, unknown>;
    } catch {
      store.appendLogs([log("error", "Invalid JSON in editor.")]);
      store.setStatus("error");
      return;
    }
  }

  const result = await apiRequest<LoginResponse>({
    method: "POST",
    path: "/api/v1/auth/login",
    body,
    credentials: "include",
  });
  store.appendLogs(result.logs);

  if (!result.ok) {
    store.setStatus("error");
    return;
  }

  const data = result.data as LoginResponse;
  if (data?.data?.accessToken) {
    store.setAccessToken(data.data.accessToken);
  }
  if (data?.user?.userId) {
    store.setLastUserId(data.user.userId);
  }

  if (showClaims && data?.data?.accessToken) {
    store.appendLogs([
      log("info", "Access claims:"),
      ...formatTokenClaims(data.data.accessToken).map((l) => log("info", l)),
    ]);
  }

  if (scenarioId === "harden-httponly-cookie") {
    if (data?.labRefreshToken) {
      store.setCapturedRefreshToken(null);
    }
  } else if (data?.labRefreshToken) {
    store.setCapturedRefreshToken(data.labRefreshToken);
    if (showClaims) {
      store.appendLogs([
        log("info", "Refresh claims:"),
        ...formatTokenClaims(data.labRefreshToken).map((l) => log("info", l)),
      ]);
    }
  }

  store.setStatus("success");
}

async function executeProperRotation(): Promise<void> {
  const store = useWorkspaceStore.getState();

  if (!store.accessToken) {
    await executeLoginFlow("harden-rotation", undefined, false);
    if (useWorkspaceStore.getState().status === "error") return;
  }

  const result = await apiRequest<RefreshResponse>({
    method: "POST",
    path: "/api/v1/auth/refresh",
    credentials: "include",
  });
  store.appendLogs(result.logs);

  if (!result.ok) {
    store.setStatus("error");
    return;
  }

  const data = result.data as RefreshResponse;
  if (data?.data?.accessToken) {
    store.setAccessToken(data.data.accessToken);
  }

  store.setCapturedRefreshToken(null);
  store.appendLogs([log("success", "Rotation complete. Stale refresh discarded.")]);
  store.setStatus("success");
}

async function executeHs256Gate(): Promise<void> {
  const store = useWorkspaceStore.getState();

  if (!store.accessToken) {
    store.appendLogs([log("error", "No access token. Login first.")]);
    store.setStatus("error");
    return;
  }

  const result = await apiRequest({
    method: "GET",
    path: "/api/v1/auth/me",
    headers: { Authorization: `Bearer ${store.accessToken}` },
    credentials: "include",
  });
  store.appendLogs(result.logs);
  store.setStatus(result.ok ? "success" : "error");
}

async function executeSecureLogout(): Promise<void> {
  const store = useWorkspaceStore.getState();

  const result = await apiRequest({
    method: "POST",
    path: "/api/v1/auth/logout",
    credentials: "include",
  });
  store.appendLogs(result.logs);

  store.setAccessToken(null);
  store.setCapturedRefreshToken(null);
  store.setLastUserId(null);
  store.setStatus(result.ok ? "success" : "error");
}

async function executeGoldenPath(): Promise<void> {
  const store = useWorkspaceStore.getState();

  store.appendLogs([log("info", "Step 1/4: login")]);
  await executeLoginFlow("harden-secure-session", undefined, false);
  if (useWorkspaceStore.getState().status === "error") return;

  store.appendLogs([log("info", "Step 2/4: refresh")]);
  const refresh = await apiRequest<RefreshResponse>({
    method: "POST",
    path: "/api/v1/auth/refresh",
    credentials: "include",
  });
  store.appendLogs(refresh.logs);
  if (!refresh.ok) {
    store.setStatus("error");
    return;
  }
  if (refresh.data?.data?.accessToken) {
    useWorkspaceStore.getState().setAccessToken(refresh.data.data.accessToken);
  }
  useWorkspaceStore.getState().setCapturedRefreshToken(null);

  store.appendLogs([log("info", "Step 3/4: /me")]);
  const token = useWorkspaceStore.getState().accessToken;
  const me = await apiRequest({
    method: "GET",
    path: "/api/v1/auth/me",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: "include",
  });
  store.appendLogs(me.logs);
  if (!me.ok) {
    store.setStatus("error");
    return;
  }

  store.appendLogs([log("info", "Step 4/4: logout")]);
  const logout = await apiRequest({
    method: "POST",
    path: "/api/v1/auth/logout",
    credentials: "include",
  });
  store.appendLogs(logout.logs);
  useWorkspaceStore.getState().setAccessToken(null);
  useWorkspaceStore.getState().setCapturedRefreshToken(null);

  store.appendLogs([log("success", "Secure session flow finished.")]);
  store.setStatus(logout.ok ? "success" : "error");
}

async function executeBasicRequest(
  scenarioId: ScenarioId,
  editorBody?: string
): Promise<void> {
  const store = useWorkspaceStore.getState();
  const scenario = getScenarioById(scenarioId)!;

  let body = scenario.body;
  if (scenarioId === "login" && editorBody) {
    try {
      body = JSON.parse(editorBody) as Record<string, unknown>;
    } catch {
      store.appendLogs([log("error", "Invalid JSON in editor.")]);
      store.setStatus("error");
      return;
    }
  }

  const headers: Record<string, string> = {};
  if (scenario.requiresAuth && store.accessToken) {
    headers.Authorization = `Bearer ${store.accessToken}`;
  } else if (scenario.requiresAuth && !store.accessToken) {
    store.appendLogs([log("error", "No access token. Login first.")]);
    store.setStatus("error");
    return;
  }

  const result = await apiRequest<LoginResponse | RefreshResponse>({
    method: scenario.method,
    path: scenario.path,
    body,
    headers,
    credentials: "include",
  });
  store.appendLogs(result.logs);

  if (!result.ok) {
    const isBreach =
      result.error?.toLowerCase().includes("reuse") ||
      result.error?.toLowerCase().includes("revoked");
    store.setStatus(isBreach ? "breach_detected" : "error");
    return;
  }

  const data = result.data as LoginResponse | undefined;
  if (data?.data?.accessToken) {
    store.setAccessToken(data.data.accessToken);
  }

  if (scenarioId === "login") {
    const loginData = data as LoginResponse;
    if (loginData?.user?.userId) {
      store.setLastUserId(loginData.user.userId);
    }
    if (loginData?.labRefreshToken) {
      store.setCapturedRefreshToken(loginData.labRefreshToken);
    }
  }

  if (scenarioId === "refresh") {
    const stale = store.capturedRefreshToken;
    if (stale) {
      store.setCapturedRefreshToken(stale);
    }
  }

  if (scenarioId === "logout") {
    store.setAccessToken(null);
    store.setCapturedRefreshToken(null);
  }

  store.setStatus("success");
}

async function executeBreachSimulation(): Promise<void> {
  const store = useWorkspaceStore.getState();
  let captured = store.capturedRefreshToken;

  if (!captured) {
    await executeLoginFlow("login", undefined, false);
    captured = useWorkspaceStore.getState().capturedRefreshToken;
    if (!captured) {
      store.appendLogs([log("error", "No refresh token. Login first.")]);
      store.setStatus("error");
      return;
    }
  }

  store.appendLogs([log("info", "Legitimate refresh")]);
  const first = await apiRequest<RefreshResponse>({
    method: "POST",
    path: "/api/v1/auth/refresh",
    credentials: "include",
  });
  store.appendLogs(first.logs);

  if (!first.ok) {
    store.setStatus("error");
    return;
  }

  if (first.data?.data?.accessToken) {
    store.setAccessToken(first.data.data.accessToken);
  }

  store.appendLogs([log("warn", "Replaying stale refresh")]);
  const second = await apiRequest({
    method: "POST",
    path: "/api/v1/auth/refresh",
    body: { refreshToken: captured },
    credentials: "include",
  });
  store.appendLogs(second.logs);

  if (
    !second.ok &&
    (second.error?.toLowerCase().includes("reuse") ||
      second.error?.toLowerCase().includes("revoked") ||
      second.status === 401)
  ) {
    store.setStatus("breach_detected");
    store.appendLogs([log("error", "Breach detected. Token family wiped.")]);
    store.setAccessToken(null);
    return;
  }

  store.setStatus(second.ok ? "success" : "error");
}
