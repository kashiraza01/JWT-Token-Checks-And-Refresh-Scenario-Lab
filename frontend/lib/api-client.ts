const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export interface ApiLogEntry {
  id: string;
  timestamp: string;
  level: "info" | "success" | "error" | "warn";
  message: string;
}

export interface ApiResult<T = unknown> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
  logs: ApiLogEntry[];
}

let logId = 0;

function createLog(
  level: ApiLogEntry["level"],
  message: string
): ApiLogEntry {
  return {
    id: String(++logId),
    timestamp: new Date().toISOString(),
    level,
    message,
  };
}

function redactSecrets(headers: Record<string, string>): Record<string, string> {
  const copy = { ...headers };
  if (copy.Authorization) {
    copy.Authorization = "Bearer [REDACTED]";
  }
  return copy;
}

export async function apiRequest<T = unknown>(options: {
  method: string;
  path: string;
  body?: unknown;
  headers?: Record<string, string>;
  credentials?: RequestCredentials;
}): Promise<ApiResult<T>> {
  const logs: ApiLogEntry[] = [];
  const url = `${API_URL}${options.path}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  logs.push(createLog("info", `${options.method} ${url}`));

  if (options.body) {
    logs.push(createLog("info", JSON.stringify(options.body, null, 2)));
  }

  if (Object.keys(redactSecrets(headers)).length > 1) {
    logs.push(
      createLog("info", JSON.stringify(redactSecrets(headers), null, 2))
    );
  }

  try {
    const response = await fetch(url, {
      method: options.method,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      credentials: options.credentials ?? "include",
    });

    let data: T | undefined;
    const text = await response.text();
    try {
      data = text ? (JSON.parse(text) as T) : undefined;
    } catch {
      logs.push(createLog("warn", text.slice(0, 500)));
    }

    logs.push(
      createLog(
        response.ok ? "success" : "error",
        `${response.status} ${response.statusText}`
      )
    );

    if (data) {
      logs.push(createLog("info", JSON.stringify(data, null, 2)));
    }

    const errorBody = data as { error?: string } | undefined;

    return {
      ok: response.ok,
      status: response.status,
      data,
      error: errorBody?.error,
      logs,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logs.push(createLog("error", message));
    return {
      ok: false,
      status: 0,
      error: message,
      logs,
    };
  }
}

export function getApiUrl(): string {
  return API_URL;
}
