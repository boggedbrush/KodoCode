import { useAtomRefresh, useAtomValue } from "@effect/atom-react";
import type {
  EnvironmentId,
  KodoLead,
  OrchestrationV2Subagent,
  ThreadId,
} from "@t3tools/contracts";
import * as AsyncResult from "effect/reactivity/AsyncResult";
import { useEffect, useRef } from "react";

import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import { kodoQuietLabel } from "@t3tools/shared/kodoOrchestrator";

import { useNowMinute } from "../hooks/useNowMinute";
import { useQuietThreadShell } from "../state/entities";
import { serverEnvironment } from "../state/server";
import { KodoLeadDelegationBarView, KodoWorkerDelegationBarView } from "./KodoDelegationBarView";
import { useKodoQuietWorkerCount } from "./useKodoNeedsYou";
import {
  describeKodoDelegationUsage,
  kodoUsageRefreshKey,
  kodoWorkerModeLabel,
  kodoWorkerOf,
} from "./delegationBar.logic";

function LeadUsageLine(props: {
  readonly environmentId: EnvironmentId;
  readonly threadId: ThreadId;
  readonly leadKind: KodoLead["kind"];
  readonly subagents: ReadonlyArray<OrchestrationV2Subagent> | null;
  readonly onOpenSwarm?: (() => void) | undefined;
}) {
  const atom = serverEnvironment.kodoDelegationUsage({
    environmentId: props.environmentId,
    input: { threadId: props.threadId },
  });
  const refresh = useAtomRefresh(atom);
  const key = kodoUsageRefreshKey(props.subagents);
  // The atom reads once when it mounts; only a worker starting or finishing after that is a reason to read again.
  const readFor = useRef(key);
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- re-reads server-held usage when a worker starts or finishes
  useEffect(() => {
    if (readFor.current === key) return;
    readFor.current = key;
    refresh();
  }, [key, refresh]);
  const usage = AsyncResult.getOrElse(useAtomValue(atom), () => null);
  const quiet = useKodoQuietWorkerCount(props.environmentId, props.threadId);
  const view = usage === null ? null : describeKodoDelegationUsage(usage);
  if (view === null && quiet === 0 && !props.onOpenSwarm) return null;
  const parts = [view?.lead ?? null, view?.workers ?? null].filter(
    (part): part is string => part !== null,
  );
  return (
    <KodoLeadDelegationBarView
      leadKind={props.leadKind}
      parts={parts}
      savings={view?.savings ?? null}
      quietCount={quiet}
      onOpenSwarm={props.onOpenSwarm}
    />
  );
}

/** "Quiet for 7m" while the server's watchdog finds this worker's running turn silent; nothing otherwise. */
function WorkerQuiet(props: {
  readonly environmentId: EnvironmentId;
  readonly threadId: ThreadId | null;
}) {
  const shell = useQuietThreadShell(
    props.threadId === null ? null : scopeThreadRef(props.environmentId, props.threadId),
  );
  const nowMinute = useNowMinute();
  if (shell?.kodoQuiet === undefined) return null;
  return (
    <>
      <span aria-hidden>·</span>
      <span data-kodo-worker-quiet className="font-medium text-warning-foreground">
        {kodoQuietLabel(shell.kodoQuiet.since, Date.parse(`${nowMinute}:00.000Z`))}
      </span>
    </>
  );
}

/**
 * One quiet line under the thread header. A worker says whose it is (with a way back), its mode and
 * its model; a lead says what it and its workers spent, and what delegating saved. Nothing for any
 * other thread.
 */
export function KodoDelegationBar(props: {
  readonly environmentId: EnvironmentId;
  readonly threadId: ThreadId | null;
  readonly lead: KodoLead | null | undefined;
  readonly relationshipToParent: string | null | undefined;
  readonly parent: {
    readonly title: string;
    readonly kodoLead?: KodoLead | null | undefined;
  } | null;
  readonly onOpenParent: (() => void) | null;
  readonly mode: unknown;
  readonly modelLabel: string;
  readonly subagents: ReadonlyArray<OrchestrationV2Subagent> | null;
  readonly onOpenSwarm?: (() => void) | undefined;
}) {
  const worker = kodoWorkerOf({
    relationshipToParent: props.relationshipToParent,
    parent: props.parent,
  });
  if (worker === null) {
    // KODO: swarm-delegate - Shō (将) and Sub-agents leads show usage + Swarm panel button
    return props.lead != null && props.threadId !== null ? (
      <LeadUsageLine
        environmentId={props.environmentId}
        threadId={props.threadId}
        leadKind={props.lead.kind}
        subagents={props.subagents}
        onOpenSwarm={props.onOpenSwarm}
      />
    ) : null;
  }
  return (
    <KodoWorkerDelegationBarView
      leadTitle={worker.leadTitle}
      onOpenParent={props.onOpenParent}
      modeLabel={kodoWorkerModeLabel(props.mode)}
      modelLabel={props.modelLabel}
      quietSlot={<WorkerQuiet environmentId={props.environmentId} threadId={props.threadId} />}
      onOpenSwarm={props.onOpenSwarm}
    />
  );
}
