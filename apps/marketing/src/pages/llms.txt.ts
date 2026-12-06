import type { APIRoute } from "astro";

import {
  GITHUB_REPOSITORY_URL,
  ISSUES_URL,
  LICENSE_URL,
  RELEASES_URL,
  SITE_DISPLAY_NAME,
  SITE_NAME,
  SITE_ORIGIN,
  SITE_TAGLINE,
} from "../lib/site";
import { absoluteUrl } from "../lib/seo";

export const GET: APIRoute = () => {
  const body = `# ${SITE_NAME} (${SITE_DISPLAY_NAME})

> ${SITE_TAGLINE}. ${SITE_NAME} is a free, MIT-licensed desktop AI coding workflow for macOS, Windows, and Linux.

${SITE_NAME} orchestrates Claude Code, Codex CLI, OpenCode, Cursor, Grok CLI, and Antigravity using your existing subscriptions. It provides four interaction modes (Ask, Design, Code, Review), mode-aware prompt enhancement, per-mode default models, server-side /loop execution, Shō (将) cross-project orchestration with parallel sub-agents and a 4-panel Swarm board, pooled usage tracking, isolated git worktrees, and native GNOME/Adwaita desktop integration.

## Official links

- [Website](${SITE_ORIGIN})
- [Download ${SITE_NAME}](${absoluteUrl("/download")}): macOS, Windows, and Linux installers
- [Source code](${GITHUB_REPOSITORY_URL}): MIT-licensed repository
- [Releases](${RELEASES_URL}): desktop installers and release notes
- [Issues](${ISSUES_URL}): bug reports and feature requests
- [License](${LICENSE_URL}): MIT License
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
