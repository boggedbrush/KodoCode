import { CodeXmlIcon, RepeatIcon, ScanSearchIcon } from "lucide-react";

import { ComposerBannerStack } from "~/components/chat/ComposerBannerStack";
import { Button } from "~/components/ui/button";
import { KodoFindingsCard } from "~/kodo/KodoFindingsCard";
import { KodoLoopCard } from "~/kodo/KodoLoopCard";
import { KodoModeTour } from "~/kodo/KodoWelcomeHero";
import { kodoLoopTitle } from "~/kodo/loopCard.logic";
import { kodoFindingsTitle } from "~/kodo/reviewFindings.logic";

import { DEMO_COMPLETED_LOOP, DEMO_REVIEW_RESULT } from "./demoData";
import { KodoSurfaceFrame } from "./KodoSurfaceFrame";

export function BentoModeTourSurface() {
  return (
    <KodoSurfaceFrame className="rounded-xl border border-white/10 overflow-hidden">
      <div className="bg-background text-foreground p-4 sm:p-5">
        <KodoModeTour />
      </div>
    </KodoSurfaceFrame>
  );
}

export function BentoLoopSurface() {
  return (
    <KodoSurfaceFrame className="rounded-xl border border-white/10 overflow-hidden">
      <div className="bg-background text-foreground p-4 text-xs">
        <ComposerBannerStack
          detached
          items={[
            {
              id: "bento-loop",
              variant: "info",
              icon: <RepeatIcon className="text-mode-code" />,
              title: kodoLoopTitle(DEMO_COMPLETED_LOOP),
              children: <KodoLoopCard loop={DEMO_COMPLETED_LOOP} />,
            },
          ]}
        />
      </div>
    </KodoSurfaceFrame>
  );
}

export function BentoFindingsSurface() {
  return (
    <KodoSurfaceFrame className="rounded-xl border border-white/10 overflow-hidden">
      <div className="bg-background text-foreground p-3 text-xs">
        <ComposerBannerStack
          detached
          items={[
            {
              id: "bento-findings",
              variant: "info",
              icon: <ScanSearchIcon className="text-mode-review" />,
              title: kodoFindingsTitle(DEMO_REVIEW_RESULT),
              description: DEMO_REVIEW_RESULT.summary,
              children: <KodoFindingsCard review={DEMO_REVIEW_RESULT} />,
              actions: (
                <Button size="xs">
                  <CodeXmlIcon aria-hidden />
                  Fix in Code
                </Button>
              ),
            },
          ]}
        />
      </div>
    </KodoSurfaceFrame>
  );
}
