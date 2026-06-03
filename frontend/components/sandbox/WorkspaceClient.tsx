"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { ResizableShell } from "./ResizableShell";
import { ScenarioNav } from "./ScenarioNav";
import { CodeEditor } from "./CodeEditor";
import { RequestBuilder } from "./RequestBuilder";
import { TerminalPanel } from "./TerminalPanel";
import { ExecutionStatusBadge } from "./ExecutionStatus";
import { TokenState } from "./TokenState";
import { HardeningGuidePanel } from "./HardeningGuidePanel";
import { useWorkspaceStore } from "@/lib/store";
import { executeScenario } from "@/lib/executor";
import {
  DEFAULT_EDITOR_CONTENT,
  getScenarioById,
  isEditorScenario,
} from "@/lib/scenarios";

export function WorkspaceClient() {
  const {
    accessToken,
    capturedRefreshToken,
    status,
    logs,
    activeScenario,
    editorContent,
    lastUserId,
    setActiveScenario,
    setEditorContent,
    clearLogs,
  } = useWorkspaceStore();

  useEffect(() => {
    if (!editorContent) {
      setEditorContent(DEFAULT_EDITOR_CONTENT);
    }
  }, [editorContent, setEditorContent]);

  const scenario = getScenarioById(activeScenario);
  const showEditor = isEditorScenario(activeScenario);
  const showGuide =
    scenario?.isGuide && activeScenario !== "guide-overview";

  const handleRun = () => {
    void executeScenario(
      activeScenario,
      showEditor ? editorContent : undefined
    );
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-terminal-border bg-cyber-black/90 px-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1 text-xs text-zinc-500 transition hover:text-cyber-cyan"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit
          </Link>
          <Shield className="h-5 w-5 text-cyber-cyan" />
          <h1 className="font-[family-name:var(--font-orbitron)] text-sm font-bold uppercase tracking-wider text-glow-cyan">
            JWT Hardening Workspace
          </h1>
        </div>
        <ExecutionStatusBadge status={status} />
      </header>

      <div className="cyber-scanlines relative min-h-0 flex-1">
        <ResizableShell
          sidebar={
            <>
              <ScenarioNav
                active={activeScenario}
                onSelect={setActiveScenario}
              />
              <TokenState
                accessToken={accessToken}
                hasCapturedRefresh={!!capturedRefreshToken}
                userId={lastUserId}
              />
            </>
          }
          main={
            <div className="flex h-full flex-col">
              <RequestBuilder
                scenarioId={activeScenario}
                onRun={handleRun}
                disabled={status === "running"}
              />
              <div className="flex-1 overflow-hidden p-3">
                {showEditor ? (
                  <div className="grid h-full gap-3 lg:grid-cols-2">
                    <HardeningGuidePanel scenarioId={activeScenario} />
                    <CodeEditor
                      value={editorContent}
                      onChange={setEditorContent}
                    />
                  </div>
                ) : activeScenario === "guide-overview" ? (
                  <HardeningGuidePanel scenarioId="guide-overview" />
                ) : showGuide ? (
                  <HardeningGuidePanel scenarioId={activeScenario} />
                ) : (
                  <div className="flex h-full flex-col rounded-md border border-terminal-border bg-black/50 p-4">
                    <p className="font-mono text-xs text-zinc-400">
                      {scenario?.description}
                    </p>
                    {activeScenario === "breach" && (
                      <p className="mt-4 text-xs text-terminal-amber">
                        Run Full Secure Session first, then compare with this
                        scenario.
                      </p>
                    )}
                    {activeScenario === "me" && !accessToken && (
                      <p className="mt-4 text-xs text-terminal-red">
                        No access token. Login first.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          }
          terminal={
            <TerminalPanel logs={logs} onClear={clearLogs} />
          }
        />
      </div>
    </div>
  );
}
