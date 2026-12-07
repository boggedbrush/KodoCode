import type { KodoPromptEnhancePreset } from "@t3tools/contracts";
import { RotateCcwIcon } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";

import { Button } from "../components/ui/button";
import { updateClientSettings, useClientSettings } from "../hooks/useSettings";
import { cn } from "../lib/utils";
import { KodoWelcomeAppComposer } from "./KodoWelcomeAppComposer";
import { handleSpotlightPointerMove, prefersReducedMotion } from "./welcomeMotion";
import { pickRandomWelcomeProvider, type WelcomeProviderChoice } from "./welcomeProviderPool";
import { T, msg, useMessages } from "gt-react";

type EnhancePhase = "typing-raw" | "bursting" | "retyping" | "done" | "raw";

const PRESET_OPTIONS: ReadonlyArray<{
  readonly preset: KodoPromptEnhancePreset;
  readonly label: string;
  readonly tagline: string;
}> = [
  { preset: "minimal", label: msg("Minimal"), tagline: msg("Tightens wording, zero fluff.") },
  {
    preset: "balanced",
    label: msg("Balanced"),
    tagline: msg("Adds clear scope & test criteria."),
  },
  { preset: "vibe", label: msg("Vibe"), tagline: msg("Full spec, edge cases & verification.") },
];

const ENHANCE_EXAMPLES: ReadonlyArray<{
  readonly raw: string;
  readonly rewrites: Readonly<Record<KodoPromptEnhancePreset, string>>;
}> = [
  {
    raw: "add retries to @sessionGateway.ts and check $tests",
    rewrites: {
      minimal: "Add retries to @sessionGateway.ts and verify with $tests.",
      balanced:
        "Add exponential-backoff retries (up to 3 attempts) to @sessionGateway.ts for transient errors, and verify with $tests.",
      vibe: "Add resilient exponential-backoff retries (max 3 attempts, jitter, abort-safe) to @sessionGateway.ts for 5xx/network failures without retrying 4xx responses. Follow $tests to cover success, exhaustion, and cancellation.",
    },
  },
  {
    raw: "fix dark mode flash in @themeProvider.tsx using $ui-checks",
    rewrites: {
      minimal: "Prevent dark-mode flash on load in @themeProvider.tsx and verify with $ui-checks.",
      balanced:
        "Eliminate initial theme flash in @themeProvider.tsx by applying saved CSS tokens before hydration, then verify with $ui-checks.",
      vibe: "Eliminate FOUC in @themeProvider.tsx by syncing persisted theme variables before first paint with a safe localStorage fallback for private windows. Run $ui-checks to verify light, dark, and system reload states.",
    },
  },
  {
    raw: "cache token lookups in @authStore.ts and run $tests",
    rewrites: {
      minimal: "Cache token lookups in @authStore.ts and run $tests.",
      balanced:
        "Add short-lived in-memory caching for token lookups in @authStore.ts with invalidation on logout, and verify with $tests.",
      vibe: "Add deduplicated in-flight caching (30s TTL) for token lookups in @authStore.ts, clearing cached entries on logout and rotation. Follow $tests to verify concurrent calls, expiry, and invalidation.",
    },
  },
];

function isEnhancePreset(value: unknown): value is KodoPromptEnhancePreset {
  return value === "minimal" || value === "balanced" || value === "vibe";
}

