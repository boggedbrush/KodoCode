import type { KodoInteractionMode } from "@t3tools/contracts";
import { ArrowUpIcon, Undo2Icon, WandIcon } from "lucide-react";
import { useEffect, useId, useState, type CSSProperties } from "react";

import { APP_BASE_NAME } from "../branding";
import { Button } from "../components/ui/button";
import { modeAccentColor } from "../lib/modeAccents";
import { KODO_INTERACTION_MODE_OPTIONS } from "./interactionModes.logic";

export type KodoWelcomeStep = "setup" | "walkthrough";

// The website demo's pace: one mode every five seconds until the user picks one.
const TOUR_INTERVAL_MS = 5000;

// The composer's descriptions repeat "Read-only", which the panel already shows as a tag.
const MODE_INTRO: Record<KodoInteractionMode, string> = {
  ask: "Questions about your code. Nothing changes.",
  plan: "Work out what to build, decisions, and criteria before any edit.",
  code: "Makes the change in your workspace.",
  review: "Checks your working changes.",
};

const MODE_EXAMPLE: Record<KodoInteractionMode, string> = {
  ask: "Where does the app refresh its auth token?",
  plan: "Design moving settings to the new storage layer.",
  code: "Add retries to the upload client.",
  review: "Review my changes before I commit.",
};

// What Enhance turns each example into, so the tour can show the composer's Enhance at work.
const MODE_EXAMPLE_ENHANCED: Record<KodoInteractionMode, string> = {
  ask: "Where does the app refresh its auth token, and what triggers a refresh? Point me to the files involved.",
  plan: "Design moving settings to the new storage layer: service boundaries, migration steps, rollback, and acceptance criteria.",
  code: "Add retries with exponential backoff to the upload client, up to three attempts, and cover them with a test.",
  review:
    "Review my working changes for bugs, missing tests, and anything that breaks existing callers.",
};

const MODE_HANDOFF_NOTE: Partial<Record<KodoInteractionMode, string>> = {
  plan: "Approve a Design to hand its decisions and acceptance criteria straight into Code.",
  review: "Review checks your diffs against the acceptance criteria carried down from Design.",
};

const MODE_TEXT: Record<KodoInteractionMode, string> = {
  ask: "text-mode-ask",
  plan: "text-mode-plan",
  code: "text-mode-code",
  review: "text-mode-review",
};

export function KodoWelcomeSteps({
  step,
  canAdvance,
  onSelectStep,
}: {
  readonly step: KodoWelcomeStep;
  readonly canAdvance: boolean;
  readonly onSelectStep: (step: KodoWelcomeStep) => void;
}) {
  return (
    <nav
      aria-label="Onboarding steps"
      data-kodo-step-pill
      className="mt-5 inline-flex items-center gap-1 rounded-full p-1 text-xs"
    >
      <button
        type="button"
        data-kodo-step-badge
        data-active={step === "setup" ? "" : undefined}
        aria-current={step === "setup" ? "step" : undefined}
        className="rounded-full px-3 py-1 font-medium text-muted-foreground transition-colors hover:text-foreground"
        onClick={() => onSelectStep("setup")}
      >
        1. Set up
      </button>
      <button
        type="button"
        data-kodo-step-badge
        data-active={step === "walkthrough" ? "" : undefined}
        aria-current={step === "walkthrough" ? "step" : undefined}
        disabled={step === "setup" && !canAdvance}
        className="rounded-full px-3 py-1 font-medium text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-45"
        onClick={() => onSelectStep("walkthrough")}
      >
        2. App tour
      </button>
    </nav>
  );
}

export function KodoWelcomeHero({
  label,
  step,
  canAdvance,
  onSelectStep,
}: {
  readonly label: string;
  readonly step: KodoWelcomeStep;
  readonly canAdvance: boolean;
  readonly onSelectStep: (step: KodoWelcomeStep) => void;
}) {
  return (
    <header data-kodo-welcome-hero className="flex flex-col items-center text-center">
      <KodoBanner />
      <div className="mt-6">
        <h1 className="text-3xl font-medium tracking-tight text-balance">
          <span className="sr-only">Welcome to {APP_BASE_NAME}. </span>
          <span data-kodo-parchment aria-hidden>
            Welcome.{" "}
          </span>
          <span className="text-foreground">Let’s set up {label}.</span>
        </h1>
      </div>
      <KodoWelcomeSteps step={step} canAdvance={canAdvance} onSelectStep={onSelectStep} />
    </header>
  );
}

