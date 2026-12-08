// Main 4-panel Swarm side pane: Overview, Board, Members, and Graph (Hive & Mentions).
import { useAtomRefresh, useAtomValue } from "@effect/atom-react";
import type { EnvironmentId, ThreadId } from "@t3tools/contracts";
import * as AsyncResult from "effect/reactivity/AsyncResult";
import { useEffect, useState } from "react";

import { serverEnvironment } from "~/state/server";
import { useOrchestrationCommand } from "~/state/use-orchestration-command";
import { KodoSwarmPanelView, type KodoSwarmTab } from "./KodoSwarmPanelView";
import { T } from "gt-react";

export type { KodoSwarmTab };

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

  // Poll only while the swarm is live; idle swarms do zero polling.
  const isLive = snapshot?.live === true;
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- polls snapshot while swarm is live
  useEffect(() => {
    if (!isLive) return;
    const timer = window.setInterval(() => refresh(), 3_000);
    return () => window.clearInterval(timer);
  }, [isLive, refresh]);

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
        <p className="font-medium text-destructive">
          <T>Failed to load Swarm</T>
        </p>
        <p className="max-w-xs break-words text-2xs">{String(result.cause)}</p>
        <button
          type="button"
          onClick={() => refresh()}
          className="rounded-md border border-border px-2.5 py-1 text-xs text-foreground hover:bg-accent"
        >
          <T>Retry</T>
        </button>
      </div>
    );
  }

  if (snapshot === null) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-xs text-muted-foreground">
        <T>Loading Swarm…</T>
      </div>
    );
  }

  return (
    <KodoSwarmPanelView
      snapshot={snapshot}
      activeTab={props.activeTab}
      onTabChange={props.onTabChange}
      onOpenThread={props.onOpenThread}
      onRefresh={() => refresh()}
      onPostMessage={handlePostMessage}
      posting={posting}
    />
  );
}
