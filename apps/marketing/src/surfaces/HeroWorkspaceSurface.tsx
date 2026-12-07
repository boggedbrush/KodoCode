import type {
  KodoInteractionMode,
  KodoSwarmSnapshot,
  ThreadInteractionMode,
} from "@t3tools/contracts";
import {
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  CodeXmlIcon,
  FolderPlusIcon,
  GaugeIcon,
  GitBranchIcon,
  InboxIcon,
  ListChecksIcon,
  MicIcon,
  MoonIcon,
  PanelBottomIcon,
  PanelLeftIcon,
  PanelRightIcon,
  PaperclipIcon,
  PlusIcon,
  RepeatIcon,
  ScanSearchIcon,
  SearchIcon,
  SettingsIcon,
  SlidersHorizontalIcon,
  SquarePenIcon,
  SunIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type SyntheticEvent } from "react";

import {
  WorkspaceBreadcrumb,
  WorkspaceBreadcrumbItem,
  WorkspaceBreadcrumbSeparator,
  WorkspaceBreadcrumbText,
} from "~/components/WorkspaceBreadcrumb";
import {
  ComposerBannerStack,
  type ComposerBannerStackItem,
} from "~/components/chat/ComposerBannerStack";
import { ComposerControl } from "~/components/chat/ComposerControl";
import { ComposerSurface, composerMainSurfaceClassName } from "~/components/chat/ComposerSurface";
import { DiffStatLabel } from "~/components/chat/DiffStatLabel";
import { KodoEnhanceControlView } from "~/components/chat/KodoEnhanceControlView";
import { KodoInteractionModeChip } from "~/components/chat/KodoInteractionModePicker";
import { WorkLogBlock, WorkLogList, WorkLogRow } from "~/components/chat/WorkLog";
import { Button } from "~/components/ui/button";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "~/components/ui/sidebar";
import { KodoLeadDelegationBarView } from "~/kodo/KodoDelegationBarView";
import { KodoFindingsCard } from "~/kodo/KodoFindingsCard";
import { KodoLoopCard } from "~/kodo/KodoLoopCard";
import { KodoModeActionButton } from "~/kodo/KodoModeActionButton";
import { KodoOrchestratorRowView } from "~/kodo/KodoOrchestratorRowView";
import { KodoSubAgentsChip } from "~/kodo/KodoSubAgentsChip";
import { KodoUsageMeterListView } from "~/kodo/KodoUsageMeterView";
import { KodoInteractionModeStatusProvider } from "~/kodo/interactionModeStatus";
import { KODO_INTERACTION_MODE_OPTIONS } from "~/kodo/interactionModes.logic";
import { kodoLoopTitle } from "~/kodo/loopCard.logic";
import { kodoFindingsTitle } from "~/kodo/reviewFindings.logic";
import { KodoSwarmPanelView, type KodoSwarmTab } from "~/kodo/swarm/KodoSwarmPanelView";

import {
  DEMO_COMPLETED_LOOP,
  DEMO_REVIEW_RESULT,
  DEMO_RUNNING_LOOP,
  DEMO_SWARM_SNAPSHOT,
  DEMO_USAGE_METERS,
} from "./demoData";
import {
  KodoSurfaceFrame,
  toggleSurfaceAppearance,
  useSurfaceAppearance,
} from "./KodoSurfaceFrame";
import { ProviderBadge, type ProviderBadgeId } from "./ProviderBadge";

const MODE_PROVIDER: Readonly<Record<KodoInteractionMode, ProviderBadgeId>> = {
  ask: "gemini",
  plan: "claude",
  code: "gpt",
  review: "claude",
};

const MODE_DRAFT: Readonly<Record<KodoInteractionMode, string>> = {
  ask: "where does session reconnect replay buffered events?",
  plan: "design reconnect recovery after provider restart",
  code: "implement the reconnect guard and run tests",
  review: "check the diff for race conditions before merge",
};

