import { ProviderDriverKind } from "@t3tools/contracts";

export interface WelcomeProviderChoice {
  readonly driver: ProviderDriverKind;
  readonly label: string;
}

/**
 * Bundled Kōdō coding agent harnesses with local SVG marks, used to showcase
 * mix-and-match per-mode, per-stage, and per-worker routing across `/welcome`.
 */
const KODO_WELCOME_PROVIDERS: ReadonlyArray<WelcomeProviderChoice> = [
  { driver: ProviderDriverKind.make("claudeAgent"), label: "Claude Code" },
  { driver: ProviderDriverKind.make("codex"), label: "Codex" },
  { driver: ProviderDriverKind.make("antigravity"), label: "Antigravity" },
  { driver: ProviderDriverKind.make("cursor"), label: "Grok Build" },
  { driver: ProviderDriverKind.make("opencode"), label: "OpenCode" },
  { driver: ProviderDriverKind.make("kiro"), label: "Kiro" },
  { driver: ProviderDriverKind.make("muse"), label: "Muse Code" },
  { driver: ProviderDriverKind.make("pi"), label: "Pi" },
];

export function pickDistinctWelcomeProviders(
  count: number,
  previous?: ReadonlyArray<ProviderDriverKind>,
): ReadonlyArray<WelcomeProviderChoice> {
  const pool = [...KODO_WELCOME_PROVIDERS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = tmp;
  }
  const size = Math.min(count, pool.length);
  const picked = pool.slice(0, size);
  const reserve = pool.slice(size);

  if (previous && previous.length > 0) {
    for (let i = 0; i < picked.length; i += 1) {
      const prevDriver = previous[i];
      if (prevDriver === undefined || picked[i]!.driver !== prevDriver) continue;
      // Prefer swapping with an unused provider from the reserve so every slot stays unique.
      const reserveIdx = reserve.findIndex((candidate) => candidate.driver !== prevDriver);
      if (reserveIdx >= 0) {
        const replacement = reserve[reserveIdx]!;
        reserve[reserveIdx] = picked[i]!;
        picked[i] = replacement;
        continue;
      }
      // Fallback: swap with another slot that avoids both collisions.
      const swapIdx = picked.findIndex(
        (candidate, idx) =>
          idx !== i &&
          candidate.driver !== prevDriver &&
          (previous[idx] === undefined || picked[i]!.driver !== previous[idx]),
      );
      if (swapIdx >= 0) {
        const tmp = picked[i]!;
        picked[i] = picked[swapIdx]!;
        picked[swapIdx] = tmp;
      }
    }
  }

  return picked;
}

export function pickRandomWelcomeProvider(
  exclude?: ProviderDriverKind | ReadonlyArray<ProviderDriverKind>,
): WelcomeProviderChoice {
  const excluded = new Set<ProviderDriverKind>(
    exclude === undefined ? [] : Array.isArray(exclude) ? exclude : [exclude],
  );
  const candidates =
    excluded.size === 0
      ? KODO_WELCOME_PROVIDERS
      : KODO_WELCOME_PROVIDERS.filter((item) => !excluded.has(item.driver));
  const pool = candidates.length > 0 ? candidates : KODO_WELCOME_PROVIDERS;
  return pool[Math.floor(Math.random() * pool.length)]!;
}
