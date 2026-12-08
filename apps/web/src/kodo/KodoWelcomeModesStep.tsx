import type { KodoInteractionMode, KodoReviewResult } from "@t3tools/contracts";
import { RotateCcwIcon, ShuffleIcon } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";

import { Button } from "../components/ui/button";
import { modeAccentColor } from "../lib/modeAccents";
import { KODO_INTERACTION_MODE_OPTIONS } from "./interactionModes.logic";
import { KodoWelcomeAppComposer } from "./KodoWelcomeAppComposer";
import { KodoWelcomeAppTimeline, type KodoWelcomeChatMessage } from "./KodoWelcomeAppTimeline";
import { handleSpotlightPointerMove, prefersReducedMotion } from "./welcomeMotion";
import {
  pickDistinctWelcomeProviders,
  pickRandomWelcomeProvider,
  type WelcomeProviderChoice,
} from "./welcomeProviderPool";
import { T, useGT, useMessages } from "gt-react";

type ActPhase = "typing" | "streaming" | "done";

const MODE_TEXT: Record<KodoInteractionMode, string> = {
  ask: "text-mode-ask",
  plan: "text-mode-plan",
  code: "text-mode-code",
  review: "text-mode-review",
};

interface ModeAct {
  readonly mode: KodoInteractionMode;
  readonly label: string;
  readonly userPrompt: string;
  readonly reply: string;
  readonly review?: KodoReviewResult;
}

/* oxlint-disable t3code/no-untranslated-copy -- scripted sample conversation: the prompts and the agent's replies are content, not UI copy */
const WORKFLOWS: ReadonlyArray<ReadonlyArray<ModeAct>> = [
  [
    {
      mode: "ask",
      label: "Ask",
      userPrompt: "Can we build dark-mode token sync without rewriting settings?",
      reply: "Yes, `clientSettings` already persists themes. Zero files changed.",
    },
    {
      mode: "plan",
      label: "Design",
      userPrompt: "Awesome, let's make a design doc for that",
      reply:
        "**Design doc ready**\n1. Subscribe theme atom to `clientSettings`.\n2. Sync CSS vars on mount.\n3. Acceptance criteria: zero flash on reload.",
    },
    {
      mode: "code",
      label: "Code",
      userPrompt: "Looks good to me, let's build it",
      reply: "Patched 2 files (`+48 -9`) against the approved criteria. All local tests pass.",
    },
    {
      mode: "review",
      label: "Review",
      userPrompt: "Initially looks good, let's review for edge cases",
      reply: "Checked the working diff against all Design criteria.",
      review: {
        version: 1,
        verdict: "concerns",
        summary: "Implementation matches the Design criteria, with one edge case to guard.",
        findings: [
          {
            id: "local-storage-guard",
            severity: "medium",
            title: "Guard missing localStorage in private windows",
            file: "apps/web/src/hooks/useTheme.ts",
            line: 42,
            detail:
              "Reading localStorage directly throws SecurityError in restricted browser contexts.",
            fix: "Wrap storage reads in a try/catch and fall back to the default Kōdō theme.",
          },
        ],
      },
    },
  ],
  [
    {
      mode: "ask",
      label: "Ask",
      userPrompt: "Where do we handle 429 rate-limit retries in the API client?",
      reply: "`httpClient.ts` retries 5xx errors only; 429 responses currently fail immediately.",
    },
    {
      mode: "plan",
      label: "Design",
      userPrompt: "Let's draft a backoff plan that respects Retry-After headers",
      reply:
        "**Design doc ready**\n1. Parse numeric and HTTP-date `Retry-After` headers.\n2. Cap backoff at 3 attempts with jitter.\n3. Abort cleanly when the caller cancels.",
    },
    {
      mode: "code",
      label: "Code",
      userPrompt: "Looks solid, go ahead and implement it",
      reply: "Updated `httpClient.ts` and added 6 deterministic retry tests (`+64 -12`).",
    },
    {
      mode: "review",
      label: "Review",
      userPrompt: "Review the diff for cancellation or timer leaks",
      reply: "Audited retry timers and signal listeners across the diff.",
      review: {
        version: 1,
        verdict: "concerns",
        summary: "Retry logic is clean, with one listener cleanup edge case.",
        findings: [
          {
            id: "abort-listener-leak",
            severity: "medium",
            title: "Detach AbortSignal listener after backoff resolves",
            file: "packages/client-runtime/src/httpClient.ts",
            line: 118,
            detail: "A long-lived caller signal retains the abort callback after each retry delay.",
            fix: "Pass `{ once: true }` or remove the listener in a `finally` block.",
          },
        ],
      },
    },
  ],
  [
    {
      mode: "ask",
      label: "Ask",
      userPrompt: "Can we add fuzzy matching to the command palette without adding a dependency?",
      reply: "Yes, `commandSearch.ts` already ranks commands in memory and has < 80 items.",
    },
    {
      mode: "plan",
      label: "Design",
      userPrompt: "Write a short design doc for the scoring rules",
      reply:
        "**Design doc ready**\n1. Prefer prefix and word-boundary matches.\n2. Score sequential character hits with gap penalties.\n3. Keep ranking deterministic on ties.",
    },
    {
      mode: "code",
      label: "Code",
      userPrompt: "Ship it with unit tests for tie-breaking",
      reply:
        "Implemented incremental fuzzy scorer in `commandSearch.ts` (`+52 -14`). All tests pass.",
    },
    {
      mode: "review",
      label: "Review",
      userPrompt: "Check for any Unicode or keyboard input edge cases",
      reply: "Reviewed matching behavior across ASCII and accented command names.",
      review: {
        version: 1,
        verdict: "concerns",
        summary: "Scoring is fast and deterministic; one normalization gap found.",
        findings: [
          {
            id: "diacritics-normalize",
            severity: "low",
            title: "Normalize diacritics before scoring command labels",
            file: "apps/web/src/shortcuts/commandSearch.ts",
            line: 29,
            detail: "Typing 'sho' does not match 'Shō' without NFD accent folding.",
            fix: "Fold combining marks with `.normalize('NFD').replace(/\\p{Diacritic}/gu, '')`.",
          },
        ],
      },
    },
  ],
];
/* oxlint-enable t3code/no-untranslated-copy */

