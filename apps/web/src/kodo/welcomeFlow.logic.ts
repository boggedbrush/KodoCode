import { msg } from "gt-react";

export type KodoWelcomeStepId =
  | "welcome"
  | "modes"
  | "enhance"
  | "sho"
  | "swarm"
  | "loop"
  | "agents"
  | "projects"
  | "phone";

export type KodoWelcomeChapterId = "discover" | "setup";
export type KodoStepDirection = "initial" | "forward" | "backward";
export type KodoStepperNodeState = "upcoming" | "active" | "completed" | "skipped";
export type KodoCrestVariant = "full" | "compact" | "celebrate";

export interface KodoWelcomeStepMeta {
  readonly id: KodoWelcomeStepId;
  readonly label: string;
  readonly chapter: KodoWelcomeChapterId;
  readonly accent: string;
  readonly crestVariant: KodoCrestVariant;
}

export const KODO_WELCOME_STEP_META: Readonly<Record<KodoWelcomeStepId, KodoWelcomeStepMeta>> = {
  welcome: {
    id: "welcome",
    label: msg("Welcome"),
    chapter: "discover",
    accent: "var(--kodo-ember)",
    crestVariant: "full",
  },
  modes: {
    id: "modes",
    label: msg("Modes"),
    chapter: "discover",
    accent: "var(--mode-ask)",
    crestVariant: "compact",
  },
  enhance: {
    id: "enhance",
    label: msg("Enhance"),
    chapter: "discover",
    accent: "var(--mode-plan)",
    crestVariant: "compact",
  },
  sho: {
    id: "sho",
    label: msg("Shō"),
    chapter: "discover",
    accent: "var(--mode-plan)",
    crestVariant: "compact",
  },
  swarm: {
    id: "swarm",
    label: msg("Swarm"),
    chapter: "discover",
    accent: "var(--mode-code)",
    crestVariant: "compact",
  },
  loop: {
    id: "loop",
    label: "/loop",
    chapter: "discover",
    accent: "var(--mode-review)",
    crestVariant: "compact",
  },
  agents: {
    id: "agents",
    label: msg("Agents"),
    chapter: "setup",
    accent: "var(--mode-code)",
    crestVariant: "compact",
  },
  projects: {
    id: "projects",
    label: msg("Projects"),
    chapter: "setup",
    accent: "var(--kodo-parchment)",
    crestVariant: "compact",
  },
  phone: {
    id: "phone",
    label: msg("Phone"),
    chapter: "setup",
    accent: "var(--kodo-ember)",
    crestVariant: "celebrate",
  },
};

export function buildKodoWelcomeSteps({
  showPhone,
}: {
  readonly showPhone: boolean;
}): ReadonlyArray<KodoWelcomeStepId> {
  return showPhone
    ? ["welcome", "modes", "enhance", "sho", "swarm", "loop", "agents", "projects", "phone"]
    : ["welcome", "modes", "enhance", "sho", "swarm", "loop", "agents", "projects"];
}

export function resolveInitialWelcomeStep(hash: string): KodoWelcomeStepId {
  return hash.startsWith("agents:") ? "agents" : "welcome";
}

export function isFinalWelcomeStep(
  steps: ReadonlyArray<KodoWelcomeStepId>,
  current: KodoWelcomeStepId,
): boolean {
  return steps.length > 0 && steps[steps.length - 1] === current;
}

export function clampWelcomeStep(
  steps: ReadonlyArray<KodoWelcomeStepId>,
  current: KodoWelcomeStepId,
): KodoWelcomeStepId {
  if (steps.includes(current)) return current;
  if (current === "phone" && steps.includes("projects")) return "projects";
  return steps[0] ?? "welcome";
}

export function nextWelcomeStep(
  steps: ReadonlyArray<KodoWelcomeStepId>,
  current: KodoWelcomeStepId,
): KodoWelcomeStepId | null {
  const index = steps.indexOf(current);
  if (index < 0 || index >= steps.length - 1) return null;
  return steps[index + 1] ?? null;
}

export function prevWelcomeStep(
  steps: ReadonlyArray<KodoWelcomeStepId>,
  current: KodoWelcomeStepId,
): KodoWelcomeStepId | null {
  const index = steps.indexOf(current);
  if (index <= 0) return null;
  return steps[index - 1] ?? null;
}

/**
 * Endowed progress: Step 1 starts with visible progress (1 / count), reaching 1 on the final step.
 */
export function welcomeStepProgress(
  steps: ReadonlyArray<KodoWelcomeStepId>,
  current: KodoWelcomeStepId,
): number {
  if (steps.length === 0) return 1;
  const index = steps.indexOf(current);
  if (index < 0) return 1 / steps.length;
  return (index + 1) / steps.length;
}

export function welcomeStepDirection(
  steps: ReadonlyArray<KodoWelcomeStepId>,
  from: KodoWelcomeStepId,
  to: KodoWelcomeStepId,
): KodoStepDirection {
  const fromIndex = steps.indexOf(from);
  const toIndex = steps.indexOf(to);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return "initial";
  return toIndex > fromIndex ? "forward" : "backward";
}

/**
 * All Discover steps + Agents are always freely navigable.
 * Steps after Agents (Projects, Phone) require `agentReady || bypassedAgentGate`.
 */
export function canSelectWelcomeStep({
  steps,
  current,
  target,
  agentReady,
  bypassedAgentGate,
}: {
  readonly steps: ReadonlyArray<KodoWelcomeStepId>;
  readonly current: KodoWelcomeStepId;
  readonly target: KodoWelcomeStepId;
  readonly agentReady: boolean;
  readonly bypassedAgentGate: boolean;
}): boolean {
  const targetIndex = steps.indexOf(target);
  if (targetIndex < 0) return false;
  if (target === current) return true;
  const agentsIndex = steps.indexOf("agents");
  if (agentsIndex < 0 || targetIndex <= agentsIndex) return true;
  const currentIndex = steps.indexOf(current);
  if (targetIndex < currentIndex) return true;
  return agentReady || bypassedAgentGate;
}

export function welcomeStepperNodeState({
  steps,
  current,
  stepId,
  visited,
  skipped,
}: {
  readonly steps: ReadonlyArray<KodoWelcomeStepId>;
  readonly current: KodoWelcomeStepId;
  readonly stepId: KodoWelcomeStepId;
  readonly visited: ReadonlySet<KodoWelcomeStepId>;
  readonly skipped: ReadonlySet<KodoWelcomeStepId>;
}): KodoStepperNodeState {
  if (stepId === current) return "active";
  if (skipped.has(stepId)) return "skipped";
  const currentIndex = steps.indexOf(current);
  const stepIndex = steps.indexOf(stepId);
  if (stepIndex >= 0 && currentIndex >= 0 && stepIndex < currentIndex) return "completed";
  if (visited.has(stepId)) return "completed";
  return "upcoming";
}
