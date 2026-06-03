import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";

const BACKEND_ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(BACKEND_ROOT, ".env");
const ENV_EXAMPLE_PATH = path.join(BACKEND_ROOT, ".env.example");

const PLACEHOLDERS = ["mySecretKey123", "changeme", "your-secret-here"];

function generateKey(): string {
  return crypto.randomBytes(64).toString("hex");
}

function needsReplacement(value: string | undefined): boolean {
  if (!value || value.trim() === "") return true;
  return PLACEHOLDERS.some((p) => value.includes(p));
}

function readOrCreateEnv(): string {
  try {
    if (fs.existsSync(ENV_PATH)) {
      return fs.readFileSync(ENV_PATH, "utf8");
    }
    if (!fs.existsSync(ENV_EXAMPLE_PATH)) {
      console.error(
        "Startup error: .env.example not found. Cannot bootstrap secrets."
      );
      process.exit(1);
    }
    const example = fs.readFileSync(ENV_EXAMPLE_PATH, "utf8");
    fs.writeFileSync(ENV_PATH, example, { encoding: "utf8", mode: 0o600 });
    console.log("Created .env from .env.example");
    return example;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Startup error: Failed to read or create .env — ${message}`);
    process.exit(1);
  }
}

function updateEnvContent(content: string): { updated: string; changed: boolean } {
  const lines = content.split("\n");
  let accessSecret = "";
  let refreshSecret = "";
  let changed = false;

  const updatedLines = lines.map((line) => {
    if (line.startsWith("JWT_ACCESS_SECRET=")) {
      const current = line.slice("JWT_ACCESS_SECRET=".length).trim();
      if (needsReplacement(current)) {
        accessSecret = generateKey();
        changed = true;
        return `JWT_ACCESS_SECRET=${accessSecret}`;
      }
      accessSecret = current;
      return line;
    }
    if (line.startsWith("JWT_REFRESH_SECRET=")) {
      const current = line.slice("JWT_REFRESH_SECRET=".length).trim();
      if (needsReplacement(current)) {
        refreshSecret = generateKey();
        changed = true;
        return `JWT_REFRESH_SECRET=${refreshSecret}`;
      }
      refreshSecret = current;
      return line;
    }
    return line;
  });

  if (!accessSecret || needsReplacement(accessSecret)) {
    const key = generateKey();
    updatedLines.push(`JWT_ACCESS_SECRET=${key}`);
    changed = true;
  }
  if (!refreshSecret || needsReplacement(refreshSecret)) {
    const key = generateKey();
    updatedLines.push(`JWT_REFRESH_SECRET=${key}`);
    changed = true;
  }

  return { updated: updatedLines.join("\n"), changed };
}

function main(): void {
  const content = readOrCreateEnv();
  const { updated, changed } = updateEnvContent(content);

  if (!changed) {
    console.log("JWT secrets already use high-entropy values. No changes made.");
    return;
  }

  try {
    fs.writeFileSync(ENV_PATH, updated.endsWith("\n") ? updated : `${updated}\n`, {
      encoding: "utf8",
      mode: 0o600,
    });
    console.log("Replaced placeholder JWT secrets with 512-bit random keys.");
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(
      `Startup error: Cannot write .env (check file permissions) — ${message}`
    );
    process.exit(1);
  }
}

main();