export function KodoModeTour() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(false);
  const [paused, setPaused] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- a timer advances the tour, like the website demo; stops once the user picks a mode
  useEffect(() => {
    if (picked || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % KODO_INTERACTION_MODE_OPTIONS.length),
      TOUR_INTERVAL_MS,
    );
    return () => window.clearInterval(timer);
  }, [picked, paused]);

  const active = KODO_INTERACTION_MODE_OPTIONS[index]!;
  const handoffNote = MODE_HANDOFF_NOTE[active.mode];
  return (
    <section
      aria-labelledby="kodo-welcome-modes"
      data-kodo-mode-tour
      className="flex w-full flex-col items-center text-center"
      style={{ "--kodo-mode": modeAccentColor(active.mode) } as CSSProperties}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <h2 id="kodo-welcome-modes" className="text-base font-semibold text-foreground">
        Four modes in every thread
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Switch between Ask, Design, Code, and Review right inside the composer.
      </p>
      <div
        role="group"
        aria-label="Modes"
        data-kodo-mode-pill
        className="relative mt-4 grid grid-cols-4 rounded-full p-1"
        style={{ "--kodo-step": index } as CSSProperties}
      >
        <span data-kodo-mode-pill-thumb aria-hidden />
        {KODO_INTERACTION_MODE_OPTIONS.map((option, optionIndex) => (
          <button
            key={option.mode}
            type="button"
            aria-pressed={optionIndex === index}
            data-active={optionIndex === index ? "" : undefined}
            className={`relative z-10 rounded-full px-4 py-1 text-sm font-semibold ${MODE_TEXT[option.mode]}`}
            onClick={() => {
              setPicked(true);
              setIndex(optionIndex);
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div data-kodo-mode-panel className="mt-4 w-full max-w-xl rounded-2xl border p-4 text-left">
        {/* Keyed so each switch replays the panel's entrance. */}
        <div key={active.mode} data-kodo-mode-panel-body>
          <div className="flex items-baseline gap-2">
            <span className={`text-sm font-semibold ${MODE_TEXT[active.mode]}`}>
              {active.label}
            </span>
            <span className="text-xs text-muted-foreground">
              {active.readOnly ? "Read-only" : "Edits your files"}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{MODE_INTRO[active.mode]}</p>
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-muted/60 py-2 pr-2 pl-3.5">
            <span
              key={enhanced ? "enhanced" : "draft"}
              data-kodo-mode-prompt
              className="min-w-0 flex-1 text-sm text-foreground"
            >
              {(enhanced ? MODE_EXAMPLE_ENHANCED : MODE_EXAMPLE)[active.mode]}
            </span>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              data-kodo-enhance={enhanced ? "enhanced" : "idle"}
              aria-pressed={enhanced}
              aria-label={enhanced ? "Undo enhance" : "Enhance prompt"}
              className="shrink-0 self-end"
              onClick={() => setEnhanced((current) => !current)}
            >
              {enhanced ? <Undo2Icon /> : <WandIcon />}
            </Button>
            <span
              data-kodo-mode-send
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center self-end rounded-full"
            >
              <ArrowUpIcon className="size-4" strokeWidth={2.25} />
            </span>
          </div>
          {handoffNote ? (
            <p className="mt-2.5 text-xs text-muted-foreground">{handoffNote}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/**
 * Compact octagonal crest for Screen 2, echoing the full banner on Screen 1.
 */
export function KodoWalkthroughCrest() {
  return (
    <svg data-kodo-banner viewBox="40 40 220 220" className="size-12" aria-hidden focusable="false">
      <polygon
        className="kodo-oct"
        points="91.4,45 208.6,45 255,91.4 255,208.6 208.6,255 91.4,255 45,208.6 45,91.4"
      />
      <polygon
        className="kodo-oct-inner"
        points="98,54 202,54 246,98 246,202 202,246 98,246 54,202 54,98"
      />
      <text x="150" y="138" className="kodo-kanji">
        香
      </text>
      <text x="150" y="218" className="kodo-kanji">
        道
      </text>
    </svg>
  );
}

/**
 * The website's hero banner (kodo/assets/prod/banner-logo.svg), inlined so its colours follow
 * the theme and kodo-welcome.css can bound the smoke. Shapes and paths match the asset.
 */
function KodoBanner() {
  const id = useId();
  const stick = `${id}-stick`;
  const core = `${id}-core`;
  const halo = `${id}-halo`;
  const smoke = `${id}-smoke`;
  const glow = `${id}-glow`;
  return (
    <svg
      data-kodo-banner
      viewBox="45 0 605 264"
      className="h-auto w-full max-w-md"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient
          id={stick}
          gradientUnits="userSpaceOnUse"
          x1="480"
          y1="250"
          x2="620"
          y2="225"
        >
          <stop offset="0%" className="kodo-stick-0" />
          <stop offset="55%" className="kodo-stick-1" />
          <stop offset="100%" className="kodo-stick-2" />
        </linearGradient>
        <radialGradient id={core}>
          <stop offset="0%" className="kodo-core-0" />
          <stop offset="45%" className="kodo-core-1" />
          <stop offset="100%" className="kodo-core-2" />
        </radialGradient>
        <radialGradient id={halo}>
          <stop offset="0%" className="kodo-halo-0" />
          <stop offset="100%" className="kodo-halo-1" />
        </radialGradient>
        <filter id={smoke}>
          <feGaussianBlur stdDeviation="1" />
        </filter>
        <filter id={glow}>
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      <polygon
        className="kodo-oct"
        points="91.4,45 208.6,45 255,91.4 255,208.6 208.6,255 91.4,255 45,208.6 45,91.4"
      />
      <polygon
        className="kodo-oct-inner"
        points="98,54 202,54 246,98 246,202 202,246 98,246 54,202 54,98"
      />
      <text x="150" y="138" className="kodo-kanji">
        香
      </text>
      <text x="150" y="218" className="kodo-kanji">
        道
      </text>

      <text x="320" y="142" className="kodo-brand">
        Kōdō Code
      </text>
      <text x="320" y="176" className="kodo-tagline">
        code with intention
      </text>

      <ellipse className="kodo-holder" cx="478" cy="252" rx="28" ry="7" />
      <ellipse className="kodo-holder-rim" cx="478" cy="250" rx="26" ry="5.5" />
      <line
        x1="492"
        y1="249"
        x2="622"
        y2="225"
        stroke={`url(#${stick})`}
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <g className="kodo-ember">
        <circle cx="622" cy="225" r="15" fill={`url(#${halo})`} filter={`url(#${glow})`} />
        <circle cx="622" cy="225" r="7" fill={`url(#${halo})`} />
        <circle cx="622" cy="225" r="2.8" fill={`url(#${core})`} />
        <circle cx="622" cy="225" r="1.2" className="kodo-ember-spark" />
      </g>

      <g filter={`url(#${smoke})`}>
        <path
          className="kodo-smoke kodo-smoke-1"
          d="M622,222 C618,202 626,182 621,160 C616,138 625,118 620,96 C615,74 624,54 619,32"
        />
        <path
          className="kodo-smoke kodo-smoke-2"
          d="M622,222 C627,200 619,178 625,156 C631,134 620,112 628,90 C636,68 625,46 633,24"
        />
        <path
          className="kodo-smoke kodo-smoke-3"
          d="M623,222 C619,204 627,186 621,168 C615,150 626,132 620,114 C614,96 625,78 620,60"
        />
        <path
          className="kodo-smoke kodo-smoke-4"
          d="M621,222 C626,198 618,174 624,150 C630,126 619,102 627,78 C635,54 624,30 632,6"
        />
      </g>
    </svg>
  );
}
