export type ProviderBadgeId =
  | "claude"
  | "gpt"
  | "codex"
  | "gemini"
  | "grok"
  | "cursor"
  | "opencode"
  | "antigravity";

const PROVIDER_INFO: Readonly<
  Record<ProviderBadgeId, { label: string; icon: string; mono?: boolean }>
> = {
  claude: { label: "Claude", icon: "/harnesses/claude-ai-icon.svg" },
  gpt: { label: "GPT", icon: "/harnesses/openai_dark.svg", mono: true },
  codex: { label: "Codex", icon: "/harnesses/openai_dark.svg", mono: true },
  gemini: { label: "Gemini", icon: "/harnesses/gemini.svg" },
  grok: { label: "Grok", icon: "/harnesses/grok-dark.svg", mono: true },
  cursor: { label: "Cursor", icon: "/harnesses/cursor_light.svg", mono: true },
  opencode: { label: "OpenCode", icon: "/harnesses/opencode-dark.svg", mono: true },
  antigravity: { label: "Antigravity", icon: "/harnesses/antigravity.svg" },
};

export function ProviderBadge(props: {
  readonly id: ProviderBadgeId;
  readonly label?: string;
  readonly className?: string;
}) {
  const info = PROVIDER_INFO[props.id];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${props.className ?? ""}`}>
      <img
        src={info.icon}
        alt=""
        aria-hidden="true"
        className={`size-3.5 shrink-0 object-contain ${info.mono ? "provider-icon-mono" : ""}`}
      />
      <span>{props.label ?? info.label}</span>
    </span>
  );
}
