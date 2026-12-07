import type { ProviderSubagentStatus } from "@t3tools/client-runtime/state/thread-execution";
import {
  ArrowUpIcon,
  CheckIcon,
  InboxIcon,
  Loader2Icon,
  MicIcon,
  PanelLeftIcon,
  PaperclipIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type SyntheticEvent } from "react";

import {
  WorkspaceBreadcrumb,
  WorkspaceBreadcrumbItem,
  WorkspaceBreadcrumbSeparator,
  WorkspaceBreadcrumbText,
} from "~/components/WorkspaceBreadcrumb";
import { ComposerControl } from "~/components/chat/ComposerControl";
import { ComposerSurface, composerMainSurfaceClassName } from "~/components/chat/ComposerSurface";
import { DiffStatLabel } from "~/components/chat/DiffStatLabel";
import { ProviderSubagentBar } from "~/components/chat/ProviderSubagentBar";
import { WorkLogBlock, WorkLogButton, WorkLogList, WorkLogRow } from "~/components/chat/WorkLog";
import { Button } from "~/components/ui/button";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "~/components/ui/sidebar";
import {
  KodoLeadDelegationBarView,
  KodoWorkerDelegationBarView,
} from "~/kodo/KodoDelegationBarView";
import { KodoOrchestratorRowView } from "~/kodo/KodoOrchestratorRowView";

import { DEMO_PROVIDERS } from "./demoData";
import { KodoSurfaceFrame } from "./KodoSurfaceFrame";
import { ProviderBadge, type ProviderBadgeId } from "./ProviderBadge";

type RepoKey = "api" | "web" | "mobile";

interface RepoWorker {
  readonly key: RepoKey;
  readonly repo: string;
  readonly provider: ProviderBadgeId;
  readonly providerKey: keyof typeof DEMO_PROVIDERS;
  readonly title: string;
  readonly pr: string;
  readonly additions: number;
  readonly deletions: number;
  readonly steps: ReadonlyArray<string>;
}

const INITIAL_WORKERS: ReadonlyArray<RepoWorker> = [
  {
    key: "api",
    repo: "api-server",
    provider: "gpt",
    providerKey: "gpt",
    title: "OAuth device endpoint",
    pr: "PR #418",
    additions: 142,
    deletions: 18,
    steps: [
      "Created isolated worktree fix/oauth-device",
      "Implemented /oauth/device endpoint",
      "Ran 12 auth tests · all passed",
    ],
  },
  {
    key: "web",
    repo: "web-app",
    provider: "claude",
    providerKey: "claude",
    title: "Device code modal",
    pr: "PR #209",
    additions: 96,
    deletions: 12,
    steps: [
      "Synced OAuth types from api-server",
      "Built accessible device code modal",
      "Verified focus states and build",
    ],
  },
  {
    key: "mobile",
    repo: "mobile-client",
    provider: "gemini",
    providerKey: "gemini",
    title: "QR deep-link flow",
    pr: "PR #114",
    additions: 74,
    deletions: 9,
    steps: [
      "Wired universal deep-link schema",
      "Added QR code scanner fallback",
      "Verified iOS and Android links",
    ],
  },
];

