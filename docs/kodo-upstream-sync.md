# Kodo upstream sync

Kodo is upstream T3 Code plus a small overlay. The overlay is described in `kodo/overlay.manifest.ts`. The sync tool merges a snapshot of the upstream source tree and reapplies the overlay. Snapshots record the original source SHA for attribution without linking to new T3 Code commits. A snapshot descends from the previous Kodo snapshot or, on a checkout from before the history cleanup, the existing shared base.

## Release policy

Kodo tracks upstream's **stable releases**, not `main`. A Kodo update ships only after T3 Code publishes a stable `vX.Y.Z`; Kodo's own features can ship in between on the same upstream base.

- Sync to stable release tags only (plain `vX.Y.Z`; previews `-preview.*` and nightlies `-nightly.*` do not count). **Never merge an upstream tag or branch directly.**
- Upstream's tags are fetched into their own namespace, `refs/upstream-tags/*` (forced and pruned), and releases are resolved only from there. A `vX.Y.Z` in `refs/tags`, such as a Kodo release tag with the same name, is never taken for upstream's and cannot collide with the fetch.
- Before merging, the tool compares the tag with `git ls-remote --tags <upstream remote>` and requires the same commit. A mismatch, a tag the remote does not advertise, or an unreachable remote refuses the sync; `--allow-unverified` accepts the fetched tag anyway (offline use). Dry-run and `status` report the same, without refusing.
- `pnpm kodo:sync` with no `--ref` fetches the tags and targets the newest stable tag (highest semver, so `v0.1.10` beats `v0.1.9`). If Kodo already includes that source release, it says "Already on the latest stable release" and does nothing.
- `--ref` accepts a stable upstream tag. A branch, preview or nightly tag, a raw commit, or a tag that exists only in `refs/tags` is refused unless you pass `--allow-unreleased`. Dry-run always reports.
- For an upstream hotfix between releases, apply the patch without the upstream commit (`git cherry-pick -n`). Credit the upstream author and source SHA in the new commit message and record the SHA and reason in `docs/upstream-sync-log.md`.
- `kodo/upstream-base.txt` records the upstream tag and SHA, the Kodo snapshot SHA and sync date, and a `verified` marker after a full pass. Older records omit the snapshot SHA and use the original merge base. `pnpm kodo:status --record` keeps an existing snapshot record intact.
- `pnpm kodo:status` (read-only) answers "is there anything to update to?": the current base release, whether it is verified, the newest stable release (checked against the remote), the commits and Kodo touchpoints (hooks, replacements, assets, lockfile) between them, the "needs a human look" items below, and prereleases beyond it.
- `pnpm kodo:check` warns if the recorded snapshot is based on commits beyond the newest stable release. It fails if the snapshot is missing from Kodo's history or doesn't match the recorded source.

## Release gate

`pnpm kodo:check --release` is the gate before shipping a Kodo release. On top of the plain check (overlay applied, required hooks present, leak checks clean, every layer test verified) it fails unless all of these hold:

1. `kodo/upstream-base.txt` records a stable upstream tag, not an unreleased commit.
2. HEAD contains the recorded Kodo snapshot (or the merge base for an older release). The release workflow checks the tag against T3 Code and compares the source and snapshot trees.
3. It carries the `verified` marker, and the marked commit is in HEAD's history. The marker is written only by a `sync` or `kodo:verify` run in which the check and every verification command passed. A sync whose check or verification failed, or that ran with `--no-verify`, has none, so its branch cannot pass the gate.

It warns, without failing, when files other than the base file and the sync log changed after the marked commit; re-run `pnpm kodo:verify` before shipping. `kodo:verify` runs the check and the verification commands on the working tree, writes the marker on a full pass, and removes a stale one on a failure. The marker names HEAD, so it refuses to mark a tree with uncommitted changes. Order: commit the work, run `pnpm kodo:verify`, then commit only `kodo/upstream-base.txt` (and the sync log, if it changed). A commit that touches anything else after that makes the gate warn. Use it to bless a branch you fixed forward after a failed sync.

## Publishing Kodo Desktop

Push a Kodo version tag such as `v0.0.2` on a verified commit already on `main`.
The [Kodo desktop workflow](../.github/workflows/kodo-release.yml) packages Linux x64,
macOS arm64 and x64, and Windows x64. It publishes to KodoCode's GitHub Releases only,
after the release checks and all installer builds pass. Kodo version tags are independent
of the upstream release recorded in `kodo/upstream-base.txt`.

## Verification

The manifest's `verify` section runs after `check` in `sync` and in `kodo:verify`: `vp test run <testFiles>`, a typecheck per package, and extra commands.

