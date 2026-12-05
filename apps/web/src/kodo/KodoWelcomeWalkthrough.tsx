import {
  KODO_ORCHESTRATOR_STATE_LABEL,
  type KodoOrchestratorState,
} from "@t3tools/shared/kodoOrchestrator";
import {
  BellIcon,
  CheckIcon,
  GitBranchIcon,
  InboxIcon,
  LayersIcon,
  MessageSquareTextIcon,
  NetworkIcon,
  RepeatIcon,
  SlidersHorizontalIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";

import { APP_BASE_NAME } from "../branding";
import {
  KodoModeTour,
  KodoWalkthroughCrest,
  KodoWelcomeSteps,
  type KodoWelcomeStep,
} from "./KodoWelcomeHero";
import { KODO_ORCHESTRATOR_DOT_CLASS } from "./orchestrator.logic";
import { cn } from "../lib/utils";

type OrchestrationFocus = "sho" | "swarm";
type SwarmPreviewTab = "overview" | "board" | "members" | "graph";
type LoopPreviewStage = "design" | "code" | "review" | "judge";

const SHO_STATES: ReadonlyArray<{
  readonly state: KodoOrchestratorState;
  readonly summary: string;
  readonly inboxCount: number;
}> = [
  {
    state: "idle",
    summary: "Quietly watching your workspace until you ask for a hand.",
    inboxCount: 0,
  },
  {
    state: "working",
    summary: "Running an approved cross-project check across two repositories.",
    inboxCount: 0,
  },
  {
    state: "needs-you",
    summary: "1 run request waiting in your Needs you inbox.",
    inboxCount: 1,
  },
];

const SWARM_TABS: ReadonlyArray<{
  readonly id: SwarmPreviewTab;
  readonly label: string;
  readonly badge?: string;
  readonly headline: string;
  readonly items: ReadonlyArray<{ readonly title: string; readonly detail: string }>;
}> = [
  {
    id: "overview",
    label: "Overview",
    headline: "Goal & parallel groups",
    items: [
      { title: "Auth API migration", detail: "1/1 done" },
      { title: "Web session client", detail: "2/2 done" },
      { title: "Integration verification", detail: "1/1 done" },
    ],
  },
  {
    id: "board",
    label: "Board",
    badge: "4",
    headline: "@coordinator and worker handoffs",
    items: [
      { title: "@coordinator -> @api-worker", detail: "Own server contract & tests" },
      { title: "@api-worker -> @verifier", detail: "[done] Updated session schema" },
    ],
  },
  {
    id: "members",
    label: "Members",
    badge: "3",
    headline: "Roles & model assignments",
    items: [
      { title: "@coordinator", detail: "Lead thread · synthesizes results" },
      { title: "@api-worker", detail: "Isolated branch · Code mode" },
      { title: "@verifier", detail: "Read-only · Review mode" },
    ],
  },
  {
    id: "graph",
    label: "Graph",
    headline: "Hive topology & @mention timeline",
    items: [
      { title: "Hive view", detail: "Live worker hexes grouped around Coordinator" },
      { title: "Mentions replay", detail: "Scrub message flows & export GIF" },
    ],
  },
];

const LOOP_STAGES: ReadonlyArray<{
  readonly id: LoopPreviewStage;
  readonly label: string;
  readonly colorClass: string;
  readonly borderClass: string;
  readonly summary: string;
}> = [
  {
    id: "design",
    label: "Design",
    colorClass: "text-mode-plan",
    borderClass: "border-mode-plan",
    summary:
      "Analyzes the request and writes architectural decisions and acceptance criteria. Optional Design approval pauses for your go-ahead before any code edits start.",
  },
  {
    id: "code",
    label: "Code",
    colorClass: "text-mode-code",
    borderClass: "border-mode-code",
    summary: "Implements the changes cleanly against the approved design and verifies local tests.",
  },
  {
    id: "review",
    label: "Review",
    colorClass: "text-mode-review",
    borderClass: "border-mode-review",
    summary:
      "Reads working diffs like a senior reviewer and logs structured findings tied to your design criteria.",
  },
  {
    id: "judge",
    label: "Judge",
    colorClass: "text-mode-ask",
    borderClass: "border-mode-ask",
    summary:
      "Decides whether to finish cleanly or iterate again within the loop's token and cycle budget.",
  },
];

/**
 * Second onboarding screen: walks new users through Kōdō Code's four modes + Enhance,
 * the difference between Shō (将) and per-thread Sub-agents/Swarm, and /loop automation.
 */
export function KodoWelcomeWalkthrough({
  label,
  selectedProjectCount,
  onSelectStep,
}: {
  readonly label: string;
  readonly selectedProjectCount: number;
  readonly onSelectStep: (step: KodoWelcomeStep) => void;
}) {
  const [orchestrationFocus, setOrchestrationFocus] = useState<OrchestrationFocus>("sho");
  const [shoIndex, setShoIndex] = useState(0);
  const [subAgentsOn, setSubAgentsOn] = useState(true);
  const [swarmTab, setSwarmTab] = useState<SwarmPreviewTab>("overview");
  const [loopStage, setLoopStage] = useState<LoopPreviewStage>("design");

  const activeSho = SHO_STATES[shoIndex]!;
  const activeSwarm = SWARM_TABS.find((tab) => tab.id === swarmTab) ?? SWARM_TABS[0]!;
  const activeLoop = LOOP_STAGES.find((stage) => stage.id === loopStage) ?? LOOP_STAGES[0]!;

  return (
    <div data-kodo-walkthrough className="flex flex-col">
      <header data-kodo-welcome-hero className="flex flex-col items-center text-center">
        <KodoWalkthroughCrest />
        <div className="mt-4">
          <h1 className="text-3xl font-medium tracking-tight text-balance">
            <span className="sr-only">How {APP_BASE_NAME} works. </span>
            <span data-kodo-parchment aria-hidden>
              A quick tour.{" "}
            </span>
            <span className="text-foreground">How {APP_BASE_NAME} works.</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Modes, multi-agent coordination, and automated loops for {label}.
            {selectedProjectCount > 0
              ? ` Your ${selectedProjectCount} selected ${selectedProjectCount === 1 ? "project" : "projects"} will import when you click Start.`
              : ""}
          </p>
        </div>
        <KodoWelcomeSteps step="walkthrough" canAdvance onSelectStep={onSelectStep} />
      </header>

      <div className="mt-8 flex flex-col gap-5">
        {/* Chapter 1: Four modes & Enhance */}
        <div data-kodo-walkthrough-card className="rounded-2xl border bg-card/70 px-5 py-6 sm:px-6">
          <KodoModeTour />
        </div>

        {/* Chapter 2: Shō (将) vs Sub-agents & Swarm */}
        <section
          aria-labelledby="kodo-walkthrough-orchestration"
          data-kodo-walkthrough-card
          className="rounded-2xl border bg-card/70 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2
                id="kodo-walkthrough-orchestration"
                className="text-base font-semibold text-foreground"
              >
                Two ways to coordinate agents
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Opening Shō (将) and turning on Sub-agents are separate actions for different scales
                of work.
              </p>
            </div>
            <div
              role="group"
              aria-label="Coordination focus"
              className="inline-flex rounded-full bg-muted/60 p-1 text-xs"
            >
              <button
                type="button"
                aria-pressed={orchestrationFocus === "sho"}
                className={cn(
                  "rounded-full px-3 py-1 font-medium transition-colors",
                  orchestrationFocus === "sho"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
                onClick={() => setOrchestrationFocus("sho")}
              >
                Shō (将)
              </button>
              <button
                type="button"
                aria-pressed={orchestrationFocus === "swarm"}
                className={cn(
                  "rounded-full px-3 py-1 font-medium transition-colors",
                  orchestrationFocus === "swarm"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
                onClick={() => setOrchestrationFocus("swarm")}
              >
                Sub-agents & Swarm
              </button>
            </div>
          </div>

          {orchestrationFocus === "sho" ? (
            <div
              key="sho"
              data-kodo-walkthrough-panel
              className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] sm:items-center"
            >
              <div className="rounded-xl border bg-background/70 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden
                      className={`size-2.5 shrink-0 rounded-full ${KODO_ORCHESTRATOR_DOT_CLASS[activeSho.state]}`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">Shō (将)</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {KODO_ORCHESTRATOR_STATE_LABEL[activeSho.state]}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs",
                      activeSho.inboxCount > 0
                        ? "border-mode-plan text-mode-plan"
                        : "text-muted-foreground",
                    )}
                  >
                    <InboxIcon className="size-3" />
                    {activeSho.inboxCount > 0 ? `${activeSho.inboxCount} Needs you` : "Inbox"}
                  </span>
                </div>
                <p className="mt-2.5 text-xs text-muted-foreground">{activeSho.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {SHO_STATES.map((entry, idx) => (
                    <button
                      key={entry.state}
                      type="button"
                      aria-pressed={idx === shoIndex}
                      className={cn(
                        "rounded-md border px-2 py-0.5 text-2xs font-medium transition-colors",
                        idx === shoIndex
                          ? "border-foreground/30 bg-muted text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                      onClick={() => setShoIndex(idx)}
                    >
                      {KODO_ORCHESTRATOR_STATE_LABEL[entry.state]}
                    </button>
                  ))}
                </div>
              </div>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li className="flex items-start gap-2.5">
                  <BellIcon className="mt-0.5 size-4 shrink-0 text-mode-plan" />
                  <span>
                    <strong className="font-medium text-foreground">
                      Your cross-project orchestrator
                    </strong>{" "}
                    stays pinned at the top of your sidebar across all workspaces.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-success-foreground" />
                  <span>
                    <strong className="font-medium text-foreground">Approval-gated starts</strong>{" "}
                    queue into a single Needs you inbox instead of interrupting mid-thought.
                  </span>
                </li>
              </ul>
            </div>
          ) : (
            <div key="swarm" data-kodo-walkthrough-panel className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background/70 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-pressed={subAgentsOn}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                      subAgentsOn
                        ? "border-mode-code/50 bg-mode-code/10 text-mode-code"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                    onClick={() => setSubAgentsOn((current) => !current)}
                  >
                    <NetworkIcon className="size-3.5" />
                    Sub-agents: {subAgentsOn ? "on" : "off"}
                  </button>
                  <span className="text-xs text-muted-foreground">
                    {subAgentsOn
                      ? "Lead thread splits tasks across isolated workers and opens Swarm."
                      : "Single-agent thread edits or answers directly."}
                  </span>
                </div>
              </div>
              <div className="rounded-xl border bg-background/70 p-3.5">
                <div className="flex flex-wrap items-center gap-1 border-b border-border/60 pb-2.5">
                  {SWARM_TABS.map((tab) => {
                    const Icon =
                      tab.id === "overview"
                        ? LayersIcon
                        : tab.id === "board"
                          ? MessageSquareTextIcon
                          : tab.id === "members"
                            ? UsersIcon
                            : GitBranchIcon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        aria-pressed={tab.id === swarmTab}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                          tab.id === swarmTab
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                        onClick={() => setSwarmTab(tab.id)}
                      >
                        <Icon className="size-3.5" />
                        {tab.label}
                        {tab.badge ? (
                          <span className="rounded-full bg-background/80 px-1.5 text-2xs text-muted-foreground">
                            {tab.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                <div key={activeSwarm.id} data-kodo-walkthrough-panel className="pt-3">
                  <p className="text-xs font-medium text-foreground">{activeSwarm.headline}</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {activeSwarm.items.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-lg border border-border/60 bg-muted/40 px-2.5 py-2"
                      >
                        <p className="truncate text-xs font-medium text-foreground">{item.title}</p>
                        <p className="mt-0.5 truncate text-2xs text-muted-foreground">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Chapter 3: /loop automation and power shortcuts */}
        <section
          aria-labelledby="kodo-walkthrough-loop"
          data-kodo-walkthrough-card
          className="rounded-2xl border bg-card/70 p-5 sm:p-6"
        >
          <div className="flex items-start gap-2.5">
            <RepeatIcon className="mt-0.5 size-4 shrink-0 text-mode-code" />
            <div>
              <h2 id="kodo-walkthrough-loop" className="text-base font-semibold text-foreground">
                Run /loop for multi-stage delivery
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Type <code className="rounded bg-muted px-1 py-0.5 text-xs">/loop</code> to chain
                Design, Code, Review, and Judge with automatic budget caps.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {LOOP_STAGES.map((stage, index) => (
              <div key={stage.id} className="flex items-center gap-2">
                <button
                  type="button"
                  aria-pressed={stage.id === loopStage}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                    stage.colorClass,
                    stage.id === loopStage
                      ? cn("bg-muted/80", stage.borderClass)
                      : "bg-background/60 hover:bg-muted/40",
                  )}
                  onClick={() => setLoopStage(stage.id)}
                >
                  {stage.label}
                </button>
                {index < LOOP_STAGES.length - 1 ? (
                  <span aria-hidden className="text-xs text-muted-foreground">
                    -&gt;
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          <p
            key={activeLoop.id}
            data-kodo-walkthrough-panel
            className="mt-3 rounded-xl border border-border/60 bg-background/60 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground"
          >
            <strong className={cn("font-semibold", activeLoop.colorClass)}>
              {activeLoop.label}:{" "}
            </strong>
            {activeLoop.summary}
          </p>

          <div className="mt-4 grid gap-3 border-t border-border/60 pt-4 sm:grid-cols-3">
            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <SlidersHorizontalIcon className="mt-0.5 size-3.5 shrink-0 text-foreground" />
              <span>
                <strong className="font-medium text-foreground">Models by mode</strong> in Settings
                lets Ask use fast models while Design and Code go deeper.
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              <strong className="font-medium text-foreground">Shift+Tab</strong> cycles modes inside
              any composer; <strong className="font-medium text-foreground">Cmd/Ctrl+K</strong>{" "}
              opens commands anywhere.
            </div>
            <div className="text-xs text-muted-foreground">
              <strong className="font-medium text-foreground">Turn checkpoints</strong> snapshot git
              state after every turn so you can diff or restore safely.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
