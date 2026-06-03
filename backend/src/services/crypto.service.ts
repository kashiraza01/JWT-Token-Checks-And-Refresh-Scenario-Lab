import { randomUUID } from "crypto";

export function generateJti(): string {
  return randomUUID();
}
