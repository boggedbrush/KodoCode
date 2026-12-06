import { cn } from "../lib/utils";

/**
 * Compact octagonal crest for Kōdō onboarding steps.
 */
export function KodoWalkthroughCrest({ className }: { readonly className?: string } = {}) {
  return (
    <svg
      data-kodo-banner
      viewBox="40 40 220 220"
      className={cn("size-12", className)}
      aria-hidden
      focusable="false"
    >
      <polygon
        className="kodo-oct"
        points="91.4,45 208.6,45 255,91.4 255,208.6 208.6,255 91.4,255 45,208.6 45,91.4"
      />
      <polygon
        className="kodo-oct-inner"
        points="98,54 202,54 246,98 246,202 202,246 98,246 54,202 54,98"
      />
      <text x="150" y="138" className="kodo-kanji">
        香
      </text>
      <text x="150" y="218" className="kodo-kanji">
        道
      </text>
    </svg>
  );
}
