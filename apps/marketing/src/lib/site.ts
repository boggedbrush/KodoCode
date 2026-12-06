import {
  APP_BASE_NAME,
  APP_FILE_NAME,
  APP_RELEASES_URL,
  APP_REPOSITORY,
  APP_REPOSITORY_URL,
} from "@t3tools/shared/appBrand";

export const SITE_ORIGIN = "https://kodocode.app";
export const SITE_NAME = APP_FILE_NAME;
export const SITE_DISPLAY_NAME = APP_BASE_NAME;
export const SITE_TAGLINE = "The orchestration layer between you and your AI harnesses";

export const GITHUB_REPOSITORY = APP_REPOSITORY;
export const GITHUB_REPOSITORY_URL = APP_REPOSITORY_URL;
export const RELEASES_URL = APP_RELEASES_URL;
export const LATEST_RELEASE_URL = `${APP_RELEASES_URL}/latest`;
export const ISSUES_URL = `${APP_REPOSITORY_URL}/issues`;
export const LICENSE_URL = `${APP_REPOSITORY_URL}/blob/main/LICENSE`;

export interface HarnessInfo {
  readonly id: string;
  readonly name: string;
  readonly provider: string;
  readonly icon: string;
}

export const HARNESSES: ReadonlyArray<HarnessInfo> = [
  {
    id: "claude",
    name: "Claude Code",
    provider: "Anthropic",
    icon: "/harnesses/claude-ai-icon.svg",
  },
  {
    id: "codex",
    name: "Codex CLI",
    provider: "OpenAI",
    icon: "/harnesses/openai_dark.svg",
  },
  {
    id: "opencode",
    name: "OpenCode",
    provider: "Open source",
    icon: "/harnesses/opencode-dark.svg",
  },
  {
    id: "cursor",
    name: "Cursor",
    provider: "Cursor SDK",
    icon: "/harnesses/cursor_light.svg",
  },
  {
    id: "grok",
    name: "Grok CLI",
    provider: "xAI",
    icon: "/harnesses/grok-dark.svg",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    provider: "Google",
    icon: "/harnesses/antigravity.svg",
  },
];

// Runs at build time. Returns null when offline or rate-limited so builds stay reliable.
async function fetchGithubStars(): Promise<string | null> {
  const token = process.env.GITHUB_TOKEN;
  try {
    const response = await fetch(`https://api.github.com/repos/${APP_REPOSITORY}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) return null;
    const { stargazers_count: stars } = (await response.json()) as { stargazers_count?: number };
    if (typeof stars !== "number" || stars <= 0) return null;
    return stars < 1000 ? String(stars) : `${(stars / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  } catch {
    return null;
  }
}

export const GITHUB_STARS = await fetchGithubStars();