export function ShoWorkspaceSurface() {
  const [activeView, setActiveView] = useState<"sho" | RepoKey>("sho");
  const [prompt, setPrompt] = useState("");
  const [lastPrompt, setLastPrompt] = useState(
    "Ship OAuth device flow across api-server, web-app, and mobile-client, run tests, and open PRs.",
  );
  const [working, setWorking] = useState(false);
  const userInteractedRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const obs =
      typeof IntersectionObserver !== "undefined" && rootRef.current
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) visible = entry.isIntersecting;
            },
            { threshold: 0.2 },
          )
        : null;
    if (obs && rootRef.current) obs.observe(rootRef.current);

    const sequence: ReadonlyArray<"sho" | RepoKey> = ["sho", "api", "web", "sho"];
    let idx = 0;
    const timer = window.setInterval(() => {
      if (userInteractedRef.current || !visible || document.visibilityState !== "visible") return;
      idx = (idx + 1) % sequence.length;
      setActiveView(sequence[idx]!);
    }, 3800);

    return () => {
      window.clearInterval(timer);
      obs?.disconnect();
    };
  }, []);

  const activeWorker =
    activeView === "sho" ? null : (INITIAL_WORKERS.find((w) => w.key === activeView) ?? null);

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    userInteractedRef.current = true;
    const clean = prompt.trim();
    if (!clean) return;
    setLastPrompt(clean);
    setPrompt("");
    setWorking(true);
    window.setTimeout(() => setWorking(false), 900);
  }

  const workerSubagentStatus: ProviderSubagentStatus = {
    status: working ? "running" : "completed",
    startedAt: null,
    completedAt: null,
  };

  return (
    <KodoSurfaceFrame className="rounded-2xl overflow-hidden border border-white/12 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
      <div
        ref={rootRef}
        className="bg-background text-foreground grid grid-cols-1 md:grid-cols-[256px_minmax(0,1fr)] text-left"
        style={{ minHeight: "500px" }}
      >
        {/* Real Full-Height 256px Sidebar */}
        <aside className="flex flex-col bg-sidebar text-sidebar-foreground border-b md:border-b-0 md:border-r border-sidebar-border">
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

          <div className="flex flex-1 flex-col gap-2 p-2">
            <KodoOrchestratorRowView
              state={working ? "working" : "idle"}
              active={activeView === "sho"}
              statusLine={working ? "Running 3 repo workers" : "3 PRs ready · 0 interruptions"}
              onOpen={() => {
                userInteractedRef.current = true;
                setActiveView("sho");
              }}
              inboxSlot={
                <Button size="icon-xs" variant="ghost-muted" aria-label="Needs you inbox">
                  <InboxIcon className="size-3.5" />
                </Button>
              }
            />

            <SidebarGroup className="p-0">
              <div className="px-2 py-1 text-2xs font-medium text-sidebar-muted-foreground">
                Cross-project workers
              </div>
              <SidebarMenu>
                {INITIAL_WORKERS.map((worker) => (
                  <SidebarMenuItem key={worker.key}>
                    <SidebarMenuButton
                      isActive={activeView === worker.key}
                      className={
                        activeView === worker.key ? "bg-sidebar-accent rounded-lg" : "rounded-lg"
                      }
                      onClick={() => {
                        userInteractedRef.current = true;
                        setActiveView(worker.key);
                      }}
                    >
                      {working ? (
                        <Loader2Icon className="size-3.5 animate-spin text-info shrink-0" />
                      ) : (
                        <CheckIcon className="size-3.5 text-success shrink-0" />
                      )}
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-xs font-medium">{worker.repo}</span>
                        <span className="truncate text-2xs text-sidebar-muted-foreground">
                          {worker.title} · {worker.pr}
                        </span>
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex flex-col min-w-0 bg-background">
          <header
            data-chat-header
            className="flex h-[var(--workspace-topbar-height,47px)] shrink-0 items-center justify-between gap-3 px-4"
          >
            <WorkspaceBreadcrumb ariaLabel="Shō workspace path">
              {activeWorker === null ? (
                <WorkspaceBreadcrumbItem current>
                  <WorkspaceBreadcrumbText>Shō (将) · Cross-project</WorkspaceBreadcrumbText>
                </WorkspaceBreadcrumbItem>
              ) : (
                <>
                  <WorkspaceBreadcrumbItem>
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                      onClick={() => {
                        userInteractedRef.current = true;
                        setActiveView("sho");
                      }}
                    >
                      <WorkspaceBreadcrumbText>{activeWorker.repo}</WorkspaceBreadcrumbText>
                    </button>
                  </WorkspaceBreadcrumbItem>
                  <WorkspaceBreadcrumbSeparator>
                    <WorkspaceBreadcrumbText>/</WorkspaceBreadcrumbText>
                  </WorkspaceBreadcrumbSeparator>
                  <WorkspaceBreadcrumbItem current>
                    <WorkspaceBreadcrumbText>{activeWorker.title}</WorkspaceBreadcrumbText>
                  </WorkspaceBreadcrumbItem>
                </>
              )}
            </WorkspaceBreadcrumb>
          </header>

          {activeWorker === null ? (
            <KodoLeadDelegationBarView
              leadKind="swarm"
              parts={["api-server", "web-app", "mobile-client"]}
              savings="3 PRs ready · 0 interruptions"
            />
          ) : (
            <KodoWorkerDelegationBarView
              leadTitle="Shō (将)"
              onOpenParent={() => {
                userInteractedRef.current = true;
                setActiveView("sho");
              }}
              modeLabel="Code"
              modelLabel={DEMO_PROVIDERS[activeWorker.providerKey].displayName}
            />
          )}

          <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
            {activeWorker === null ? (
              <>
                <div className="self-end max-w-[85%] rounded-2xl bg-message p-3 text-sm text-message-foreground">
                  {lastPrompt}
                </div>
                <p className="text-sm text-foreground leading-relaxed">
                  On it. Splitting across{" "}
                  <code className="font-mono text-xs text-info-foreground">api-server</code>,{" "}
                  <code className="font-mono text-xs text-info-foreground">web-app</code>, and{" "}
                  <code className="font-mono text-xs text-info-foreground">mobile-client</code> in
                  isolated worktrees. I&apos;ll handle shared types, tests, and PRs.
                </p>
                <WorkLogBlock>
                  <WorkLogList>
                    {INITIAL_WORKERS.map((worker) => (
                      <WorkLogButton
                        key={worker.key}
                        icon={
                          working ? (
                            <Loader2Icon className="size-3.5 animate-spin text-info" />
                          ) : (
                            <CheckIcon className="size-3.5 text-success" />
                          )
                        }
                        label={
                          <span className="inline-flex items-center gap-1.5">
                            <ProviderBadge id={worker.provider} />
                            <span>
                              {worker.repo} · {worker.title} ({worker.pr})
                            </span>
                          </span>
                        }
                        trailing={
                          <DiffStatLabel
                            additions={worker.additions}
                            deletions={worker.deletions}
                            layout="inline"
                            className="text-xs"
                          />
                        }
                        onClick={() => {
                          userInteractedRef.current = true;
                          setActiveView(worker.key);
                        }}
                      />
                    ))}
                  </WorkLogList>
                </WorkLogBlock>
              </>
            ) : (
              <>
                <div className="self-end max-w-[85%] rounded-2xl bg-message p-3 text-sm text-message-foreground">
                  Assigned by Shō (将): {activeWorker.title} in {activeWorker.repo}.
                </div>
                <WorkLogBlock>
                  <WorkLogList>
                    {activeWorker.steps.map((step) => (
                      <WorkLogRow
                        key={step}
                        icon={<CheckIcon className="size-3.5 text-success" />}
                        label={step}
                      />
                    ))}
                  </WorkLogList>
                </WorkLogBlock>
                <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-xs">
                  <span className="font-mono text-foreground">
                    {activeWorker.repo} · {activeWorker.pr}
                  </span>
                  <DiffStatLabel
                    additions={activeWorker.additions}
                    deletions={activeWorker.deletions}
                    layout="inline"
                  />
                </div>
              </>
            )}
          </div>

          {/* Real Two-Row ComposerSurface (Lead) or Real ProviderSubagentBar (Worker) */}
          <div className="px-4 pb-4 pt-1">
            <ComposerSurface.Shell>
              <ComposerSurface.Host>
                {activeWorker === null ? (
                  <form onSubmit={handleSubmit}>
                    <div className={composerMainSurfaceClassName()}>
                      <div className="rounded-2xl p-3 flex flex-col gap-2">
                        <input
                          type="text"
                          value={prompt}
                          onFocus={() => {
                            userInteractedRef.current = true;
                          }}
                          onChange={(e) => {
                            userInteractedRef.current = true;
                            setPrompt(e.target.value);
                          }}
                          placeholder="Tell Shō what to ship across your repos..."
                          aria-label="Message Shō"
                          className="w-full bg-transparent text-sm text-foreground placeholder:text-placeholder focus:outline-none"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label="Attach files"
                              className="text-muted-foreground"
                            >
                              <PaperclipIcon className="size-4" />
                            </Button>
                            <ComposerControl size="sm">
                              <ProviderBadge id="claude" />
                            </ComposerControl>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label="Voice input"
                              className="text-muted-foreground"
                            >
                              <MicIcon className="size-4" />
                            </Button>
                            <button
                              type="submit"
                              aria-label="Send to Shō"
                              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-message-action text-message-action-foreground shadow-xs shadow-message-action/24 inset-shadow-control-highlight hover:bg-message-action-hover hover:scale-105 transition-all cursor-pointer"
                            >
                              <ArrowUpIcon className="size-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className={composerMainSurfaceClassName()}>
                    <ProviderSubagentBar
                      provider={DEMO_PROVIDERS[activeWorker.providerKey]}
                      showInstanceBadge={false}
                      modelLabel={DEMO_PROVIDERS[activeWorker.providerKey].displayName}
                      effortLabel="Code"
                      status={workerSubagentStatus}
                      onOpenParent={() => {
                        userInteractedRef.current = true;
                        setActiveView("sho");
                      }}
                    />
                  </div>
                )}
              </ComposerSurface.Host>
            </ComposerSurface.Shell>
          </div>
        </div>
      </div>
    </KodoSurfaceFrame>
  );
}