export function KodoWelcomeEnhanceStep() {
  const m = useMessages();
  const settings = useClientSettings();
  const storedPreset = (settings as { readonly kodoPromptEnhancePreset?: unknown })
    .kodoPromptEnhancePreset;
  const [preset, setPreset] = useState<KodoPromptEnhancePreset>(() =>
    isEnhancePreset(storedPreset) ? storedPreset : "balanced",
  );
  const [exampleIndex, setExampleIndex] = useState(() =>
    Math.floor(Math.random() * ENHANCE_EXAMPLES.length),
  );
  const [provider, setProvider] = useState<WelcomeProviderChoice>(() =>
    pickRandomWelcomeProvider(),
  );
  const [phase, setPhase] = useState<EnhancePhase>(() =>
    prefersReducedMotion() ? "done" : "typing-raw",
  );
  const example = ENHANCE_EXAMPLES[exampleIndex]!;
  const targetEnhanced = example.rewrites[preset];

  const [charCount, setCharCount] = useState(() =>
    prefersReducedMotion() ? targetEnhanced.length : 0,
  );

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- drives the 3-phase Type -> Wand Burst -> Retype live demo
  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (phase === "typing-raw") {
      if (charCount >= example.raw.length) {
        const pause = window.setTimeout(() => setPhase("bursting"), 360);
        return () => window.clearTimeout(pause);
      }
      const tick = window.setTimeout(() => setCharCount((c) => c + 1), 24);
      return () => window.clearTimeout(tick);
    }
    if (phase === "bursting") {
      const burst = window.setTimeout(() => {
        setCharCount(0);
        setPhase("retyping");
      }, 520);
      return () => window.clearTimeout(burst);
    }
    if (phase === "retyping") {
      if (charCount >= targetEnhanced.length) {
        const done = window.setTimeout(() => setPhase("done"), 100);
        return () => window.clearTimeout(done);
      }
      const tick = window.setTimeout(
        () => setCharCount((c) => Math.min(targetEnhanced.length, c + 3)),
        18,
      );
      return () => window.clearTimeout(tick);
    }
    return undefined;
  }, [phase, charCount, example.raw.length, targetEnhanced.length]);

  const selectPreset = (next: KodoPromptEnhancePreset) => {
    setPreset(next);
    void updateClientSettings({
      kodoPromptEnhancePreset: next,
    } as Parameters<typeof updateClientSettings>[0]);
    if (prefersReducedMotion()) {
      setPhase("done");
      setCharCount(example.rewrites[next].length);
      return;
    }
    setPhase("bursting");
  };

  const replay = () => {
    const nextIdx = (exampleIndex + 1) % ENHANCE_EXAMPLES.length;
    setExampleIndex(nextIdx);
    setProvider((current) => pickRandomWelcomeProvider(current.driver));
    if (prefersReducedMotion()) {
      setPhase("done");
      setCharCount(ENHANCE_EXAMPLES[nextIdx]!.rewrites[preset].length);
      return;
    }
    setCharCount(0);
    setPhase("typing-raw");
  };

  const toggleUndo = () => {
    if (phase === "raw") {
      if (prefersReducedMotion()) {
        setPhase("done");
        setCharCount(targetEnhanced.length);
      } else {
        setPhase("bursting");
      }
    } else {
      setPhase("raw");
    }
  };

  const isEnhanced = phase === "retyping" || phase === "done";
  const isTyping = phase === "typing-raw" || phase === "retyping";
  const displayedText =
    phase === "typing-raw"
      ? example.raw.slice(0, charCount)
      : phase === "raw" || phase === "bursting"
        ? example.raw
        : targetEnhanced.slice(0, charCount);

  return (
    <div className="mt-7 flex flex-col gap-5">
      <div
        data-kodo-demo-shell
        data-active-mode="plan"
        data-kodo-spotlight
        data-kodo-stagger
        style={{ "--kodo-stagger-index": 0 } as CSSProperties}
        onPointerMove={handleSpotlightPointerMove}
        className="relative overflow-hidden rounded-2xl border bg-card/75 p-5 sm:p-6"
      >
        <div className="flex justify-end">
          <Button size="xs" variant="ghost" onClick={replay}>
            <RotateCcwIcon className="size-3" />
            <T>Replay</T>
          </Button>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {PRESET_OPTIONS.map((option) => (
            <button
              key={option.preset}
              type="button"
              aria-pressed={preset === option.preset}
              data-active={preset === option.preset ? "" : undefined}
              className={cn(
                "rounded-xl border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none",
                preset === option.preset
                  ? "border-mode-plan bg-mode-plan/10 text-foreground"
                  : "bg-background/60 text-muted-foreground hover:text-foreground",
              )}
              onClick={() => selectPreset(option.preset)}
            >
              <span className="block text-sm font-semibold text-foreground">{m(option.label)}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {m(option.tagline)}
              </span>
            </button>
          ))}
        </div>

        {/* Real in-app Kōdō Composer with Enhance controls */}
        <div className="mt-4">
          <KodoWelcomeAppComposer
            interactionMode="code"
            modelDriver={provider.driver}
            modelLabel={provider.label}
            onModelClick={() => setProvider((current) => pickRandomWelcomeProvider(current.driver))}
            draft={displayedText}
            showCaret={isTyping}
            shimmering={phase === "bursting" || phase === "retyping"}
            retyping={phase === "retyping"}
            wandBursting={phase === "bursting"}
            canUndo={isEnhanced}
            showEnhance
            enhancePreset={preset}
            onEnhancePresetChange={selectPreset}
            onWandClick={toggleUndo}
            onUndoClick={toggleUndo}
          />
        </div>
      </div>
    </div>
  );
}
