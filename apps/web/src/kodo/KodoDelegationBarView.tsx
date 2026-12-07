import type { KodoLead } from "@t3tools/contracts";
import { ArrowUpLeftIcon, BotIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "../components/ui/button";
import { SwarmBadgeIcon } from "./swarm/SwarmIcons";
import { T, part, plural, useGT } from "gt-react";

const BAR_CLASS =
  "flex min-h-8 shrink-0 items-center gap-2 border-b border-border/60 bg-background pl-(--workspace-gutter-start) pr-(--workspace-gutter-end) text-xs text-muted-foreground";

export function KodoLeadDelegationBarView(props: {
  readonly leadKind: KodoLead["kind"];
  readonly parts: ReadonlyArray<string>;
  readonly savings?: string | null;
  readonly quietCount?: number;
  readonly onOpenSwarm?: (() => void) | undefined;
}) {
  const gt = useGT();
  const quiet = props.quietCount ?? 0;
  return (
    <div data-kodo-delegation-bar data-kodo-lead-usage className={BAR_CLASS}>
      <SwarmBadgeIcon className="size-3.5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-0.5">
        {props.parts.length === 0 ? (
          <span>
            {props.leadKind === "swarm"
              ? gt`Shō (将) · Cross-project orchestrator`
              : gt`Sub-agents`}
          </span>
        ) : (
          <span className="tabular-nums">{props.parts.join(" · ")}</span>
        )}
        {props.savings == null ? null : (
          <span className="font-medium text-foreground">{props.savings}</span>
        )}
        {quiet === 0 ? null : (
          // KODO: quiet-watch - the server's watchdog finds a worker's running turn silent
          <span data-kodo-quiet-workers className="font-medium text-warning-foreground">
            {gt`${plural(
              { count: quiet },
              { "=1": "1 worker quiet", other: part`${{ count: quiet }} workers quiet` },
            )}`}
          </span>
        )}
      </div>
      {props.onOpenSwarm ? (
        <Button size="micro" variant="outline" onClick={props.onOpenSwarm}>
          <SwarmBadgeIcon className="size-3" />
          <span>
            <T>Swarm</T>
          </span>
        </Button>
      ) : null}
    </div>
  );
}

export function KodoWorkerDelegationBarView(props: {
  readonly leadTitle: string;
  readonly onOpenParent: (() => void) | null;
  readonly modeLabel: string;
  readonly modelLabel: string;
  readonly quietSlot?: ReactNode;
  readonly onOpenSwarm?: (() => void) | undefined;
}) {
  return (
    <div data-kodo-delegation-bar data-kodo-worker-header className={BAR_CLASS}>
      <BotIcon aria-hidden className="size-3.5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
        <span>
          <T>Worker of</T>
        </span>
        {props.onOpenParent === null ? (
          <span className="truncate font-medium text-foreground">{props.leadTitle}</span>
        ) : (
          <span className="flex min-w-0 max-w-64">
            <Button size="micro" variant="link" onClick={props.onOpenParent}>
              <ArrowUpLeftIcon />
              <span className="truncate">{props.leadTitle}</span>
            </Button>
          </span>
        )}
        <span aria-hidden>·</span>
        <span>{props.modeLabel}</span>
        <span aria-hidden>·</span>
        <span className="truncate">{props.modelLabel}</span>
        {props.quietSlot ?? null}
      </div>
      {props.onOpenSwarm ? (
        <Button size="micro" variant="outline" onClick={props.onOpenSwarm}>
          <SwarmBadgeIcon className="size-3" />
          <span>
            <T>Swarm</T>
          </span>
        </Button>
      ) : null}
    </div>
  );
}
