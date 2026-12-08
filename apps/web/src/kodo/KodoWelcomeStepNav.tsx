import { CheckIcon } from "lucide-react";
import type { CSSProperties } from "react";

import { APP_BASE_NAME } from "../branding";
import { KodoWalkthroughCrest } from "./KodoWelcomeHero";
import {
  canSelectWelcomeStep,
  isFinalWelcomeStep,
  KODO_WELCOME_STEP_META,
  welcomeStepperNodeState,
  welcomeStepProgress,
  type KodoWelcomeStepId,
} from "./welcomeFlow.logic";
import { T, Var, part, plural, useGT, useMessages } from "gt-react";

export function KodoWelcomeStepNav({
  steps,
  currentStep,
  label,
  selectedProjectCount,
  agentReady,
  bypassedAgentGate,
  visited,
  skipped,
  disabled,
  onSelectStep,
}: {
  readonly steps: ReadonlyArray<KodoWelcomeStepId>;
  readonly currentStep: KodoWelcomeStepId;
  readonly label: string;
  readonly selectedProjectCount: number;
  readonly agentReady: boolean;
  readonly bypassedAgentGate: boolean;
  readonly visited: ReadonlySet<KodoWelcomeStepId>;
  readonly skipped: ReadonlySet<KodoWelcomeStepId>;
  readonly disabled: boolean;
  readonly onSelectStep: (step: KodoWelcomeStepId) => void;
}) {
  const gt = useGT();
  const m = useMessages();
  // Step 1 is a pure, uncluttered full-screen opening ceremony.
  if (currentStep === "welcome") return null;

  const meta = KODO_WELCOME_STEP_META[currentStep];
  const isFinal = isFinalWelcomeStep(steps, currentStep);
  const crestVariant = isFinal ? "celebrate" : "compact";
  const progress = welcomeStepProgress(steps, currentStep);
  const currentIndex = Math.max(0, steps.indexOf(currentStep));
  const chapterLabel = meta.chapter === "discover" ? gt`Discover` : gt`Set up`;

  return (
    <header data-kodo-welcome-hero className="flex flex-col items-center text-center">
      <div data-kodo-crest={crestVariant} className="relative flex items-center justify-center">
        {crestVariant === "celebrate" ? (
          <>
            <svg data-kodo-orbit-svg viewBox="0 0 112 112" aria-hidden focusable="false">
              <circle
                data-kodo-orbit-ring="outer"
                cx="56"
                cy="56"
                r="50"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="6 10"
              />
              <circle
                data-kodo-orbit-ring="inner"
                cx="56"
                cy="56"
                r="38"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="3 8"
              />
            </svg>
            <span data-kodo-celebrate-ring aria-hidden />
          </>
        ) : null}
        <KodoWalkthroughCrest />
      </div>

      <div className={crestVariant === "celebrate" ? "mt-6" : "mt-4"}>
        <StepHeading step={currentStep} label={label} selectedProjectCount={selectedProjectCount} />
      </div>

      <nav
        aria-label={gt`Onboarding steps`}
        data-kodo-stepper
        style={{ "--kodo-progress": progress } as CSSProperties}
        className="mt-5 flex w-full max-w-2xl flex-col items-center gap-2.5"
      >
        <div className="flex w-full max-w-md items-center justify-between text-2xs font-medium tracking-wide text-muted-foreground uppercase">
          <span>{chapterLabel}</span>
          <span className="tabular-nums">
            <T>
              Step <Var>{currentIndex + 1}</Var> of <Var>{steps.length}</Var>
            </T>
          </span>
        </div>
        <div
          data-kodo-stepper-rail
          aria-hidden
          className="h-1 w-full max-w-md overflow-hidden rounded-full bg-muted/70"
        >
          <span
            data-kodo-stepper-fill
            className="block h-full w-full origin-left rounded-full bg-foreground/70"
          />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1">
          {steps.map((stepId, index) => {
            const stepMeta = KODO_WELCOME_STEP_META[stepId];
            const nodeState = welcomeStepperNodeState({
              steps,
              current: currentStep,
              stepId,
              visited,
              skipped,
            });
            const canSelect =
              !disabled &&
              canSelectWelcomeStep({
                steps,
                current: currentStep,
                target: stepId,
                agentReady,
                bypassedAgentGate,
              });
            return (
              <button
                key={stepId}
                type="button"
                data-kodo-stepper-node
                data-state={nodeState}
                aria-current={nodeState === "active" ? "step" : undefined}
                disabled={!canSelect}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none disabled:pointer-events-none disabled:opacity-45"
                onClick={() => onSelectStep(stepId)}
              >
                {nodeState === "completed" ? (
                  <span
                    data-kodo-stepper-check
                    aria-hidden
                    className="inline-flex size-3.5 items-center justify-center"
                  >
                    <CheckIcon className="size-3" strokeWidth={2.5} />
                  </span>
                ) : (
                  <span aria-hidden className="tabular-nums opacity-70">
                    {index + 1}.
                  </span>
                )}
                <span>{m(stepMeta.label)}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

function StepHeading({
  step,
  label,
  selectedProjectCount,
}: {
  readonly step: KodoWelcomeStepId;
  readonly label: string;
  readonly selectedProjectCount: number;
}) {
  const gt = useGT();
  if (step === "modes") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            <T>Four modes.</T>{" "}
          </span>
          <span className="text-foreground">
            <T>Right inside every thread.</T>
          </span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          <T>Switch between Ask, Design, Code, and Review, with per-mode model assignment.</T>
        </p>
      </>
    );
  }
  if (step === "enhance") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            <T>Prompt Enhance.</T>{" "}
          </span>
          <span className="text-foreground">
            <T>Sharper prompts in one click.</T>
          </span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          <T>
            Pick your default style (Minimal, Balanced, or Vibe) and keep every @file and $skill
            intact.
          </T>
        </p>
      </>
    );
  }
  if (step === "sho") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            <T>Meet Shō (将).</T>{" "}
          </span>
          <span className="text-foreground">
            <T>Your cross-project orchestrator.</T>
          </span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          <T>Pinned above all your workspaces, always asking before starting work.</T>
        </p>
      </>
    );
  }
  if (step === "swarm") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            <T>Sub-agents &amp; Swarm.</T>{" "}
          </span>
          <span className="text-foreground">
            <T>Parallel workers in one thread.</T>
          </span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          <T>
            Split complex tasks across isolated branches and coordinate live on the Swarm board.
          </T>
        </p>
      </>
    );
  }
  if (step === "loop") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            <T>/loop delivery.</T>{" "}
          </span>
          <span className="text-foreground">
            <T>Design, Code, Review, Judge.</T>
          </span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          <T>Chain multi-stage delivery with optional Design approval and automatic budget caps.</T>
        </p>
      </>
    );
  }
  if (step === "agents") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            <T>
              Set up <Var>{label}</Var>.
            </T>{" "}
          </span>
          <span className="text-foreground">
            <T>Bring your coding agents.</T>
          </span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          <T>
            <Var>{APP_BASE_NAME}</Var> runs the agents you already subscribe to, with no lock-in.
          </T>
        </p>
      </>
    );
  }
  if (step === "projects") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            <T>Your workspaces.</T>{" "}
          </span>
          <span className="text-foreground">
            <T>Bring your work over.</T>
          </span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          <T>
            Pick up where you left off on <Var>{label}</Var>, threads included.
          </T>
        </p>
      </>
    );
  }
  return (
    <>
      <h1 className="text-3xl font-medium tracking-tight text-balance">
        <span data-kodo-parchment aria-hidden>
          <T>Stay connected.</T>{" "}
        </span>
        <span className="text-foreground">
          <T>
            Take <Var>{label}</Var> with you.
          </T>
        </span>
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        <T>Check on threads and approvals from your phone.</T>
        {selectedProjectCount > 0
          ? gt` Your ${plural(
              { count: selectedProjectCount },
              {
                one: part`${{ count: selectedProjectCount }} selected project`,
                other: part`${{ count: selectedProjectCount }} selected projects`,
              },
            )} will import when you click Start.`
          : ""}
      </p>
    </>
  );
}
