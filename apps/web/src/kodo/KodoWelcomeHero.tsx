import type { KodoInteractionMode } from "@t3tools/contracts";
import { ArrowUpIcon, Undo2Icon, WandIcon } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";

import { Button } from "../components/ui/button";
import { modeAccentColor } from "../lib/modeAccents";
import { cn } from "../lib/utils";
import { KODO_INTERACTION_MODE_OPTIONS } from "./interactionModes.logic";
import { T, msg, useGT, useMessages } from "gt-react";

// The website demo's pace: one mode every five seconds until the user picks one.
const TOUR_INTERVAL_MS = 5000;

// The composer's descriptions repeat "Read-only", which the panel already shows as a tag.
const MODE_INTRO: Record<KodoInteractionMode, string> = {
  ask: msg("Questions about your code. Nothing changes."),
  plan: msg("Work out what to build, decisions, and criteria before any edit."),
  code: msg("Makes the change in your workspace."),
  review: msg("Checks your working changes."),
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
  plan: msg("Approve a Design to hand its decisions and acceptance criteria straight into Code."),
  review: msg("Review checks your diffs against the acceptance criteria carried down from Design."),
};

const MODE_TEXT: Record<KodoInteractionMode, string> = {
  ask: "text-mode-ask",
  plan: "text-mode-plan",
  code: "text-mode-code",
  review: "text-mode-review",
};

export function KodoModeTour() {
  const gt = useGT();
  const m = useMessages();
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
        <T>Four modes in every thread</T>
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        <T>Switch between Ask, Design, Code, and Review right inside the composer.</T>
      </p>
      <div
        role="group"
        aria-label={gt`Modes`}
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
            {m(option.label)}
          </button>
        ))}
      </div>
      <div data-kodo-mode-panel className="mt-4 w-full max-w-xl rounded-2xl border p-4 text-left">
        {/* Keyed so each switch replays the panel's entrance. */}
        <div key={active.mode} data-kodo-mode-panel-body>
          <div className="flex items-baseline gap-2">
            <span className={`text-sm font-semibold ${MODE_TEXT[active.mode]}`}>
              {m(active.label)}
            </span>
            <span className="text-xs text-muted-foreground">
              {active.readOnly ? gt`Read-only` : gt`Edits your files`}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{m(MODE_INTRO[active.mode])}</p>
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
              aria-label={enhanced ? gt`Undo enhance` : gt`Enhance prompt`}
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
            <p className="mt-2.5 text-xs text-muted-foreground">{m(handoffNote)}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/**
 * Compact octagonal crest for Kōdō onboarding steps.
 */
export function KodoWalkthroughCrest({ className }: { readonly className?: string } = {}) {
  return (
    <svg
      data-kodo-banner
      viewBox="40 40 220 220"
      className={cn("size-12", className)}
      aria-hidden
      focusable="false"
    >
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
