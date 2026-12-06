// Pure logic for Kodo Swarm Board: mention parsing, handle slugifying, default plan synthesis,
// and timeline/graph projection for Overview, Board, Members, Hive, and Mentions views.
import type {
  KodoSwarmBoardPost,
  KodoSwarmMember,
  KodoSwarmMemberState,
  KodoSwarmPlan,
  KodoSwarmSnapshot,
} from "@t3tools/contracts";

const FENCED_CODE_RE = /```[\s\S]*?```/g;
const INLINE_CODE_RE = /`[^`]*`/g;
const MENTION_RE = /(^|[\s([{"'.,:;!?])@([a-z0-9][a-z0-9_-]{0,23}|ō)(?=$|[\s)\]}"'.,:;!?])/giu;

/** Extract unique lowercase `@handle` and `@all` mentions from a board post body, skipping code. */
export function parseKodoSwarmMentions(body: string): string[] {
  const stripped = body.replace(FENCED_CODE_RE, " ").replace(INLINE_CODE_RE, " ");
  const seen = new Set<string>();
  const result: string[] = [];
  for (const match of stripped.matchAll(MENTION_RE)) {
    const raw = match[2]?.toLowerCase();
    if (!raw || seen.has(raw)) continue;
    seen.add(raw);
    result.push(raw);
  }
  return result;
}

/** Deterministic, concise lowercase handle for a worker thread (e.g. `release-ci`, `verifier`, `code-1`). */
export function kodoSwarmHandleFor(
  title: string,
  mode: string,
  taken: ReadonlySet<string>,
): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 20);
  const base =
    cleaned.length > 0 && cleaned !== "all" && cleaned !== "lead" && cleaned !== "ō"
      ? cleaned
      : mode.toLowerCase().replace(/[^a-z0-9]+/g, "") || "worker";
  if (!taken.has(base)) return base;
  for (let i = 2; i < 100; i += 1) {
    const candidate = `${base.slice(0, 18)}-${i}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base.slice(0, 16)}-${taken.size + 1}`;
}

/** Synthesize a structured plan when the lead hasn't explicitly written one via `t3_swarm_plan_set`. */
export function synthesizeKodoSwarmPlan(input: {
  readonly title: string;
  readonly isOrchestrator: boolean;
  readonly members: ReadonlyArray<KodoSwarmMember>;
}): KodoSwarmPlan {
  const workers = input.members.filter((m) => m.role === "worker");
  const tasks: Record<string, string> = {};
  for (const worker of workers) {
    tasks[worker.handle] = worker.taskSummary ?? worker.displayName;
  }
  const threads = workers.map((worker, index) => ({
    id: `t-${index + 1}-${worker.handle}`,
    title: worker.displayName,
    goal: worker.taskSummary ?? `${worker.mode} worker`,
    tasks: [worker.handle],
  }));
  return {
    goal: {
      title: input.title,
      line:
        workers.length === 0
          ? input.isOrchestrator
            ? "Shō (将) coordinates work across projects."
            : "Sub-agents delegate and verify work in parallel."
          : `${workers.length} worker${workers.length === 1 ? "" : "s"} coordinated in this swarm.`,
    },
    tasks,
    threads,
  };
}

export type KodoSwarmThreadStatus = "done" | "working" | "needs-you" | "idle";

export interface KodoSwarmProjectedTask {
  readonly key: string;
  readonly label: string;
  readonly memberHandle: string | null;
  readonly state: KodoSwarmMemberState;
  readonly done: boolean;
}

export interface KodoSwarmProjectedThread {
  readonly id: string;
  readonly title: string;
  readonly goal: string;
  readonly status: KodoSwarmThreadStatus;
  readonly doneCount: number;
  readonly totalCount: number;
  readonly tasks: ReadonlyArray<KodoSwarmProjectedTask>;
  readonly memberHandles: ReadonlyArray<string>;
}

export interface KodoSwarmHiveMemberBadge {
  readonly handle: string;
  readonly emoji: string | null;
  readonly provider: string;
}

export interface KodoSwarmHiveHex {
  readonly id: string;
  readonly kind: "coordinator" | "thread";
  readonly title: string;
  readonly subtitle: string;
  readonly status: KodoSwarmThreadStatus;
  readonly memberHandles: ReadonlyArray<string>;
  readonly emoji: string | null;
  readonly memberBadges: ReadonlyArray<KodoSwarmHiveMemberBadge>;
  readonly cx: number;
  readonly cy: number;
  readonly activePulse: boolean;
}

export interface KodoSwarmMentionNode {
  readonly handle: string;
  readonly displayName: string;
  readonly role: "coordinator" | "worker";
  readonly emoji: string | null;
  readonly provider: string;
  readonly active: boolean;
  readonly postedWithNoMention: boolean;
  readonly x: number;
  readonly y: number;
}

export interface KodoSwarmMentionEdge {
  readonly from: string;
  readonly to: string;
  readonly count: number;
  readonly viaAll: boolean;
}

export interface KodoSwarmTimelineProjection {
  readonly atSeq: number;
  readonly maxSeq: number;
  readonly posts: ReadonlyArray<KodoSwarmBoardPost>;
  readonly activePost: KodoSwarmBoardPost | null;
  readonly durationLabel: string;
  readonly plan: KodoSwarmPlan;
  readonly doneCount: number;
  readonly totalCount: number;
  readonly threads: ReadonlyArray<KodoSwarmProjectedThread>;
  readonly hiveHexes: ReadonlyArray<KodoSwarmHiveHex>;
  readonly mentionNodes: ReadonlyArray<KodoSwarmMentionNode>;
  readonly mentionEdges: ReadonlyArray<KodoSwarmMentionEdge>;
  readonly allPostCount: number;
}

export function formatKodoSwarmDuration(startIso: string | null, endIso: string | null): string {
  if (!startIso || !endIso) return "0s";
  const ms = Math.max(0, Date.parse(endIso) - Date.parse(startIso));
  if (!Number.isFinite(ms)) return "0s";
  const totalSeconds = Math.round(ms / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) return `${minutes}m ${seconds}s`;
  const hours = Math.floor(minutes / 60);
  const remMinutes = minutes % 60;
  return `${hours}h ${remMinutes}m`;
}

/** Normalize an optional parent-selected emoji (single non-whitespace token <= 16 code units). */
export function normalizeKodoSwarmEmoji(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 16 || /\s/.test(trimmed)) return null;
  return trimmed;
}

const isDoneState = (state: KodoSwarmMemberState): boolean => state === "done";

/** Project Overview, Hive, and Mentions state at a given board sequence number `atSeq`. */
export function projectKodoSwarmTimeline(
  snapshot: KodoSwarmSnapshot,
  atSeq: number | null,
  options: { readonly hideInactive?: boolean; readonly expandAll?: boolean } = {},
): KodoSwarmTimelineProjection {
  const maxSeq = snapshot.posts.length > 0 ? snapshot.posts[snapshot.posts.length - 1]!.seq : 0;
  const clampedSeq = atSeq === null ? maxSeq : Math.max(0, Math.min(atSeq, maxSeq));
  const posts = snapshot.posts.filter((post) => post.seq <= clampedSeq);
  const activePost = posts.length > 0 ? posts[posts.length - 1]! : null;
  const plan =
    snapshot.plan ??
    synthesizeKodoSwarmPlan({
      title: snapshot.title,
      isOrchestrator: snapshot.isOrchestrator,
      members: snapshot.members,
    });

  const membersByHandle = new Map(snapshot.members.map((m) => [m.handle.toLowerCase(), m]));
  const planEmojiByHandle = new Map<string, string>();
  if (plan.memberEmojis) {
    for (const [handle, rawEmoji] of Object.entries(plan.memberEmojis)) {
      const normalized = normalizeKodoSwarmEmoji(rawEmoji);
      if (normalized) planEmojiByHandle.set(handle.toLowerCase(), normalized);
    }
  }
  const resolveMemberEmoji = (member: KodoSwarmMember | undefined, handle: string): string | null =>
    normalizeKodoSwarmEmoji(member?.emoji) ?? planEmojiByHandle.get(handle.toLowerCase()) ?? null;
  const resolveMemberProvider = (member: KodoSwarmMember | undefined): string =>
    member?.providerDriver ?? member?.provider ?? "default";
  const doneBySeq = new Set<string>();
  const activeAtSeq = new Set<string>();
  for (const post of posts) {
    const author = post.authorHandle.toLowerCase();
    activeAtSeq.add(author);
    for (const mention of post.mentions) {
      if (mention !== "all") activeAtSeq.add(mention.toLowerCase());
    }
    if (post.kind === "done" || /^\s*\[done\]/i.test(post.body)) {
      doneBySeq.add(author);
    }
  }

  const isLiveHead = clampedSeq >= maxSeq;

  const resolveTaskState = (key: string): KodoSwarmMemberState => {
    const member = membersByHandle.get(key.toLowerCase());
    if (isLiveHead && member) return member.state;
    if (doneBySeq.has(key.toLowerCase())) return "done";
    if (activeAtSeq.has(key.toLowerCase())) return "working";
    return member?.state ?? "waiting";
  };

  let doneCount = 0;
  let totalCount = 0;

  const threads: KodoSwarmProjectedThread[] = plan.threads.map((thread) => {
    const tasks: KodoSwarmProjectedTask[] = thread.tasks.map((key) => {
      const state = resolveTaskState(key);
      const done = isDoneState(state);
      return {
        key,
        label: plan.tasks[key] ?? membersByHandle.get(key.toLowerCase())?.displayName ?? key,
        memberHandle: membersByHandle.has(key.toLowerCase()) ? key : null,
        state,
        done,
      };
    });
    const threadDone = tasks.filter((t) => t.done).length;
    doneCount += threadDone;
    totalCount += tasks.length;
    const status: KodoSwarmThreadStatus =
      tasks.length > 0 && threadDone === tasks.length
        ? "done"
        : tasks.some((t) => t.state === "needs-you" || t.state === "quiet" || t.state === "failed")
          ? "needs-you"
          : tasks.some((t) => t.state === "working")
            ? "working"
            : "idle";
    return {
      id: thread.id,
      title: thread.title,
      goal: thread.goal,
      status,
      doneCount: threadDone,
      totalCount: tasks.length,
      tasks,
      memberHandles: tasks.map((t) => t.memberHandle).filter((h): h is string => h !== null),
    };
  });

  // Hive honeycomb geometry: center coordinator hex at (260, 175), surrounding ring at radius 142.
  const centerX = 260;
  const centerY = 175;
  const ringRadius = 142;
  const coordinator = snapshot.members.find((m) => m.role === "coordinator");
  const coordinatorStatus: KodoSwarmThreadStatus =
    totalCount > 0 && doneCount === totalCount
      ? "done"
      : snapshot.members.some((m) => m.state === "needs-you")
        ? "needs-you"
        : snapshot.live
          ? "working"
          : "idle";

  const activePostMentions = new Set(activePost?.mentions.map((m) => m.toLowerCase()) ?? []);
  const activePostAuthor = activePost?.authorHandle.toLowerCase() ?? null;

  const coordinatorEmoji = coordinator ? resolveMemberEmoji(coordinator, coordinator.handle) : null;
  const hiveHexes: KodoSwarmHiveHex[] = [
    {
      id: "coordinator",
      kind: "coordinator",
      title: coordinator?.displayName ?? (snapshot.isOrchestrator ? "Shō (将)" : "Lead"),
      subtitle:
        totalCount > 0 ? `${doneCount} of ${totalCount} done` : snapshot.live ? "Live" : "Idle",
      status: coordinatorStatus,
      memberHandles: coordinator ? [coordinator.handle] : [],
      emoji: coordinatorEmoji,
      memberBadges: coordinator
        ? [
            {
              handle: coordinator.handle,
              emoji: coordinatorEmoji,
              provider: resolveMemberProvider(coordinator),
            },
          ]
        : [],
      cx: centerX,
      cy: centerY,
      activePulse:
        activePostAuthor !== null &&
        coordinator !== undefined &&
        (activePostAuthor === coordinator.handle.toLowerCase() ||
          activePostMentions.has(coordinator.handle.toLowerCase())),
    },
  ];

  // Classic honeycomb 6-neighbor angles (top-left, top-right, bottom-right, bottom-left, top, bottom)
  const hexAngles = [-150, -30, 30, 150, -90, 90];
  threads.forEach((thread, idx) => {
    const planThread = plan.threads[idx];
    const angleDeg =
      idx < hexAngles.length ? hexAngles[idx]! : -90 + (360 / Math.max(1, threads.length)) * idx;
    const rad = (angleDeg * Math.PI) / 180;
    const radius = idx < 6 ? ringRadius : ringRadius * 1.85;
    const activePulse = thread.memberHandles.some(
      (h) => h.toLowerCase() === activePostAuthor || activePostMentions.has(h.toLowerCase()),
    );
    const memberBadges: KodoSwarmHiveMemberBadge[] = thread.memberHandles.map((handle) => {
      const member = membersByHandle.get(handle.toLowerCase());
      return {
        handle,
        emoji: resolveMemberEmoji(member, handle),
        provider: resolveMemberProvider(member),
      };
    });
    hiveHexes.push({
      id: thread.id,
      kind: "thread",
      title: thread.title,
      subtitle: `${thread.doneCount}/${thread.totalCount}`,
      status: thread.status,
      memberHandles: thread.memberHandles,
      emoji: normalizeKodoSwarmEmoji(planThread?.emoji),
      memberBadges,
      cx: Math.round(centerX + Math.cos(rad) * radius),
      cy: Math.round(centerY + Math.sin(rad) * radius),
      activePulse,
    });
  });

  // Mentions directed graph
  const edgeCounts = new Map<
    string,
    { from: string; to: string; count: number; viaAll: boolean }
  >();
  const noMentionAuthors = new Set<string>();
  let allPostCount = 0;

  const allHandleSet = new Set(snapshot.members.map((m) => m.handle.toLowerCase()));
  for (const h of activeAtSeq) {
    allHandleSet.add(h);
  }
  const allHandles = [...allHandleSet];
  for (const post of posts) {
    const from = post.authorHandle.toLowerCase();
    if (post.mentions.length === 0) {
      noMentionAuthors.add(from);
      continue;
    }
    const hasAll = post.mentions.some((m) => m.toLowerCase() === "all");
    if (hasAll) allPostCount += 1;
    const targets = new Set<string>();
    for (const mention of post.mentions) {
      const m = mention.toLowerCase();
      if (m === "all") {
        if (options.expandAll) {
          for (const h of allHandles) {
            if (h !== from) targets.add(h);
          }
        }
      } else if (m !== from) {
        targets.add(m);
      }
    }
    for (const to of targets) {
      const key = `${from}->${to}`;
      const existing = edgeCounts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        edgeCounts.set(key, { from, to, count: 1, viaAll: hasAll && !post.mentions.includes(to) });
      }
    }
  }

  const visibleMembers = snapshot.members.filter((member) => {
    if (!options.hideInactive) return true;
    const h = member.handle.toLowerCase();
    return activeAtSeq.has(h) || member.role === "coordinator";
  });

  const workersOnly: Array<{
    readonly handle: string;
    readonly displayName: string;
    readonly retired: boolean;
  }> = visibleMembers
    .filter((m) => m.role === "worker")
    .map((m) => ({ handle: m.handle, displayName: m.displayName, retired: m.retired }));
  const knownHandles = new Set(visibleMembers.map((m) => m.handle.toLowerCase()));
  for (const h of activeAtSeq) {
    if (!knownHandles.has(h) && h !== coordinator?.handle.toLowerCase()) {
      workersOnly.push({ handle: h, displayName: h, retired: true });
      knownHandles.add(h);
    }
  }
  const mentionNodes: KodoSwarmMentionNode[] = [];
  if (coordinator && visibleMembers.includes(coordinator)) {
    mentionNodes.push({
      handle: coordinator.handle,
      displayName: coordinator.displayName,
      role: "coordinator",
      emoji: coordinatorEmoji,
      provider: resolveMemberProvider(coordinator),
      active: activeAtSeq.has(coordinator.handle.toLowerCase()) || !coordinator.retired,
      postedWithNoMention: noMentionAuthors.has(coordinator.handle.toLowerCase()),
      x: 260,
      y: 44,
    });
  }
  workersOnly.forEach((worker, idx) => {
    const count = workersOnly.length;
    const angle = Math.PI * (0.15 + (0.7 * idx) / Math.max(1, count - 1));
    const rx = 185;
    const ry = 105;
    const x = count === 1 ? 260 : Math.round(260 - Math.cos(angle) * rx);
    const y = count === 1 ? 190 : Math.round(115 + Math.sin(angle) * ry);
    const member = membersByHandle.get(worker.handle.toLowerCase());
    mentionNodes.push({
      handle: worker.handle,
      displayName: worker.displayName,
      role: "worker",
      emoji: resolveMemberEmoji(member, worker.handle),
      provider: resolveMemberProvider(member),
      active: activeAtSeq.has(worker.handle.toLowerCase()) || !worker.retired,
      postedWithNoMention: noMentionAuthors.has(worker.handle.toLowerCase()),
      x,
      y,
    });
  });

  const visibleHandleSet = new Set(mentionNodes.map((n) => n.handle.toLowerCase()));
  const mentionEdges = [...edgeCounts.values()].filter(
    (edge) => visibleHandleSet.has(edge.from) && visibleHandleSet.has(edge.to),
  );

  const firstTime = posts[0]?.createdAt ?? null;
  const lastTime = posts[posts.length - 1]?.createdAt ?? null;

  return {
    atSeq: clampedSeq,
    maxSeq,
    posts,
    activePost,
    durationLabel: formatKodoSwarmDuration(firstTime, lastTime),
    plan,
    doneCount,
    totalCount,
    threads,
    hiveHexes,
    mentionNodes,
    mentionEdges,
    allPostCount,
  };
}
