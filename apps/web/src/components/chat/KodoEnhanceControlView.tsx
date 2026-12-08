import { useGT, T } from "gt-react";
import { Undo2Icon, WandIcon } from "lucide-react";
import { memo, type PointerEvent } from "react";

import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";
import { ComposerControl } from "./ComposerControl";

// Keeps the editor's selection and focus while the button is pressed.
const keepFocus = (event: PointerEvent) => event.preventDefault();

export const KodoEnhanceControlView = memo(function KodoEnhanceControlView(props: {
  readonly enhancing: boolean;
  readonly canUndo: boolean;
  readonly blocked: boolean;
  readonly tooltipText: string;
  readonly onEnhance: () => void;
  readonly onUndo: () => void;
  readonly onCancel: () => void;
}) {
  const gt = useGT();
  if (props.enhancing) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <ComposerControl
              data-kodo-enhance="enhancing"
              aria-busy="true"
              aria-label={gt`Enhancing prompt. Click to cancel`}
              className="shrink-0"
              onPointerDown={keepFocus}
              onClick={props.onCancel}
            />
          }
        >
          <Spinner aria-hidden="true" />
          <span className="@max-[480px]/composer-surface:hidden" data-composer-control-label>
            <T>Enhancing…</T>
          </span>
        </TooltipTrigger>
        <TooltipPopup side="top">
          <T>Enhancing your prompt. Click to cancel.</T>
        </TooltipPopup>
      </Tooltip>
    );
  }

  return (
    <>
      {props.canUndo ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                data-kodo-enhance="undo"
                aria-label={gt`Undo enhance`}
                className="shrink-0"
                onPointerDown={keepFocus}
                onClick={props.onUndo}
              >
                <Undo2Icon />
              </Button>
            }
          />
          <TooltipPopup side="top">
            <T>Undo enhance</T>
          </TooltipPopup>
        </Tooltip>
      ) : null}
      <Tooltip>
        <TooltipTrigger
          render={
            // Span keeps the tooltip reachable while the button is disabled.
            <span className="inline-flex shrink-0" data-kodo-enhance-anchor />
          }
        >
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            data-kodo-enhance="idle"
            aria-label={gt`Enhance prompt`}
            aria-disabled={props.blocked || undefined}
            onPointerDown={keepFocus}
            onClick={() => {
              if (!props.blocked) props.onEnhance();
            }}
          >
            <WandIcon />
          </Button>
        </TooltipTrigger>
        <TooltipPopup side="top">{props.tooltipText}</TooltipPopup>
      </Tooltip>
    </>
  );
});
