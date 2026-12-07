import type { KodoSwarmSnapshot, ThreadId } from "@t3tools/contracts";
import { projectKodoSwarmTimeline } from "@t3tools/shared/kodoSwarmBoard";
import { RefreshCwIcon } from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";
import { SwarmBoardTab } from "./SwarmBoardTab";
import { SwarmGraphTab } from "./SwarmGraphTab";
import { SwarmMembersTab } from "./SwarmMembersTab";
import { SwarmOverviewTab } from "./SwarmOverviewTab";
import { useGT } from "gt-react";

export type KodoSwarmTab = "overview" | "board" | "members" | "graph";

export function KodoSwarmPanelView(props: {
  readonly snapshot: KodoSwarmSnapshot;
  readonly activeTab: KodoSwarmTab;
  readonly onTabChange: (tab: KodoSwarmTab) => void;
  readonly onOpenThread: (threadId: ThreadId) => void;
  readonly onRefresh?: () => void;
  readonly onPostMessage?: (body: string) => Promise<void> | void;
  readonly posting?: boolean;
}) {
  const gt = useGT();
  const { snapshot } = props;
  const [boardMemberFilter, setBoardMemberFilter] = useState<string | null>(null);
  const projection = projectKodoSwarmTimeline(snapshot, null);
  const activeMemberCount = snapshot.members.filter((m) => !m.retired).length;
  const hasNeedsYou = snapshot.members.some((m) => m.state === "needs-you");

  const handleSelectMember = (handle: string) => {
    setBoardMemberFilter(handle);
    props.onTabChange("board");
  };

  const tabs: ReadonlyArray<{
    readonly id: KodoSwarmTab;
    readonly label: string;
    readonly count?: number;
  }> = [
    { id: "overview", label: gt`Overview` },
    { id: "board", label: gt`Board`, count: snapshot.posts.length },
    { id: "members", label: gt`Members`, count: activeMemberCount },
    { id: "graph", label: gt`Graph` },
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
            {hasNeedsYou ? gt`Needs you` : snapshot.live ? gt`Live` : gt`Idle`}
          </span>
          {props.onRefresh ? (
            <button
              type="button"
              aria-label={gt`Refresh Swarm`}
              onClick={props.onRefresh}
              className="inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <RefreshCwIcon className="size-3" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Sub-tabs */}
      <div
        role="tablist"
        aria-label={gt`Swarm views`}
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
            posting={props.posting ?? false}
            onPostMessage={async (body) => {
              await props.onPostMessage?.(body);
            }}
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
