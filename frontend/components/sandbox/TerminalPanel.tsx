"use client";

import { useEffect, useRef } from "react";
import { Trash2, Copy } from "lucide-react";
import type { ApiLogEntry } from "@/lib/api-client";

const LEVEL_CLASS: Record<ApiLogEntry["level"], string> = {
  info: "terminal-line-info",
  success: "terminal-line-success",
  error: "terminal-line-error",
  warn: "terminal-line-warn",
};

export function TerminalPanel({
  logs,
  onClear,
}: {
  logs: ApiLogEntry[];
  onClear: () => void;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const copyAll = () => {
    const text = logs
      .map((l) => `[${l.timestamp}] ${l.message}`)
      .join("\n");
    void navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex h-full flex-col rounded-md border border-terminal-border bg-black">
      <div className="flex items-center justify-between border-b border-terminal-border px-3 py-2">
        <span className="font-[family-name:var(--font-orbitron)] text-xs uppercase tracking-widest text-cyber-cyan text-glow-cyan">
          Terminal Output
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={copyAll}
            className="rounded p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-cyber-cyan"
            aria-label="Copy terminal output"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClear}
            className="rounded p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-terminal-red"
            aria-label="Clear terminal"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div
        className="flex-1 overflow-y-auto p-3 font-mono text-xs leading-relaxed"
        tabIndex={0}
        aria-label="Terminal output log"
      >
        {logs.length === 0 ? (
          <p className="text-zinc-600">
            Awaiting execution. Select a scenario and press Run.
          </p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="mb-1 whitespace-pre-wrap break-all">
              <span className="text-zinc-600">
                {new Date(log.timestamp).toLocaleTimeString()}{" "}
              </span>
              <span className={LEVEL_CLASS[log.level]}>{log.message}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
