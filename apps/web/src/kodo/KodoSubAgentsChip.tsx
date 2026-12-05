import { NetworkIcon } from "lucide-react";
import { memo } from "react";

import { cn } from "~/lib/utils";
import { ComposerControl } from "../components/chat/ComposerControl";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../components/ui/tooltip";
import { useKodoSubAgentsStatus } from "./subAgentsStatus";

const ON_DESCRIPTION =
  "Sub-agents is on. This thread designs, delegates to workers, and verifies their results instead of editing files itself.";
const OFF_DESCRIPTION =
  "Sub-agents is off. Turn it on and this thread leads workers instead of doing the work itself.";

/** The footer switch beside the mode chip: on or off, disabled with its reason when it cannot be flipped. */
export const KodoSubAgentsChip = memo(function KodoSubAgentsChip(props: { size?: "sm" | "xs" }) {
  const status = useKodoSubAgentsStatus();
  if (status === null) return null;
  const { toggle, onToggle } = status;
  const size = props.size ?? "sm";
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex" data-kodo-sub-agents-trigger />}>
        <ComposerControl
          size={size}
          disabled={toggle.disabled}
          aria-pressed={toggle.checked}
          aria-label={`Sub-agents: ${toggle.checked ? "on" : "off"}`}
          data-kodo-sub-agents-chip={toggle.checked ? "on" : "off"}
          className={cn("ps-1.5", toggle.checked && "text-mode-code [&_svg]:text-mode-code!")}
          onClick={() => onToggle(!toggle.checked)}
        >
          <span className={cn("inline-flex items-center", size === "xs" ? "gap-1" : "gap-1.5")}>
            <NetworkIcon aria-hidden className={size === "xs" ? "size-3" : "size-3.5"} />
            <span data-composer-control-label>Sub-agents</span>
          </span>
        </ComposerControl>
      </TooltipTrigger>
      <TooltipPopup side="top">
        {toggle.reason ?? (toggle.checked ? ON_DESCRIPTION : OFF_DESCRIPTION)}
      </TooltipPopup>
    </Tooltip>
  );
});
