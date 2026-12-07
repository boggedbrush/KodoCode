import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { I18nProvider } from "~/i18n/I18nProvider";
import { initializeI18n } from "~/i18n/initializeI18n";

import { GitWorktreeSurface } from "./GitWorktreeSurface";
import { HeroWorkspaceSurface } from "./HeroWorkspaceSurface";
import { ShoWorkspaceSurface } from "./ShoWorkspaceSurface";
import { SubAgentsWorkspaceSurface } from "./SubAgentsWorkspaceSurface";
import { BentoFindingsSurface, BentoLoopSurface, BentoModeTourSurface } from "./WorkflowSurfaces";

let i18nInitialized = false;

function mountIfPresent(id: string, node: ReactNode): void {
  const el = document.getElementById(id);
  if (!el || el.dataset.kodoMounted === "true") return;
  el.dataset.kodoMounted = "true";
  createRoot(el).render(<I18nProvider>{node}</I18nProvider>);
}

export function mountMarketingSurfaces(): void {
  if (!i18nInitialized) {
    initializeI18n();
    i18nInitialized = true;
  }
  mountIfPresent("hero-workspace-mount", <HeroWorkspaceSurface />);
  mountIfPresent("bento-mode-tour-mount", <BentoModeTourSurface />);
  mountIfPresent("bento-loop-mount", <BentoLoopSurface />);
  mountIfPresent("bento-findings-mount", <BentoFindingsSurface />);
  mountIfPresent("sho-workspace-mount", <ShoWorkspaceSurface />);
  mountIfPresent("subagents-workspace-mount", <SubAgentsWorkspaceSurface />);
  mountIfPresent("git-surface-mount", <GitWorktreeSurface />);
}
