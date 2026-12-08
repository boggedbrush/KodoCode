// Overview tab for Swarm: Goal card, aggregate task progress, outcome Threads, and The team.
import type { KodoSwarmSnapshot, ThreadId } from "@t3tools/contracts";
import type {
  KodoSwarmThreadStatus,
  KodoSwarmTimelineProjection,
} from "@t3tools/shared/kodoSwarmBoard";
import {
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  CircleDotIcon,
  AlertCircleIcon,
} from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";
import { SwarmMemberAvatar } from "./SwarmIcons";
import { T, Var, msg, useGT, useMessages } from "gt-react";

const STATUS_DOT: Record<KodoSwarmThreadStatus, string> = {
  done: "bg-success",
  working: "bg-info",
  "needs-you": "bg-warning",
  idle: "bg-muted-foreground/50",
};

const STATUS_LABEL: Record<KodoSwarmThreadStatus, string> = {
  done: msg("Done"),
  working: msg("Working"),
  "needs-you": msg("Needs you"),
  idle: msg("Idle"),
};

export function SwarmOverviewTab(props: {
  readonly snapshot: KodoSwarmSnapshot;
  readonly projection: KodoSwarmTimelineProjection;
  readonly onOpenThread: (threadId: ThreadId) => void;
  readonly onSelectMember: (handle: string) => void;
}) {
  const gt = useGT();
  const resolve = useMessages();
  const { snapshot, projection } = props;
  const [tasksExpanded, setTasksExpanded] = useState(false);
  const [expandedThreadIds, setExpandedThreadIds] = useState<ReadonlySet<string>>(() => {
    const last = projection.threads[projection.threads.length - 1];
    return last ? new Set([last.id]) : new Set();
  });

  const membersByHandle = new Map(snapshot.members.map((m) => [m.handle.toLowerCase(), m]));
  const coordinator = snapshot.members.find((m) => m.role === "coordinator");

  const toggleThread = (id: string) => {
    setExpandedThreadIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-4 p-4" data-kodo-swarm-tab="overview">
      {/* GOAL card */}
      <section className="rounded-xl border border-border/70 bg-card/70 p-4">
        <div className="text-2xs font-semibold tracking-wider text-muted-foreground uppercase">
          GOAL
        </div>
        <h3 className="mt-1 text-sm font-semibold text-foreground">{projection.plan.goal.title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {projection.plan.goal.line}
        </p>
      </section>

      {/* Aggregate task progress */}
      <section className="rounded-xl border border-border/70 bg-card/50">
        <button
          type="button"
          onClick={() => setTasksExpanded((v) => !v)}
          className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-accent/40"
        >
          <span className="flex items-center gap-2 font-medium text-foreground">
            <CheckCircle2Icon
              className={cn(
                "size-4 shrink-0",
                projection.totalCount > 0 && projection.doneCount === projection.totalCount
                  ? "text-success"
                  : "text-muted-foreground",
              )}
            />
            <span>
              <strong className="tabular-nums">
                <T>
                  <Var>{projection.doneCount}</Var> of <Var>{projection.totalCount}</Var>
                </T>
              </strong>{" "}
              <span className="font-normal text-muted-foreground">
                <T>tasks done</T>
              </span>
            </span>
          </span>
          {tasksExpanded ? (
            <ChevronDownIcon className="size-4 text-muted-foreground" />
          ) : (
            <ChevronRightIcon className="size-4 text-muted-foreground" />
          )}
        </button>
        {tasksExpanded && (
          <div className="divide-y divide-border/50 border-t border-border/60 px-3.5 py-1.5">
            {projection.threads.flatMap((thread) =>
              thread.tasks.map((task) => (
                <div
                  key={`${thread.id}:${task.key}`}
                  className="flex items-center justify-between gap-2 py-1.5 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {task.done ? (
                      <CheckCircle2Icon className="size-3.5 shrink-0 text-success" />
                    ) : task.state === "needs-you" || task.state === "failed" ? (
                      <AlertCircleIcon className="size-3.5 shrink-0 text-warning" />
                    ) : (
                      <CircleDotIcon className="size-3.5 shrink-0 text-info" />
                    )}
                    <span className="truncate text-foreground">{task.label}</span>
                  </span>
                  {task.memberHandle && (
                    <button
                      type="button"
                      onClick={() => props.onSelectMember(task.memberHandle!)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border/70 bg-background/80 px-1.5 py-0.5 text-2xs text-muted-foreground hover:text-foreground"
                    >
                      <span>{task.memberHandle}</span>
                    </button>
                  )}
                </div>
              )),
            )}
          </div>
        )}
      </section>

      {/* Threads */}
      <section className="flex flex-col gap-2.5">
        <h4 className="text-xs font-semibold text-foreground">
          <T>Threads</T>
        </h4>
        {projection.threads.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 p-4 text-xs text-muted-foreground">
            {snapshot.isOrchestrator
              ? gt`No delegated workstreams yet. Ask Shō (将) to delegate tasks and they will appear here automatically.`
              : gt`No delegated workstreams yet. Ask this lead to delegate tasks and they will appear here automatically.`}
          </div>
        ) : (
          projection.threads.map((thread) => {
            const expanded = expandedThreadIds.has(thread.id);
            const pct =
              thread.totalCount > 0 ? Math.round((thread.doneCount / thread.totalCount) * 100) : 0;
            return (
              <div
                key={thread.id}
                className="rounded-xl border border-border/70 bg-card/60 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleThread(thread.id)}
                  className="flex w-full items-start justify-between gap-3 p-3.5 text-left hover:bg-accent/30"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className={cn("size-2 shrink-0 rounded-full", STATUS_DOT[thread.status])}
                      />
                      <span className="truncate text-xs font-semibold text-foreground">
                        {thread.title}
                      </span>
                      <span className="text-2xs text-muted-foreground">
                        {resolve(STATUS_LABEL[thread.status])}
                      </span>
                    </div>
                    <p className="mt-1 pl-4 text-xs text-muted-foreground">{thread.goal}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 pt-0.5">
                    <div className="h-1.5 w-10 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          thread.status === "done"
                            ? "bg-success"
                            : thread.status === "needs-you"
                              ? "bg-warning"
                              : "bg-info",
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-2xs tabular-nums text-muted-foreground">
                      {thread.doneCount}/{thread.totalCount}
                    </span>
                    {expanded ? (
                      <ChevronDownIcon className="size-3.5 text-muted-foreground" />
                    ) : (
                      <ChevronRightIcon className="size-3.5 text-muted-foreground" />
                    )}
                  </div>
                </button>
                {expanded && thread.tasks.length > 0 && (
                  <div className="border-t border-border/50 px-3.5 py-2">
                    {thread.tasks.map((task) => {
                      const member = task.memberHandle
                        ? membersByHandle.get(task.memberHandle.toLowerCase())
                        : undefined;
                      return (
                        <div
                          key={task.key}
                          className="flex items-center justify-between gap-2 py-1 text-xs"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {task.done ? (
                              <CheckCircle2Icon className="size-3.5 shrink-0 text-success" />
                            ) : (
                              <CircleDotIcon className="size-3.5 shrink-0 text-info" />
                            )}
                            <span className="truncate text-muted-foreground">{task.label}</span>
                          </span>
                          {task.memberHandle && (
                            <button
                              type="button"
                              onClick={() =>
                                member
                                  ? props.onOpenThread(member.threadId)
                                  : props.onSelectMember(task.memberHandle!)
                              }
                              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border/70 bg-background px-2 py-0.5 text-2xs font-medium text-foreground hover:bg-accent/50"
                            >
                              <SwarmMemberAvatar
                                handle={task.memberHandle}
                                role="worker"
                                emoji={member?.emoji}
                                provider={member?.providerDriver ?? member?.provider}
                                retired={member?.retired ?? false}
                                size="sm"
                              />
                              <span>{task.memberHandle}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* The team */}
      {coordinator && (
        <section className="flex flex-col gap-2">
          <h4 className="text-xs font-semibold text-foreground">
            <T>The team</T>
          </h4>
          <button
            type="button"
            onClick={() => props.onOpenThread(coordinator.threadId)}
            className="flex w-full items-center gap-3 rounded-xl border border-border/70 bg-card/60 p-3 text-left transition-colors hover:bg-accent/30"
          >
            <SwarmMemberAvatar
              handle={coordinator.handle}
              role="coordinator"
              emoji={coordinator.emoji}
              provider={coordinator.providerDriver ?? coordinator.provider}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-foreground">
                {coordinator.displayName}
              </div>
              <div className="mt-0.5 truncate text-xs text-muted-foreground">
                {coordinator.lastPostPreview ?? coordinator.taskSummary ?? gt`Ready`}
              </div>
            </div>
          </button>
        </section>
      )}
    </div>
  );
}