export function KodoWelcomeModesStep() {
  const gt = useGT();
  const m = useMessages();
  const [workflowIndex, setWorkflowIndex] = useState(() =>
    Math.floor(Math.random() * WORKFLOWS.length),
  );
  const [modeProviders, setModeProviders] = useState<ReadonlyArray<WelcomeProviderChoice>>(() =>
    pickDistinctWelcomeProviders(4),
  );
  const [actIndex, setActIndex] = useState(0);
  const [phase, setPhase] = useState<ActPhase>(() => (prefersReducedMotion() ? "done" : "typing"));
  const [typedChars, setTypedChars] = useState(() =>
    prefersReducedMotion() ? WORKFLOWS[0]![0]!.userPrompt.length : 0,
  );
  const [replyChars, setReplyChars] = useState(() =>
    prefersReducedMotion() ? WORKFLOWS[0]![0]!.reply.length : 0,
  );
  const [paused, setPaused] = useState(false);

  const acts = WORKFLOWS[workflowIndex]!;
  const act = acts[actIndex]!;
  const activeProvider = modeProviders[actIndex] ?? modeProviders[0]!;

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- drives the 4-act live workflow conversation with streaming markdown
  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    if (phase === "typing") {
      if (typedChars >= act.userPrompt.length) {
        const send = window.setTimeout(() => {
          setReplyChars(0);
          setPhase("streaming");
        }, 320);
        return () => window.clearTimeout(send);
      }
      const tick = window.setTimeout(
        () => setTypedChars((c) => Math.min(act.userPrompt.length, c + 2)),
        22,
      );
      return () => window.clearTimeout(tick);
    }
    if (phase === "streaming") {
      if (replyChars >= act.reply.length) {
        const settle = window.setTimeout(() => setPhase("done"), 120);
        return () => window.clearTimeout(settle);
      }
      const tick = window.setTimeout(
        () => setReplyChars((c) => Math.min(act.reply.length, c + 4)),
        18,
      );
      return () => window.clearTimeout(tick);
    }
    const advance = window.setTimeout(() => {
      if (document.visibilityState !== "visible") return;
      const nextActIndex = (actIndex + 1) % acts.length;
      if (nextActIndex === 0) {
        setWorkflowIndex((current) => (current + 1) % WORKFLOWS.length);
        setModeProviders((current) =>
          pickDistinctWelcomeProviders(
            4,
            current.map((p) => p.driver),
          ),
        );
      }
      setActIndex(nextActIndex);
      setTypedChars(0);
      setReplyChars(0);
      setPhase("typing");
    }, 2600);
    return () => window.clearTimeout(advance);
  }, [
    actIndex,
    acts.length,
    phase,
    typedChars,
    replyChars,
    paused,
    act.userPrompt.length,
    act.reply.length,
  ]);

  const jumpToAct = (nextIndex: number) => {
    const target = acts[nextIndex]!;
    setActIndex(nextIndex);
    setTypedChars(target.userPrompt.length);
    setReplyChars(target.reply.length);
    setPhase("done");
  };

  const handleModeChange = (mode: KodoInteractionMode) => {
    const found = acts.findIndex((item) => item.mode === mode);
    if (found >= 0) jumpToAct(found);
  };

  const shuffleModels = () => {
    setModeProviders((current) =>
      pickDistinctWelcomeProviders(
        4,
        current.map((p) => p.driver),
      ),
    );
  };

  const cycleActiveModel = () => {
    setModeProviders((current) => {
      const replacement = pickRandomWelcomeProvider(current.map((p) => p.driver));
      return current.map((item, idx) => (idx === actIndex ? replacement : item));
    });
  };

  const replay = () => {
    const nextWorkflow = (workflowIndex + 1) % WORKFLOWS.length;
    setWorkflowIndex(nextWorkflow);
    setModeProviders((current) =>
      pickDistinctWelcomeProviders(
        4,
        current.map((p) => p.driver),
      ),
    );
    setActIndex(0);
    if (prefersReducedMotion()) {
      const first = WORKFLOWS[nextWorkflow]![0]!;
      setTypedChars(first.userPrompt.length);
      setReplyChars(first.reply.length);
      setPhase("done");
      return;
    }
    setTypedChars(0);
    setReplyChars(0);
    setPhase("typing");
  };

  const previousAct = actIndex > 0 ? acts[actIndex - 1]! : null;
  const previousMessages: KodoWelcomeChatMessage[] =
    previousAct !== null && phase === "typing"
      ? [
          {
            id: `${workflowIndex}-${previousAct.mode}-prev-user`,
            role: "user",
            text: previousAct.userPrompt,
          },
          {
            id: `${workflowIndex}-${previousAct.mode}-prev-assistant`,
            role: "assistant",
            text: previousAct.reply,
          },
        ]
      : [];

  const messages: KodoWelcomeChatMessage[] =
    phase === "typing"
      ? previousMessages
      : [
          {
            id: `${workflowIndex}-${act.mode}-user`,
            role: "user",
            text: act.userPrompt,
          },
          {
            id: `${workflowIndex}-${act.mode}-assistant`,
            role: "assistant",
            text: act.reply.slice(0, replyChars),
            streaming: phase === "streaming",
            ...(phase === "done" && act.review !== undefined ? { review: act.review } : {}),
          },
        ];

  return (
    <div
      data-kodo-mode-tour
      className="mt-7 flex flex-col gap-5"
      style={{ "--kodo-mode": modeAccentColor(act.mode) } as CSSProperties}
    >
      <div
        data-kodo-demo-shell
        data-active-mode={act.mode}
        data-kodo-spotlight
        data-kodo-stagger
        style={
          {
            "--kodo-stagger-index": 0,
            "--kodo-spotlight-color": modeAccentColor(act.mode),
          } as CSSProperties
        }
        onPointerMove={handleSpotlightPointerMove}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        className="relative overflow-hidden rounded-2xl border bg-card/75 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label={gt`Modes`}
            data-kodo-mode-pill
            className="relative grid grid-cols-4 rounded-full p-1"
            style={{ "--kodo-step": actIndex } as CSSProperties}
          >
            <span data-kodo-mode-pill-thumb aria-hidden />
            {KODO_INTERACTION_MODE_OPTIONS.map((option, optionIndex) => (
              <button
                key={option.mode}
                type="button"
                aria-pressed={optionIndex === actIndex}
                data-active={optionIndex === actIndex ? "" : undefined}
                className={`relative z-10 rounded-full px-3.5 py-1 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none ${MODE_TEXT[option.mode]}`}
                onClick={() => jumpToAct(optionIndex)}
              >
                {m(option.label)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <Button size="xs" variant="ghost" onClick={shuffleModels}>
              <ShuffleIcon className="size-3" />
              <T>Shuffle models</T>
            </Button>
            <Button size="xs" variant="ghost" onClick={replay}>
              <RotateCcwIcon className="size-3" />
              <T>Replay</T>
            </Button>
          </div>
        </div>

        {/* Real in-app chat timeline */}
        <div className="mt-4 min-h-36 rounded-xl border border-border/50 bg-background/60 p-4 text-left">
          {messages.length > 0 ? <KodoWelcomeAppTimeline messages={messages} /> : null}
        </div>

        {/* Real in-app composer */}
        <div className="mt-3">
          <KodoWelcomeAppComposer
            interactionMode={act.mode}
            onInteractionModeChange={handleModeChange}
            modelDriver={activeProvider.driver}
            modelLabel={activeProvider.label}
            onModelClick={cycleActiveModel}
            draft={phase === "typing" ? act.userPrompt.slice(0, typedChars) : ""}
            placeholder={gt`Ask, design, code, or review…`}
            showCaret={phase === "typing"}
            onSendClick={() => jumpToAct(actIndex)}
          />
        </div>
      </div>
    </div>
  );
}