const MODE_ENHANCED: Readonly<Record<KodoInteractionMode, string>> = {
  ask: "Trace how session reconnect replays buffered stream events without editing files. Cite the gateway, buffer, and client handlers.",
  plan: "Design a safe reconnect recovery flow after a provider restart before editing files. List verified constraints and acceptance criteria.",
  code: "Implement the approved single-flight reconnect guard in SessionGateway, preserve active stream cursors, and run the reconnect tests.",
  review:
    "Inspect the working diff in read-only Review mode. Check for concurrent reconnect races, duplicate frames, and missing regression tests.",
};

interface CustomTurn {
  readonly id: number;
  readonly mode: KodoInteractionMode;
  readonly prompt: string;
  readonly provider: ProviderBadgeId;
}

const SIDEBAR_THREADS: ReadonlyArray<{
  readonly title: string;
  readonly time: string;
  readonly provider: ProviderBadgeId;
  readonly active?: boolean;
}> = [
  { title: "Fix session reconnect", time: "now", provider: "gpt", active: true },
  { title: "Add OAuth device flow", time: "12m", provider: "claude" },
  { title: "Audit stream backpressure", time: "1h", provider: "gemini" },
];

export function HeroWorkspaceSurface() {
  const appearance = useSurfaceAppearance();
  const [mode, setMode] = useState<KodoInteractionMode>("code");
  const [dockTab, setDockTab] = useState<"diff" | "swarm">("swarm");
  const [swarmTab, setSwarmTab] = useState<KodoSwarmTab>("overview");
  const [mobilePane, setMobilePane] = useState<"chat" | "swarm">("chat");
  const [subAgentsOn, setSubAgentsOn] = useState(true);
  const [loopDone, setLoopDone] = useState(false);
  const [draft, setDraft] = useState(MODE_DRAFT.code);
  const [enhanced, setEnhanced] = useState(false);
  const [savedDraft, setSavedDraft] = useState(MODE_DRAFT.code);
  const [customTurns, setCustomTurns] = useState<ReadonlyArray<CustomTurn>>([]);
  const [snapshot, setSnapshot] = useState<KodoSwarmSnapshot>(DEMO_SWARM_SNAPSHOT);
  const userInteractedRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = true;
    const obs =
      typeof IntersectionObserver !== "undefined" && rootRef.current
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) visible = entry.isIntersecting;
            },
            { threshold: 0.15 },
          )
        : null;
    if (obs && rootRef.current) obs.observe(rootRef.current);

    const sequence: ReadonlyArray<{
      readonly mode: KodoInteractionMode;
      readonly swarm: KodoSwarmTab;
      readonly loopDone: boolean;
      readonly enhanced: boolean;
    }> = [
      { mode: "code", swarm: "overview", loopDone: false, enhanced: false },
      { mode: "code", swarm: "board", loopDone: true, enhanced: true },
      { mode: "review", swarm: "graph", loopDone: true, enhanced: false },
      { mode: "ask", swarm: "overview", loopDone: false, enhanced: true },
      { mode: "plan", swarm: "members", loopDone: false, enhanced: false },
    ];
    let step = 0;

    const timer = window.setInterval(() => {
      if (userInteractedRef.current || !visible || document.visibilityState !== "visible") return;
      step = (step + 1) % sequence.length;
      const next = sequence[step]!;
      setMode(next.mode);
      setSwarmTab(next.swarm);
      setLoopDone(next.loopDone);
      setEnhanced(next.enhanced);
      setDraft(next.enhanced ? MODE_ENHANCED[next.mode] : MODE_DRAFT[next.mode]);
    }, 3600);

    return () => {
      window.clearInterval(timer);
      obs?.disconnect();
    };
  }, []);

  const modeOption =
    KODO_INTERACTION_MODE_OPTIONS.find((o) => o.mode === mode) ?? KODO_INTERACTION_MODE_OPTIONS[2]!;
  const activeProvider = MODE_PROVIDER[mode];

  function handleModeChange(next: ThreadInteractionMode) {
    userInteractedRef.current = true;
    const mapped: KodoInteractionMode = next === "default" ? "code" : next;
    setMode(mapped);
    setEnhanced(false);
    setDraft(MODE_DRAFT[mapped]);
    setSavedDraft(MODE_DRAFT[mapped]);
  }

  function handleEnhance() {
    userInteractedRef.current = true;
    setSavedDraft(draft);
    const trimmed = draft.trim();
    setDraft(
      trimmed && trimmed !== MODE_DRAFT[mode]
        ? `${modeOption.label} mode: ${trimmed}. Keep changes minimal and verify edge cases.`
        : MODE_ENHANCED[mode],
    );
    setEnhanced(true);
  }

  function handleUndoEnhance() {
    userInteractedRef.current = true;
    setDraft(savedDraft || MODE_DRAFT[mode]);
    setEnhanced(false);
  }

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    userInteractedRef.current = true;
    const text = draft.trim();
    if (!text) return;
    setCustomTurns((prev) => [
      ...prev.slice(-2),
      { id: Date.now(), mode, prompt: text, provider: activeProvider },
    ]);
    setDraft("");
    setEnhanced(false);
  }

  function handlePostSwarmMessage(body: string) {
    userInteractedRef.current = true;
    setSnapshot((prev) => ({
      ...prev,
      posts: [
        ...prev.posts,
        {
          seq: prev.posts.length + 1,
          leadThreadId: prev.leadThreadId,
          authorHandle: "you",
          authorThreadId: null,
          kind: "post",
          mentions: [],
          body,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  }

  const activeLoop = loopDone ? DEMO_COMPLETED_LOOP : DEMO_RUNNING_LOOP;

  const bannerItems: ReadonlyArray<ComposerBannerStackItem> =
    mode === "code"
      ? [
          {
            id: "kodo-loop",
            variant: "info",
            icon: <RepeatIcon className="text-mode-code" />,
            title: kodoLoopTitle(activeLoop),
            children: <KodoLoopCard loop={activeLoop} />,
            actions: (
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  userInteractedRef.current = true;
                  setLoopDone((v) => !v);
                }}
              >
                {loopDone ? "Running view" : "Completed view"}
              </Button>
            ),
          },
        ]
      : mode === "review"
        ? [
            {
              id: "kodo-review-findings",
              variant: "info",
              icon: <ScanSearchIcon className="text-mode-review" />,
              title: kodoFindingsTitle(DEMO_REVIEW_RESULT),
              description: DEMO_REVIEW_RESULT.summary,
              children: <KodoFindingsCard review={DEMO_REVIEW_RESULT} />,
              actions: (
                <Button size="xs" onClick={() => handleModeChange("code")}>
                  <CodeXmlIcon aria-hidden />
                  Fix in Code
                </Button>
              ),
            },
          ]
        : mode === "plan"
          ? [
              {
                id: "kodo-plan-accept",
                variant: "info",
                icon: <ListChecksIcon className="text-mode-plan" />,
                title: "Design ready for approval",
                description: "3 acceptance criteria · 0 files modified yet",
                actions: (
                  <KodoModeActionButton
                    mode="plan"
                    icon={CodeXmlIcon}
                    onClick={() => handleModeChange("code")}
                  >
                    Approve &amp; Code
                  </KodoModeActionButton>
                ),
              },
            ]
          : [];

  return (
    <KodoSurfaceFrame className="rounded-2xl overflow-hidden border border-white/12 shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
      <div
        ref={rootRef}
        className="bg-background text-foreground grid grid-cols-1 lg:grid-cols-[256px_minmax(0,1fr)_360px] text-left"
        style={{ minHeight: "640px" }}
      >
        {/* Real Full-Height 256px Sidebar (starts at y=0) */}
        <aside className="hidden lg:flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
          {/* Sidebar Brand Header (47px) */}
          <div className="flex h-[var(--workspace-topbar-height,47px)] shrink-0 items-center justify-between gap-2 px-3 border-b border-sidebar-border/60">
            <div className="flex items-center gap-2 min-w-0">
              <img src="/logo.svg" alt="" aria-hidden="true" className="size-4 shrink-0" />
              <span className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
                Kōdō Code
              </span>
            </div>
            <Button size="icon-xs" variant="ghost-muted" aria-label="Toggle sidebar">
              <PanelLeftIcon className="size-3.5" />
            </Button>
          </div>

          <div className="flex flex-1 flex-col gap-2 p-2 min-h-0">
            {/* Pinned Shō (将) Orchestrator Row with Needs-You Inbox button */}
            <KodoOrchestratorRowView
              state="working"
              active={false}
              statusLine="3 workers active"
              onOpen={() => {
                userInteractedRef.current = true;
                setDockTab("swarm");
                setSwarmTab("overview");
              }}
              inboxSlot={
                <Button size="icon-xs" variant="ghost-muted" aria-label="Needs you inbox">
                  <InboxIcon className="size-3.5" />
                </Button>
              }
            />

            {/* Search & Thread Controls Row */}
            <div className="flex items-center gap-1 px-0.5">
              <div className="flex flex-1 items-center gap-1.5 rounded-md bg-background/40 px-2 py-1 text-xs text-sidebar-muted-foreground">
                <SearchIcon className="size-3 shrink-0" />
                <span className="truncate">Search</span>
              </div>
              <Button size="icon-xs" variant="ghost-muted" aria-label="Filter threads">
                <SlidersHorizontalIcon className="size-3" />
              </Button>
              <Button size="icon-xs" variant="ghost-muted" aria-label="Add project">
                <FolderPlusIcon className="size-3" />
              </Button>
              <Button size="icon-xs" variant="ghost-muted" aria-label="New thread">
                <SquarePenIcon className="size-3" />
              </Button>
            </div>

            {/* Thread List */}
            <div className="flex flex-col gap-0.5 mt-1">
              <div className="px-2 py-1 text-2xs font-medium text-sidebar-muted-foreground">
                my-app
              </div>
              <SidebarMenu>
                {SIDEBAR_THREADS.map((thread) => (
                  <SidebarMenuItem key={thread.title}>
                    <SidebarMenuButton
                      isActive={Boolean(thread.active)}
                      className={thread.active ? "bg-sidebar-accent rounded-lg" : "rounded-lg"}
                    >
                      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded bg-primary/20 text-3xs font-semibold text-primary">
                        MA
                      </span>
                      <span className="min-w-0 flex-1 truncate text-xs font-medium">
                        {thread.title}
                      </span>
                      <span className="shrink-0 text-2xs text-sidebar-muted-foreground tabular-nums">
                        {thread.time}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </div>

            {/* Sidebar Footer: Usage Meters + Utility Row */}
            <div className="mt-auto pt-2 border-t border-sidebar-border flex flex-col gap-1.5">
              <KodoUsageMeterListView entries={DEMO_USAGE_METERS.slice(0, 2)} />
              <div className="flex items-center justify-between px-1.5 pt-1 text-sidebar-muted-foreground">
                <span className="text-2xs">Settled 3</span>
                <div className="flex items-center gap-1">
                  <Button size="icon-xs" variant="ghost-muted" aria-label="Settings">
                    <SettingsIcon className="size-3.5" />
                  </Button>
                  <Button size="icon-xs" variant="ghost-muted" aria-label="Pull requests">
                    <GitBranchIcon className="size-3.5" />
                  </Button>
                  <Button size="icon-xs" variant="ghost-muted" aria-label="Usage limits">
                    <GaugeIcon className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Chat Column (starts at y=0 with column-scoped 47px header[data-chat-header]) */}
        <div
          className={`${mobilePane === "chat" ? "flex" : "hidden lg:flex"} flex-col min-w-0 bg-background`}
        >
          <header
            data-chat-header
            className="flex h-[var(--workspace-topbar-height,47px)] shrink-0 items-center justify-between gap-2 px-4"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex size-5 shrink-0 items-center justify-center rounded bg-primary/20 text-3xs font-semibold text-primary">
                MA
              </span>
              <WorkspaceBreadcrumb ariaLabel="Workspace path">
                <WorkspaceBreadcrumbItem>
                  <WorkspaceBreadcrumbText>my-app</WorkspaceBreadcrumbText>
                </WorkspaceBreadcrumbItem>
                <WorkspaceBreadcrumbSeparator>
                  <WorkspaceBreadcrumbText>/</WorkspaceBreadcrumbText>
                </WorkspaceBreadcrumbSeparator>
                <WorkspaceBreadcrumbItem current>
                  <WorkspaceBreadcrumbText>Fix session reconnect</WorkspaceBreadcrumbText>
                </WorkspaceBreadcrumbItem>
              </WorkspaceBreadcrumb>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                size="xs"
                variant="ghost"
                onClick={toggleSurfaceAppearance}
                aria-label={`Switch to ${appearance === "dark" ? "Light" : "Dark"} mode`}
              >
                {appearance === "dark" ? <SunIcon /> : <MoonIcon />}
                <span className="hidden sm:inline">{appearance === "dark" ? "Light" : "Dark"}</span>
              </Button>
              <Button
                size="icon-xs"
                variant="ghost-muted"
                aria-label="Toggle bottom terminal"
                className="hidden sm:inline-flex"
              >
                <PanelBottomIcon className="size-3.5" />
              </Button>
              <Button
                size="icon-xs"
                variant="ghost-muted"
                aria-label="Toggle right panel"
                className="hidden sm:inline-flex"
                onClick={() => {
                  userInteractedRef.current = true;
                  setDockTab((t) => (t === "swarm" ? "diff" : "swarm"));
                }}
              >
                <PanelRightIcon className="size-3.5" />
              </Button>
            </div>
          </header>

          {/* Mobile pane switcher */}
          <div className="flex lg:hidden border-b border-border/60 bg-(--toolbar-background) px-2 py-1 gap-1">
            <Button
              size="xs"
              variant={mobilePane === "chat" ? "secondary" : "ghost"}
              className="flex-1"
              onClick={() => {
                userInteractedRef.current = true;
                setMobilePane("chat");
              }}
            >
              Thread
            </Button>
            <Button
              size="xs"
              variant={mobilePane === "swarm" ? "secondary" : "ghost"}
              className="flex-1"
              onClick={() => {
                userInteractedRef.current = true;
                setMobilePane("swarm");
              }}
            >
              Swarm
            </Button>
          </div>

          <KodoLeadDelegationBarView
            leadKind="swarm"
            parts={["Lead 14k", "3 workers 48k"]}
            savings="Saved 62%"
            onOpenSwarm={() => {
              userInteractedRef.current = true;
              setDockTab("swarm");
              setMobilePane("swarm");
            }}
          />

          {/* Timeline */}
          <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
            {mode === "ask" && (
              <>
                <div className="self-end max-w-[82%] rounded-2xl bg-message p-3 text-sm text-message-foreground">
                  Where does session reconnect replay buffered events?
                </div>
                <WorkLogBlock>
                  <WorkLogList>
                    <WorkLogRow
                      icon={<CheckIcon className="size-3.5 text-success" />}
                      label="Read src/server/sessionGateway.ts and streamBuffer.ts (read-only)"
                    />
                  </WorkLogList>
                </WorkLogBlock>
                <div className="text-sm text-foreground leading-relaxed">
                  <ProviderBadge id="gemini" /> traced buffered replay to{" "}
                  <code className="font-mono text-xs text-info-foreground">
                    StreamBuffer.replayFrom(cursor)
                  </code>{" "}
                  inside{" "}
                  <code className="font-mono text-xs text-info-foreground">
                    SessionGateway.rebind()
                  </code>
                  . Zero files modified.
                </div>
              </>
            )}

            {mode === "plan" && (
              <>
                <div className="self-end max-w-[82%] rounded-2xl bg-message p-3 text-sm text-message-foreground">
                  Design reconnect recovery after a provider restart before editing files.
                </div>
                <div className="rounded-xl border border-border bg-card p-3.5 text-xs flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">
                      Design: Single-flight reconnect guard
                    </span>
                    <ProviderBadge id="claude" />
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>Acquire per-session lock before rebinding socket</li>
                    <li>Replay unacknowledged frames from last client cursor</li>
                    <li>Clamp exponential backoff with 5s jitter cap</li>
                  </ol>
                </div>
              </>
            )}

            {mode === "code" && (
              <>
                <div className="self-end max-w-[82%] rounded-2xl bg-message p-3 text-sm text-message-foreground">
                  Run /loop to implement the approved reconnect design and verify edge cases.
                </div>
                <WorkLogBlock>
                  <WorkLogList>
                    <WorkLogRow
                      icon={<CheckIcon className="size-3.5 text-success" />}
                      label="Edited src/server/sessionGateway.ts and streamBuffer.ts in isolated worktree"
                    />
                    <WorkLogRow
                      icon={<CheckIcon className="size-3.5 text-success" />}
                      label="Ran reconnect test suite · 14 passed"
                    />
                  </WorkLogList>
                </WorkLogBlock>
                <div className="text-sm text-muted-foreground leading-relaxed">
                  <ProviderBadge id="gpt" /> implemented the guard in an isolated worktree. Handing
                  off to <ProviderBadge id="claude" /> in Review and <ProviderBadge id="grok" /> as
                  Judge.
                </div>
              </>
            )}

            {mode === "review" && (
              <>
                <div className="self-end max-w-[82%] rounded-2xl bg-message p-3 text-sm text-message-foreground">
                  Review the working diff for reconnect races and missing tests.
                </div>
                <WorkLogBlock>
                  <WorkLogList>
                    <WorkLogRow
                      icon={<CheckIcon className="size-3.5 text-success" />}
                      label="Inspected working diff in read-only Review mode"
                    />
                  </WorkLogList>
                </WorkLogBlock>
                <div className="text-sm text-muted-foreground leading-relaxed">
                  <ProviderBadge id="claude" /> flagged 2 issues in the working diff. Select{" "}
                  <strong className="text-foreground">Fix in Code</strong> below to hand them
                  directly into Code mode.
                </div>
              </>
            )}

            {customTurns.map((turn) => (
              <div key={turn.id} className="flex flex-col gap-2">
                <div className="self-end max-w-[82%] rounded-2xl bg-message p-3 text-sm text-message-foreground">
                  {turn.prompt}
                </div>
                <div className="text-xs text-muted-foreground">
                  <ProviderBadge id={turn.provider} /> handled your prompt in{" "}
                  <span className="font-medium text-foreground">{turn.mode}</span> mode.
                </div>
              </div>
            ))}
          </div>

          {/* Real Attached ComposerBannerStack + ComposerSurface with size="sm" controls */}
          <div className="px-4 pb-4 pt-1">
            <KodoInteractionModeStatusProvider
              appliesNextTurn={false}
              subAgents={{
                toggle: {
                  checked: subAgentsOn,
                  disabled: false,
                  reason: null,
                },
                onToggle: (on) => {
                  userInteractedRef.current = true;
                  setSubAgentsOn(on);
                },
              }}
            >
              <ComposerSurface.Shell>
                <ComposerSurface.Host>
                  <ComposerBannerStack items={bannerItems} />
                  <form onSubmit={handleSubmit}>
                    <div className={composerMainSurfaceClassName()}>
                      <div className="rounded-2xl p-3 flex flex-col gap-2.5">
                        <textarea
                          rows={2}
                          value={draft}
                          onFocus={() => {
                            userInteractedRef.current = true;
                          }}
                          onChange={(e) => {
                            userInteractedRef.current = true;
                            setDraft(e.target.value);
                            setEnhanced(false);
                          }}
                          aria-label="Try typing a prompt in the Kōdō Code composer"
                          placeholder="Ask, design, code, or review..."
                          className="w-full resize-none bg-transparent text-sm text-foreground placeholder:text-placeholder focus:outline-none leading-relaxed"
                        />
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-0.5 flex-wrap">
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label="Attach files"
                              className="shrink-0 text-muted-foreground"
                            >
                              <PaperclipIcon className="size-4" />
                            </Button>
                            <KodoInteractionModeChip
                              interactionMode={mode}
                              size="sm"
                              onInteractionModeChange={handleModeChange}
                            />
                            <KodoSubAgentsChip size="sm" />
                            <ComposerControl
                              size="sm"
                              onClick={() => {
                                userInteractedRef.current = true;
                              }}
                            >
                              <ProviderBadge id={activeProvider} />
                              <span className="text-muted-foreground font-normal hidden sm:inline">
                                Medium
                              </span>
                              <ChevronDownIcon className="size-3.5 text-muted-foreground" />
                            </ComposerControl>
                          </div>
                          <div className="flex items-center gap-1">
                            <KodoEnhanceControlView
                              enhancing={false}
                              canUndo={enhanced}
                              blocked={draft.trim().length === 0}
                              tooltipText="Enhance prompt: rewrite it to be clearer and more complete"
                              onEnhance={handleEnhance}
                              onUndo={handleUndoEnhance}
                              onCancel={() => {}}
                            />
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label="Voice input"
                              className="shrink-0 text-muted-foreground"
                            >
                              <MicIcon className="size-4" />
                            </Button>
                            <button
                              type="submit"
                              aria-label="Send prompt"
                              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-message-action text-message-action-foreground shadow-xs shadow-message-action/24 inset-shadow-control-highlight hover:bg-message-action-hover hover:scale-105 transition-all cursor-pointer"
                            >
                              <ArrowUpIcon className="size-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </ComposerSurface.Host>
              </ComposerSurface.Shell>
            </KodoInteractionModeStatusProvider>
          </div>
        </div>

        {/* Real Tabbed Right Dock (starts at y=0 with 47px [Diff | Swarm | +] tab bar) */}
        <div
          className={`${mobilePane === "swarm" ? "flex" : "hidden lg:flex"} flex-col min-w-0 min-h-0 border-l border-border/60 bg-background`}
        >
          <div
            className="flex h-[var(--workspace-topbar-height,47px)] shrink-0 items-center justify-between gap-2 px-3"
            style={{
              background: "var(--toolbar-background)",
              boxShadow: "0 1px 0 var(--toolbar-border)",
            }}
          >
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  userInteractedRef.current = true;
                  setDockTab("diff");
                }}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  dockTab === "diff"
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Diff
              </button>
              <button
                type="button"
                onClick={() => {
                  userInteractedRef.current = true;
                  setDockTab("swarm");
                }}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  dockTab === "swarm"
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Swarm
              </button>
              <Button size="icon-xs" variant="ghost-muted" aria-label="New panel tab">
                <PlusIcon className="size-3.5" />
              </Button>
            </div>
          </div>

          {dockTab === "swarm" ? (
            <div className="flex-1 min-h-0 flex flex-col">
              <KodoSwarmPanelView
                snapshot={snapshot}
                activeTab={swarmTab}
                onTabChange={(tab) => {
                  userInteractedRef.current = true;
                  setSwarmTab(tab);
                }}
                onOpenThread={() => {}}
                onPostMessage={handlePostSwarmMessage}
              />
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto p-3 flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between px-1 text-muted-foreground">
                <span className="font-medium text-foreground">Changes vs origin/main</span>
                <DiffStatLabel additions={42} deletions={9} layout="inline" />
              </div>
              <div className="rounded-lg border border-border bg-card overflow-hidden font-mono text-2xs">
                <div className="flex items-center justify-between gap-2 border-b border-border px-2.5 py-1.5">
                  <span className="inline-flex items-center gap-1.5 truncate text-foreground">
                    <span className="inline-flex size-4 items-center justify-center rounded-full bg-info/20 text-3xs font-semibold text-info">
                      M
                    </span>
                    src/server/sessionGateway.ts
                  </span>
                  <DiffStatLabel additions={28} deletions={6} layout="inline" />
                </div>
                <div className="py-1">
                  <div className="px-2.5 py-0.5 bg-diff-deletion/15 text-diff-deletion-foreground">
                    - await this.rebindSocket(socket);
                  </div>
                  <div className="px-2.5 py-0.5 bg-diff-addition/15 text-diff-addition-foreground">
                    + await this.singleFlightLock.run(() =&gt; this.rebindSocket(socket));
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </KodoSurfaceFrame>
  );
}
