import type {
  KodoInteractionMode,
  KodoPromptEnhancePreset,
  ProviderDriverKind,
  ThreadInteractionMode,
} from "@t3tools/contracts";
import { CheckIcon, ChevronDownIcon, ShieldCheckIcon, Undo2Icon, WandIcon } from "lucide-react";
import { Fragment, type ReactNode } from "react";

import { ComposerBanner } from "../components/chat/ComposerBanner";
import { ComposerControl } from "../components/chat/ComposerControl";
import { ComposerSurface, composerMainSurfaceClassName } from "../components/chat/ComposerSurface";
import { KodoInteractionModeChip } from "../components/chat/KodoInteractionModePicker";
import { ProviderInstanceIcon, providerTextColor } from "../components/chat/ProviderInstanceIcon";
import { Button } from "../components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "../components/ui/menu";
import { cn } from "~/lib/utils";
import {
  KODO_PROMPT_ENHANCE_PRESET_OPTIONS,
  kodoPromptEnhancePresetOption,
} from "./promptEnhance.logic";
import { T, useGT, useMessages } from "gt-react";

export interface KodoWelcomeAppComposerProps {
  readonly interactionMode: KodoInteractionMode;
  readonly onInteractionModeChange?: (mode: KodoInteractionMode) => void;
  readonly modelDriver: ProviderDriverKind;
  readonly modelLabel: string;
  readonly onModelClick?: () => void;
  readonly draft: string;
  readonly placeholder?: string;
  readonly showCaret?: boolean;
  readonly shimmering?: boolean;
  readonly retyping?: boolean;
  readonly wandBursting?: boolean;
  readonly canUndo?: boolean;
  readonly showEnhance?: boolean;
  readonly enhancePreset?: KodoPromptEnhancePreset;
  readonly onEnhancePresetChange?: (preset: KodoPromptEnhancePreset) => void;
  readonly onWandClick?: () => void;
  readonly onUndoClick?: () => void;
  readonly onSendClick?: () => void;
  readonly banner?: ReactNode;
}

const TOKEN_SPLIT_RE = /(@[\w./-]+|\$[\w-]+)/g;

function renderHighlightedDraft(draft: string) {
  const parts = draft.split(TOKEN_SPLIT_RE);
  return parts.map((part, index) => {
    if (part.length === 0) return null;
    if (part.startsWith("@") || part.startsWith("$")) {
      return (
        <span
          // oxlint-disable-next-line react/no-array-index-key -- static tokenized draft string
          key={index}
          data-kodo-token-chip=""
          className="inline-flex items-center rounded-md bg-accent/80 px-1.5 py-0.5 font-mono text-xs text-foreground"
        >
          {part}
        </span>
      );
    }
    return (
      // oxlint-disable-next-line react/no-array-index-key -- static tokenized draft string
      <Fragment key={index}>{part}</Fragment>
    );
  });
}

function isKodoInteractionMode(mode: ThreadInteractionMode): mode is KodoInteractionMode {
  return mode === "ask" || mode === "plan" || mode === "code" || mode === "review";
}

