import { useEffect } from "react";

import { KodoWindowButton } from "./KodoWindowControlsView";
import { useKodoWindowChrome } from "./windowChrome";

/**
 * The header bar's window buttons, drawn when the Linux desktop window has no system frame, on the sides
 * and in the order of GNOME's button layout. The headers' own drag regions sit behind them.
 */
export function KodoWindowControls() {
  const state = useKodoWindowChrome();
  const drawn = state !== null;
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- tells the desktop shell, outside React, that the buttons are on screen
  useEffect(() => {
    if (drawn) void window.desktopBridge?.kodoLinuxDesktop?.reportWindowChromeReady();
  }, [drawn]);
  if (state === null) return null;
  return (
    <>
      {(["left", "right"] as const).map((side) =>
        state[side].length === 0 ? null : (
          <div
            key={side}
            className={`pointer-events-none fixed top-0 z-[60] flex h-(--workspace-topbar-height) items-center gap-1.5 px-1.5 [-webkit-app-region:no-drag] ${side === "left" ? "left-0" : "right-0"}`}
            data-kodo-window-controls={side}
          >
            {state[side].map((button) => (
              <KodoWindowButton
                key={button}
                button={button}
                state={state}
                onAction={(btn) =>
                  void window.desktopBridge?.kodoLinuxDesktop?.runWindowAction(btn)
                }
              />
            ))}
          </div>
        ),
      )}
    </>
  );
}
