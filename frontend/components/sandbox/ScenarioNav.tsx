"use client";

import { motion } from "framer-motion";
import {
  KeyRound,
  RefreshCw,
  ShieldAlert,
  LogOut,
  User,
  Shield,
  Cookie,
  Lock,
  BookOpen,
  Route,
  Activity,
  ShieldCheck,
} from "lucide-react";
import {
  SCENARIO_GROUPS,
  getScenariosByCategory,
  type ScenarioId,
} from "@/lib/scenarios";

const ICONS: Record<ScenarioId, typeof Shield> = {
  "guide-overview": BookOpen,
  "harden-dual-token": KeyRound,
  "harden-httponly-cookie": Cookie,
  "harden-rotation": RefreshCw,
  "harden-hs256": Lock,
  "harden-secure-session": Route,
  "harden-logout": LogOut,
  login: KeyRound,
  refresh: RefreshCw,
  me: User,
  logout: LogOut,
  breach: ShieldAlert,
  health: Activity,
};

const GROUP_ACCENT: Record<string, string> = {
  hardening: "text-cyber-cyan",
  operations: "text-terminal-green",
  attacks: "text-cyber-pink",
};

export function ScenarioNav({
  active,
  onSelect,
}: {
  active: ScenarioId;
  onSelect: (id: ScenarioId) => void;
}) {
  return (
    <nav className="flex w-full min-w-[260px] flex-col gap-3 p-3" aria-label="Auth scenarios">
      {SCENARIO_GROUPS.map((group) => {
        const scenarios = getScenariosByCategory(group.category);
        const accent = GROUP_ACCENT[group.category] ?? "text-zinc-500";

        return (
          <div key={group.category}>
            <p
              className={`mb-1.5 flex items-center gap-1.5 px-2 font-[family-name:var(--font-orbitron)] text-[10px] uppercase tracking-widest ${accent}`}
            >
              {group.category === "hardening" && (
                <ShieldCheck className="h-3 w-3 shrink-0" />
              )}
              {group.label}
            </p>
            <div className="flex flex-col gap-0.5">
              {scenarios.map((scenario) => {
                const Icon = ICONS[scenario.id];
                const isActive = active === scenario.id;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => onSelect(scenario.id)}
                    className={`group relative flex w-full min-w-0 items-start gap-2.5 rounded-md border px-3 py-2 text-left transition ${
                      isActive
                        ? "border-cyber-cyan/50 bg-cyber-cyan/10 glow-border-active"
                        : "border-transparent hover:border-terminal-border hover:bg-zinc-900/80"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="scenario-active"
                        className="absolute inset-0 rounded-md border border-cyber-cyan/30"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 30,
                        }}
                      />
                    )}
                    <Icon
                      className={`relative mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isActive
                          ? "text-cyber-cyan"
                          : "text-zinc-500 group-hover:text-terminal-green"
                      }`}
                    />
                    <span className="relative min-w-0">
                      <span
                        className={`block text-[11px] font-medium leading-tight ${
                          isActive ? "text-cyber-cyan" : "text-zinc-300"
                        }`}
                      >
                        {scenario.name}
                      </span>
                      <span className="mt-0.5 block text-[10px] leading-snug text-zinc-500">
                        {scenario.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );
}
