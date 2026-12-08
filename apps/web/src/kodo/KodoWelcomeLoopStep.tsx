import type { KodoLoopStage } from "@t3tools/contracts";
import { ShieldCheckIcon, ShuffleIcon } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";

import ChatMarkdown from "../components/ChatMarkdown";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { KodoLoopStageMarker } from "./KodoLoopStageMarker";
import { KodoProviderTag } from "./KodoProviderTag";
import { handleSpotlightPointerMove, prefersReducedMotion } from "./welcomeMotion";
import { pickDistinctWelcomeProviders, type WelcomeProviderChoice } from "./welcomeProviderPool";
import { T, Var, msg, useGT, useMessages } from "gt-react";

const ORBIT_RADIUS = 96;
const ORBIT_CIRCUMFERENCE = 2 * Math.PI * ORBIT_RADIUS;
const TRAILING_ARC_LENGTH = ORBIT_CIRCUMFERENCE * 0.25;

interface StageMeta {
  readonly id: KodoLoopStage;
  readonly label: string;
  readonly colorClass: string;
  readonly strokeVar: string;
  readonly positionClass: string;
}

const STAGE_META: ReadonlyArray<StageMeta> = [
  {
    id: "plan",
    label: msg("Design"),
    colorClass: "text-mode-plan",
    strokeVar: "var(--mode-plan)",
    positionClass: "top-1 left-1/2 -translate-x-1/2",
  },
  {
    id: "code",
    label: msg("Code"),
    colorClass: "text-mode-code",
    strokeVar: "var(--mode-code)",
    positionClass: "top-1/2 right-0 -translate-y-1/2",
  },
  {
    id: "review",
    label: msg("Review"),
    colorClass: "text-mode-review",
    strokeVar: "var(--mode-review)",
    positionClass: "bottom-1 left-1/2 -translate-x-1/2",
  },
  {
    id: "judge",
    label: msg("Judge"),
    colorClass: "text-mode-ask",
    strokeVar: "var(--mode-ask)",
    positionClass: "top-1/2 left-0 -translate-y-1/2",
  },
];

interface LoopStageCopy {
  readonly handoffText: string;
  readonly outputMarkdown: string;
}

/* oxlint-disable t3code/no-untranslated-copy -- scripted sample loop: what each stage was told and replied is agent content, not UI copy */
const LOOP_SCENARIOS: ReadonlyArray<Readonly<Record<KodoLoopStage, LoopStageCopy>>> = [
  {
    plan: {
      handoffText:
        "Design stage: write architectural decisions, rollback plan, and acceptance criteria before any code edits start.",
      outputMarkdown:
        "**Migration plan**\n- Add versioned `storage_v2` schema with non-destructive fallback.\n- Rollback restores previous key snapshot if validation fails.",
    },
    code: {
      handoffText:
        "Code stage: implement the approved storage migration cleanly and verify all 24 local unit tests pass.",
      outputMarkdown:
        "**Implementation complete**\n- Updated `storageMigration.ts` and wired fallback loader.\n- Ran unit suite: **24/24 passed**.",
    },
    review: {
      handoffText:
        "Review stage: audit the working diff against the Design acceptance criteria and flag any regressions.",
      outputMarkdown:
        "**Diff audit**\n- Verified rollback path preserves legacy keys.\n- Zero blocking findings; ready for Judge.",
    },
    judge: {
      handoffText:
        "Judge stage: check token budget, cycle cap, and review findings to decide whether to finish or iterate.",
      outputMarkdown:
        "**Verdict: Approved**\n- All acceptance criteria met within round & token budget.\n- Closing loop cleanly.",
    },
  },
  {
    plan: {
      handoffText:
        "Design stage: specify stale-while-revalidate caching rules and invalidation triggers for session reads.",
      outputMarkdown:
        "**Cache contract**\n- Serve fresh entries within 30s TTL; revalidate asynchronously in background.\n- Invalidate immediately on auth token rotation.",
    },
    code: {
      handoffText:
        "Code stage: implement SWR cache layer in sessionCache.ts with deterministic clock tests.",
      outputMarkdown:
        "**Implementation complete**\n- Added `sessionCache.ts` with deduplicated in-flight refreshes.\n- Verified **18/18** cache unit tests.",
    },
    review: {
      handoffText: "Review stage: check for concurrent refresh races and stale logout leakage.",
      outputMarkdown:
        "**Diff audit**\n- Confirmed logout clears in-flight promises cleanly.\n- No race conditions or memory leaks detected.",
    },
    judge: {
      handoffText:
        "Judge stage: verify test coverage, diff scope, and budget ceiling before finishing.",
      outputMarkdown:
        "**Verdict: Approved**\n- Diff stays scoped to 2 files with 100% test pass.\n- Loop complete.",
    },
  },
  {
    plan: {
      handoffText:
        "Design stage: define dual-key HMAC webhook signature rotation with zero-downtime rollover.",
      outputMarkdown:
        "**Rotation plan**\n- Verify incoming signatures against both `current` and `previous` secrets.\n- Reject payloads older than 5 minutes to block replays.",
    },
    code: {
      handoffText:
        "Code stage: implement constant-time verification in webhookSigner.ts with replay tests.",
      outputMarkdown:
        "**Implementation complete**\n- Updated `webhookSigner.ts` using `timingSafeEqual`.\n- Added **12/12** rotation & replay-window tests.",
    },
    review: {
      handoffText:
        "Review stage: audit secret handling, constant-time comparison, and error messages.",
      outputMarkdown:
        "**Diff audit**\n- No secret material logged on verification failure.\n- Timing-safe buffer length check verified.",
    },
    judge: {
      handoffText:
        "Judge stage: confirm security checks and budget limits before marking complete.",
      outputMarkdown:
        "**Verdict: Approved**\n- Security review passed with zero findings.\n- Ready to merge.",
    },
  },
];
/* oxlint-enable t3code/no-untranslated-copy */

