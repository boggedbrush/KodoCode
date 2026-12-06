import {
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronsDownUpIcon,
  Columns2Icon,
  FolderTreeIcon,
  PlusIcon,
  RefreshCwIcon,
  WrapTextIcon,
} from "lucide-react";
import { useState } from "react";

import { DiffPanelShell } from "~/components/DiffPanelShell";
import { DiffStatLabel } from "~/components/chat/DiffStatLabel";
import { Button } from "~/components/ui/button";

import { KodoSurfaceFrame } from "./KodoSurfaceFrame";

const DIFF_SETS = [
  {
    branch: "feat/billing-idempotency",
    base: "origin/main",
    additions: 22,
    deletions: 4,
    files: [
      {
        status: "M" as const,
        path: "src/billing/idempotency.ts",
        additions: 14,
        deletions: 3,
        lines: [
          { ln: 41, kind: "ctx", text: "export async function chargeOnce(key: string) {" },
          { ln: 42, kind: "del", text: "-  return await gateway.charge(key);" },
          { ln: 42, kind: "add", text: "+  const existing = await ledger.get(key);" },
          { ln: 43, kind: "add", text: "+  if (existing) return existing.receipt;" },
          {
            ln: 44,
            kind: "add",
            text: "+  return await ledger.lock(key, () => gateway.charge(key));",
          },
          { ln: 45, kind: "ctx", text: "}" },
        ],
      },
      {
        status: "+" as const,
        path: "src/billing/idempotency.test.ts",
        additions: 8,
        deletions: 1,
        lines: [
          {
            ln: 1,
            kind: "add",
            text: "+it('replays cached receipt on duplicate webhook', async () => {",
          },
          {
            ln: 2,
            kind: "add",
            text: "+  const [a, b] = await Promise.all([chargeOnce('k1'), chargeOnce('k1')]);",
          },
          { ln: 3, kind: "add", text: "+  expect(a).toEqual(b);" },
          { ln: 4, kind: "add", text: "+});" },
        ],
      },
    ],
  },
  {
    branch: "fix/oauth-pkce",
    base: "origin/main",
    additions: 9,
    deletions: 2,
    files: [
      {
        status: "M" as const,
        path: "src/auth/pkce.ts",
        additions: 9,
        deletions: 2,
        lines: [
          {
            ln: 18,
            kind: "ctx",
            text: "export function verifyChallenge(verifier: string, expected: string) {",
          },
          { ln: 19, kind: "del", text: "-  return sha256(verifier) === expected;" },
          { ln: 19, kind: "add", text: "+  const digest = base64Url(sha256(verifier));" },
          { ln: 20, kind: "add", text: "+  return timingSafeEqual(digest, expected);" },
          { ln: 21, kind: "ctx", text: "}" },
        ],
      },
    ],
  },
] as const;

