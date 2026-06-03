"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import type { ExecutionStatus as Status } from "@/lib/store";

const STATUS_CONFIG: Record<
  Status,
  { label: string; color: string; icon: typeof Circle }
> = {
  idle: { label: "Idle", color: "text-zinc-500", icon: Circle },
  running: { label: "Running", color: "text-terminal-amber", icon: Loader2 },
  success: { label: "Success", color: "text-terminal-green", icon: CheckCircle2 },
  error: { label: "Error", color: "text-terminal-red", icon: AlertTriangle },
  breach_detected: {
    label: "Breach Detected",
    color: "text-cyber-pink",
    icon: ShieldAlert,
  },
};

export function ExecutionStatusBadge({ status }: { status: Status }) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <motion.div
      layout
      className="flex items-center gap-2 rounded-md border border-terminal-border bg-cyber-black/60 px-3 py-1.5"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <Icon
        className={`h-4 w-4 ${config.color} ${
          status === "running" ? "animate-spin status-pulse" : ""
        }`}
        aria-hidden
      />
      <span className={`font-mono text-xs uppercase tracking-wider ${config.color}`}>
        {config.label}
      </span>
      {status === "breach_detected" && (
        <span className="ml-1 rounded bg-cyber-pink/20 px-1.5 py-0.5 text-[10px] text-cyber-pink">
          FAMILY WIPE
        </span>
      )}
    </motion.div>
  );
}
