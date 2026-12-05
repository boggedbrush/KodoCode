// Custom SVG icons and deterministic member avatars for Shō (将) and Swarm.
import { cn } from "~/lib/utils";

/** Compact honeycomb emblem for Swarm chips, tabs, and worker badges. */
export function SwarmBadgeIcon(props: { readonly className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      className={cn("size-4 shrink-0", props.className)}
    >
      <path
        d="M10 2.2 16.5 6v8L10 17.8 3.5 14V6L10 2.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <ellipse cx="10" cy="10.2" rx="3.4" ry="2.4" fill="currentColor" opacity="0.2" />
      <path
        d="M7.2 9.4h5.6M7.2 11.4h5.6M8.2 7.2c-.8-1.1-2-1.4-2.4-.7-.4.7.3 1.7 1.4 2.1M11.8 7.2c.8-1.1 2-1.4 2.4-.7.4.7-.3 1.7-1.4 2.1"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Crowned emblem for Shō (将) / Coordinator in Overview, Members, and Hive. */
function SwarmCrownIcon(props: { readonly className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 28 28"
      fill="none"
      className={cn("size-6 shrink-0", props.className)}
    >
      <path
        d="M8.5 7.5 10.5 4l3.5 2.4L17.5 4l2 3.5H8.5Z"
        fill="var(--warning)"
        stroke="var(--warning)"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <ellipse cx="14" cy="16" rx="7.5" ry="5.5" fill="var(--warning)" />
      <rect x="10.5" y="10.8" width="2.2" height="10.4" rx="1" fill="var(--background)" />
      <rect x="14.8" y="10.8" width="2.2" height="10.4" rx="1" fill="var(--background)" />
      <circle cx="8.6" cy="15" r="1.1" fill="var(--background)" />
      <ellipse cx="12" cy="10.5" rx="3.2" ry="1.8" fill="var(--foreground)" opacity="0.35" />
      <ellipse cx="16.5" cy="10.5" rx="2.8" ry="1.6" fill="var(--foreground)" opacity="0.25" />
    </svg>
  );
}

const AVATAR_PALETTE = [
  "bg-info/15 text-info border-info/35",
  "bg-success/15 text-success border-success/35",
  "bg-primary/15 text-primary border-primary/35",
  "bg-destructive/15 text-destructive border-destructive/35",
  "bg-warning/15 text-warning border-warning/35",
  "bg-accent text-foreground border-border",
] as const;

function hashHandle(handle: string): number {
  let hash = 0;
  for (let i = 0; i < handle.length; i += 1) {
    hash = (hash * 31 + handle.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function SwarmMemberAvatar(props: {
  readonly handle: string;
  readonly role: "coordinator" | "worker";
  readonly retired?: boolean;
  readonly size?: "sm" | "md" | "lg";
}) {
  const sizeClass =
    props.size === "sm"
      ? "size-5 rounded-md"
      : props.size === "lg"
        ? "size-9 rounded-lg"
        : "size-7 rounded-md";

  if (props.role === "coordinator") {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex shrink-0 items-center justify-center border border-warning/40 bg-warning/15",
          sizeClass,
        )}
      >
        <SwarmCrownIcon
          className={props.size === "sm" ? "size-3.5" : props.size === "lg" ? "size-6" : "size-5"}
        />
      </span>
    );
  }

  const tone = AVATAR_PALETTE[hashHandle(props.handle) % AVATAR_PALETTE.length]!;
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center border font-mono text-3xs font-semibold uppercase",
        sizeClass,
        tone,
        props.retired && "opacity-55 saturate-50",
      )}
    >
      <SwarmBadgeIcon
        className={props.size === "sm" ? "size-3" : props.size === "lg" ? "size-5" : "size-4"}
      />
    </span>
  );
}
