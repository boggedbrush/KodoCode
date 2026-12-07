import { describe, expect, it } from "vite-plus/test";

import { pickDistinctWelcomeProviders, pickRandomWelcomeProvider } from "./welcomeProviderPool";

import {
  buildKodoWelcomeSteps,
  canSelectWelcomeStep,
  clampWelcomeStep,
  isFinalWelcomeStep,
  KODO_WELCOME_STEP_META,
  nextWelcomeStep,
  prevWelcomeStep,
  resolveInitialWelcomeStep,
  welcomeStepDirection,
  welcomeStepperNodeState,
  welcomeStepProgress,
  type KodoWelcomeStepId,
} from "./welcomeFlow.logic";

describe("welcomeFlow.logic", () => {
  it("builds 9 steps when showPhone is true and 8 steps when false", () => {
    expect(buildKodoWelcomeSteps({ showPhone: true })).toEqual([
      "welcome",
      "modes",
      "enhance",
      "sho",
      "swarm",
      "loop",
      "agents",
      "projects",
      "phone",
    ]);
    expect(buildKodoWelcomeSteps({ showPhone: false })).toEqual([
      "welcome",
      "modes",
      "enhance",
      "sho",
      "swarm",
      "loop",
      "agents",
      "projects",
    ]);
  });

  it("assigns Discover and Set up chapters cleanly", () => {
    expect(KODO_WELCOME_STEP_META.welcome.chapter).toBe("discover");
    expect(KODO_WELCOME_STEP_META.modes.chapter).toBe("discover");
    expect(KODO_WELCOME_STEP_META.enhance.chapter).toBe("discover");
    expect(KODO_WELCOME_STEP_META.sho.chapter).toBe("discover");
    expect(KODO_WELCOME_STEP_META.swarm.chapter).toBe("discover");
    expect(KODO_WELCOME_STEP_META.loop.chapter).toBe("discover");
    expect(KODO_WELCOME_STEP_META.agents.chapter).toBe("setup");
    expect(KODO_WELCOME_STEP_META.projects.chapter).toBe("setup");
    expect(KODO_WELCOME_STEP_META.phone.chapter).toBe("setup");
  });

  it("resolves #agents:<envId> resume hash to agents, otherwise welcome", () => {
    expect(resolveInitialWelcomeStep("agents:env-123")).toBe("agents");
    expect(resolveInitialWelcomeStep("")).toBe("welcome");
    expect(resolveInitialWelcomeStep("other")).toBe("welcome");
  });

  it("identifies the final step based on showPhone", () => {
    const withPhone = buildKodoWelcomeSteps({ showPhone: true });
    const withoutPhone = buildKodoWelcomeSteps({ showPhone: false });
    expect(isFinalWelcomeStep(withPhone, "phone")).toBe(true);
    expect(isFinalWelcomeStep(withPhone, "projects")).toBe(false);
    expect(isFinalWelcomeStep(withoutPhone, "projects")).toBe(true);
  });

  it("clamps phone to projects when showPhone flips false", () => {
    const withoutPhone = buildKodoWelcomeSteps({ showPhone: false });
    expect(clampWelcomeStep(withoutPhone, "phone")).toBe("projects");
    expect(clampWelcomeStep(withoutPhone, "agents")).toBe("agents");
  });

  it("computes next/prev steps and directional transitions", () => {
    const steps = buildKodoWelcomeSteps({ showPhone: true });
    expect(prevWelcomeStep(steps, "welcome")).toBeNull();
    expect(nextWelcomeStep(steps, "welcome")).toBe("modes");
    expect(nextWelcomeStep(steps, "sho")).toBe("swarm");
    expect(nextWelcomeStep(steps, "swarm")).toBe("loop");
    expect(nextWelcomeStep(steps, "loop")).toBe("agents");
    expect(nextWelcomeStep(steps, "projects")).toBe("phone");
    expect(nextWelcomeStep(steps, "phone")).toBeNull();
    expect(prevWelcomeStep(steps, "phone")).toBe("projects");

    expect(welcomeStepDirection(steps, "welcome", "agents")).toBe("forward");
    expect(welcomeStepDirection(steps, "projects", "modes")).toBe("backward");
    expect(welcomeStepDirection(steps, "enhance", "enhance")).toBe("initial");
  });

  it("computes endowed progress starting at 1/count", () => {
    const nine = buildKodoWelcomeSteps({ showPhone: true });
    expect(welcomeStepProgress(nine, "welcome")).toBeCloseTo(1 / 9);
    expect(welcomeStepProgress(nine, "phone")).toBe(1);

    const eight = buildKodoWelcomeSteps({ showPhone: false });
    expect(welcomeStepProgress(eight, "welcome")).toBe(1 / 8);
    expect(welcomeStepProgress(eight, "projects")).toBe(1);
  });

  it("allows free navigation through Discover + Agents and gates Projects/Phone until ready or bypassed", () => {
    const steps = buildKodoWelcomeSteps({ showPhone: true });
    expect(
      canSelectWelcomeStep({
        steps,
        current: "welcome",
        target: "agents",
        agentReady: false,
        bypassedAgentGate: false,
      }),
    ).toBe(true);
    expect(
      canSelectWelcomeStep({
        steps,
        current: "agents",
        target: "projects",
        agentReady: false,
        bypassedAgentGate: false,
      }),
    ).toBe(false);
    expect(
      canSelectWelcomeStep({
        steps,
        current: "agents",
        target: "projects",
        agentReady: true,
        bypassedAgentGate: false,
      }),
    ).toBe(true);
    expect(
      canSelectWelcomeStep({
        steps,
        current: "agents",
        target: "phone",
        agentReady: false,
        bypassedAgentGate: true,
      }),
    ).toBe(true);
  });

  it("derives stepper node states for active, completed, skipped, and upcoming", () => {
    const steps = buildKodoWelcomeSteps({ showPhone: true });
    const visited = new Set<KodoWelcomeStepId>(["welcome", "agents"]);
    const skipped = new Set<KodoWelcomeStepId>(["modes", "enhance", "sho", "swarm", "loop"]);
    expect(
      welcomeStepperNodeState({ steps, current: "agents", stepId: "agents", visited, skipped }),
    ).toBe("active");
    expect(
      welcomeStepperNodeState({ steps, current: "agents", stepId: "welcome", visited, skipped }),
    ).toBe("completed");
    expect(
      welcomeStepperNodeState({ steps, current: "agents", stepId: "sho", visited, skipped }),
    ).toBe("skipped");
    expect(
      welcomeStepperNodeState({ steps, current: "agents", stepId: "projects", visited, skipped }),
    ).toBe("upcoming");
  });

  it("never picks duplicate providers or repeats the same slot on shuffle", () => {
    let prev = pickDistinctWelcomeProviders(5);
    for (let iter = 0; iter < 50; iter += 1) {
      const prevDrivers = prev.map((p) => p.driver);
      const next = pickDistinctWelcomeProviders(5, prevDrivers);
      const nextDrivers = next.map((p) => p.driver);
      expect(new Set(nextDrivers).size).toBe(5);
      for (let i = 0; i < nextDrivers.length; i += 1) {
        expect(nextDrivers[i]).not.toBe(prevDrivers[i]);
      }
      const single = pickRandomWelcomeProvider(nextDrivers);
      expect(nextDrivers).not.toContain(single.driver);
      prev = next;
    }
  });
});
