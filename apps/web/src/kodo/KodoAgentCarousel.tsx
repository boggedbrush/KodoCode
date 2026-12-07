import type { ProviderDriverKind } from "@t3tools/contracts";
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { useId, useState, type CSSProperties, type ReactNode } from "react";

import { ProviderInstanceIcon, providerTextColor } from "../components/chat/ProviderInstanceIcon";
import { Button } from "../components/ui/button";
import { observeResize } from "../lib/observeResize";
import type { welcomeAgentState } from "../onboarding/welcomePage.logic";
import { msg, useGT, useMessages } from "gt-react";

// Enough tiles that one copy of the loop is wider than the card.
const MIN_LOOP_LENGTH = 12;
// Pixels per second at full speed.
const AUTO_SPEED = 40;
// Pointer in the Agents group but not on the strip: the stream drifts instead of stopping dead.
const CALM_SPEED = 0.12;
// After a swipe, a wheel scroll, or an arrow, the stream waits this long before moving again.
const RESUME_AFTER_MS = 2500;

type AgentState = ReturnType<typeof welcomeAgentState>;

export interface KodoCarouselAgent {
  readonly id: string;
  readonly driver: ProviderDriverKind;
  readonly name: string;
  readonly state: AgentState;
  // Additional status detail for agents that need an update, sign-in, or troubleshooting.
  readonly detail?: string | null;
  // The agent's action: Install, Sign in, Turn on, Set up, or Turn off once it is ready.
  readonly action: ReactNode;
}

const TAGLINES: Readonly<Record<string, string>> = {
  codex: msg("OpenAI’s coding agent, from the terminal to your threads."),
  claudeAgent: msg("Anthropic’s Claude Code, with every mode it knows."),
  cursor: msg("Cursor’s agent, out of the editor and into your threads."),
  grok: msg("xAI’s Grok, put to work on your code."),
  opencode: msg("The open source terminal agent that works with many models."),
  kiro: msg("The spec-driven agent from AWS."),
  antigravity: msg("Google’s agent-first coding tool."),
  pi: msg("A small terminal agent you can bend to your workflow."),
  ollama: msg("Models that run on your own machine."),
  acpRegistry: msg("An agent from the ACP Registry."),
};

// A found agent that needs you gets a mark, since its row is not listed under the carousel.
const BADGES: Partial<Record<AgentState, "ready" | "needs">> = {
  ready: "ready",
  signIn: "needs",
  attention: "needs",
};

const STATE_LINES: Readonly<Record<AgentState, string>> = {
  ready: msg("Ready"),
  checking: msg("Checking…"),
  install: msg("Not installed yet"),
  signIn: msg("Waiting for you to sign in"),
  disabled: msg("Turned off on this computer"),
  attention: msg("Needs a look"),
};

/**
 * The welcome page's agent carousel: a stream of agent logos at the top of the Agents group.
 * It drifts while the pointer is in the group and stops while a logo is open or focused.
 * Opening a logo shows that agent up close with the same action its row offers.
 */
