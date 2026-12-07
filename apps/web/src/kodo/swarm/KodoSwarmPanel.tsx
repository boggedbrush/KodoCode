// Main 4-panel Swarm side pane: Overview, Board, Members, and Graph (Hive & Mentions).
import { useAtomRefresh, useAtomValue } from "@effect/atom-react";
import type { EnvironmentId, ThreadId } from "@t3tools/contracts";
import { projectKodoSwarmTimeline } from "@t3tools/shared/kodoSwarmBoard";
import * as AsyncResult from "effect/reactivity/AsyncResult";
import { RefreshCwIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "~/lib/utils";
import { serverEnvironment } from "~/state/server";
import { useOrchestrationCommand } from "~/state/use-orchestration-command";
import { SwarmBoardTab } from "./SwarmBoardTab";
import { SwarmGraphTab } from "./SwarmGraphTab";
import { SwarmMembersTab } from "./SwarmMembersTab";
import { SwarmOverviewTab } from "./SwarmOverviewTab";

export type KodoSwarmTab = "overview" | "board" | "members" | "graph";

export function KodoSwarmPanel(props: {
  readonly environmentId: EnvironmentId;
  readonly threadId: ThreadId;
  readonly activeTab: KodoSwarmTab;
  readonly onTabChange: (tab: KodoSwarmTab) => void;
  readonly onOpenThread: (threadId: ThreadId) => void;
}) {
  const atom = serverEnvironment.kodoSwarmSnapshot({
    environmentId: props.environmentId,
    input: { threadId: props.threadId },
  });
  const refresh = useAtomRefresh(atom);
  const result = useAtomValue(atom);
  const snapshot = AsyncResult.getOrElse(result, () => null);
  const postCommand = useOrchestrationCommand(serverEnvironment.postKodoSwarmMessage);

  const [posting, setPosting] = useState(false);
  const [boardMemberFilter, setBoardMemberFilter] = useState<string | null>(null);

  // Poll only while the swarm is live; idle swarms do zero polling.
  const isLive = snapshot?.live === true;
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- polls snapshot while swarm is live
  useEffect(() => {
    if (!isLive) return;
    const timer = window.setInterval(() => refresh(), 3_000);
    return () => window.clearInterval(timer);
  }, [isLive, refresh]);

  const projection = snapshot ? projectKodoSwarmTimeline(snapshot, null) : null;
  const activeMemberCount = snapshot ? snapshot.members.filter((m) => !m.retired).length : 0;

  const handleSelectMember = (handle: string) => {
    setBoardMemberFilter(handle);
    props.onTabChange("board");
  };

  const handlePostMessage = async (body: string) => {
    setPosting(true);
    try {
      await postCommand({
        environmentId: props.environmentId,
        input: { threadId: props.threadId, body },
      });
      refresh();
    } catch (error) {
      setPosting(false);
      throw error;
    }
    setPosting(false);
  };

  if (AsyncResult.isFailure(result)) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-xs text-muted-foreground">
        <p className="font-medium text-destructive">Failed to load Swarm</p>
        <p className="max-w-xs break-words text-2xs">{String(result.cause)}</p>
        <button
          type="button"
          onClick={() => refresh()}
          className="rounded-md border border-border px-2.5 py-1 text-xs text-foreground hover:bg-accent"
        >
          Retry
        </button>
      </div>
    );
  }

  if (snapshot === null || projection === null) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-xs text-muted-foreground">
        Loading Swarm…
      </div>
    );
  }

  const hasNeedsYou = snapshot.members.some((m) => m.state === "needs-you");
  const tabs: ReadonlyArray<{
    readonly id: KodoSwarmTab;
    readonly label: string;
    readonly count?: number;
  }> = [
    { id: "overview", label: "Overview" },
    { id: "board", label: "Board", count: snapshot.posts.length },
    { id: "members", label: "Members", count: activeMemberCount },
    { id: "graph", label: "Graph" },
  ];

  return (
    <div
      data-kodo-swarm-panel
      className="flex h-full min-h-0 flex-col bg-background text-foreground"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-1">
        <h2 className="truncate text-sm font-semibold text-foreground">{snapshot.title}</h2>
        <div className="flex shrink-0 items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 text-2xs font-medium",
              hasNeedsYou
                ? "text-warning"
                : snapshot.live
                  ? "text-success"
                  : "text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                hasNeedsYou
                  ? "bg-warning"
                  : snapshot.live
                    ? "bg-success"
                    : "bg-muted-foreground/60",
              )}
            />
            {hasNeedsYou ? "Needs you" : snapshot.live ? "Live" : "Idle"}
          </span>
          <button
            type="button"
            aria-label="Refresh Swarm"
            onClick={() => refresh()}
            className="inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <RefreshCwIcon className="size-3" />
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div
        role="tablist"
        aria-label="Swarm views"
        className="flex items-center gap-4 border-b border-border/60 px-4"
      >
        {tabs.map((tab) => {
          const active = props.activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => props.onTabChange(tab.id)}
              className={cn(
                "relative inline-flex items-center gap-1.5 py-2 text-xs font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="text-2xs tabular-nums text-muted-foreground">{tab.count}</span>
              )}
              {active && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-foreground" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active tab body */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {props.activeTab === "overview" && (
          <SwarmOverviewTab
            snapshot={snapshot}
            projection={projection}
            onOpenThread={props.onOpenThread}
            onSelectMember={handleSelectMember}
          />
        )}
        {props.activeTab === "board" && (
          <SwarmBoardTab
            snapshot={snapshot}
            initialMemberFilter={boardMemberFilter}
            posting={posting}
            onPostMessage={handlePostMessage}
          />
        )}
        {props.activeTab === "members" && (
          <SwarmMembersTab snapshot={snapshot} onOpenThread={props.onOpenThread} />
        )}
        {props.activeTab === "graph" && (
          <SwarmGraphTab snapshot={snapshot} onSelectMember={handleSelectMember} />
        )}
      </div>
    </div>
  );
}