export function GitWorktreeSurface() {
  const [selected, setSelected] = useState(0);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const diffSet = DIFF_SETS[selected] ?? DIFF_SETS[0];

  function toggleFile(path: string) {
    setCollapsed((prev) => ({ ...prev, [path]: !prev[path] }));
  }

  return (
    <KodoSurfaceFrame className="rounded-2xl overflow-hidden border border-white/12 shadow-[0_24px_70px_rgba(0,0,0,0.5)]">
      <div className="bg-background text-foreground flex flex-col min-w-0 text-left">
        {/* Real 47px Dock Tab Bar: [Diff] [Swarm] [+] */}
        <div
          className="flex h-[var(--workspace-topbar-height,47px)] shrink-0 items-center justify-between gap-2 px-3"
          style={{
            background: "var(--toolbar-background)",
            boxShadow: "0 1px 0 var(--toolbar-border)",
          }}
        >
          <div className="flex items-center gap-1 min-w-0">
            <span className="inline-flex h-7 items-center rounded-md bg-accent px-2.5 text-xs font-medium text-foreground">
              Diff
            </span>
            <span className="inline-flex h-7 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground">
              Swarm
            </span>
            <Button size="icon-xs" variant="ghost-muted" aria-label="New panel tab">
              <PlusIcon className="size-3.5" />
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setSelected((idx) => (idx + 1) % DIFF_SETS.length)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-2xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer truncate max-w-[180px]"
          >
            <span className="truncate">{diffSet.branch}</span>
            <ChevronDownIcon className="size-3 shrink-0" />
          </button>
        </div>

        {/* Real DiffPanelShell Toolbar + Collapsible Multi-File Accordion */}
        <DiffPanelShell
          mode="embedded"
          header={
            <div className="flex w-full items-center justify-between gap-2 px-2 text-xs min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1 font-medium text-foreground shrink-0">
                  Changes
                  <ChevronDownIcon className="size-3 text-muted-foreground" />
                </span>
                <span className="text-muted-foreground truncate hidden sm:inline">
                  vs {diffSet.base}
                </span>
                <DiffStatLabel
                  additions={diffSet.additions}
                  deletions={diffSet.deletions}
                  layout="inline"
                  className="text-xs shrink-0"
                />
              </div>
              <div className="flex items-center gap-0.5 shrink-0 text-muted-foreground">
                <Button size="icon-xs" variant="ghost-muted" aria-label="Refresh diff">
                  <RefreshCwIcon className="size-3" />
                </Button>
                <Button
                  size="icon-xs"
                  variant="ghost-muted"
                  aria-label="Toggle all files"
                  onClick={() => {
                    const anyOpen = diffSet.files.some((f) => !collapsed[f.path]);
                    const next: Record<string, boolean> = {};
                    for (const f of diffSet.files) next[f.path] = anyOpen;
                    setCollapsed(next);
                  }}
                >
                  <ChevronsDownUpIcon className="size-3" />
                </Button>
                <Button
                  size="icon-xs"
                  variant="ghost-muted"
                  aria-label="Split diff view"
                  className="hidden sm:inline-flex"
                >
                  <Columns2Icon className="size-3" />
                </Button>
                <Button
                  size="icon-xs"
                  variant="ghost-muted"
                  aria-label="Wrap lines"
                  className="hidden sm:inline-flex"
                >
                  <WrapTextIcon className="size-3" />
                </Button>
                <Button
                  size="icon-xs"
                  variant="ghost-muted"
                  aria-label="Toggle file tree"
                  className="hidden sm:inline-flex"
                >
                  <FolderTreeIcon className="size-3" />
                </Button>
              </div>
            </div>
          }
        >
          <div className="flex flex-col divide-y divide-border/60 min-w-0">
            {diffSet.files.map((file) => {
              const isCollapsed = Boolean(collapsed[file.path]);
              return (
                <div key={file.path} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleFile(file.path)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-accent/40 transition-colors cursor-pointer min-w-0"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {isCollapsed ? (
                        <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground" />
                      ) : (
                        <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <span
                        className={`inline-flex size-4 shrink-0 items-center justify-center rounded-full text-3xs font-semibold ${
                          file.status === "+"
                            ? "bg-success/20 text-success"
                            : "bg-info/20 text-info"
                        }`}
                      >
                        {file.status}
                      </span>
                      <span className="font-mono text-xs text-foreground truncate">
                        {file.path}
                      </span>
                    </span>
                    <DiffStatLabel
                      additions={file.additions}
                      deletions={file.deletions}
                      layout="inline"
                      className="text-xs shrink-0"
                    />
                  </button>

                  {!isCollapsed && (
                    <div className="bg-card/60 border-t border-border/40 py-1 font-mono text-2xs overflow-x-auto">
                      {file.lines.map((line) => (
                        <div
                          key={`${file.path}-${line.ln}-${line.kind}-${line.text}`}
                          className={`flex gap-3 px-3 py-0.5 whitespace-pre ${
                            line.kind === "add"
                              ? "bg-diff-addition/15 text-diff-addition-foreground"
                              : line.kind === "del"
                                ? "bg-diff-deletion/15 text-diff-deletion-foreground"
                                : "text-foreground/85"
                          }`}
                        >
                          <span className="w-5 shrink-0 select-none text-muted-foreground text-right tabular-nums">
                            {line.ln}
                          </span>
                          <span>{line.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </DiffPanelShell>
      </div>
    </KodoSurfaceFrame>
  );
}
