import type { ProviderSubagentStatus } from "@t3tools/client-runtime/state/thread-execution";
import type { KodoInteractionMode, ThreadInteractionMode } from "@t3tools/contracts";
import {
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  MicIcon,
  PanelRightIcon,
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
import { KodoInteractionModeChip } from "~/components/chat/KodoInteractionModePicker";
import { ProviderSubagentBar } from "~/components/chat/ProviderSubagentBar";
import { WorkLogBlock, WorkLogButton, WorkLogList, WorkLogRow } from "~/components/chat/WorkLog";
import { Button } from "~/components/ui/button";
import {
  KodoLeadDelegationBarView,
  KodoWorkerDelegationBarView,
} from "~/kodo/KodoDelegationBarView";
import { KodoSubAgentsChip } from "~/kodo/KodoSubAgentsChip";
import { KodoInteractionModeStatusProvider } from "~/kodo/interactionModeStatus";

import { DEMO_PROVIDERS } from "./demoData";
import { KodoSurfaceFrame } from "./KodoSurfaceFrame";
import { ProviderBadge, type ProviderBadgeId } from "./ProviderBadge";

type WorkerKey = "w0" | "w1" | "w2";

interface SubWorker {
  readonly key: WorkerKey;
  readonly modeLabel: string;
  readonly provider: ProviderBadgeId;
  readonly providerKey: keyof typeof DEMO_PROVIDERS;
  readonly task: string;
  readonly result: string;
  readonly steps: ReadonlyArray<string>;
}

const WORKERS: ReadonlyArray<SubWorker> = [
  {
    key: "w0",
    modeLabel: "Ask",
    provider: "gemini",
    providerKey: "gemini",
    task: "Map billing webhook handlers",
    result: "Mapped 3 billing webhook handlers",
    steps: ["Scanned src/billing/webhooks (read-only)", "Cited 3 retry and signature entrypoints"],
  },
  {
    key: "w1",
    modeLabel: "Code",
    provider: "gpt",
    providerKey: "gpt",
    task: "Add idempotency key guard",
    result: "Added idempotency key guard (+58 -9, 6 tests passed)",
    steps: ["Edited src/billing/idempotency.ts (+58 -9)", "Ran billing test suite · 6 passed"],
  },
  {
    key: "w2",
    modeLabel: "Review",
    provider: "grok",
    providerKey: "grok",
    task: "Audit retry and replay races",
    result: "Audited retry and replay races (0 regressions)",
    steps: ["Inspected working diff (read-only)", "Confirmed 0 race conditions or regressions"],
  },
];

export function SubAgentsWorkspaceSurface() {
  const [subAgentsOn, setSubAgentsOn] = useState(true);
  const [mode, setMode] = useState<KodoInteractionMode>("code");
  const [activeView, setActiveView] = useState<"lead" | WorkerKey>("lead");
  const [prompt, setPrompt] = useState("");
  const [lastPrompt, setLastPrompt] = useState(
    "Harden billing webhooks with idempotency keys and check for replay races.",
  );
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

    const sequence: ReadonlyArray<"lead" | WorkerKey> = ["lead", "w1", "w2", "lead"];
    let idx = 0;
    const timer = window.setInterval(() => {
      if (userInteractedRef.current || !visible || document.visibilityState !== "visible") return;
      idx = (idx + 1) % sequence.length;
      setActiveView(sequence[idx]!);
    }, 3600);

    return () => {
      window.clearInterval(timer);
      obs?.disconnect();
    };
  }, []);

  const activeWorker =
    activeView === "lead" ? null : (WORKERS.find((w) => w.key === activeView) ?? null);

  function handleModeChange(next: ThreadInteractionMode) {
    userInteractedRef.current = true;
    setMode(next === "default" ? "code" : next);
  }

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    userInteractedRef.current = true;
    const clean = prompt.trim();
    if (!clean) return;
    setLastPrompt(clean);
    setPrompt("");
    setActiveView("lead");
  }

  const completedStatus: ProviderSubagentStatus = {
    status: "completed",
    startedAt: null,
    completedAt: null,
  };

  return (
    <KodoSurfaceFrame className="rounded-2xl overflow-hidden border border-white/12 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
      <div
        ref={rootRef}
        className="bg-background text-foreground flex flex-col text-left min-w-0"
        style={{ minHeight: "460px" }}
      >
        {/* Real Headerbar */}
        <header
          data-chat-header
          className="flex h-[var(--workspace-topbar-height,47px)] shrink-0 items-center justify-between gap-2 px-4"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex size-5 shrink-0 items-center justify-center rounded bg-primary/20 text-3xs font-semibold text-primary">
              MA
            </span>
            <WorkspaceBreadcrumb ariaLabel="Sub-agents thread path">
              <WorkspaceBreadcrumbItem>
                <WorkspaceBreadcrumbText>my-app</WorkspaceBreadcrumbText>
              </WorkspaceBreadcrumbItem>
              <WorkspaceBreadcrumbSeparator>
                <WorkspaceBreadcrumbText>/</WorkspaceBreadcrumbText>
              </WorkspaceBreadcrumbSeparator>
              {activeWorker === null ? (
                <WorkspaceBreadcrumbItem current>
                  <WorkspaceBreadcrumbText>Harden billing webhooks</WorkspaceBreadcrumbText>
                </WorkspaceBreadcrumbItem>
              ) : (
                <>
                  <WorkspaceBreadcrumbItem>
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                      onClick={() => {
                        userInteractedRef.current = true;
                        setActiveView("lead");
                      }}
                    >
                      <WorkspaceBreadcrumbText>Harden billing webhooks</WorkspaceBreadcrumbText>
                    </button>
                  </WorkspaceBreadcrumbItem>
                  <WorkspaceBreadcrumbSeparator>
                    <WorkspaceBreadcrumbText>/</WorkspaceBreadcrumbText>
                  </WorkspaceBreadcrumbSeparator>
                  <WorkspaceBreadcrumbItem current>
                    <WorkspaceBreadcrumbText>{activeWorker.task}</WorkspaceBreadcrumbText>
                  </WorkspaceBreadcrumbItem>
                </>
              )}
            </WorkspaceBreadcrumb>
          </div>

          <Button
            size="icon-xs"
            variant="ghost-muted"
            aria-label="Toggle right panel"
            className="shrink-0"
          >
            <PanelRightIcon className="size-3.5" />
          </Button>
        </header>

        {/* Real KodoDelegationBarView */}
        {activeWorker === null ? (
          <KodoLeadDelegationBarView
            leadKind="sub-agents"
            parts={subAgentsOn ? ["Lead 9k", "3 workers 34k"] : ["Solo thread"]}
            savings={subAgentsOn ? "0 files edited by lead" : null}
          />
        ) : (
          <KodoWorkerDelegationBarView
            leadTitle="Harden billing webhooks"
            onOpenParent={() => {
              userInteractedRef.current = true;
              setActiveView("lead");
            }}
            modeLabel={activeWorker.modeLabel}
            modelLabel={DEMO_PROVIDERS[activeWorker.providerKey].displayName}
          />
        )}

        {/* Timeline */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
          {activeWorker === null ? (
            <>
              <div className="self-end max-w-[85%] rounded-2xl bg-message p-3 text-sm text-message-foreground">
                {lastPrompt}
              </div>

              {subAgentsOn ? (
                <WorkLogBlock>
                  <WorkLogList>
                    <WorkLogRow
                      icon={<CheckIcon className="size-3.5 text-success" />}
                      label={
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <code className="font-mono text-xs text-foreground">Pooled /usage</code>
                          <span>·</span>
                          <ProviderBadge id="claude" />
                          <span>68% ·</span>
                          <ProviderBadge id="codex" />
                          <span>54% ·</span>
                          <ProviderBadge id="gemini" />
                          <span>91%</span>
                        </span>
                      }
                    />
                    {WORKERS.map((worker) => (
                      <WorkLogButton
                        key={worker.key}
                        icon={<CheckIcon className="size-3.5 text-success" />}
                        label={
                          <span className="inline-flex items-center gap-1.5">
                            <ProviderBadge id={worker.provider} />
                            <span>
                              ({worker.modeLabel}) · {worker.result}
                            </span>
                          </span>
                        }
                        trailing={<span className="text-2xs text-muted-foreground">Open ↗</span>}
                        onClick={() => {
                          userInteractedRef.current = true;
                          setActiveView(worker.key);
                        }}
                      />
                    ))}
                  </WorkLogList>
                </WorkLogBlock>
              ) : (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Sub-agents is off. <ProviderBadge id="claude" /> works directly in a single linear
                  turn with 0 child workers spawned. Toggle{" "}
                  <strong className="text-foreground">Sub-agents</strong> below to fan out parallel
                  workers.
                </p>
              )}
            </>
          ) : (
            <>
              <div className="self-end max-w-[85%] rounded-2xl bg-message p-3 text-sm text-message-foreground">
                {activeWorker.task}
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
              <p className="text-sm text-muted-foreground">
                {activeWorker.result}. Reported back to parent lead thread.
              </p>
            </>
          )}
        </div>

        {/* Real ComposerSurface with size="sm" controls (Lead) or Real ProviderSubagentBar (Worker) */}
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
                if (!on) setActiveView("lead");
              },
            }}
          >
            <ComposerSurface.Shell>
              <ComposerSurface.Host>
                {activeWorker === null ? (
                  <form onSubmit={handleSubmit}>
                    <div className={composerMainSurfaceClassName()}>
                      <div className="rounded-2xl p-3 flex flex-col gap-2.5">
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
                          placeholder="Ask the lead thread to delegate a task..."
                          aria-label="Message lead thread"
                          className="w-full bg-transparent text-sm text-foreground placeholder:text-placeholder focus:outline-none"
                        />
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-0.5 flex-wrap">
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label="Attach files"
                              className="text-muted-foreground"
                            >
                              <PaperclipIcon className="size-4" />
                            </Button>
                            <KodoInteractionModeChip
                              interactionMode={mode}
                              size="sm"
                              onInteractionModeChange={handleModeChange}
                            />
                            <KodoSubAgentsChip size="sm" />
                            <ComposerControl size="sm">
                              <ProviderBadge id="claude" />
                              <ChevronDownIcon className="size-3.5 text-muted-foreground" />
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
                              aria-label="Send to lead thread"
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
                      effortLabel={activeWorker.modeLabel}
                      status={completedStatus}
                      onOpenParent={() => {
                        userInteractedRef.current = true;
                        setActiveView("lead");
                      }}
                    />
                  </div>
                )}
              </ComposerSurface.Host>
            </ComposerSurface.Shell>
          </KodoInteractionModeStatusProvider>
        </div>
      </div>
    </KodoSurfaceFrame>
  );
}
