import { useGT } from "gt-react";
import {
  KODO_QUIET_DEFAULT_MINUTES,
  KODO_QUIET_MAX_MINUTES,
  KODO_SUB_AGENTS_DEFAULT_MAX_WORKERS,
  KODO_SUB_AGENTS_MAX_WORKERS_LIMIT,
} from "@t3tools/contracts";

import { kodoQuietMinutesToSave } from "../../kodo/quietMinutes.logic";
import { Input } from "../ui/input";
import { Switch } from "../ui/switch";
import { useSearchableSetting } from "./settingsSearch";
import { SettingResetButton, SettingsRow, SettingsSection } from "./settingsLayout";
import {
  useScopedSettings,
  useScopedSettingsMixed,
  useUpdateScopedSettings,
} from "./useScopedSettings";

/**
 * Sub-agents defaults: whether a new thread starts with them on (an environment default a project can
 * override, so it shows in both scopes) and how many workers one lead may have running (environment only).
 */
export function KodoSubAgentsSettings(props: { readonly isProjectScope: boolean }) {
  const gt = useGT();
  const setting = useSearchableSetting();
  const settings = useScopedSettings();
  const updateSettings = useUpdateScopedSettings();
  const mixedDefault = useScopedSettingsMixed(["kodoSubAgentsDefault"]);
  const mixedMax = useScopedSettingsMixed(["kodoSubAgentsMaxWorkers"]);
  const mixedQuiet = useScopedSettingsMixed(["kodoQuietAfterMinutes"]);
  const quietMinutes = Math.min(
    KODO_QUIET_MAX_MINUTES,
    Math.max(0, Math.floor(settings.kodoQuietAfterMinutes)),
  );
  const maxWorkers = Math.min(
    KODO_SUB_AGENTS_MAX_WORKERS_LIMIT,
    Math.max(1, Math.floor(settings.kodoSubAgentsMaxWorkers)),
  );
  return (
    <SettingsSection {...setting("sub-agents")}>
      <SettingsRow
        serverScoped
        settingKeys={["kodoSubAgentsDefault"]}
        mixed={mixedDefault}
        title={gt`Delegate to sub-agents`}
        description={
          (props.isProjectScope
            ? "New threads in this project start with Sub-agents on."
            : "New threads start with Sub-agents on. Projects can override it.") +
          " A lead thread designs, delegates and verifies; its Code and Review workers run on the models set for those modes. A loop costs less for multi-round work, because it has no lead turns."
        }
        resetAction={
          settings.kodoSubAgentsDefault ? (
            <SettingResetButton
              ariaLabel={gt`Reset Sub-agents default to default`}
              tooltip={gt`Reset Sub-agents to off`}
              onClick={() => updateSettings({ kodoSubAgentsDefault: false })}
            />
          ) : null
        }
        control={
          <Switch
            aria-label={gt`Delegate to sub-agents`}
            mixed={mixedDefault}
            checked={mixedDefault ? false : settings.kodoSubAgentsDefault}
            onCheckedChange={(enabled) => updateSettings({ kodoSubAgentsDefault: enabled })}
          />
        }
      />
      {props.isProjectScope ? null : (
        <SettingsRow
          serverScoped
          settingKeys={["kodoSubAgentsMaxWorkers"]}
          mixed={mixedMax}
          {...setting("sub-agents-max-workers")}
          description={gt`How many workers one lead may have running at once, 1 to ${{ KODO_SUB_AGENTS_MAX_WORKERS_LIMIT }}. A turn can start at most 8 in all.`}
          resetAction={
            mixedMax || maxWorkers !== KODO_SUB_AGENTS_DEFAULT_MAX_WORKERS ? (
              <SettingResetButton
                ariaLabel={gt`Reset live worker limit to default`}
                onClick={() =>
                  updateSettings({ kodoSubAgentsMaxWorkers: KODO_SUB_AGENTS_DEFAULT_MAX_WORKERS })
                }
              />
            ) : null
          }
          control={
            <Input
              size="sm"
              type="number"
              min={1}
              max={KODO_SUB_AGENTS_MAX_WORKERS_LIMIT}
              step={1}
              className="w-full sm:w-28"
              defaultValue={maxWorkers}
              key={maxWorkers}
              aria-label={gt`Live workers per lead`}
              onBlur={(event) => {
                const parsed = Number(event.target.value);
                if (
                  Number.isInteger(parsed) &&
                  parsed >= 1 &&
                  parsed <= KODO_SUB_AGENTS_MAX_WORKERS_LIMIT &&
                  parsed !== maxWorkers
                ) {
                  updateSettings({ kodoSubAgentsMaxWorkers: parsed });
                }
              }}
            />
          }
        />
      )}
      {props.isProjectScope ? null : (
        <SettingsRow
          serverScoped
          settingKeys={["kodoQuietAfterMinutes"]}
          mixed={mixedQuiet}
          {...setting("sub-agents-quiet-after")}
          description={gt`Minutes a running worker may show no activity before it is marked quiet. Time waiting for your answer does not count. 0 turns it off. A quiet worker is only flagged, never stopped.`}
          resetAction={
            mixedQuiet || quietMinutes !== KODO_QUIET_DEFAULT_MINUTES ? (
              <SettingResetButton
                ariaLabel={gt`Reset quiet worker time to default`}
                onClick={() =>
                  updateSettings({ kodoQuietAfterMinutes: KODO_QUIET_DEFAULT_MINUTES })
                }
              />
            ) : null
          }
          control={
            <Input
              size="sm"
              type="number"
              min={0}
              max={KODO_QUIET_MAX_MINUTES}
              step={1}
              className="w-full sm:w-28"
              defaultValue={quietMinutes}
              key={quietMinutes}
              aria-label={gt`Minutes before a worker is marked quiet`}
              onBlur={(event) => {
                const minutes = kodoQuietMinutesToSave(event.target.value, quietMinutes);
                if (minutes !== undefined) updateSettings({ kodoQuietAfterMinutes: minutes });
                // An emptied field goes back to the setting it still holds.
                else if (event.target.value.trim() === "")
                  event.target.value = String(quietMinutes);
              }}
            />
          }
        />
      )}
    </SettingsSection>
  );
}
