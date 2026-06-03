"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Shield,
  Terminal,
  Lock,
  AlertTriangle,
  RefreshCw,
  Cookie,
  KeyRound,
} from "lucide-react";

const VULNS = [
  {
    title: "Algorithm Confusion",
    desc: "Force HS256-only verification with explicit jwt.verify options.",
    icon: KeyRound,
  },
  {
    title: "XSS Token Theft",
    desc: "Refresh tokens delivered via httpOnly cookies, never in localStorage.",
    icon: Cookie,
  },
  {
    title: "CSRF Attacks",
    desc: "sameSite=strict cookies scoped to the refresh path only.",
    icon: Lock,
  },
  {
    title: "Token Reuse / Breach",
    desc: "Redis-backed jti rotation with family wipe on reuse detection.",
    icon: RefreshCw,
  },
  {
    title: "Information Leakage",
    desc: "Sanitized error boundaries hide stack traces in production.",
    icon: AlertTriangle,
  },
];

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(0,243,255,0.08)_0%,_transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(255,0,85,0.06)_0%,_transparent_40%)]" />

      <header className="relative z-10 border-b border-terminal-border px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <Shield className="h-8 w-8 text-cyber-cyan" />
          <div>
            <h1 className="font-[family-name:var(--font-orbitron)] text-xl font-black uppercase tracking-wider text-glow-cyan md:text-2xl">
              JWT Hardening Engine
            </h1>
            <p className="mt-0.5 font-mono text-xs text-zinc-500">
              Redis-backed rotation · Express · Day 6 Security Roadmap
            </p>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="max-w-2xl font-mono text-sm leading-relaxed text-zinc-400 md:text-base">
            Production-grade authentication subsystem with stateful refresh
            rotation, automated breach response, and a live security lab
            workspace to execute real API flows against the hardened backend.
          </p>

          <Link
            href="/workspace"
            className="mt-8 inline-flex items-center gap-2 rounded-md border border-cyber-cyan/50 bg-cyber-cyan/10 px-6 py-3 font-[family-name:var(--font-orbitron)] text-sm uppercase tracking-wider text-cyber-cyan transition hover:bg-cyber-cyan/20 glow-cyan"
          >
            <Terminal className="h-4 w-4" />
            Open Workspace
          </Link>
        </motion.div>

        <motion.div
          className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.08 } },
          }}
        >
          {VULNS.map((v) => {
            const Icon = v.icon;
            return (
              <motion.article
                key={v.title}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0 },
                }}
                className="rounded-md border border-terminal-border bg-cyber-black/60 p-5 transition hover:border-cyber-cyan/30"
              >
                <Icon className="mb-3 h-5 w-5 text-terminal-green" />
                <h2 className="font-[family-name:var(--font-orbitron)] text-xs uppercase tracking-wider text-zinc-200">
                  {v.title}
                </h2>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-zinc-500">
                  {v.desc}
                </p>
              </motion.article>
            );
          })}
        </motion.div>

        <div className="mt-16 rounded-md border border-terminal-border bg-black/40 p-6 text-xs text-zinc-500">
          <p className="text-zinc-400">Stack</p>
          <p className="mt-2">backend — Express, ioredis, jsonwebtoken</p>
          <p>frontend — Next.js, Monaco, terminal panel</p>
        </div>
      </section>
    </main>
  );
}
