// Kodo prompt enhance: the footer control that rewrites the draft, with undo and cancel.
// It sits beside the dictation button. Both are icon buttons, so neither collapses with
// the controls bar when the composer narrows.
import { memo } from "react";

import type { EnvironmentId, KodoInteractionMode } from "@t3tools/contracts";
import * as Option from "effect/Option";

import { promptEnhanceBlock } from "../../kodo/promptEnhance.logic";
import { usePromptEnhance } from "../../kodo/usePromptEnhance";
import { usePreparedConnection } from "../../state/session";
import { KodoEnhanceControlView } from "./KodoEnhanceControlView";

function enhanceTooltip(input: { reason: string | null; draft: string }) {
  const block = promptEnhanceBlock(input.draft);
  if (input.reason !== null) return `Enhance prompt: ${input.reason}`;
  if (block?.kind === "too-long") {
    return `Enhance prompt: drafts up to ${block.limit.toLocaleString()} characters`;
  }
  if (block?.kind === "empty") return "Enhance prompt: write a draft first";
  return "Enhance prompt: rewrite it to be clearer and more complete";
}

export const KodoEnhanceControl = memo(function KodoEnhanceControl(props: {
  /** The environment that owns the draft's thread; the rewrite runs on its text generation model. */
  environmentId: EnvironmentId;
  draft: string;
  interactionMode: KodoInteractionMode;
  /** Why Enhance cannot run right now, such as no provider; null when it can. */
  unavailableReason: string | null;
  replaceDraft: (expected: string, next: string) => boolean;
}) {
  const prepared = Option.getOrNull(usePreparedConnection(props.environmentId));
  const { enhancing, canUndo, enhance, cancel, undo } = usePromptEnhance({
    draft: props.draft,
    interactionMode: props.interactionMode,
    prepared,
    replaceDraft: props.replaceDraft,
  });
  const reason = prepared === null ? "Not connected to this environment" : props.unavailableReason;
  const blocked = reason !== null || promptEnhanceBlock(props.draft) !== null;

  return (
    <KodoEnhanceControlView
      enhancing={enhancing}
      canUndo={canUndo}
      blocked={blocked}
      tooltipText={enhanceTooltip({ reason, draft: props.draft })}
      onEnhance={() => void enhance()}
      onUndo={undo}
      onCancel={cancel}
    />
  );
});