export function KodoAgentCarousel({
  agents,
}: {
  readonly agents: ReadonlyArray<KodoCarouselAgent>;
}) {
  const gt = useGT();
  const m = useMessages();
  const [openId, setOpenId] = useState<string | null>(null);
  const spotlightId = useId();
  if (agents.length === 0) return null;
  const open = agents.find((agent) => agent.id === openId);
  const loop: { readonly key: string; readonly agent: KodoCarouselAgent }[] = [];
  for (let round = 0; loop.length < MIN_LOOP_LENGTH; round++) {
    for (const agent of agents) loop.push({ key: `${round}:${agent.id}`, agent });
  }
  const toggle = (id: string) => setOpenId((current) => (current === id ? null : id));

  return (
    <div
      data-kodo-agent-carousel
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpenId(null);
        }
      }}
    >
      <div ref={driveStrip} data-kodo-agent-strip className="relative">
        <div data-kodo-agent-scroller className="overflow-x-auto py-4">
          <div
            role="group"
            aria-label={gt`Agents`}
            data-kodo-agent-track
            data-paused={open ? "" : undefined}
            className="flex"
          >
            {[0, 1].map((copy) =>
              loop.map(({ key, agent }, index) => {
                // Only the first tile of each agent is reachable; the rest repeat it for the loop.
                const echo = copy > 0 || index >= agents.length;
                const color = providerTextColor(agent.driver);
                const badge = BADGES[agent.state];
                return (
                  <button
                    key={`${copy}:${key}`}
                    type="button"
                    data-kodo-agent-tile
                    data-kodo-agent-echo={echo ? "" : undefined}
                    data-open={agent.id === openId ? "" : undefined}
                    aria-label={
                      badge === undefined
                        ? agent.name
                        : `${agent.name}: ${m(STATE_LINES[agent.state])}`
                    }
                    aria-expanded={echo ? undefined : agent.id === openId}
                    aria-controls={echo ? undefined : spotlightId}
                    aria-hidden={echo || undefined}
                    tabIndex={echo ? -1 : undefined}
                    style={{ "--kodo-step": Math.min(index, 12) } as CSSProperties}
                    className="relative mr-3 flex size-14 shrink-0 items-center justify-center rounded-2xl border bg-background/60 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                    onClick={() => toggle(agent.id)}
                  >
                    <span className={color.className} style={color.style}>
                      <ProviderInstanceIcon
                        driverKind={agent.driver}
                        displayName={agent.name}
                        iconClassName="size-7"
                      />
                    </span>
                    {badge === undefined ? null : (
                      <span
                        data-kodo-agent-badge={badge}
                        aria-hidden
                        className="absolute -right-1 -bottom-1 flex size-4.5 items-center justify-center rounded-full text-2xs leading-none font-bold"
                      >
                        {badge === "ready" ? <CheckIcon className="size-3" strokeWidth={3} /> : "!"}
                      </span>
                    )}
                  </button>
                );
              }),
            )}
          </div>
        </div>
        <span data-kodo-agent-arrow className="absolute inset-y-0 left-1 flex items-center">
          <Button
            size="icon-sm"
            variant="glass"
            aria-label={gt`Scroll agents left`}
            onClick={(event) => nudge(event.currentTarget, -1)}
          >
            <ChevronLeftIcon />
          </Button>
        </span>
        <span data-kodo-agent-arrow className="absolute inset-y-0 right-1 flex items-center">
          <Button
            size="icon-sm"
            variant="glass"
            aria-label={gt`Scroll agents right`}
            onClick={(event) => nudge(event.currentTarget, 1)}
          >
            <ChevronRightIcon />
          </Button>
        </span>
      </div>
      <div id={spotlightId} aria-live="polite">
        {open ? (
          <AgentSpotlight key={open.id} agent={open} onClose={() => setOpenId(null)} />
        ) : null}
      </div>
    </div>
  );
}

function AgentSpotlight({
  agent,
  onClose,
}: {
  readonly agent: KodoCarouselAgent;
  readonly onClose: () => void;
}) {
  const gt = useGT();
  const m = useMessages();
  const color = providerTextColor(agent.driver);
  return (
    <div data-kodo-agent-spotlight className="mb-3 flex items-center gap-4 rounded-2xl border p-4">
      <span
        data-kodo-agent-spotlight-logo
        className="flex size-16 shrink-0 items-center justify-center rounded-2xl border bg-background/60"
      >
        <span className={color.className} style={color.style}>
          <ProviderInstanceIcon
            driverKind={agent.driver}
            displayName={agent.name}
            iconClassName="size-9"
          />
        </span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-medium text-foreground">{agent.name}</p>
        <p className="text-sm text-muted-foreground">
          {m(TAGLINES[agent.driver] ?? msg("Works in your threads like every other agent here."))}
        </p>
        <p
          className={
            agent.state === "ready"
              ? "mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-success-foreground"
              : "mt-1 text-xs text-muted-foreground"
          }
        >
          {agent.state === "ready" ? <CheckIcon className="size-3.5" /> : null}
          {STATE_LINES[agent.state]}
        </p>
        {agent.detail ? (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {agent.detail}
          </p>
        ) : null}
      </div>
      {agent.state === "checking" ? null : <div className="shrink-0">{agent.action}</div>}
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label={gt`Close ${{ name: agent.name }}`}
        className="shrink-0 self-start"
        onClick={onClose}
      >
        <XIcon />
      </Button>
    </div>
  );
}

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const NUDGE_MS = 450;

// Each mounted strip's arrow handler, registered by driveStrip.
const nudgers = new WeakMap<Element, (direction: 1 | -1) => void>();

function nudge(from: HTMLElement, direction: 1 | -1) {
  const strip = from.closest("[data-kodo-agent-strip]");
  if (strip) nudgers.get(strip)?.(direction);
}

