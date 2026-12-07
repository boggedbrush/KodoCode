/**
 * Living atmosphere backdrop for the Kōdō `/welcome` shell: dual slow-drifting radial aurora
 * orbs tinted by `--kodo-step-accent` plus a radial-masked architectural grid with 4 light beams.
 */
export function KodoWelcomeBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div data-kodo-aurora>
        <span data-kodo-aurora-orb="a" />
        <span data-kodo-aurora-orb="b" />
      </div>
      <div data-kodo-grid>
        <span data-kodo-beam="h1" />
        <span data-kodo-beam="h2" />
        <span data-kodo-beam="v1" />
        <span data-kodo-beam="v2" />
      </div>
    </div>
  );
}
