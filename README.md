<div align="center">

<h1><img src="./assets/prod/banner-logo.svg" alt="Kōdō Code" width="640" /></h1>

**The orchestration layer between you and your AI harnesses.**

Ask. Design. Code. Review. Give each step its own space.

[![Desktop downloads](https://img.shields.io/badge/Kodo_Code-Desktop-0ea5e9?style=for-the-badge&labelColor=0c1a2e)](https://github.com/boggedbrush/KodoCode/releases/latest)
[![Four workflow modes](https://img.shields.io/badge/Workflow-4_Modes-a78bfa?style=for-the-badge&labelColor=2e1065)](#four-modes-one-intention)
[![MIT license](https://img.shields.io/badge/License-MIT-6366f1?style=for-the-badge&labelColor=1e1b4b)](./LICENSE)

[**Download**](#desktop-downloads) &nbsp;·&nbsp; [**Explore the modes**](#four-modes-one-intention) &nbsp;·&nbsp; [**Build from source**](#development)

</div>

---

## The Problem

> Most tools force a choice between a good harness and a good workflow.

Kodo Code is a fork of [T3 Code](https://github.com/pingdotgg/t3code), a minimal GUI for coding agents. Kodo keeps that foundation and adds its own visual design and a workflow that separates exploration, design, implementation, and review.

|                                                              | The friction                    | What Kodo gives you                         |
| :----------------------------------------------------------: | :------------------------------ | :------------------------------------------ |
|   <img src="./assets/readme/mind.svg" alt="" width="16" />   | One mode for every task         | A separate mode for each kind of work       |
| <img src="./assets/readme/settings.svg" alt="" width="16" /> | Settings scattered across tools | Provider, model, and project settings       |
|   <img src="./assets/readme/lock.svg" alt="" width="16" />   | Locked to one provider          | A choice of supported providers             |
|  <img src="./assets/readme/prompt.svg" alt="" width="16" />  | First-draft prompts             | A chance to refine the request with Enhance |

<p align="center">
  <img src="./assets/readme/screenshot.png" alt="Kodo Code desktop with Ask, Plan, Code, and Review in the composer" width="860" />
  <br />
  <em>The original Kodo Code desktop, before the upstream rebase.</em>
</p>

---

## Four Modes. One Intention.

Each mode has its own job. Move between them as the work calls for it.

```mermaid
flowchart LR
    ASK("Ask · Explore") --> DESIGN("Design · Architect")
    DESIGN --> CODE("Code · Execute")
    CODE --> REVIEW("Review · Validate")

    style ASK    fill:#1e293b,stroke:#475569,color:#e2e8f0
    style DESIGN fill:#451a03,stroke:#f59e0b,color:#fde68a
    style CODE   fill:#14532d,stroke:#22c55e,color:#bbf7d0
    style REVIEW fill:#2e1065,stroke:#a78bfa,color:#ddd6fe
```

<details open>
<summary><img src="./assets/readme/ask.svg" width="16" alt="" /> <b>Ask</b> &nbsp;—&nbsp; explore without editing</summary>

Ask questions about the codebase or trace a behavior before deciding what to change.

> Where does the server resume a disconnected session?

</details>

<details>
<summary><img src="./assets/readme/plan.svg" width="16" alt="" /> <b>Design</b> &nbsp;—&nbsp; decide before building</summary>

Work out what to build, how it should behave, how it fits the project, and why the chosen approach makes sense—across UX, APIs, infrastructure, data, product specs, or agent workflows—before changing files. Distinguish verified constraints from assumptions and produce the lightest useful artifact with clear decisions and acceptance criteria.

> Design a reconnect flow after a provider restarts, including failure states and acceptance criteria.

</details>

<details>
<summary><img src="./assets/readme/code.svg" width="16" alt="" /> <b>Code</b> &nbsp;—&nbsp; implement the change</summary>

Put the plan into action. The agent edits files and runs the checks that matter for the change.

> Implement the plan and run the reconnect tests.

</details>

<details>
<summary><img src="./assets/readme/review.svg" width="16" alt="" /> <b>Review</b> &nbsp;—&nbsp; inspect without editing</summary>

Review the working changes for regressions, missed edge cases, and gaps in verification.

> Review the diff for lost events or duplicate output after reconnecting.

</details>

### Prompt enhancement

Use **Enhance** in the composer to refine a draft for the active mode. The rewritten prompt stays in the composer so you can review or edit it before sending.

---

## Platform features

<details>
<summary><img src="./assets/readme/settings.svg" width="16" alt="" /> <b>Per-mode default models</b></summary>

Assign a default model and reasoning effort to Ask, Design, Code, Review, Lead / Shō (将), and Judge in **Settings → Threads**. Threads fall back to their own model for any slot left unset.

</details>

<details>
<summary><img src="./assets/readme/plan.svg" width="16" alt="" /> <b>Server-side Loop</b></summary>

Run `/loop` to step through Design, Code, Review, and Judge on the server with a configurable budget, optional design approval, a structured summary, and lifetime savings tracked on the Usage page.

</details>

<details>
<summary><img src="./assets/readme/mind.svg" width="16" alt="" /> <b>Shō (将) &amp; Sub-agents</b></summary>

Turn on **Sub-agents** on any thread to delegate tasks to parallel workers, or coordinate across every project from the pinned [Shō (将)](./docs/user/orchestrator.md)—your cross-project orchestrator—with approval-gated task starts, a Needs-you inbox, and the 4-panel Swarm side pane (**Overview**, **Board**, **Members**, and **Graph** with Hive and Mentions views). Opening Shō and turning on Sub-agents are separate actions.

</details>

<details>
<summary><img src="./assets/readme/observability.svg" width="16" alt="" /> <b>Usage &amp; limits</b></summary>

Track token usage, estimated cost, loop savings, and pooled subscription limits across providers with the sidebar limit meter, `/usage`, and the [Usage](./docs/user/usage.md) view.

</details>

<details>
<summary><img src="./assets/readme/key.svg" width="16" alt="" /> <b>GNOME &amp; Adwaita desktop integration</b></summary>

Enjoy Adwaita-styled dialogs, toasts, and settings lists across platforms, a `Ctrl+/` (`Cmd+/`) shortcuts window, and native GNOME header bar window buttons and system accent colour on Linux. See the [GNOME and shortcuts guide](./docs/user/gnome.md).

</details>

<details>
<summary><img src="./assets/readme/dual.svg" width="16" alt="" /> <b>Provider choice</b></summary>

Use the same workflow with the providers you've set up, including [Codex](./docs/user/providers-codex.md) and [Claude](./docs/user/providers-claude.md).

</details>

<details>
<summary><img src="./assets/readme/artifact.svg" width="16" alt="" /> <b>Plans as artifacts</b></summary>

Keep a proposed plan with the thread and approve it when you're ready to continue in Code.

</details>

<details>
<summary><img src="./assets/readme/worktree.svg" width="16" alt="" /> <b>Git worktrees</b></summary>

Run work in a separate checkout when you want to keep it apart from your current edits. See [project settings](./docs/user/project-settings.md) for worktree options.

</details>

<details>
<summary><img src="./assets/readme/key.svg" width="16" alt="" /> <b>Keyboard shortcuts</b></summary>

Use and customize [keybindings](./docs/user/keybindings.md) for chat, project navigation, and more.

</details>

<details>
<summary><img src="./assets/readme/remote.svg" width="16" alt="" /> <b>Remote access</b></summary>

Connect to a server running on another machine. See the [remote access guide](./docs/user/remote-access.md) for connection options.

</details>

<details>
<summary><img src="./assets/readme/observability.svg" width="16" alt="" /> <b>OpenTelemetry export</b></summary>

Send server diagnostics to your own OpenTelemetry receiver. See [telemetry settings](./docs/user/telemetry.md#export-diagnostics-to-your-own-receiver) for setup.

</details>

---

## Desktop downloads

Get the [latest Kodo Code release](https://github.com/boggedbrush/KodoCode/releases/latest) for macOS (Apple Silicon or Intel), Windows (x64), or Linux (x64 AppImage or `.deb`).

Kodo Code builds on T3 Code's stable `v0.1.9` release and ships the four-mode workflow, per-mode default models, server-side Loop, Sub-agents, pinned Orchestrator, usage tracking, and GNOME/Adwaita desktop integration. See the [upstream sync log](./docs/upstream-sync-log.md) for release history and the few legacy items still unported.

## Development

Kodo Code uses [Vite+](https://viteplus.dev/guide/), so you'll need the global `vp` command-line tool.

### Install `vp`

#### macOS / Linux

```bash
curl -fsSL https://vite.plus | bash
```

#### Windows

```bash
irm https://vite.plus/ps1 | iex
```

See the [Vite+ getting started guide](https://viteplus.dev/guide/) for more details.

### Install dependencies

```bash
vp i
```

### Run in development

```bash
vp run dev
```

This starts the server and the web app. If a port is occupied, the `[dev-runner]` line in the output shows the actual ports.

### Checks

```bash
vp run check:changed   # format, lint, knip, typecheck, and tests for changed files
vp run typecheck       # typecheck all packages
vp test run <files>    # run tests for specific files while iterating
```

Read [CONTRIBUTING.md](./CONTRIBUTING.md) before reporting a bug or opening a PR. For the architecture, start at [docs/internals/overview.md](./docs/internals/overview.md). Agent and contributor guidance lives in [AGENTS.md](./AGENTS.md).

## Syncing with upstream

Kodo Code tracks T3 Code's stable releases (`vX.Y.Z` tags, never `main`) and merges each one after it ships. See [docs/kodo-upstream-sync.md](./docs/kodo-upstream-sync.md) for the policy and tooling. Each sync is recorded in [docs/upstream-sync-log.md](./docs/upstream-sync-log.md).

## Kodo Code contributors

- [boggedbrush](https://github.com/boggedbrush) and CJ Lees — Kodo Code development and releases.
- [Mohamad Salah](https://github.com/Mo999salah) — right-to-left chat and Arabic typography ([PR #6](https://github.com/boggedbrush/KodoCode/pull/6)).

GitHub's Contributors sidebar also counts commits inherited from T3 Code. Kodo Code keeps that history for upstream syncs.

## Acknowledgments

Kodo Code builds on [T3 Code](https://github.com/pingdotgg/t3code), created by [Theo Browne](https://github.com/t3dotgg), [Julius Marminge](https://github.com/juliusmarminge), and the T3 Tools team. Their work made this project possible.

See [T3 Code's contributors](https://github.com/pingdotgg/t3code/graphs/contributors) for upstream contributions.

## License

Kodo Code is released under the MIT License, the same license as T3 Code. See [LICENSE](./LICENSE). Copyright (c) 2026 T3 Tools Inc.

---

<div align="center">

Kōdō (香道), the Japanese Way of Incense, is a practice of deliberate attention.

**With clarity · with purpose · with intention**

[**Report a bug or request a feature**](https://github.com/boggedbrush/KodoCode/issues)

</div>
