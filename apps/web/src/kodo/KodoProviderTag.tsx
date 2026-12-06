import type { ProviderDriverKind } from "@t3tools/contracts";

import { ProviderInstanceIcon, providerTextColor } from "../components/chat/ProviderInstanceIcon";
import { cn } from "../lib/utils";

/**
 * Compact inline provider logo + label tag for Kōdō `/welcome` copy and demos.
 */
export function KodoProviderTag({
  driver,
  label,
  className,
}: {
  readonly driver: ProviderDriverKind;
  readonly label: string;
  readonly className?: string;
}) {
  const color = providerTextColor(driver);
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        className={cn("inline-flex shrink-0 items-center", color.className)}
        style={color.style}
      >
        <ProviderInstanceIcon
          driverKind={driver}
          displayName={label}
          iconClassName="size-3.5 shrink-0"
        />
      </span>
      <span>{label}</span>
    </span>
  );
}
