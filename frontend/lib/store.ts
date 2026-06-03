"use client";

import { create } from "zustand";
import type { ApiLogEntry } from "./api-client";
import type { ScenarioId } from "./scenarios";

export type ExecutionStatus =
  | "idle"
  | "running"
  | "success"
  | "error"
  | "breach_detected";

interface WorkspaceState {
  accessToken: string | null;
  capturedRefreshToken: string | null;
  status: ExecutionStatus;
  logs: ApiLogEntry[];
  activeScenario: ScenarioId;
  editorContent: string;
  lastUserId: string | null;

  setAccessToken: (token: string | null) => void;
  setCapturedRefreshToken: (token: string | null) => void;
  setStatus: (status: ExecutionStatus) => void;
  appendLogs: (entries: ApiLogEntry[]) => void;
  clearLogs: () => void;
  setActiveScenario: (id: ScenarioId) => void;
  setEditorContent: (content: string) => void;
  setLastUserId: (id: string | null) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  accessToken: null,
  capturedRefreshToken: null,
  status: "idle",
  logs: [],
  activeScenario: "guide-overview",
  editorContent: "",
  lastUserId: null,

  setAccessToken: (token) => set({ accessToken: token }),
  setCapturedRefreshToken: (token) => set({ capturedRefreshToken: token }),
  setStatus: (status) => set({ status }),
  appendLogs: (entries) =>
    set((state) => ({ logs: [...state.logs, ...entries] })),
  clearLogs: () => set({ logs: [] }),
  setActiveScenario: (id) => set({ activeScenario: id }),
  setEditorContent: (content) => set({ editorContent: content }),
  setLastUserId: (id) => set({ lastUserId: id }),
}));
