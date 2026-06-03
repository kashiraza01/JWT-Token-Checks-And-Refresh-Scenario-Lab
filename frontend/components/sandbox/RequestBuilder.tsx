"use client";

import { Play, Server, BookOpen } from "lucide-react";
import { getScenarioById, type ScenarioId } from "@/lib/scenarios";

export function RequestBuilder({
  scenarioId,
  onRun,
  disabled,
}: {
  scenarioId: ScenarioId;
  onRun: () => void;
  disabled: boolean;
}) {
  const scenario = getScenarioById(scenarioId);

  if (!scenario) return null;

  const isGuideOnly = scenarioId === "guide-overview";
  const isFlow = scenario.method === "FLOW" || scenario.method === "GUIDE";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-terminal-border px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`rounded px-2 py-0.5 font-mono text-xs ${
            isFlow || isGuideOnly
              ? "bg-cyber-cyan/15 text-cyber-cyan"
              : "bg-terminal-green/15 text-terminal-green"
          }`}
        >
          {scenario.method}
        </span>
        <code className="font-mono text-sm text-zinc-300">{scenario.path}</code>
        <span className="flex items-center gap-1 text-[10px] text-zinc-500">
          <Server className="h-3 w-3" />
          {process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}
        </span>
      </div>
      <button
        type="button"
        onClick={onRun}
        disabled={disabled}
        className="flex items-center gap-2 rounded-md border border-cyber-cyan/40 bg-cyber-cyan/10 px-4 py-2 font-[family-name:var(--font-orbitron)] text-xs uppercase tracking-wider text-cyber-cyan transition hover:bg-cyber-cyan/20 disabled:opacity-40"
      >
        {isGuideOnly ? (
          <BookOpen className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5" />
        )}
        {isGuideOnly ? "Show Guide" : isFlow ? "Run Flow" : "Run"}
      </button>
    </div>
  );
}
