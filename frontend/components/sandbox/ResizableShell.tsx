"use client";

import { Group, Panel, Separator } from "react-resizable-panels";

const SIDEBAR_WIDTH = "300px";

export function ResizableShell({
  sidebar,
  main,
  terminal,
}: {
  sidebar: React.ReactNode;
  main: React.ReactNode;
  terminal: React.ReactNode;
}) {
  return (
    <div className="h-[calc(100vh-3.5rem)] w-full min-h-0">
      <div className="flex h-full min-h-0 flex-col md:hidden">
        <aside className="max-h-[38vh] shrink-0 overflow-y-auto border-b border-terminal-border bg-cyber-black/90">
          {sidebar}
        </aside>
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1">{main}</div>
          <div className="h-[38vh] shrink-0 border-t border-terminal-border p-2">
            {terminal}
          </div>
        </div>
      </div>

      <div
        className="hidden h-full w-full md:grid"
        style={{
          gridTemplateColumns: `${SIDEBAR_WIDTH} 1fr`,
        }}
      >
        <aside className="h-full min-w-0 overflow-y-auto border-r border-terminal-border bg-cyber-black/90">
          {sidebar}
        </aside>

        <div className="h-full min-h-0 min-w-0">
          <Group orientation="vertical" className="h-full w-full">
            <Panel defaultSize={58} minSize={25}>
              <div className="h-full min-h-0 overflow-hidden">{main}</div>
            </Panel>
            <Separator className="h-1.5 shrink-0 bg-terminal-border transition hover:bg-cyber-cyan/50" />
            <Panel defaultSize={42} minSize={18}>
              <div className="h-full min-h-0 p-2">{terminal}</div>
            </Panel>
          </Group>
        </div>
      </div>
    </div>
  );
}
