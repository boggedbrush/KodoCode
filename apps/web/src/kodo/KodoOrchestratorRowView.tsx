import {
  KODO_ORCHESTRATOR_STATE_LABEL,
  type KodoOrchestratorState,
} from "@t3tools/shared/kodoOrchestrator";
import { TriangleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";

import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../components/ui/sidebar";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../components/ui/tooltip";
import { KODO_ORCHESTRATOR_DOT_CLASS } from "./orchestrator.logic";
import { T, useGT } from "gt-react";

/** The status dot: a static colour, three states, announced by its label rather than its hue. */
export function KodoOrchestratorDot(props: { readonly state: KodoOrchestratorState }) {
  return (
    <span
      aria-hidden
      data-kodo-orchestrator-dot={props.state}
      className={`size-2 shrink-0 rounded-full ${KODO_ORCHESTRATOR_DOT_CLASS[props.state]}`}
    />
  );
}

/** Pure presentational view of the pinned Shō (将) orchestrator row in the sidebar. */
export function KodoOrchestratorRowView(props: {
  readonly state: KodoOrchestratorState;
  readonly active: boolean;
  readonly opening?: boolean;
  readonly statusLine: string;
  readonly unavailable?: string | null;
  readonly onOpen: () => void;
  readonly inboxSlot?: ReactNode;
}) {
  const gt = useGT();
  const label = KODO_ORCHESTRATOR_STATE_LABEL[props.state];
  const unavailable = props.unavailable ?? null;
  const button = (
    <SidebarMenuButton
      isActive={props.active}
      disabled={props.opening}
      size="lg"
      aria-label={
        props.statusLine === label
          ? gt`Shō (将), ${{ label }}`
          : gt`Shō (将), ${{ label }}, ${{ statusLine: props.statusLine }}`
      }
      onClick={props.onOpen}
    >
      <KodoOrchestratorDot state={props.state} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium">
          <T>Shō (将)</T>
        </span>
        <span
          data-kodo-orchestrator-status
          className="truncate text-xs font-normal text-sidebar-muted-foreground"
        >
          {props.statusLine}
        </span>
      </span>
      {unavailable === null ? null : (
        <TriangleAlertIcon
          aria-hidden
          data-kodo-orchestrator-unavailable
          className="size-3.5 shrink-0 text-warning"
        />
      )}
    </SidebarMenuButton>
  );
  return (
    <SidebarMenu data-kodo-orchestrator-row>
      <SidebarMenuItem>
        <div className="flex items-center gap-1">
          <div className="min-w-0 flex-1">
            {unavailable === null ? (
              button
            ) : (
              <Tooltip>
                <TooltipTrigger render={button} />
                <TooltipPopup side="right">{unavailable}</TooltipPopup>
              </Tooltip>
            )}
          </div>
          {props.inboxSlot ?? null}
        </div>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
