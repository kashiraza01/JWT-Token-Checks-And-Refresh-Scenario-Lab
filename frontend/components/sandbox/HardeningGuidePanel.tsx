"use client";

import { Check, X } from "lucide-react";
import { getHardeningGuide } from "@/lib/hardening-guides";
import type { ScenarioId } from "@/lib/scenarios";

export function HardeningGuidePanel({ scenarioId }: { scenarioId: ScenarioId }) {
  const guide = getHardeningGuide(scenarioId);

  if (!guide) {
    return (
      <div className="flex h-full flex-col overflow-y-auto rounded-md border border-terminal-border bg-black/50 p-4">
        <p className="font-mono text-xs text-zinc-500">
          Select a hardening scenario to view guidance.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto rounded-md border border-terminal-border bg-black/50 p-4">
      <h2 className="font-[family-name:var(--font-orbitron)] text-sm uppercase tracking-wider text-cyber-cyan text-glow-cyan">
        {guide.title}
      </h2>
      <p className="mt-1 font-mono text-xs text-zinc-400">{guide.subtitle}</p>
      <p className="mt-3 font-mono text-[11px] text-terminal-green">
        Mitigates: {guide.mitigates}
      </p>

      <section className="mt-4">
        <h3 className="text-[10px] uppercase tracking-widest text-zinc-500">
          Steps
        </h3>
        <ol className="mt-2 list-decimal space-y-1.5 pl-4 font-mono text-[11px] text-zinc-300">
          {guide.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <section>
          <h3 className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-terminal-green">
            <Check className="h-3 w-3" /> Do
          </h3>
          <ul className="mt-2 space-y-1 font-mono text-[11px] text-zinc-400">
            {guide.doList.map((item) => (
              <li key={item} className="text-terminal-green/90">
                ✓ {item}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-terminal-red">
            <X className="h-3 w-3" /> Don&apos;t
          </h3>
          <ul className="mt-2 space-y-1 font-mono text-[11px] text-zinc-400">
            {guide.dontList.map((item) => (
              <li key={item} className="text-terminal-red/80">
                ✗ {item}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="mt-4 font-mono text-[10px] text-zinc-600">
        Backend: {guide.backendRef}
      </p>
    </div>
  );
}
