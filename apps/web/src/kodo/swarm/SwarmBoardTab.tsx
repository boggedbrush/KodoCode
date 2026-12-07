// Board tab for Swarm: searchable, filterable append-only message board + user composer.
import type { KodoSwarmBoardPost, KodoSwarmPostKind, KodoSwarmSnapshot } from "@t3tools/contracts";
import { FilterIcon, SearchIcon, SendIcon } from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";
import { SwarmMemberAvatar } from "./SwarmIcons";
import { msg, useGT, useMessages } from "gt-react";

const formatShortTime = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

const KIND_FILTERS: ReadonlyArray<{
  readonly value: "all" | KodoSwarmPostKind;
  readonly label: string;
}> = [
  { value: "all", label: msg("All") },
  { value: "brief", label: msg("Briefs") },
  { value: "done", label: msg("Done") },
  { value: "blocked", label: msg("Blocked") },
  { value: "post", label: msg("Posts") },
];

export function SwarmBoardTab(props: {
  readonly snapshot: KodoSwarmSnapshot;
  readonly initialMemberFilter?: string | null;
  readonly posting: boolean;
  readonly onPostMessage: (body: string) => Promise<void>;
}) {
  const gt = useGT();
  const resolve = useMessages();
  const { snapshot } = props;
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(Boolean(props.initialMemberFilter));
  const [memberFilter, setMemberFilter] = useState<string>(props.initialMemberFilter ?? "all");
  const [kindFilter, setKindFilter] = useState<"all" | KodoSwarmPostKind>("all");
  const [draft, setDraft] = useState("");

  const membersByHandle = new Map(snapshot.members.map((m) => [m.handle.toLowerCase(), m]));

  const q = query.trim().toLowerCase();
  const filteredPosts = snapshot.posts.filter((post) => {
    if (kindFilter !== "all" && post.kind !== kindFilter) return false;
    if (memberFilter !== "all") {
      const target = memberFilter.toLowerCase();
      const matchesAuthor = post.authorHandle.toLowerCase() === target;
      const matchesMention = post.mentions.some((m) => m.toLowerCase() === target);
      if (!matchesAuthor && !matchesMention) return false;
    }
    if (q.length > 0) {
      const hay =
        `${post.authorHandle} ${post.mentions.join(" ")} ${post.body} #${post.seq}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || props.posting) return;
    setDraft("");
    await props.onPostMessage(trimmed);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col" data-kodo-swarm-tab="board">
      {/* Search + filter bar */}
      <div className="flex flex-col gap-2 border-b border-border/60 p-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={gt`Search`}
              aria-label={gt`Search board posts`}
              className="h-8 w-full rounded-lg border border-border/70 bg-muted/40 pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-label={gt`Toggle board filters`}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground",
              showFilters && "bg-accent text-foreground",
            )}
          >
            <FilterIcon className="size-3.5" />
          </button>
        </div>

        {showFilters && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {KIND_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setKindFilter(f.value)}
                className={cn(
                  "rounded-md border px-2 py-0.5 text-2xs transition-colors",
                  kindFilter === f.value
                    ? "border-foreground/30 bg-accent font-medium text-foreground"
                    : "border-border/60 text-muted-foreground hover:text-foreground",
                )}
              >
                {resolve(f.label)}
              </button>
            ))}
            <select
              aria-label={gt`Filter by member`}
              value={memberFilter}
              onChange={(e) => setMemberFilter(e.target.value)}
              className="ml-auto h-6 rounded-md border border-border/60 bg-background px-1.5 text-2xs text-foreground"
            >
              <option value="all">{gt`All members`}</option>
              {snapshot.members.map((m) => (
                <option key={m.handle} value={m.handle}>
                  @{m.handle}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Chronological feed */}
      <div className="flex-1 overflow-y-auto p-3">
        {filteredPosts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 p-4 text-center text-xs text-muted-foreground">
            {snapshot.posts.length === 0
              ? gt`No board posts yet. Post below or let agents coordinate with ${{ tool: "t3_swarm_board_post" }}.`
              : gt`No posts match the current search or filter.`}
          </div>
        ) : (
          <ol className="flex flex-col gap-3">
            {filteredPosts.map((post: KodoSwarmBoardPost) => {
              const member = membersByHandle.get(post.authorHandle.toLowerCase());
              return (
                <li
                  key={post.seq}
                  id={`swarm-post-${post.seq}`}
                  className="flex items-start gap-2.5 rounded-lg p-2 transition-colors hover:bg-accent/20"
                >
                  <SwarmMemberAvatar
                    handle={post.authorHandle}
                    role={member?.role ?? "worker"}
                    emoji={member?.emoji}
                    provider={member?.providerDriver ?? member?.provider}
                    retired={member?.retired ?? false}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <div className="flex min-w-0 flex-wrap items-center gap-1">
                        <span className="font-semibold text-foreground">@{post.authorHandle}</span>
                        {post.mentions.length > 0 && (
                          <>
                            <span className="text-muted-foreground">→</span>
                            <span className="truncate text-muted-foreground">
                              {post.mentions.map((m) => `@${m}`).join(" ")}
                            </span>
                          </>
                        )}
                      </div>
                      <span className="shrink-0 text-2xs tabular-nums text-muted-foreground">
                        #{post.seq} · {formatShortTime(post.createdAt)}
                      </span>
                    </div>
                    <div className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-foreground/90">
                      {post.body}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {/* Bottom user board composer */}
      <form onSubmit={(e) => void handleSubmit(e)} className="border-t border-border/60 p-3">
        <div className="mb-1.5 flex flex-wrap gap-1">
          {snapshot.members.slice(0, 6).map((m) => (
            <button
              key={m.handle}
              type="button"
              onClick={() =>
                setDraft(
                  (prev) => `${prev}${prev.endsWith(" ") || prev === "" ? "" : " "}@${m.handle} `,
                )
              }
              className="rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 text-2xs text-muted-foreground hover:text-foreground"
            >
              @{m.handle}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              setDraft((prev) => `${prev}${prev.endsWith(" ") || prev === "" ? "" : " "}@all `)
            }
            className="rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 text-3xs text-muted-foreground hover:text-foreground"
          >
            @all
          </button>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={gt`Post to the swarm board…`}
            className="h-8 flex-1 rounded-lg border border-border/70 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
          />
          <button
            type="submit"
            disabled={props.posting || draft.trim().length === 0}
            aria-label={gt`Send board post`}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border/70 bg-accent px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent/80 disabled:opacity-50"
          >
            <SendIcon className="size-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
