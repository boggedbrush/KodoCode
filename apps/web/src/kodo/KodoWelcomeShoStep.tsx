import { RotateCcwIcon } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";

import { Button } from "../components/ui/button";
import { KodoWelcomeAppComposer } from "./KodoWelcomeAppComposer";
import { KodoWelcomeAppTimeline, type KodoWelcomeChatMessage } from "./KodoWelcomeAppTimeline";
import { KODO_ORCHESTRATOR_DOT_CLASS } from "./orchestrator.logic";
import { handleSpotlightPointerMove, prefersReducedMotion } from "./welcomeMotion";
import {
  pickDistinctWelcomeProviders,
  pickRandomWelcomeProvider,
  type WelcomeProviderChoice,
} from "./welcomeProviderPool";
import { T, useGT } from "gt-react";

type ShoDemoPhase = "typing-user" | "streaming-sho" | "done";

const SHO_INTRO =
  "**Hi, I'm Shō!** Tell me what you need across any of your projects and I'll handle the handoff.";

const SHO_SCENARIOS: ReadonlyArray<{
  readonly repo: string;
  readonly userPrompt: string;
}> = [
  {
    repo: "api-server",
    userPrompt: "Update the auth schema in api-server and verify my-app tests",
  },
  {
    repo: "billing-worker",
    userPrompt: "Add webhook retry backoff in billing-worker and update web-dashboard status",
  },
  {
    repo: "sync-api",
    userPrompt: "Resolve offline queue conflicts in sync-api and check mobile-app specs",
  },
];

function buildShoReply(repo: string, workerLabel: string): string {
  // oxlint-disable-next-line t3code/no-untranslated-copy -- the orchestrator's sample reply is agent content, not UI copy
  return `I've sent those changes to \`${repo}\` with ${workerLabel} handling that. I'll let you know when it's finished or if anything needs you. Anything else you'd like to work on?`;
}

export function KodoWelcomeShoStep() {
  const gt = useGT();
  const [scenarioIndex, setScenarioIndex] = useState(() =>
    Math.floor(Math.random() * SHO_SCENARIOS.length),
  );
  const [providers, setProviders] = useState<ReadonlyArray<WelcomeProviderChoice>>(() =>
    pickDistinctWelcomeProviders(2),
  );
  const shoProvider = providers[0]!;
  const workerProvider = providers[1] ?? providers[0]!;
  const scenario = SHO_SCENARIOS[scenarioIndex]!;
  const shoReply = buildShoReply(scenario.repo, workerProvider.label);

  const [phase, setPhase] = useState<ShoDemoPhase>(() =>
    prefersReducedMotion() ? "done" : "typing-user",
  );
  const [userChars, setUserChars] = useState(() =>
    prefersReducedMotion() ? scenario.userPrompt.length : 0,
  );
  const [shoChars, setShoChars] = useState(() => (prefersReducedMotion() ? shoReply.length : 0));

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- drives the live user -> Shō conversation streaming preview
  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (phase === "typing-user") {
      if (userChars >= scenario.userPrompt.length) {
        const next = window.setTimeout(() => setPhase("streaming-sho"), 360);
        return () => window.clearTimeout(next);
      }
      const tick = window.setTimeout(
        () => setUserChars((c) => Math.min(scenario.userPrompt.length, c + 2)),
        24,
      );
      return () => window.clearTimeout(tick);
    }
    if (phase === "streaming-sho") {
      if (shoChars >= shoReply.length) {
        const finish = window.setTimeout(() => setPhase("done"), 120);
        return () => window.clearTimeout(finish);
      }
      const tick = window.setTimeout(
        () => setShoChars((c) => Math.min(shoReply.length, c + 3)),
        20,
      );
      return () => window.clearTimeout(tick);
    }
    return undefined;
  }, [phase, userChars, shoChars, scenario.userPrompt.length, shoReply.length]);

  const replay = () => {
    const nextScenario = (scenarioIndex + 1) % SHO_SCENARIOS.length;
    const nextProviders = pickDistinctWelcomeProviders(
      2,
      providers.map((p) => p.driver),
    );
    setScenarioIndex(nextScenario);
    setProviders(nextProviders);
    if (prefersReducedMotion()) {
      const nextItem = SHO_SCENARIOS[nextScenario]!;
      const nextReply = buildShoReply(nextItem.repo, (nextProviders[1] ?? nextProviders[0]!).label);
      setPhase("done");
      setUserChars(nextItem.userPrompt.length);
      setShoChars(nextReply.length);
      return;
    }
    setUserChars(0);
    setShoChars(0);
    setPhase("typing-user");
  };

  const messages: KodoWelcomeChatMessage[] = [
    {
      id: "sho-intro",
      role: "assistant",
      text: SHO_INTRO,
    },
    ...(phase !== "typing-user"
      ? [
          {
            id: `${scenarioIndex}-sho-user`,
            role: "user" as const,
            text: scenario.userPrompt,
          },
          {
            id: `${scenarioIndex}-sho-reply`,
            role: "assistant" as const,
            text: shoReply.slice(0, shoChars),
            streaming: phase === "streaming-sho",
          },
        ]
      : []),
  ];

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
        {/* Real Shō sidebar row chrome */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/75 px-3.5 py-2.5 text-left">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className={`size-2.5 shrink-0 rounded-full ${KODO_ORCHESTRATOR_DOT_CLASS[phase === "done" ? "working" : "idle"]}`}
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                <T>Shō (将)</T>
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {phase === "done"
                  ? gt`Working across ${{ repo: scenario.repo }}`
                  : gt`Cross-project orchestrator`}
              </p>
            </div>
          </div>
          <Button size="xs" variant="ghost" onClick={replay}>
            <RotateCcwIcon className="size-3" />
            <T>Replay</T>
          </Button>
        </div>

        {/* Real in-app chat timeline */}
        <div className="mt-3 rounded-xl border border-border/50 bg-background/60 p-4 text-left">
          <KodoWelcomeAppTimeline messages={messages} />
        </div>

        {/* Real in-app composer */}
        <div className="mt-3">
          <KodoWelcomeAppComposer
            interactionMode="plan"
            modelDriver={shoProvider.driver}
            modelLabel={shoProvider.label}
            onModelClick={() =>
              setProviders((current) => [
                pickRandomWelcomeProvider(current.map((p) => p.driver)),
                current[1] ?? current[0]!,
              ])
            }
            draft={phase === "typing-user" ? scenario.userPrompt.slice(0, userChars) : ""}
            placeholder={gt`Ask Shō to coordinate across projects…`}
            showCaret={phase === "typing-user"}
            onSendClick={() => {
              setUserChars(scenario.userPrompt.length);
              setPhase("streaming-sho");
            }}
          />
        </div>
      </div>
    </div>
  );
}