/**
 * Advances the strip by scrolling it, so a swipe, a wheel, and the arrows move the same thing.
 * Full speed while the pointer is away, a drift while it is in the group, and stopped while it is
 * on the strip, a logo is open or focused, or just after the user scrolled. Runs only on screen.
 */
function driveStrip(strip: HTMLDivElement) {
  const scroller = strip.querySelector<HTMLElement>("[data-kodo-agent-scroller]");
  const track = strip.querySelector<HTMLElement>("[data-kodo-agent-track]");
  const section = strip.closest("section");
  if (!scroller || !track || !section) return;

  let copy = track.offsetWidth / 2;
  let position = 1;
  let lastSet = Number.NaN;
  let speed = 0;
  let resumeAt = 0;
  let inSection = false;
  let onStrip = false;
  let visible = false;
  let frame = 0;
  let lastTime = 0;

  let glide: { from: number; distance: number; start: number } | null = null;
  const glideEased = (now: number) =>
    glide === null ? 1 : 1 - (1 - Math.min(1, (now - glide.start) / NUDGE_MS)) ** 3;

  // The strip holds two identical copies, so moving by one copy's width is invisible. Keeping
  // the offset in [1, copy + 1) lets it scroll forever either way.
  const wrap = (value: number) => (copy <= 0 ? value : ((((value - 1) % copy) + copy) % copy) + 1);
  const setScroll = (value: number) => {
    position = wrap(value);
    scroller.scrollLeft = position;
    lastSet = scroller.scrollLeft;
  };
  const tick = (now: number) => {
    frame = 0;
    const elapsed = lastTime === 0 ? 0 : Math.min(now - lastTime, 50);
    lastTime = now;
    const held =
      track.hasAttribute("data-paused") ||
      onStrip ||
      now < resumeAt ||
      strip.matches(":has(:focus-visible)");
    const target = held ? 0 : inSection ? CALM_SPEED : 1;
    speed += (target - speed) * Math.min(1, elapsed / 250);
    if (glide !== null) {
      const eased = glideEased(now);
      setScroll(glide.from + glide.distance * eased);
      if (eased === 1) glide = null;
    } else if (speed > 0.001) {
      setScroll(position + (AUTO_SPEED * speed * elapsed) / 1000);
    }
    schedule();
  };
  const schedule = () => {
    if (visible && frame === 0 && (glide !== null || !reducedMotion())) {
      frame = requestAnimationFrame(tick);
    }
  };
  const onScroll = () => {
    if (Math.abs(scroller.scrollLeft - lastSet) > 1) {
      resumeAt = performance.now() + RESUME_AFTER_MS;
      glide = null;
    }
    setScroll(scroller.scrollLeft);
  };
  nudgers.set(strip, (direction) => {
    const now = performance.now();
    resumeAt = now + RESUME_AFTER_MS;
    // A click during a glide adds to what is left of it.
    const remaining = glide === null ? 0 : glide.distance * (1 - glideEased(now));
    const distance = remaining + Math.round(scroller.clientWidth * 0.6) * direction;
    if (reducedMotion()) {
      setScroll(position + distance);
      return;
    }
    glide = { from: position, distance, start: now };
    schedule();
  });
  const hold = () => {
    resumeAt = performance.now() + RESUME_AFTER_MS;
  };
  const enterSection = () => (inSection = true);
  const leaveSection = () => (inSection = false);
  const enterStrip = () => (onStrip = true);
  const leaveStrip = () => (onStrip = false);

  const stopResize = observeResize(track, () => {
    copy = track.offsetWidth / 2;
    setScroll(scroller.scrollLeft);
  });
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    lastTime = 0;
    if (visible) schedule();
    else if (frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  intersection.observe(strip);
  setScroll(1);
  scroller.addEventListener("scroll", onScroll, { passive: true });
  scroller.addEventListener("touchstart", hold, { passive: true });
  section.addEventListener("pointerenter", enterSection);
  section.addEventListener("pointerleave", leaveSection);
  strip.addEventListener("pointerenter", enterStrip);
  strip.addEventListener("pointerleave", leaveStrip);
  return () => {
    nudgers.delete(strip);
    if (frame !== 0) cancelAnimationFrame(frame);
    stopResize();
    intersection.disconnect();
    scroller.removeEventListener("scroll", onScroll);
    scroller.removeEventListener("touchstart", hold);
    section.removeEventListener("pointerenter", enterSection);
    section.removeEventListener("pointerleave", leaveSection);
    strip.removeEventListener("pointerenter", enterStrip);
    strip.removeEventListener("pointerleave", leaveStrip);
  };
}
