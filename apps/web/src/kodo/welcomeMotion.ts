import confetti from "canvas-confetti";
import type { PointerEvent } from "react";

const KODO_CONFETTI_COLORS = ["#c4bba8", "#ffc070", "#8b78f0", "#4db6ac", "#64b5f6"];

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/**
 * Fires a brief, restrained confetti burst in the Kōdō palette when the user
 * finishes onboarding. Respects `prefers-reduced-motion` and is a safe no-op
 * in SSR or headless test environments without a canvas context.
 */
export function fireKodoConfetti(): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  if (prefersReducedMotion()) {
    return;
  }
  try {
    void confetti({
      particleCount: 45,
      spread: 60,
      startVelocity: 28,
      scalar: 0.85,
      ticks: 140,
      origin: { y: 0.65 },
      colors: KODO_CONFETTI_COLORS,
      disableForReducedMotion: true,
    });
  } catch {
    // Ignore canvas/context errors in headless or restricted environments.
  }
}

/**
 * Tracks cursor position on `[data-kodo-spotlight]` cards to drive the radial
 * hover spotlight (`--mx` / `--my`). Skips touch and coarse pointers.
 */
export function handleSpotlightPointerMove(event: PointerEvent<HTMLElement>): void {
  if (event.pointerType === "touch") {
    return;
  }
  if (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches) {
    return;
  }
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

/**
 * Updates `--px` / `--py` on a `[data-kodo-float-field]` element for subtle
 * mouse parallax on the floating harness constellation.
 */
export function handleParallaxPointerMove(
  event: PointerEvent<HTMLElement>,
  target: HTMLElement | null,
): void {
  if (!target || event.pointerType === "touch" || prefersReducedMotion()) {
    return;
  }
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return;
  }
  const nx = (event.clientX - rect.left) / rect.width - 0.5;
  const ny = (event.clientY - rect.top) / rect.height - 0.5;
  target.style.setProperty("--px", `${(nx * -18).toFixed(1)}px`);
  target.style.setProperty("--py", `${(ny * -12).toFixed(1)}px`);
}

export function resetParallax(target: HTMLElement | null): void {
  if (!target) {
    return;
  }
  target.style.setProperty("--px", "0px");
  target.style.setProperty("--py", "0px");
}
