"use client";

import { Fingerprint, Key } from "lucide-react";

export function TokenState({
  accessToken,
  hasCapturedRefresh,
  userId,
}: {
  accessToken: string | null;
  hasCapturedRefresh: boolean;
  userId: string | null;
}) {
  return (
    <div className="space-y-2 border-t border-terminal-border p-3">
      <p className="text-[10px] uppercase tracking-widest text-zinc-500">
        Session State
      </p>
      <div className="space-y-1.5 text-[11px]">
        <div className="flex items-center gap-2 text-zinc-400">
          <Fingerprint className="h-3 w-3 text-cyber-cyan" />
          <span>User: {userId ?? "—"}</span>
        </div>
        <div className="flex items-start gap-2 text-zinc-400">
          <Key className="mt-0.5 h-3 w-3 shrink-0 text-terminal-green" />
          <span className="break-all">
            Access:{" "}
            {accessToken
              ? `${accessToken.slice(0, 24)}…`
              : "none"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              hasCapturedRefresh ? "bg-terminal-green" : "bg-zinc-600"
            }`}
            aria-hidden
          />
          <span className="text-zinc-500">
            Stale refresh captured: {hasCapturedRefresh ? "yes" : "no"}
          </span>
        </div>
      </div>
    </div>
  );
}
