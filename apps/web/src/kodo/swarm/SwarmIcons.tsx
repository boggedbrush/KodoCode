// Custom SVG icons and deterministic member avatars for Shō (将) and Swarm.
import { ProviderDriverKind } from "@t3tools/contracts";

import { ProviderInstanceIcon, providerTextColor } from "~/components/chat/ProviderInstanceIcon";
import { providerClients } from "~/components/settings/providerDriverMeta";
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

const PROVIDER_DRIVER_ALIASES: Readonly<Record<string, string>> = {
  claude: "claudeAgent",
  claudeagent: "claudeAgent",
  "claude-code": "claudeAgent",
  claudecode: "claudeAgent",
  codex: "codex",
  gpt: "codex",
  openai: "codex",
  antigravity: "antigravity",
  gemini: "antigravity",
  cursor: "cursor",
  grok: "grok",
  opencode: "opencode",
  kiro: "kiro",
  pi: "pi",
  anthropic: "anthropic",
  openrouter: "openrouter",
  ollama: "ollama",
};

/** Resolve a swarm member's provider string or driver id to a known ProviderDriverKind, or null. */
function resolveSwarmProviderDriver(provider?: string | null): ProviderDriverKind | null {
  if (!provider) return null;
  const trimmed = provider.trim();
  if (trimmed.length === 0 || trimmed.toLowerCase() === "default") return null;
  const direct = trimmed as ProviderDriverKind;
  if (providerClients.get(direct) !== undefined) return direct;
  const aliased = PROVIDER_DRIVER_ALIASES[trimmed.toLowerCase()];
  if (aliased) return ProviderDriverKind.make(aliased);
  return null;
}

/**
 * Renders a parent-selected emoji when provided, otherwise the coordinator crown (for coordinators)
 * or the agent's model provider icon (falling back to the Swarm honeycomb badge).
 */
export function SwarmProviderOrEmojiGlyph(props: {
  readonly emoji?: string | null | undefined;
  readonly provider?: string | null | undefined;
  readonly role?: "coordinator" | "worker" | undefined;
  readonly size?: "sm" | "md" | "lg" | undefined;
}) {
  const trimmedEmoji = props.emoji?.trim() ?? "";
  if (trimmedEmoji.length > 0) {
    const emojiClass =
      props.size === "sm"
        ? "text-xs leading-none"
        : props.size === "lg"
          ? "text-xl leading-none"
          : "text-base leading-none";
    return (
      <span aria-hidden className={emojiClass}>
        {trimmedEmoji}
      </span>
    );
  }

  if (props.role === "coordinator") {
    return (
      <span
        aria-hidden
        className={cn(
          "font-serif font-semibold leading-none text-warning select-none",
          props.size === "sm" ? "text-xs" : props.size === "lg" ? "text-xl" : "text-sm",
        )}
      >
        将
      </span>
    );
  }

  const driverKind = resolveSwarmProviderDriver(props.provider);
  if (driverKind !== null) {
    const color = providerTextColor(driverKind);
    const iconClass = props.size === "sm" ? "size-3.5" : props.size === "lg" ? "size-5" : "size-4";
    return (
      <span
        aria-hidden
        className={cn("inline-flex shrink-0 items-center justify-center", color.className)}
        style={color.style}
      >
        <ProviderInstanceIcon
          driverKind={driverKind}
          displayName={driverKind}
          iconClassName={cn(iconClass, "shrink-0")}
        />
      </span>
    );
  }

  return (
    <SwarmBadgeIcon
      className={props.size === "sm" ? "size-3" : props.size === "lg" ? "size-5" : "size-4"}
    />
  );
}

export function SwarmMemberAvatar(props: {
  readonly handle: string;
  readonly role: "coordinator" | "worker";
  readonly emoji?: string | null | undefined;
  readonly provider?: string | null | undefined;
  readonly retired?: boolean | undefined;
  readonly size?: "sm" | "md" | "lg" | undefined;
}) {
  const sizeClass =
    props.size === "sm"
      ? "size-5 rounded-md"
      : props.size === "lg"
        ? "size-9 rounded-lg"
        : "size-7 rounded-md";

  const hasEmoji = (props.emoji?.trim().length ?? 0) > 0;
  const hasProviderIcon = !hasEmoji && resolveSwarmProviderDriver(props.provider) !== null;

  if (props.role === "coordinator") {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex shrink-0 items-center justify-center border border-warning/40 bg-warning/15",
          sizeClass,
        )}
      >
        <SwarmProviderOrEmojiGlyph
          emoji={props.emoji}
          provider={props.provider}
          role="coordinator"
          size={props.size}
        />
      </span>
    );
  }

  const tone =
    hasProviderIcon || hasEmoji
      ? "border-border/70 bg-card/80 text-foreground"
      : AVATAR_PALETTE[hashHandle(props.handle) % AVATAR_PALETTE.length]!;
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
      <SwarmProviderOrEmojiGlyph
        emoji={props.emoji}
        provider={props.provider}
        role="worker"
        size={props.size}
      />
    </span>
  );
}
