import { KODO_THEME, KODO_THEME_ID } from "@t3tools/shared/kodoTheme";
import { useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

import { SidebarProvider } from "~/components/ui/sidebar";
import { TooltipProvider } from "~/components/ui/tooltip";

export type SurfaceAppearance = "dark" | "light";

let currentAppearance: SurfaceAppearance = "dark";
const listeners = new Set<() => void>();

function syncPortalThemeTokens(appearance: SurfaceAppearance): void {
  if (typeof document === "undefined") return;
  const colors = appearance === "dark" ? KODO_THEME.variants!.dark! : KODO_THEME.colors;
  const isDark = appearance === "dark";
  const root = document.documentElement;
  root.dataset.kodoSurfaceAppearance = appearance;
  root.style.setProperty("--kodo-portal-popover", colors.surfaceOverlay);
  root.style.setProperty("--kodo-portal-popover-fg", colors.text);
  root.style.setProperty("--kodo-portal-fg", colors.text);
  root.style.setProperty("--kodo-portal-muted-fg", colors.mutedForeground);
  root.style.setProperty("--kodo-portal-accent", colors.accentSurface);
  root.style.setProperty("--kodo-portal-input", colors.input);
  root.style.setProperty("--kodo-portal-border", colors.border);
  root.style.setProperty("--kodo-portal-ring", colors.focus);
  root.style.setProperty(
    "--kodo-portal-adw-border",
    isDark ? "rgb(255 255 255 / 10%)" : "rgb(0 0 6 / 14%)",
  );
  root.style.setProperty(
    "--kodo-portal-adw-shadow",
    isDark
      ? "0 1px 3px 1px rgb(0 0 0 / 25%), 0 2px 14px 3px rgb(0 0 0 / 45%)"
      : "0 1px 3px 1px rgb(0 0 6 / 7%), 0 2px 14px 3px rgb(0 0 6 / 15%)",
  );
}

export function getSurfaceAppearance(): SurfaceAppearance {
  return currentAppearance;
}

export function setSurfaceAppearance(next: SurfaceAppearance): void {
  if (next === currentAppearance) return;
  currentAppearance = next;
  syncPortalThemeTokens(next);
  for (const listener of listeners) listener();
}

export function toggleSurfaceAppearance(): void {
  setSurfaceAppearance(currentAppearance === "dark" ? "light" : "dark");
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSurfaceAppearance(): SurfaceAppearance {
  return useSyncExternalStore(subscribe, getSurfaceAppearance, () => "dark");
}

function buildSurfaceStyle(appearance: SurfaceAppearance): CSSProperties {
  const colors = appearance === "dark" ? KODO_THEME.variants!.dark! : KODO_THEME.colors;
  const isDark = appearance === "dark";
  return {
    "--background": colors.canvas,
    "--foreground": colors.text,
    "--card": colors.surface,
    "--card-foreground": colors.text,
    "--popover": colors.surfaceOverlay,
    "--popover-foreground": colors.text,
    "--primary": colors.accent,
    "--primary-foreground": colors.accentForeground,
    "--secondary": colors.secondary,
    "--secondary-foreground": colors.secondaryForeground,
    "--muted": colors.muted,
    "--muted-foreground": colors.mutedForeground,
    "--accent": colors.accentSurface,
    "--accent-foreground": colors.accentSurfaceForeground,
    "--border": colors.border,
    "--input": colors.input,
    "--ring": colors.focus,
    "--toolbar-background": colors.toolbar,
    "--toolbar-border": colors.toolbarBorder,
    "--toolbar-foreground": colors.text,
    "--sidebar": colors.sidebar,
    "--sidebar-foreground": colors.sidebarForeground,
    "--sidebar-accent": isDark ? "#434346" : colors.accentSurface,
    "--sidebar-accent-foreground": colors.accentSurfaceForeground,
    "--sidebar-border": colors.sidebarBorder ?? colors.border,
    "--sidebar-muted-foreground": colors.sidebarMutedForeground,
    "--sidebar-control-gap": "0.5rem",
    "--surface-raised": colors.surfaceRaised,
    "--message": isDark ? "#3a3a3e" : "#ebebed",
    "--message-foreground": colors.messageForeground ?? colors.text,
    "--message-action": colors.messageAction ?? colors.accent,
    "--message-action-foreground": colors.messageActionForeground ?? colors.accentForeground,
    "--message-action-hover": colors.messageActionHover ?? colors.accent,
    "--secondary-label": colors.secondaryLabel ?? colors.textMuted,
    "--icon-muted": colors.iconMuted ?? colors.mutedForeground,
    "--placeholder": colors.mutedForeground,
    "--success": isDark ? "#4db6ac" : "#26a269",
    "--success-foreground": isDark ? "#80cbc4" : "#1c7a4e",
    "--warning": colors.warning,
    "--warning-foreground": colors.warningForeground,
    "--info": isDark ? "#64b5f6" : "#1c71d8",
    "--info-foreground": isDark ? "#90caf9" : "#1a5fb4",
    "--destructive": colors.error,
    "--destructive-foreground": colors.errorForeground,
    "--error": colors.error,
    "--diff-addition": isDark ? "#4db6ac" : "#26a269",
    "--diff-addition-foreground": isDark ? "#80cbc4" : "#1c7a4e",
    "--diff-deletion": colors.error,
    "--diff-deletion-foreground": colors.errorForeground,
    "--app-theme-surface-raised": colors.surfaceRaised,
    "--app-theme-toolbar-border": colors.toolbarBorder,
    "--app-theme-input": colors.input,
    "--contrast-foreground": colors.text,
    "--contrast-muted-foreground": colors.textMuted,
    "--glass-opacity": "80%",
    "--glass-blur": "14px",
    "--glass-saturation": "120%",
    "--chat-content-max-width": "100%",
    "--workspace-gutter-start": "1rem",
    "--workspace-gutter-end": "1rem",
    "--adw-shade": isDark ? "rgb(0 0 0 / 36%)" : "rgb(0 0 6 / 12%)",
    "--adw-popover-shadow": isDark
      ? "0 1px 3px 1px rgb(0 0 0 / 25%), 0 2px 14px 3px rgb(0 0 0 / 45%)"
      : "0 1px 3px 1px rgb(0 0 6 / 7%), 0 2px 14px 3px rgb(0 0 6 / 15%)",
    "--adw-popover-border": isDark ? "rgb(255 255 255 / 10%)" : "rgb(0 0 6 / 14%)",
    "--adw-switch-off": isDark ? "rgb(255 255 255 / 20%)" : "rgb(0 0 6 / 20%)",
    "--adw-control-fill": isDark ? "rgb(255 255 255 / 10%)" : "rgb(0 0 6 / 8%)",
    "--adw-control-fill-hover": isDark ? "rgb(255 255 255 / 15%)" : "rgb(0 0 6 / 12%)",
    "--adw-card-border": isDark ? "rgb(255 255 255 / 8%)" : "rgb(0 0 6 / 8%)",
    fontFamily:
      '"Adwaita Sans", Cantarell, system-ui, "Inter Variable", Inter, "Noto Sans", "Segoe UI", sans-serif',
    colorScheme: appearance,
  } as CSSProperties;
}

export function KodoSurfaceFrame(props: {
  readonly appearance?: SurfaceAppearance;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  const shared = useSurfaceAppearance();
  const appearance = props.appearance ?? shared;

  useEffect(() => {
    syncPortalThemeTokens(appearance);
  }, [appearance]);

  return (
    <div
      data-theme-id={KODO_THEME_ID}
      className={`kodo-surface min-w-0 max-w-full ${appearance === "dark" ? "dark kodo-surface--dark" : "kodo-surface--light"} ${props.className ?? ""}`}
      style={buildSurfaceStyle(appearance)}
    >
      <TooltipProvider>
        <SidebarProvider defaultOpen className="min-h-0 block">
          {props.children}
        </SidebarProvider>
      </TooltipProvider>
    </div>
  );
}
