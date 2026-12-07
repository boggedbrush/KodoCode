import {
  ProjectId,
  ThreadId,
  type KodoSwarmBoardPost,
  type KodoSwarmSnapshot,
} from "@t3tools/contracts";
import { parseKodoSwarmMentions, projectKodoSwarmTimeline } from "@t3tools/shared/kodoSwarmBoard";
import {
  GitBranchIcon,
  LayersIcon,
  MessageSquareTextIcon,
  RotateCcwIcon,
  ShuffleIcon,
  UsersIcon,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";

import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { SwarmBoardTab } from "./swarm/SwarmBoardTab";
import { SwarmGraphTab } from "./swarm/SwarmGraphTab";
import { SwarmMembersTab } from "./swarm/SwarmMembersTab";
import { SwarmOverviewTab } from "./swarm/SwarmOverviewTab";
import { handleSpotlightPointerMove, prefersReducedMotion } from "./welcomeMotion";
import { pickDistinctWelcomeProviders, type WelcomeProviderChoice } from "./welcomeProviderPool";
import { T, msg, useGT, useMessages } from "gt-react";

type SwarmTab = "overview" | "board" | "members" | "graph";

const LEAD_THREAD_ID = ThreadId.make("welcome-swarm-lead");
const BACKEND_THREAD_ID = ThreadId.make("welcome-swarm-backend");
const FRONTEND_THREAD_ID = ThreadId.make("welcome-swarm-frontend");
const AUDITOR_THREAD_ID = ThreadId.make("welcome-swarm-auditor");
const VERIFIER_THREAD_ID = ThreadId.make("welcome-swarm-verifier");
const DEMO_PROJECT_ID = ProjectId.make("welcome-swarm-project");
const BASE_TIME = "2026-04-01T12:00:00.000Z";

/* oxlint-disable t3code/no-untranslated-copy -- simulated swarm snapshot: thread titles, goals and posts are agent-authored content, not UI copy */
function buildSimulatedSnapshot(
  phase: number,
  extraPosts: ReadonlyArray<KodoSwarmBoardPost>,
  providers: ReadonlyArray<WelcomeProviderChoice>,
): KodoSwarmSnapshot {
  const coordinatorProvider = providers[0]!;
  const backendProvider = providers[1]!;
  const frontendProvider = providers[2]!;
  const auditorProvider = providers[3]!;
  const verifierProvider = providers[4] ?? providers[0]!;
  const basePosts: KodoSwarmBoardPost[] = [
    {
      seq: 1,
      leadThreadId: LEAD_THREAD_ID,
      authorHandle: "coordinator",
      authorThreadId: LEAD_THREAD_ID,
      mentions: ["backend", "frontend", "auditor", "verifier"],
      kind: "brief",
      body: "@backend own server auth schema, @frontend update web session hooks, @auditor review diffs, @verifier run QA & release checks.",
      createdAt: BASE_TIME,
    },
  ];
  if (phase >= 1) {
    basePosts.push({
      seq: 2,
      leadThreadId: LEAD_THREAD_ID,
      authorHandle: "backend",
      authorThreadId: BACKEND_THREAD_ID,
      mentions: ["coordinator"],
      kind: "status",
      body: "@coordinator Migrating session token table in isolated branch.",
      createdAt: "2026-04-01T12:01:00.000Z",
    });
  }
  if (phase >= 2) {
    basePosts.push({
      seq: 3,
      leadThreadId: LEAD_THREAD_ID,
      authorHandle: "backend",
      authorThreadId: BACKEND_THREAD_ID,
      mentions: ["auditor"],
      kind: "done",
      body: "[done] @auditor Auth schema migration & unit tests landed, ready for review.",
      createdAt: "2026-04-01T12:02:00.000Z",
    });
    basePosts.push({
      seq: 4,
      leadThreadId: LEAD_THREAD_ID,
      authorHandle: "frontend",
      authorThreadId: FRONTEND_THREAD_ID,
      mentions: ["auditor"],
      kind: "done",
      body: "[done] @auditor Web session hooks updated to use new token contract.",
      createdAt: "2026-04-01T12:02:30.000Z",
    });
  }
  if (phase >= 3) {
    basePosts.push({
      seq: 5,
      leadThreadId: LEAD_THREAD_ID,
      authorHandle: "auditor",
      authorThreadId: AUDITOR_THREAD_ID,
      mentions: ["verifier"],
      kind: "done",
      body: "[done] @verifier Audited both diffs: token contracts match cleanly.",
      createdAt: "2026-04-01T12:03:00.000Z",
    });
    basePosts.push({
      seq: 6,
      leadThreadId: LEAD_THREAD_ID,
      authorHandle: "verifier",
      authorThreadId: VERIFIER_THREAD_ID,
      mentions: ["coordinator"],
      kind: "done",
      body: "[done] @coordinator Full integration suite & release checks pass.",
      createdAt: "2026-04-01T12:03:30.000Z",
    });
  }

  const posts: KodoSwarmBoardPost[] = [
    ...basePosts,
    ...extraPosts.map((post, idx) => ({
      ...post,
      seq: basePosts.length + idx + 1,
    })),
  ];

  const backendState = phase === 0 ? "waiting" : phase === 1 ? "working" : "done";
  const frontendState = phase === 0 ? "waiting" : phase === 1 ? "working" : "done";
  const auditorState = phase < 2 ? "waiting" : phase === 2 ? "working" : "done";
  const verifierState = phase < 2 ? "waiting" : phase === 2 ? "working" : "done";

  return {
    leadThreadId: LEAD_THREAD_ID,
    isOrchestrator: false,
    title: "Migrate auth & verify client",
    live: phase < 3,
    plan: {
      goal: {
        title: "Migrate auth & verify client",
        line: "Split server schema, web client hooks, diff audit, and QA across parallel workers.",
      },
      tasks: {
        backend: "Migrate auth API schema in isolated branch",
        frontend: "Update web session client hooks",
        auditor: "Audit both diffs for contract safety",
        verifier: "Run QA & release verification suite",
      },
      memberEmojis: {
        verifier: "🧪",
      },
      threads: [
        {
          id: "t-1-server",
          title: "Backend",
          goal: "Update token contract & migrations",
          tasks: ["backend"],
        },
        {
          id: "t-2-web",
          title: "Frontend",
          goal: "Wire new token refresh hooks",
          tasks: ["frontend"],
        },
        {
          id: "t-3-audit",
          title: "Auditor",
          goal: "Review diffs & contract parity",
          tasks: ["auditor"],
        },
        {
          id: "t-4-verify",
          title: "Verifier",
          goal: "Run full checks before merge",
          tasks: ["verifier"],
        },
      ],
    },
    members: [
      {
        handle: "coordinator",
        displayName: "Coordinator",
        role: "coordinator",
        threadId: LEAD_THREAD_ID,
        projectId: DEMO_PROJECT_ID,
        mode: "plan",
        model: coordinatorProvider.label,
        provider: coordinatorProvider.driver,
        providerDriver: coordinatorProvider.driver,
        emoji: null,
        state: phase < 3 ? "working" : "done",
        retired: false,
        taskSummary: "Coordinates workers and synthesizes results",
        lastPostSeq: 1,
        lastPostPreview: "@backend own server auth schema, @frontend update web session hooks…",
        lastPostAt: BASE_TIME,
        startedAt: BASE_TIME,
        finishedAt: phase >= 3 ? "2026-04-01T12:03:30.000Z" : null,
        quietSince: null,
        hasPendingApproval: false,
      },
      {
        handle: "backend",
        displayName: "Backend",
        role: "worker",
        threadId: BACKEND_THREAD_ID,
        projectId: DEMO_PROJECT_ID,
        mode: "code",
        model: backendProvider.label,
        provider: backendProvider.driver,
        providerDriver: backendProvider.driver,
        emoji: null,
        state: backendState,
        retired: false,
        taskSummary: "Migrate auth API schema in isolated branch",
        lastPostSeq: phase >= 2 ? 3 : phase >= 1 ? 2 : null,
        lastPostPreview:
          phase >= 2
            ? "[done] @auditor Auth schema migration landed"
            : phase >= 1
              ? "Migrating session token table…"
              : null,
        lastPostAt: phase >= 1 ? "2026-04-01T12:02:00.000Z" : null,
        startedAt: BASE_TIME,
        finishedAt: phase >= 2 ? "2026-04-01T12:02:00.000Z" : null,
        quietSince: null,
        hasPendingApproval: false,
      },
      {
        handle: "frontend",
        displayName: "Frontend",
        role: "worker",
        threadId: FRONTEND_THREAD_ID,
        projectId: DEMO_PROJECT_ID,
        mode: "code",
        model: frontendProvider.label,
        provider: frontendProvider.driver,
        providerDriver: frontendProvider.driver,
        emoji: null,
        state: frontendState,
        retired: false,
        taskSummary: "Update web session client hooks",
        lastPostSeq: phase >= 2 ? 4 : null,
        lastPostPreview: phase >= 2 ? "[done] @auditor Web session hooks updated" : null,
        lastPostAt: phase >= 2 ? "2026-04-01T12:02:30.000Z" : null,
        startedAt: BASE_TIME,
        finishedAt: phase >= 2 ? "2026-04-01T12:02:30.000Z" : null,
        quietSince: null,
        hasPendingApproval: false,
      },
      {
        handle: "auditor",
        displayName: "Auditor",
        role: "worker",
        threadId: AUDITOR_THREAD_ID,
        projectId: DEMO_PROJECT_ID,
        mode: "review",
        model: auditorProvider.label,
        provider: auditorProvider.driver,
        providerDriver: auditorProvider.driver,
        emoji: null,
        state: auditorState,
        retired: false,
        taskSummary: "Audit both diffs for contract safety",
        lastPostSeq: phase >= 3 ? 5 : null,
        lastPostPreview: phase >= 3 ? "[done] @verifier Contracts match cleanly" : null,
        lastPostAt: phase >= 3 ? "2026-04-01T12:03:00.000Z" : null,
        startedAt: BASE_TIME,
        finishedAt: phase >= 3 ? "2026-04-01T12:03:00.000Z" : null,
        quietSince: null,
        hasPendingApproval: false,
      },
      {
        handle: "verifier",
        displayName: "Verifier",
        role: "worker",
        threadId: VERIFIER_THREAD_ID,
        projectId: DEMO_PROJECT_ID,
        mode: "review",
        model: verifierProvider.label,
        provider: verifierProvider.driver,
        providerDriver: verifierProvider.driver,
        emoji: "🧪",
        state: verifierState,
        retired: false,
        taskSummary: "Run QA & release verification suite",
        lastPostSeq: phase >= 3 ? 6 : null,
        lastPostPreview: phase >= 3 ? "[done] @coordinator All checks pass" : null,
        lastPostAt: phase >= 3 ? "2026-04-01T12:03:30.000Z" : null,
        startedAt: BASE_TIME,
        finishedAt: phase >= 3 ? "2026-04-01T12:03:30.000Z" : null,
        quietSince: null,
        hasPendingApproval: false,
      },
    ],
    posts,
    updatedAt: BASE_TIME,
  };
}

/* oxlint-enable t3code/no-untranslated-copy */

const TABS: ReadonlyArray<{ readonly id: SwarmTab; readonly label: string }> = [
  { id: "overview", label: msg("Overview") },
  { id: "board", label: msg("Board") },
  { id: "members", label: msg("Members") },
  { id: "graph", label: msg("Graph") },
];

export function KodoWelcomeSwarmStep() {
  const gt = useGT();
  const m = useMessages();
  const [phase, setPhase] = useState(() => (prefersReducedMotion() ? 3 : 0));
  const [tab, setTab] = useState<SwarmTab>("overview");
  const [memberFilter, setMemberFilter] = useState<string | null>(null);
  const [extraPosts, setExtraPosts] = useState<ReadonlyArray<KodoSwarmBoardPost>>([]);
  const [providers, setProviders] = useState<ReadonlyArray<WelcomeProviderChoice>>(() =>
    pickDistinctWelcomeProviders(5),
  );

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- progresses the live Swarm snapshot through 4 stages
  useEffect(() => {
    if (prefersReducedMotion() || phase >= 3) return;
    const timer = window.setTimeout(() => setPhase((current) => Math.min(3, current + 1)), 1500);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const snapshot = buildSimulatedSnapshot(phase, extraPosts, providers);
  const projection = projectKodoSwarmTimeline(snapshot, null);

  const handlePostMessage = async (body: string) => {
    setExtraPosts((prev) => [
      ...prev,
      {
        seq: 0,
        leadThreadId: LEAD_THREAD_ID,
        authorHandle: "you",
        authorThreadId: null,
        mentions: parseKodoSwarmMentions(body),
        kind: "post",
        body,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div className="mt-7 flex flex-col gap-5">
      <div
        data-kodo-demo-shell
        data-active-mode="code"
        data-kodo-spotlight
        data-kodo-stagger
        style={{ "--kodo-stagger-index": 0 } as CSSProperties}
        onPointerMove={handleSpotlightPointerMove}
        className="relative flex flex-col overflow-hidden rounded-2xl border bg-card/75 text-left"
      >
        {/* Real Swarm panel header + tab chrome */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5">
          <div
            role="tablist"
            aria-label={gt`Swarm views`}
            className="flex flex-wrap items-center gap-1"
          >
            {TABS.map((item) => {
              const Icon =
                item.id === "overview"
                  ? LayersIcon
                  : item.id === "board"
                    ? MessageSquareTextIcon
                    : item.id === "members"
                      ? UsersIcon
                      : GitBranchIcon;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none",
                    tab === item.id
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  onClick={() => {
                    setTab(item.id);
                    if (item.id !== "board") setMemberFilter(null);
                  }}
                >
                  <Icon className="size-3.5" />
                  {m(item.label)}
                  {item.id === "board" ? (
                    <span className="rounded-full bg-background/80 px-1.5 text-2xs text-muted-foreground tabular-nums">
                      {snapshot.posts.length}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1">
            <Button
              size="xs"
              variant="ghost"
              onClick={() =>
                setProviders((current) =>
                  pickDistinctWelcomeProviders(
                    5,
                    current.map((p) => p.driver),
                  ),
                )
              }
            >
              <ShuffleIcon className="size-3" />
              <T>Shuffle models</T>
            </Button>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => {
                setProviders((current) =>
                  pickDistinctWelcomeProviders(
                    5,
                    current.map((p) => p.driver),
                  ),
                );
                setExtraPosts([]);
                setPhase(0);
              }}
            >
              <RotateCcwIcon className="size-3" />
              <T>Replay</T>
            </Button>
          </div>
        </div>

        {/* Actual real Swarm tab content */}
        <div className="flex max-h-96 min-h-72 flex-col overflow-y-auto">
          {tab === "overview" ? (
            <SwarmOverviewTab
              snapshot={snapshot}
              projection={projection}
              onOpenThread={() => {}}
              onSelectMember={(handle) => {
                setMemberFilter(handle);
                setTab("board");
              }}
            />
          ) : tab === "board" ? (
            <SwarmBoardTab
              snapshot={snapshot}
              initialMemberFilter={memberFilter}
              posting={false}
              onPostMessage={handlePostMessage}
            />
          ) : tab === "members" ? (
            <SwarmMembersTab snapshot={snapshot} onOpenThread={() => {}} />
          ) : (
            <SwarmGraphTab
              snapshot={snapshot}
              onSelectMember={(handle) => {
                setMemberFilter(handle);
                setTab("board");
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