**The rule: every test file the Kodo layer adds or edits is in `verify.testFiles`, or in `verify.testExempt` with a reason.** The layer is the diff from the recorded upstream base (`kodo/upstream-base.txt`, else the newest fetched release HEAD contains) to the working tree, plus untracked files; a test file is `*.test.*` or `*.spec.*`. `kodo:check` fails for a layer test that is neither listed nor exempt, and for a listed file that no longer exists, so a new Kodo test cannot be forgotten and a sync cannot break enforcement and still report success. The list is therefore not frozen: add each new Kodo test in the same change. Browser-project tests need Chromium and are exempt with that reason; run them with the web package's test script.

## Needs a human look

A clean merge can drop a guarantee without a conflict. `sync --dry-run`, `status` (when an update exists), the sync output and the sync log list, as "needs a human look", things the tool can detect cheaply but cannot judge. They never fail the run:

- a new provider package (`packages/provider-*`), adapter or driver. Also read the server test that fails when a registered provider driver has no enforcement-table entry; the verification run includes it.
- a new MCP tool definition (`Tool.make`) under `apps/server/src/mcp`: check it against the read-only guard.
- a new run-creation site (an `OrchestrationV2Run` literal): check it records the mode (`kodoRunModeSnapshot`).
- an upstream change to a hooked file under `apps/server`, `apps/mobile` or `packages`: read the diff, since the hook may no longer mean what it did.

`kodo:check` also warns about a run literal in the working tree that neither spreads an existing run nor records the mode.

## Happy path

If your checkout has no `upstream` remote, add it with `git remote add upstream https://github.com/pingdotgg/t3code.git`.

```sh
pnpm kodo:status           # is there a newer stable release? what would it touch?
pnpm kodo:sync --dry-run   # optional: size the sync first, changes nothing
pnpm kodo:sync             # merge a snapshot of the newest stable tag and re-apply the overlay
pnpm kodo:check --release  # on the sync branch: the release gate
```

Then read the new entry at the top of `docs/upstream-sync-log.md` (its first line says Ready or NOT READY), run `vp i` if it says dependencies changed, and open a PR from the `sync/upstream-vX.Y.Z` branch. Use a merge commit for sync PRs so the recorded snapshot stays reachable. The script never pushes. CI catches disconnected Git histories introduced by a PR or regular push to `main`. Bring work from old branches over as patches rather than merging the old branch.

For the same GitHub attribution on future Kodo commits, use your GitHub handle as the Git author name and an email linked to that account. You can set both for this checkout with `git config --local user.name` and `git config --local user.email`.

`sync` refuses a dirty tree. It fetches `upstream` and its tags (into `refs/upstream-tags/*`), verifies the target tag, and merges the snapshot on a new `sync/upstream-<release>` branch. Select another stable tag with `--ref vX.Y.Z` or work offline with `--no-fetch`. After merging and reapplying the overlay, it runs the checks and commits the result in the sync log. If any check fails, the branch stays local for inspection, the log starts with `Result: NOT READY`, and the base file gets no `verified` marker. Fix the branch and run `pnpm kodo:verify` before merging it. `DONE` is printed only when everything passed.

## Conflict policy

| Path                                                              | Resolution                                           |
| ----------------------------------------------------------------- | ---------------------------------------------------- |
| Under `kodoOwned`                                                 | Ours; the log warns that upstream ships a file there |
| A manifest `lockfiles` entry                                      | Upstream's; reinstall afterwards                     |
| An `assets` destination that still exists on both sides           | Upstream's, then `apply` rewrites it from `kodo/`    |
| Anything else (hooked files, replacement targets, `package.json`) | Left in place for you                                |

## When it stops on conflicts

The output lists each file with why it conflicts and which manifest entries touch it (hooks to keep, replacements to re-run). Nothing is committed.

1. Resolve the files. Keep every `KODO: <hook>` line listed; for a replacement target, take upstream's text and let `apply` redo the wording.
2. `git add` them.
3. `pnpm kodo:sync --continue`. It refuses while paths are unmerged, tracked files are unstaged, or conflict markers remain, then does the rest and logs the files you resolved by hand.

To give up: `git merge --abort && git switch <your branch> && git branch -D sync/upstream-<release>`.

## Reading the reports

`apply` and `check` print every entry with a status:

- `applied` / `pending` (check): written, or would be written. `check` fails on `pending`.
- `already-applied`: nothing to do.
- `target-missing`: upstream moved, renamed or rewrote what the entry points at. The message names the entry and what to update in the manifest. Nothing is written for that entry.
- `mismatch`: the target exists but `expect` no longer holds, or the JSON does not parse.
- `source-missing`: the Kodo source file of an asset copy is gone.
- `placeholder`: an entry with a `todo` field; validated and listed, never enforced.

`apply` also lists missing hooks (it cannot restore them) and exits 1 for them. `check` also fails when a `KODO: <hook>` is missing (or its file is gone) and when a leak check finds a forbidden upstream string. It is read-only and suitable for CI: `pnpm kodo:check`.

## Adding to the manifest

Whenever Kodo work edits something in an upstream file, add the matching entry in the same change:

