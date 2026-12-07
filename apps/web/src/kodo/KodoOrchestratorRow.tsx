import { KODO_ORCHESTRATOR_STATE_LABEL } from "@t3tools/shared/kodoOrchestrator";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../components/ui/tooltip";
import { KodoNeedsYouInbox } from "./KodoNeedsYouInbox";
import { KodoOrchestratorDot, KodoOrchestratorRowView } from "./KodoOrchestratorRowView";
import { useKodoOrchestrator } from "./useKodoOrchestrator";
import { T, Var, useGT } from "gt-react";

/**
 * The first row of the thread list, in the part of the sidebar that does not scroll: one
 * conversation across all projects, with a dot that says whether it is idle, working or needs you.
 */
export function KodoOrchestratorRow() {
  const orchestrator = useKodoOrchestrator();
  if (!orchestrator.visible) return null;
  return (
    <KodoOrchestratorRowView
      state={orchestrator.state}
      active={orchestrator.active}
      opening={orchestrator.opening}
      statusLine={orchestrator.statusLine}
      unavailable={orchestrator.unavailable}
      onOpen={orchestrator.open}
      inboxSlot={
        orchestrator.environmentId === null ? null : (
          <KodoNeedsYouInbox
            environmentId={orchestrator.environmentId}
            items={orchestrator.needsYou}
          />
        )
      }
    />
  );
}

/**
 * With the sidebar collapsed the dot alone stays at the top left, on the sidebar toggle's corner. It opens
 * the Orchestrator like the row does; it is not drawn while the sidebar shows the row.
 */
export function KodoOrchestratorCollapsedDot() {
  const gt = useGT();
  const orchestrator = useKodoOrchestrator();
  if (!orchestrator.visible) return null;
  const label = KODO_ORCHESTRATOR_STATE_LABEL[orchestrator.state];
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            data-kodo-orchestrator-collapsed
            aria-label={gt`Open Shō (将), ${{ label }}`}
            disabled={orchestrator.opening}
            onClick={orchestrator.open}
            className="pointer-events-auto absolute bottom-0.5 left-[calc(var(--workspace-titlebar-control-size)-0.375rem)] flex size-4 items-center justify-center rounded-full bg-background outline-none ring-1 ring-border focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [-webkit-app-region:no-drag]"
          />
        }
      >
        <KodoOrchestratorDot state={orchestrator.state} />
      </TooltipTrigger>
      <TooltipPopup side="bottom">
        <T>
          Shō (将), your cross-project orchestrator (<Var>{label}</Var>)
        </T>
      </TooltipPopup>
    </Tooltip>
  );
}
