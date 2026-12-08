import { msg, useGT } from "gt-react";
import { useEffect, useState } from "react";

import { APP_BASE_NAME } from "../../branding";
import { m } from "../../i18n/messages";
import { isElectron } from "../../env";
import {
  setFollowSystemAccent,
  useFollowSystemAccent,
  useSystemAccent,
} from "../../kodo/systemAccent";
import { Switch } from "../ui/switch";
import { toastManager } from "../ui/toast";
import { useSearchableSetting } from "./settingsSearch";
import { SettingsRow } from "./settingsLayout";

/**
 * The Linux desktop app's window frame and accent settings: whether the window uses the system's own
 * frame, and whether the Kodo theme follows the desktop's accent colour. Nothing renders elsewhere,
 * where the bridge has no Linux part.
 */
export function KodoLinuxDesktopSettings() {
  const gt = useGT();
  const setting = useSearchableSetting();
  const bridge = isElectron ? window.desktopBridge?.kodoLinuxDesktop : undefined;
  const [useSystemTitleBar, setUseSystemTitleBar] = useState<boolean | null>(null);
  const followAccent = useFollowSystemAccent();
  const systemAccent = useSystemAccent();

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- reads the saved preference from the Electron main process
  useEffect(() => {
    let current = true;
    void bridge?.getUseSystemTitleBar().then((saved) => {
      if (current) setUseSystemTitleBar(saved);
    });
    return () => {
      current = false;
    };
  }, [bridge]);

  if (bridge === undefined) return null;

  return (
    <>
      <SettingsRow
        {...setting("system-title-bar")}
        description={gt`Use your desktop's own window frame and title bar. Off, ${{ app: APP_BASE_NAME }} draws the window buttons in its header bar on GNOME, and Chromium draws them elsewhere. Applies at next start.`}
        control={
          <Switch
            checked={useSystemTitleBar === true}
            disabled={useSystemTitleBar === null}
            onCheckedChange={(checked) => {
              const next = Boolean(checked);
              setUseSystemTitleBar(next);
              bridge.setUseSystemTitleBar(next).catch(() => {
                // Writes land in order, so what is saved is what the last successful toggle asked for.
                void bridge.getUseSystemTitleBar().then(setUseSystemTitleBar);
                toastManager.add({
                  type: "error",
                  title: m(msg("The setting could not be saved")),
                });
              });
            }}
            aria-label={gt`Use system title bar`}
          />
        }
      />
      <SettingsRow
        {...setting("system-accent")}
        description={
          systemAccent === null
            ? gt`The Kodo theme takes GNOME's accent colour. Other themes keep their own. Your desktop does not report an accent colour.`
            : gt`The Kodo theme takes GNOME's accent colour. Other themes keep their own.`
        }
        control={
          <Switch
            checked={followAccent}
            onCheckedChange={(checked) => setFollowSystemAccent(Boolean(checked))}
            aria-label={gt`Follow the system accent colour`}
          />
        }
      />
    </>
  );
}