const LOOP_STEP_MS = 1900;

export function KodoWelcomeLoopStep() {
  const gt = useGT();
  const m = useMessages();
  // Monotonically increasing stepCount so rotate(stepCount * 90deg) glides infinitely clockwise.
  const [stepCount, setStepCount] = useState(0);
  const [scenarioOffset] = useState(() => Math.floor(Math.random() * LOOP_SCENARIOS.length));
  const [stageProviders, setStageProviders] = useState<ReadonlyArray<WelcomeProviderChoice>>(() =>
    pickDistinctWelcomeProviders(4),
  );
  const [askBeforeCode, setAskBeforeCode] = useState(false);
  const [paused, setPaused] = useState(false);

  const stageIndex = stepCount % STAGE_META.length;
  const roundNumber = Math.floor(stepCount / STAGE_META.length) + 1;
  const active = STAGE_META[stageIndex]!;
  const activeProvider = stageProviders[stageIndex] ?? stageProviders[0]!;
  const scenario = LOOP_SCENARIOS[(scenarioOffset + roundNumber - 1) % LOOP_SCENARIOS.length]!;
  const activeCopy = scenario[active.id];
  const waitingAtDesignGate = askBeforeCode && active.id === "plan";

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- auto-steps the circular orbital /loop dial continuously clockwise
  useEffect(() => {
    if (paused || waitingAtDesignGate || prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setStepCount((current) => {
        const next = current + 1;
        if (next % STAGE_META.length === 0) {
          setStageProviders((prev) =>
            pickDistinctWelcomeProviders(
              4,
              prev.map((p) => p.driver),
            ),
          );
        }
        return next;
      });
    }, LOOP_STEP_MS);
    return () => window.clearInterval(timer);
  }, [paused, waitingAtDesignGate]);

  const jumpToStage = (targetIndex: number) => {
    setStepCount((current) => {
      const delta =
        (targetIndex - (current % STAGE_META.length) + STAGE_META.length) % STAGE_META.length;
      return current + (delta === 0 ? STAGE_META.length : delta);
    });
  };

  const shuffleModels = () => {
    setStageProviders((current) =>
      pickDistinctWelcomeProviders(
        4,
        current.map((p) => p.driver),
      ),
    );
  };

  return (
    <div className="mt-7 flex flex-col gap-5">
      <div
        data-kodo-demo-shell
        data-active-mode="review"
        data-kodo-spotlight
        data-kodo-stagger
        style={{ "--kodo-stagger-index": 0 } as CSSProperties}
        onPointerMove={handleSpotlightPointerMove}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        className="relative overflow-hidden rounded-2xl border bg-card/75 p-5 sm:p-6"
      >
        <div className="grid items-center gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
          {/* Continuous clockwise Circular SVG Orbital Dial */}
          <div data-kodo-orbital-loop className="relative mx-auto flex items-center justify-center">
            <svg viewBox="0 0 256 256" className="size-full" aria-hidden focusable="false">
              <circle
                cx="128"
                cy="128"
                r={ORBIT_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-border/70"
              />
              <g data-kodo-orbital-comet style={{ transform: `rotate(${stepCount * 90}deg)` }}>
                <circle
                  cx="128"
                  cy="128"
                  r={ORBIT_RADIUS}
                  fill="none"
                  stroke={active.strokeVar}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${TRAILING_ARC_LENGTH} ${ORBIT_CIRCUMFERENCE - TRAILING_ARC_LENGTH}`}
                  transform="rotate(-180 128 128)"
                />
                <circle cx="128" cy={128 - ORBIT_RADIUS} r="5.5" fill={active.strokeVar} />
              </g>
            </svg>

            {STAGE_META.map((stage, idx) => (
              <button
                key={stage.id}
                type="button"
                data-kodo-orbital-station
                data-active={idx === stageIndex ? "true" : "false"}
                aria-pressed={idx === stageIndex}
                className={cn(
                  "absolute rounded-full border bg-card/95 px-2.5 py-1 text-2xs font-semibold shadow-xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none",
                  stage.positionClass,
                  stage.colorClass,
                )}
                onClick={() => jumpToStage(idx)}
              >
                {m(stage.label)}
              </button>
            ))}

            <div className="pointer-events-auto absolute flex max-w-32 flex-col items-center text-center">
              <span className="text-3xs font-semibold tracking-wider text-muted-foreground uppercase">
                <T>
                  Round <Var>{roundNumber}</Var>
                </T>
              </span>
              <span className={cn("mt-0.5 text-sm font-semibold", active.colorClass)}>
                {m(active.label)}
              </span>
              <KodoProviderTag
                driver={activeProvider.driver}
                label={activeProvider.label}
                className="mt-1 font-mono text-2xs text-foreground"
              />
              {waitingAtDesignGate ? (
                <div className="mt-2">
                  <Button size="xs" variant="outline" onClick={() => setStepCount((c) => c + 1)}>
                    <T>Approve &amp; continue</T>
                  </Button>
                </div>
              ) : null}
            </div>
          </div>

          {/* Real in-app /loop UI: KodoLoopStageMarker + live ChatMarkdown output */}
          <div className="flex min-w-0 flex-col gap-3 text-left">
            <KodoLoopStageMarker
              stage={{ stage: active.id, round: Math.min(roundNumber, 3), attempt: 1 }}
              text={activeCopy.handoffText}
            />

            <div className="rounded-xl border border-border/60 bg-background/60 p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <KodoProviderTag
                  driver={activeProvider.driver}
                  label={activeProvider.label}
                  className="font-mono text-2xs text-foreground"
                />
                <span className={cn("text-2xs font-medium", active.colorClass)}>
                  <T>
                    <Var>{m(active.label)}</Var> · Round <Var>{Math.min(roundNumber, 3)}</Var>
                  </T>
                </span>
              </div>
              <ChatMarkdown text={activeCopy.outputMarkdown} cwd={undefined} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/50 px-3 py-2">
              <div className="flex items-center gap-1.5 text-xs text-foreground">
                <ShieldCheckIcon className="size-3.5 text-mode-plan" />
                <span>
                  {askBeforeCode ? gt`Design gate: Ask first` : gt`Design gate: Automatic`}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button size="xs" variant="ghost" onClick={shuffleModels}>
                  <ShuffleIcon className="size-3" />
                  <T>Shuffle models</T>
                </Button>
                <Button size="xs" variant="ghost" onClick={() => setAskBeforeCode((c) => !c)}>
                  <T context="verb, toggles the design gate">Switch</T>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
