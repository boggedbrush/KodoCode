// Members tab for Swarm: active lead + workers and collapsible RETIRED roster.
import type { KodoSwarmMember, KodoSwarmSnapshot, ThreadId } from "@t3tools/contracts";
import { ChevronDownIcon, ChevronUpIcon, SearchIcon } from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";
import { SwarmMemberAvatar } from "./SwarmIcons";
import { T, Var, useGT } from "gt-react";

function MemberRow(props: {
  readonly member: KodoSwarmMember;
  readonly onOpenThread: (threadId: ThreadId) => void;
}) {
  const { member } = props;
  return (
    <button
      type="button"
      onClick={() => props.onOpenThread(member.threadId)}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-accent/35",
        member.retired && "opacity-70 hover:opacity-100",
      )}
    >
      <SwarmMemberAvatar
        handle={member.handle}
        role={member.role}
        emoji={member.emoji}
        provider={member.providerDriver ?? member.provider}
        retired={member.retired}
        size="md"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-xs font-semibold text-foreground">@{member.handle}</span>
            <span className="truncate text-xs text-muted-foreground">
              {member.taskSummary ?? member.displayName}
            </span>
          </div>
          <span className="shrink-0 font-mono text-2xs text-muted-foreground">
            {member.model}
            {member.lastPostSeq !== null ? ` · #${member.lastPostSeq}` : ""}
          </span>
        </div>
        {member.lastPostPreview && (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{member.lastPostPreview}</p>
        )}
      </div>
    </button>
  );
}

export function SwarmMembersTab(props: {
  readonly snapshot: KodoSwarmSnapshot;
  readonly onOpenThread: (threadId: ThreadId) => void;
}) {
  const gt = useGT();
  const [query, setQuery] = useState("");
  const [retiredOpen, setRetiredOpen] = useState(true);

  const q = query.trim().toLowerCase();
  const matches = props.snapshot.members.filter((m) => {
    if (!q) return true;
    return `${m.handle} ${m.displayName} ${m.model} ${m.taskSummary ?? ""}`
      .toLowerCase()
      .includes(q);
  });
  const activeMembers = matches.filter((m) => !m.retired);
  const retiredMembers = matches.filter((m) => m.retired);

  return (
    <div className="flex flex-col gap-3 p-4" data-kodo-swarm-tab="members">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={gt`Search members`}
          aria-label={gt`Search swarm members`}
          className="h-8 w-full rounded-lg border border-border/70 bg-muted/40 pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-1">
        {activeMembers.map((member) => (
          <MemberRow key={member.threadId} member={member} onOpenThread={props.onOpenThread} />
        ))}
      </div>

      {retiredMembers.length > 0 && (
        <div className="mt-2 border-t border-border/60 pt-3">
          <button
            type="button"
            onClick={() => setRetiredOpen((v) => !v)}
            className="flex w-full items-center justify-between px-1 pb-2 text-2xs font-semibold tracking-wider text-muted-foreground uppercase hover:text-foreground"
          >
            <span>
              <T>
                RETIRED <Var>{retiredMembers.length}</Var>
              </T>
            </span>
            {retiredOpen ? (
              <ChevronUpIcon className="size-3.5" />
            ) : (
              <ChevronDownIcon className="size-3.5" />
            )}
          </button>
          {retiredOpen && (
            <div className="flex flex-col gap-1">
              {retiredMembers.map((member) => (
                <MemberRow
                  key={member.threadId}
                  member={member}
                  onOpenThread={props.onOpenThread}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