export function KodoWelcomeAppComposer(props: KodoWelcomeAppComposerProps) {
  const preset = props.enhancePreset ?? "balanced";
  const gt = useGT();
  const m = useMessages();
  const presetLabel = m(kodoPromptEnhancePresetOption(preset).label);
  const hasDraft = props.draft.trim().length > 0;
  const modelColor = providerTextColor(props.modelDriver);

  const handleModeChange = (mode: ThreadInteractionMode) => {
    if (isKodoInteractionMode(mode)) {
      props.onInteractionModeChange?.(mode);
    }
  };

  return (
    <ComposerSurface.Shell>
      {props.banner ? (
        <ComposerBanner.Dock>
          <ComposerBanner.Column>
            <ComposerBanner.Attachment>{props.banner}</ComposerBanner.Attachment>
          </ComposerBanner.Column>
        </ComposerBanner.Dock>
      ) : null}
      <ComposerSurface.Host>
        <div
          data-kodo-retype-glow={props.retyping ? "" : undefined}
          className={composerMainSurfaceClassName("transition-colors duration-200")}
        >
          <div
            data-chat-composer-surface="true"
            data-kodo-enhance-shimmer={props.shimmering ? "" : undefined}
            className="relative overflow-hidden rounded-2xl transition-colors duration-200"
          >
            <div className="min-h-14 px-4 pt-3.5 pb-2.5 text-sm leading-relaxed whitespace-pre-wrap">
              {hasDraft ? (
                <span className="text-foreground">
                  {renderHighlightedDraft(props.draft)}
                  {props.showCaret ? <span data-kodo-caret="" aria-hidden="true" /> : null}
                </span>
              ) : (
                <span className="text-placeholder">
                  {props.placeholder ?? gt`Ask anything...`}
                  {props.showCaret ? <span data-kodo-caret="" aria-hidden="true" /> : null}
                </span>
              )}
            </div>

            <div
              data-chat-composer-footer="true"
              className="flex min-w-0 flex-wrap items-center justify-between gap-2 px-2 pb-2"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-0.5">
                <KodoInteractionModeChip
                  interactionMode={props.interactionMode}
                  size="sm"
                  onInteractionModeChange={handleModeChange}
                />
                <ComposerControl
                  size="sm"
                  aria-label={gt`Model: ${{ model: props.modelLabel }}`}
                  onClick={props.onModelClick}
                >
                  <span
                    className={cn("inline-flex shrink-0 items-center", modelColor.className)}
                    style={modelColor.style}
                  >
                    <ProviderInstanceIcon
                      driverKind={props.modelDriver}
                      displayName={props.modelLabel}
                      size="compact"
                    />
                  </span>
                  <span data-composer-control-label>{props.modelLabel}</span>
                </ComposerControl>
                <ComposerControl size="sm" aria-label={gt`Permissions: Full access`}>
                  <ShieldCheckIcon className="size-3.5 shrink-0" aria-hidden="true" />
                  <span data-composer-control-label>
                    <T>Full access</T>
                  </span>
                </ComposerControl>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {props.showEnhance ? (
                  <>
                    {props.canUndo ? (
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        data-kodo-enhance="undo"
                        aria-label={gt`Undo enhance`}
                        onClick={props.onUndoClick}
                      >
                        <Undo2Icon />
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      data-kodo-enhance="idle"
                      data-kodo-wand-btn=""
                      data-bursting={props.wandBursting ? "true" : undefined}
                      aria-label={gt`Enhance prompt (${{ presetLabel }})`}
                      onClick={props.onWandClick}
                    >
                      <WandIcon />
                    </Button>
                    <Menu>
                      <MenuTrigger
                        render={
                          <Button
                            type="button"
                            size="icon-xs"
                            variant="ghost"
                            data-kodo-enhance="preset-trigger"
                            aria-label={gt`Enhance style: ${{ presetLabel }}`}
                          />
                        }
                      >
                        <ChevronDownIcon className="size-3" aria-hidden="true" />
                      </MenuTrigger>
                      <MenuPopup side="top" align="end">
                        {KODO_PROMPT_ENHANCE_PRESET_OPTIONS.map((option) => (
                          <MenuItem
                            key={option.preset}
                            onClick={() => props.onEnhancePresetChange?.(option.preset)}
                          >
                            <span className="flex w-full items-center justify-between gap-3">
                              <span className="grid gap-0.5">
                                <span className="font-medium">{m(option.label)}</span>
                                <span className="text-xs text-muted-foreground">
                                  {m(option.tagline)}
                                </span>
                              </span>
                              {preset === option.preset ? (
                                <CheckIcon className="size-3.5 shrink-0" aria-hidden="true" />
                              ) : null}
                            </span>
                          </MenuItem>
                        ))}
                      </MenuPopup>
                    </Menu>
                  </>
                ) : null}

                <button
                  type="button"
                  aria-label={gt`Send message`}
                  disabled={!hasDraft}
                  onClick={props.onSendClick}
                  className={cn(
                    "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-message-action text-message-action-foreground transition-colors hover:bg-message-action-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-default disabled:opacity-64",
                  )}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M8 3L8 13M8 3L4 7M8 3L12 7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </ComposerSurface.Host>
    </ComposerSurface.Shell>
  );
}
