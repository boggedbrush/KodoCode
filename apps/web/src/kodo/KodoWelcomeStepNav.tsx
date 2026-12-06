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
  // Step 1 is a pure, uncluttered full-screen opening ceremony.
  if (currentStep === "welcome") return null;

  const meta = KODO_WELCOME_STEP_META[currentStep];
  const isFinal = isFinalWelcomeStep(steps, currentStep);
  const crestVariant = isFinal ? "celebrate" : "compact";
  const progress = welcomeStepProgress(steps, currentStep);
  const currentIndex = Math.max(0, steps.indexOf(currentStep));
  const chapterLabel = meta.chapter === "discover" ? "Discover" : "Set up";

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
        aria-label="Onboarding steps"
        data-kodo-stepper
        style={{ "--kodo-progress": progress } as CSSProperties}
        className="mt-5 flex w-full max-w-2xl flex-col items-center gap-2.5"
      >
        <div className="flex w-full max-w-md items-center justify-between text-2xs font-medium tracking-wide text-muted-foreground uppercase">
          <span>{chapterLabel}</span>
          <span className="tabular-nums">
            Step {currentIndex + 1} of {steps.length}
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
                <span>{stepMeta.label}</span>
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
  if (step === "modes") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            Four modes.{" "}
          </span>
          <span className="text-foreground">Right inside every thread.</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Switch between Ask, Design, Code, and Review, with per-mode model assignment.
        </p>
      </>
    );
  }
  if (step === "enhance") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            Prompt Enhance.{" "}
          </span>
          <span className="text-foreground">Sharper prompts in one click.</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Pick your default style (Minimal, Balanced, or Vibe) and keep every @file and $skill
          intact.
        </p>
      </>
    );
  }
  if (step === "sho") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            Meet Shō (将).{" "}
          </span>
          <span className="text-foreground">Your cross-project orchestrator.</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Pinned above all your workspaces, always asking before starting work.
        </p>
      </>
    );
  }
  if (step === "swarm") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            Sub-agents &amp; Swarm.{" "}
          </span>
          <span className="text-foreground">Parallel workers in one thread.</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Split complex tasks across isolated branches and coordinate live on the Swarm board.
        </p>
      </>
    );
  }
  if (step === "loop") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            /loop delivery.{" "}
          </span>
          <span className="text-foreground">Design, Code, Review, Judge.</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Chain multi-stage delivery with optional Design approval and automatic budget caps.
        </p>
      </>
    );
  }
  if (step === "agents") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            Set up {label}.{" "}
          </span>
          <span className="text-foreground">Bring your coding agents.</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {APP_BASE_NAME} runs the agents you already subscribe to, with no lock-in.
        </p>
      </>
    );
  }
  if (step === "projects") {
    return (
      <>
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span data-kodo-parchment aria-hidden>
            Your workspaces.{" "}
          </span>
          <span className="text-foreground">Bring your work over.</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Pick up where you left off on {label}, threads included.
        </p>
      </>
    );
  }
  return (
    <>
      <h1 className="text-3xl font-medium tracking-tight text-balance">
        <span data-kodo-parchment aria-hidden>
          Stay connected.{" "}
        </span>
        <span className="text-foreground">Take {label} with you.</span>
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Check on threads and approvals from your phone.
        {selectedProjectCount > 0
          ? ` Your ${selectedProjectCount} selected ${selectedProjectCount === 1 ? "project" : "projects"} will import when you click Start.`
          : ""}
      </p>
    </>
  );
}
