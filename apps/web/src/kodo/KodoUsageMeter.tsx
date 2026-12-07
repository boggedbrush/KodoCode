import { useAtomValue } from "@effect/atom-react";
import { PROVIDER_DISPLAY_NAMES } from "@t3tools/contracts";
import { useNavigate } from "@tanstack/react-router";
import { memo } from "react";

import { useNowMinute } from "../hooks/useNowMinute";
import { usePrimarySettings } from "../hooks/useSettings";
import { environmentPresentations } from "../state/presentation";
import { formatUpcomingTimestamp } from "../timestampFormat";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "../components/ui/sidebar";
import { KodoUsageMeterRowView } from "./KodoUsageMeterView";
import { openKodoUsageLimits } from "./usageOpen";
import {
  collectKodoUsageMeterEntries,
  formatKodoResetsIn,
  KODO_USAGE_METER_MAX_ENTRIES,
  type KodoUsageMeterEntry,
} from "./usageMeter.logic";
import { T, Var, useGT } from "gt-react";

const providerLabel = (driver: string) =>
  (PROVIDER_DISPLAY_NAMES as Record<string, string | undefined>)[driver] ?? driver;

function MeterRow({
  entry,
  now,
  onOpen,
}: {
  readonly entry: KodoUsageMeterEntry;
  readonly now: number;
  readonly onOpen: () => void;
}) {
  const timestampFormat = usePrimarySettings((settings) => settings.timestampFormat);
  const resetsIn = formatKodoResetsIn(entry.resetsAtMs, now);
  const resetsAt =
    entry.resetsAtMs === null
      ? null
      : formatUpcomingTimestamp(new Date(entry.resetsAtMs).toISOString(), timestampFormat, now);
  return (
    <KodoUsageMeterRowView entry={entry} resetsIn={resetsIn} resetsAt={resetsAt} onOpen={onOpen} />
  );
}

/** Quiet by default: appears in the sidebar footer only while a provider's limit is getting close. */
export const KodoSidebarUsageMeter = memo(function KodoSidebarUsageMeter() {
  const gt = useGT();
  const presentations = useAtomValue(environmentPresentations.presentationsWithProvidersAtom);
  const nowMinute = useNowMinute();
  const navigate = useNavigate();
  const { isMobile, setOpenMobile } = useSidebar();
  const now = Date.parse(`${nowMinute}:00Z`);
  const entries = collectKodoUsageMeterEntries(presentations, now, providerLabel);
  if (entries.length === 0) return null;
  const shown = entries.slice(0, KODO_USAGE_METER_MAX_ENTRIES);
  const hidden = entries.length - shown.length;
  const open = () => {
    if (isMobile) setOpenMobile(false);
    openKodoUsageLimits(navigate);
  };
  return (
    <SidebarMenu data-kodo-usage-meter="true" aria-label={gt`Usage limits getting close`}>
      {shown.map((entry) => (
        <MeterRow key={entry.key} entry={entry} now={now} onOpen={open} />
      ))}
      {hidden > 0 ? (
        <SidebarMenuItem>
          <SidebarMenuButton onClick={open} size="sm">
            <span className="text-xs text-muted-foreground">
              <T>
                +<Var>{hidden}</Var> more near their limit
              </T>
            </span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ) : null}
    </SidebarMenu>
  );
});
