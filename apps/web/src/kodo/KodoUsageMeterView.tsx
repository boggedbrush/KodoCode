import { GaugeIcon } from "lucide-react";

import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../components/ui/sidebar";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../components/ui/tooltip";
import { cn } from "../lib/utils";
import { type KodoUsageLevel, type KodoUsageMeterEntry, kodoUsageTone } from "./usageMeter.logic";

// An out-of-date reading is drawn muted: its warning colour would claim a state nobody has confirmed.
const TONE_TEXT: Record<KodoUsageLevel | "stale", string> = {
  ok: "text-muted-foreground",
  stale: "text-muted-foreground",
  warning: "text-warning",
  critical: "text-destructive",
  exhausted: "text-destructive",
};

const TONE_FILL: Record<KodoUsageLevel | "stale", string> = {
  ok: "bg-muted-foreground",
  stale: "bg-muted-foreground/50",
  warning: "bg-warning",
  critical: "bg-destructive",
  exhausted: "bg-destructive",
};

export function KodoUsageMeterRowView({
  entry,
  resetsIn,
  resetsAt,
  onOpen,
}: {
  readonly entry: KodoUsageMeterEntry;
  readonly resetsIn: string | null;
  readonly resetsAt: string | null;
  readonly onOpen: () => void;
}) {
  const tone = kodoUsageTone(entry);
  const summary =
    entry.level === "exhausted"
      ? `${entry.providerLabel} ${entry.label} limit reached`
      : `${entry.providerLabel} ${entry.label}: ${entry.remainingPercent}% left`;
  return (
    <SidebarMenuItem>
      <Tooltip>
        <TooltipTrigger
          render={
            <SidebarMenuButton
              aria-label={`${summary}${resetsIn ? `, ${resetsIn}` : ""}. Open usage limits`}
              data-kodo-usage-level={entry.level}
              data-kodo-usage-tone={tone}
              onClick={onOpen}
            />
          }
        >
          <GaugeIcon className={TONE_TEXT[tone]} aria-hidden />
          <span className="flex min-w-0 flex-1 items-center gap-2 text-xs">
            <span className="truncate">{entry.providerLabel}</span>
            <span className="truncate text-muted-foreground">{entry.label}</span>
            <span
              className="relative ms-auto h-[3px] w-8 shrink-0 rounded-full bg-muted-foreground/25"
              aria-hidden
            >
              <span
                className={cn("absolute inset-y-0 start-0 rounded-full", TONE_FILL[tone])}
                style={{ width: `${Math.max(4, entry.usedPercent)}%` }}
              />
            </span>
            <span className={cn("w-8 shrink-0 text-end font-medium tabular-nums", TONE_TEXT[tone])}>
              {entry.level === "exhausted" ? "Out" : `${entry.remainingPercent}%`}
            </span>
          </span>
        </TooltipTrigger>
        <TooltipPopup side="top">
          <span className="flex flex-col">
            <span className="text-foreground">{summary}</span>
            {resetsIn && resetsAt ? (
              <span className="text-muted-foreground">
                {resetsIn} · {resetsAt}
              </span>
            ) : null}
            {entry.accountCount > 1 ? (
              <span className="text-muted-foreground">{entry.accountCount} accounts pooled</span>
            ) : null}
            {entry.stale ? (
              <span className="text-muted-foreground">Last reading may be out of date</span>
            ) : null}
          </span>
        </TooltipPopup>
      </Tooltip>
    </SidebarMenuItem>
  );
}

export function KodoUsageMeterListView(props: {
  readonly entries: ReadonlyArray<KodoUsageMeterEntry>;
  readonly onOpen?: () => void;
}) {
  return (
    <SidebarMenu data-kodo-usage-meter>
      {props.entries.map((entry) => (
        <KodoUsageMeterRowView
          key={entry.key}
          entry={entry}
          resetsIn={null}
          resetsAt={null}
          onOpen={props.onOpen ?? (() => {})}
        />
      ))}
    </SidebarMenu>
  );
}