- A new Kodo-only file or directory: add it to `kodoOwned`.
- A replaced upstream asset: put the source under `kodo/assets/` and add an `assets` entry.
- A visible string reworded: a `replacements` entry (`find` must not appear in `replace`; use `expect: "at-least-one"` unless the count is meaningful). Add a `leakChecks` glob if the area is user-visible.
- A value in package or builder config: a `jsonEdits` entry with the key path.
- Any other edit inside an upstream file: mark it `// KODO: <hook-name>` (kebab-case, stable) and list the name under `hooks` for that file. Brand edits may use a short comment instead (`// KODO: Kodo app id`); list its start. `pnpm kodo:check` warns about files that carry a marker the manifest does not list.
- A Kodo-owned file that replaces an upstream one wholesale (README.md): `kodoOwned` with `upstreamHasIt: true`, so ours wins on conflict without a warning on every sync.
- A test that proves the work: add it to `verify.testFiles` (`kodo:check` fails until you do; see Verification).

Replace a `todo` placeholder instead of adding beside it, then run `pnpm kodo:apply` twice (the second run must change nothing) and `pnpm kodo:check`. Both commands exit non-zero on a malformed manifest and say which field is wrong.

## Brand codemod

Desktop messages say `${APP_BASE_NAME}` where upstream says "T3 Code". `brandCodemod` in the manifest redoes that edit mechanically: it parses each in-scope file with TypeScript, rewrites the brand inside string and template literals to `${APP_BASE_NAME}` and adds the import. It skips comments, regexes, imports, object keys and types, and it reports (does not rewrite) a literal used in a comparison, a `switch` case, `includes()`/`RegExp()`, `Schema.Literal()`, `as const` or a tagged template. A `keep` entry exempts one literal (`text`) or a whole file. An `overrides` entry gives matching files another name instead: the desktop build script uses `APP_FILE_NAME`, the ASCII spelling, because it names the executable, AppImage and app bundle.

- `apply` (and so every sync) runs it, so new upstream messages are converted without a human. `check` fails while a rewritable literal remains or an unsafe one is unaccounted for.
- On a merge conflict, a file whose only difference from upstream is the codemod (compared token by token, so formatting does not matter) takes upstream's version and is rewritten again. A file with a `KODO:` hook or any other edit is left to a human.
- `pnpm kodo:codemod-audit [--ref <ref>]` is read-only. It runs the codemod on `<ref>`'s files and compares them with the working tree: `match` means codemod-owned, `differs` lists the hunks that are not branding (hand edits, which stay hook-owned), `unsafe` needs a keep entry or a hand edit.
- Run `vp fmt` on the files `apply` changed; the codemod does not reflow lines.

## Known follow-ups outside the overlay

These are not covered by `kodo:apply`/`kodo:check`; each needs a deliberate change.

- `.github/workflows/release-desktop.yml` (around line 729) smoke-checks `squashfs-root/t3code`. With the Kodo executable name (`APP_PACKAGE_NAME`, `kodo-code`) that check fails. Workflows are not edited by the overlay.
- Release and nightly workflows are gated on `pingdotgg/t3code` and need the fork's own release secrets before they run on `boggedbrush/KodoCode`.
- The nightly and macOS Icon Composer icon sources still carry the upstream mark, and `pnpm icons:export` would regenerate upstream icons over the `kodo/assets` copies. Do not run it until those sources are replaced.
- `apps/desktop/resources/linux/app.kodocode.metainfo.xml` is a rename of upstream's `com.t3tools.t3code.metainfo.xml` at about 51% similarity, near git's rename threshold. If upstream edits the old file, expect a modify/delete conflict for a human.
- Telemetry is off until an operator supplies `KODO_POSTHOG_KEY` and `KODO_POSTHOG_HOST` at build time (or the `T3CODE_POSTHOG_*` variables at run time). The `identity-analytics` leak check fails if upstream's key or host return.

## What it does not do

- Push, force-push, open PRs, or delete branches (other than rolling back its own failed merge start).
- Run `vp i`. Reinstall yourself when the log says the lockfile or a `package.json` changed.
- Resolve conflicts it cannot call unambiguously, or judge whether a hook still means the right thing after upstream refactors around it.
- Rewrite regex or structural code changes: replacements are literal, JSON edits are by key path. Anything bigger is a hook.
- Update `docs/upstream-sync-log.md` beyond appending its own entry. Hand-written classification notes still belong there.

Verification commands run with the repo's own `node_modules/.bin` first on `PATH`, so a sync uses the pinned `vp`, not a global one. `sync` prints only entries that need attention; `apply` and `check` print every entry.

Brand strings in web, shared and client-runtime are rewritten at build time by `apps/web/vite/brandText.ts`, so the manifest has no source replacements for them. The leak checks cover what that plugin does not: desktop source, the web shell and manifest, and build identity. Allowlist entries whose `why` starts with `KNOWN LEAK` are real leaks nobody has fixed yet; delete the entry when you fix the string.
