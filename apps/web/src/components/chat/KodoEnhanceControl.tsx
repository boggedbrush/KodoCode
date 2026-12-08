// Kodo prompt enhance: the footer control that rewrites the draft, with undo and cancel.
// It sits beside the dictation button. Both are icon buttons, so neither collapses with
// the controls bar when the composer narrows.
import { useGT } from "gt-react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { memo, type PointerEvent } from "react";

import type {
  EnvironmentId,
  KodoInteractionMode,
  KodoPromptEnhancePreset,
} from "@t3tools/contracts";
import * as Option from "effect/Option";

import { updateClientSettings, useClientSettings } from "../../hooks/useSettings";
import {
  KODO_PROMPT_ENHANCE_PRESET_OPTIONS,
  kodoPromptEnhancePresetOption,
  promptEnhanceBlock,
} from "../../kodo/promptEnhance.logic";
import { usePromptEnhance } from "../../kodo/usePromptEnhance";
import { usePreparedConnection } from "../../state/session";
import { Button } from "../ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "../ui/menu";
import { KodoEnhanceControlView } from "./KodoEnhanceControlView";

// Keeps the editor's selection and focus while the button is pressed.
const keepFocus = (event: PointerEvent) => event.preventDefault();

function enhanceTooltip(
  gt: ReturnType<typeof useGT>,
  input: {
    reason: string | null;
    draft: string;
    preset: KodoPromptEnhancePreset;
  },
) {
  const presetLabel = kodoPromptEnhancePresetOption(input.preset).label;
  const block = promptEnhanceBlock(input.draft);
  if (input.reason !== null)
    return gt`Enhance prompt (${{ presetLabel }}): ${{ reason: input.reason }}`;
  if (block?.kind === "too-long") {
    return gt`Enhance prompt (${{ presetLabel }}): drafts up to ${{ limit: block.limit.toLocaleString() }} characters`;
  }
  if (block?.kind === "empty") return gt`Enhance prompt (${{ presetLabel }}): write a draft first`;
  return gt`Enhance prompt (${{ presetLabel }}): rewrite it to be clearer and more complete`;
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
  const gt = useGT();
  const settings = useClientSettings();
  const preset = settings.kodoPromptEnhancePreset;
  const prepared = Option.getOrNull(usePreparedConnection(props.environmentId));
  const { enhancing, canUndo, enhance, cancel, undo } = usePromptEnhance({
    draft: props.draft,
    interactionMode: props.interactionMode,
    preset,
    prepared,
    replaceDraft: props.replaceDraft,
  });
  const reason =
    prepared === null ? gt`Not connected to this environment` : props.unavailableReason;
  const blocked = reason !== null || promptEnhanceBlock(props.draft) !== null;

  return (
    <>
      <KodoEnhanceControlView
        enhancing={enhancing}
        canUndo={canUndo}
        blocked={blocked}
        tooltipText={enhanceTooltip(gt, { reason, draft: props.draft, preset })}
        onEnhance={() => void enhance()}
        onUndo={undo}
        onCancel={cancel}
      />
      {!enhancing ? (
        <Menu>
          <MenuTrigger
            render={
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                data-kodo-enhance="preset-trigger"
                aria-label={gt`Enhance style: ${{ label: kodoPromptEnhancePresetOption(preset).label }}`}
                className="shrink-0"
                onPointerDown={keepFocus}
              />
            }
          >
            <ChevronDownIcon className="size-3" aria-hidden="true" />
          </MenuTrigger>
          <MenuPopup side="top" align="end">
            {KODO_PROMPT_ENHANCE_PRESET_OPTIONS.map((option) => (
              <MenuItem
                key={option.preset}
                onClick={() => updateClientSettings({ kodoPromptEnhancePreset: option.preset })}
              >
                <span className="flex w-full items-center justify-between gap-3">
                  <span className="grid gap-0.5">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">{option.tagline}</span>
                  </span>
                  {preset === option.preset ? (
                    <CheckIcon className="size-3.5 shrink-0" aria-hidden="true" />
                  ) : null}
                </span>
              </MenuItem>
            ))}
          </MenuPopup>
        </Menu>
      ) : null}
    </>
  );
});
