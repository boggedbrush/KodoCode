import type {
  KodoWindowButton as KodoWindowButtonKind,
  KodoWindowChromeState,
} from "@t3tools/contracts";
import type { ReactNode } from "react";

import { maximizeButtonLabel } from "./windowChrome.logic";

// Symbolic icons at 16px, 1.5px strokes, as in Adwaita's window controls.
const ICONS: Record<"minimize" | "maximize" | "restore" | "close", ReactNode> = {
  minimize: <path d="M3.5 8h9" />,
  maximize: <rect x="3.5" y="3.5" width="9" height="9" rx="1" />,
  restore: (
    <>
      <rect x="3.5" y="5.5" width="7" height="7" rx="1" />
      <path d="M5.5 5.5V4.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-1" />
    </>
  ),
  close: <path d="m4 4 8 8m0-8-8 8" />,
};

export function KodoWindowButton({
  button,
  state,
  onAction,
}: {
  readonly button: KodoWindowButtonKind;
  readonly state: KodoWindowChromeState;
  readonly onAction?: ((button: KodoWindowButtonKind) => void) | undefined;
}) {
  // "window" keeps these apart from the "Close" of every dialog.
  const label =
    button === "maximize"
      ? maximizeButtonLabel(state)
      : button === "close"
        ? "Close window"
        : "Minimize window";
  const icon =
    button === "maximize" ? (state.maximized || state.fullscreen ? "restore" : "maximize") : button;
  return (
    <button
      type="button"
      className="pointer-events-auto inline-flex size-6 items-center justify-center rounded-full bg-current/10 text-(--toolbar-foreground) outline-ring hover:bg-current/15 focus-visible:outline-2 active:bg-current/20 [-webkit-app-region:no-drag]"
      data-kodo-window-button={button}
      aria-label={label}
      onClick={() => onAction?.(button)}
    >
      <svg
        viewBox="0 0 16 16"
        width="16"
        height="16"
        aria-hidden
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ICONS[icon]}
      </svg>
    </button>
  );
}
