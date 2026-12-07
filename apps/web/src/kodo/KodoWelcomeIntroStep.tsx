import { ProviderDriverKind } from "@t3tools/contracts";
import { useRef, useState, type CSSProperties } from "react";

import { APP_BASE_NAME } from "../branding";
import { ProviderInstanceIcon, providerTextColor } from "../components/chat/ProviderInstanceIcon";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "../components/ui/dialog";
import { KodoStartLabel } from "./KodoWelcomeActions";
import { KodoWalkthroughCrest } from "./KodoWelcomeHero";
import { handleParallaxPointerMove, resetParallax } from "./welcomeMotion";
import { T } from "gt-react";

const HARNESS_MARKS: ReadonlyArray<{
  readonly driver: ProviderDriverKind;
  readonly name: string;
  readonly bob: "a" | "b" | "c";
}> = [
  { driver: ProviderDriverKind.make("claudeAgent"), name: "Claude Code", bob: "a" },
  { driver: ProviderDriverKind.make("codex"), name: "Codex", bob: "b" },
  { driver: ProviderDriverKind.make("antigravity"), name: "Antigravity", bob: "c" },
  { driver: ProviderDriverKind.make("cursor"), name: "Grok Build", bob: "a" },
  { driver: ProviderDriverKind.make("muse"), name: "Muse Code", bob: "b" },
  { driver: ProviderDriverKind.make("opencode"), name: "OpenCode", bob: "c" },
];

export function KodoWelcomeIntroStep({
  disabled,
  onBegin,
  onSkipToSetup,
}: {
  readonly disabled: boolean;
  readonly onBegin: () => void;
  readonly onSkipToSetup: () => void;
}) {
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const [confirmSkipOpen, setConfirmSkipOpen] = useState(false);

  return (
    <div
      data-kodo-opening
      onPointerMove={(event) => handleParallaxPointerMove(event, fieldRef.current)}
      onPointerLeave={() => resetParallax(fieldRef.current)}
      className="flex min-h-[76dvh] flex-col items-center justify-center py-10 text-center"
    >
      {/* Centered self-drawing sacred-geometry octagon frame around the commanding 香道 seal */}
      <div className="relative flex size-48 items-center justify-center">
        <svg
          data-kodo-opening-frame
          viewBox="0 0 144 144"
          className="pointer-events-none absolute inset-0 size-full text-foreground/30"
          aria-hidden
          focusable="false"
        >
          <polygon
            pathLength={100}
            points="44,8 100,8 136,44 136,100 100,136 44,136 8,100 8,44"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          />
        </svg>
        <div data-kodo-opening-seal className="relative flex items-center justify-center">
          <KodoWalkthroughCrest className="size-28" />
        </div>
      </div>

      {/* Choreographed typographic reveal */}
      <p
        data-kodo-opening-line
        style={{ "--kodo-delay": "180ms" } as CSSProperties}
        className="mt-9 text-xs font-semibold tracking-widest text-muted-foreground uppercase"
      >
        {APP_BASE_NAME}
      </p>
      <h1
        data-kodo-opening-line
        style={{ "--kodo-delay": "320ms" } as CSSProperties}
        className="mt-3 text-5xl font-medium tracking-tight text-balance sm:text-6xl"
      >
        <span data-kodo-parchment>
          <T>Code with intention.</T>
        </span>
      </h1>
      <p
        data-kodo-opening-line
        style={{ "--kodo-delay": "460ms" } as CSSProperties}
        className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg"
      >
        <T>A calm, intentional studio for your coding agents.</T>
      </p>

      {/* Hover/focus-expanding floating provider medallions */}
      <div
        ref={fieldRef}
        data-kodo-float-field
        data-kodo-opening-line
        style={{ "--kodo-delay": "580ms" } as CSSProperties}
        className="mt-10 flex flex-wrap items-center justify-center gap-3"
      >
        {HARNESS_MARKS.map((mark, index) => {
          const color = providerTextColor(mark.driver);
          return (
            <div
              key={mark.name}
              data-kodo-float-mark
              style={{ "--kodo-stagger-index": index } as CSSProperties}
            >
              <button
                type="button"
                data-kodo-float-card
                data-kodo-medallion
                data-bob={mark.bob}
                aria-label={mark.name}
                className="flex h-13 items-center justify-center rounded-2xl border border-border/60 bg-card/70 px-3.5 shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none"
              >
                <span className={color.className} style={color.style}>
                  <ProviderInstanceIcon
                    driverKind={mark.driver}
                    displayName={mark.name}
                    iconClassName="size-6 shrink-0"
                  />
                </span>
                <span data-kodo-medallion-label>
                  <span className="overflow-hidden whitespace-nowrap text-xs font-medium text-foreground">
                    {mark.name}
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Single luminous Begin CTA + quiet Skip to setup link */}
      <div data-kodo-opening-cta className="mt-12 flex flex-col items-center gap-3">
        <span data-kodo-cta-sheen className="inline-flex">
          <Button size="lg" disabled={disabled} onClick={onBegin}>
            <KodoStartLabel busy={false} importing={false}>
              <T>Begin</T>
            </KodoStartLabel>
          </Button>
        </span>
        <Button
          variant="ghost-muted"
          size="xs"
          disabled={disabled}
          onClick={() => setConfirmSkipOpen(true)}
        >
          <T>Skip to setup</T>
        </Button>
      </div>

      <Dialog open={confirmSkipOpen} onOpenChange={setConfirmSkipOpen}>
        <DialogPopup>
          <DialogHeader>
            <DialogTitle>
              <T>Are you sure?</T>
            </DialogTitle>
            <DialogDescription>
              <T>There may be some features that you might not know about.</T>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setConfirmSkipOpen(false);
                onSkipToSetup();
              }}
            >
              <T>Skip anyway</T>
            </Button>
            <Button
              onClick={() => {
                setConfirmSkipOpen(false);
                onBegin();
              }}
            >
              <T>Take the tour</T>
            </Button>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </div>
  );
}
