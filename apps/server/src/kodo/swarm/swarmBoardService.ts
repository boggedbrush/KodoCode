// Kodo Swarm Board service: builds live snapshots (Overview, Board, Members, Graph),
// persists board posts and plans, and resolves worker threads to their parent lead / Shō (将).
import {
  isKodoOrchestratorThreadId,
  KodoSwarmError,
  type KodoSwarmBoardPost,
  type KodoSwarmMember,
  type KodoSwarmMemberState,
  type KodoSwarmPlan,
  type KodoSwarmPostKind,
  type KodoSwarmSnapshot,
  type ThreadId,
} from "@t3tools/contracts";
import {
  kodoSwarmHandleFor,
  normalizeKodoSwarmEmoji,
  parseKodoSwarmMentions,
  synthesizeKodoSwarmPlan,
} from "@t3tools/shared/kodoSwarmBoard";
import { kodoThreadOwnModel } from "@t3tools/shared/kodoModeModel";
import * as Context from "effect/Context";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as SqlClient from "effect/sql/SqlClient";

import * as ThreadManagementService from "../../orchestration-v2/ThreadManagementService.ts";
import { ServerSettingsService } from "../../serverSettings.ts";
import {
  appendSwarmBoardPost,
  ensureKodoSwarmBoardTables,
  getSwarmBoardPlan,
  listSwarmBoardPosts,
  setSwarmBoardPlan,
} from "./swarmBoardStore.ts";

const toIsoString = (value: unknown, fallback: string): string => {
  if (DateTime.isDateTime(value)) return DateTime.formatIso(value);
  if (typeof value === "string" && value.length > 0) return value;
  if (typeof value === "number" && Number.isFinite(value)) {
    return DateTime.formatIso(DateTime.makeUnsafe(value));
  }
  return fallback;
};

const toOptionalIsoString = (value: unknown): string | null => {
  if (value == null) return null;
  if (DateTime.isDateTime(value)) return DateTime.formatIso(value);
  if (typeof value === "string" && value.length > 0) return value;
  if (typeof value === "number" && Number.isFinite(value)) {
    return DateTime.formatIso(DateTime.makeUnsafe(value));
  }
  return null;
};

export interface KodoSwarmBoardShape {
  readonly getSnapshot: (threadId: ThreadId) => Effect.Effect<KodoSwarmSnapshot, KodoSwarmError>;
  readonly postMessage: (input: {
    readonly threadId: ThreadId;
    readonly body: string;
    readonly kind?: KodoSwarmPostKind | undefined;
    readonly authorHandle?: string | undefined;
    readonly authorThreadId?: ThreadId | null | undefined;
  }) => Effect.Effect<KodoSwarmBoardPost, KodoSwarmError>;
  readonly readBoard: (input: {
    readonly threadId: ThreadId;
    readonly since?: number | undefined;
    readonly limit?: number | undefined;
  }) => Effect.Effect<ReadonlyArray<KodoSwarmBoardPost>, KodoSwarmError>;
  readonly setPlan: (input: {
    readonly threadId: ThreadId;
    readonly plan: KodoSwarmPlan;
  }) => Effect.Effect<KodoSwarmPlan, KodoSwarmError>;
}

export class KodoSwarmBoard extends Context.Service<KodoSwarmBoard, KodoSwarmBoardShape>()(
  "t3/kodo/swarm/swarmBoardService/KodoSwarmBoard",
) {}

const TERMINAL_STATUSES = new Set(["completed", "failed", "cancelled", "interrupted"]);
const ACTIVE_STATUSES = new Set(["starting", "running", "stopping"]);

const toMemberState = (shell: {
  readonly status: string;
  readonly pendingRuntimeRequest?: unknown;
  readonly kodoQuiet?: { readonly since: string } | null | undefined;
}): { readonly state: KodoSwarmMemberState; readonly retired: boolean } => {
  if (shell.pendingRuntimeRequest != null) {
    return { state: "needs-you", retired: false };
  }
  if (shell.kodoQuiet != null && ACTIVE_STATUSES.has(shell.status)) {
    return { state: "quiet", retired: false };
  }
  if (ACTIVE_STATUSES.has(shell.status)) {
    return { state: "working", retired: false };
  }
  if (shell.status === "completed") {
    return { state: "done", retired: true };
  }
  if (shell.status === "failed") {
    return { state: "failed", retired: true };
  }
  if (shell.status === "cancelled" || shell.status === "interrupted") {
    return { state: "stopped", retired: true };
  }
  return { state: "waiting", retired: false };
};

const toSwarmError = (reason: string) => (cause: unknown) => new KodoSwarmError({ reason, cause });

export const layer = Layer.effect(
  KodoSwarmBoard,
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    const threads = yield* ThreadManagementService.ThreadManagementService;
    const serverSettingsOption = yield* Effect.serviceOption(ServerSettingsService);

    yield* ensureKodoSwarmBoardTables().pipe(
      Effect.provideService(SqlClient.SqlClient, sql),
      Effect.catch((error) => Effect.logWarning("Could not initialize Swarm Board tables", error)),
    );

    const resolveLeadThreadId = Effect.fn("KodoSwarmBoard.resolveLeadThreadId")(function* (
      threadId: ThreadId,
    ) {
      const shell = yield* threads
        .getThreadShell(threadId)
        .pipe(Effect.mapError(toSwarmError("Could not read thread.")));
      if (shell === null) {
        return yield* new KodoSwarmError({ reason: `Thread ${threadId} was not found.` });
      }
      if (
        shell.lineage?.relationshipToParent === "subagent" &&
        shell.lineage.parentThreadId !== null
      ) {
        return shell.lineage.parentThreadId;
      }
      return shell.id;
    });

    const getSnapshot = Effect.fn("KodoSwarmBoard.getSnapshot")(function* (threadId: ThreadId) {
      const leadThreadId = yield* resolveLeadThreadId(threadId);
      const leadShell = yield* threads
        .getThreadShell(leadThreadId)
        .pipe(Effect.mapError(toSwarmError("Could not read lead thread.")));
      if (leadShell === null) {
        return yield* new KodoSwarmError({ reason: `Lead thread ${leadThreadId} was not found.` });
      }

      const isOrchestrator =
        leadShell.kodoLead?.kind === "swarm" || isKodoOrchestratorThreadId(leadShell.id);
      const leadHandle = isOrchestrator ? "shō" : "lead";
      const leadDisplayName = isOrchestrator ? "Shō (将)" : leadShell.title;

      const childIds = yield* threads
        .listAppOwnedChildThreadIds(leadThreadId)
        .pipe(Effect.mapError(toSwarmError("Could not list worker threads.")));

      const posts = yield* listSwarmBoardPosts(leadThreadId, { limit: 500 }).pipe(
        Effect.provideService(SqlClient.SqlClient, sql),
        Effect.mapError(toSwarmError("Could not read swarm board.")),
      );
      const storedPlan = yield* getSwarmBoardPlan(leadThreadId).pipe(
        Effect.provideService(SqlClient.SqlClient, sql),
        Effect.mapError(toSwarmError("Could not read swarm plan.")),
      );
      const providerInstances = Option.isSome(serverSettingsOption)
        ? yield* serverSettingsOption.value.getSettings.pipe(
            Effect.map((settings) => settings.providerInstances),
            Effect.orElseSucceed(() => ({}) as Record<string, { readonly driver: string }>),
          )
        : ({} as Record<string, { readonly driver: string }>);
      const resolveDriver = (instanceId: string | null | undefined): string => {
        if (!instanceId) return "default";
        const configured = (providerInstances as Record<string, { readonly driver?: string }>)[
          instanceId
        ];
        return configured?.driver ?? instanceId;
      };
      const emojiByHandle = new Map<string, string>();
      if (storedPlan?.memberEmojis) {
        for (const [handle, rawEmoji] of Object.entries(storedPlan.memberEmojis)) {
          const normalized = normalizeKodoSwarmEmoji(rawEmoji);
          if (normalized) emojiByHandle.set(handle.toLowerCase(), normalized);
        }
      }

      const lastPostByHandle = new Map<string, KodoSwarmBoardPost>();
      for (const post of posts) {
        lastPostByHandle.set(post.authorHandle.toLowerCase(), post);
      }

      const nowIso = DateTime.formatIso(yield* DateTime.now);
      const taken = new Set<string>([leadHandle]);
      const leadStatus = toMemberState(leadShell);
      const leadModel = kodoThreadOwnModel(leadShell);
      const leadLastPost = lastPostByHandle.get(leadHandle);

      const members: KodoSwarmMember[] = [
        {
          handle: leadHandle,
          displayName: leadDisplayName,
          role: "coordinator",
          threadId: leadShell.id,
          projectId: leadShell.projectId ?? null,
          mode: leadShell.interactionMode ?? "code",
          model: leadModel.model || "default",
          provider: leadModel.instanceId ?? "default",
          providerDriver: resolveDriver(leadModel.instanceId),
          emoji: emojiByHandle.get(leadHandle.toLowerCase()) ?? null,
          state: leadStatus.state,
          retired: false,
          taskSummary: isOrchestrator
            ? "Shō (将) · Cross-project orchestrator"
            : "Lead · Sub-agents",
          lastPostSeq: leadLastPost?.seq ?? null,
          lastPostPreview: leadLastPost ? leadLastPost.body.slice(0, 140) : null,
          lastPostAt: leadLastPost?.createdAt ?? null,
          startedAt: toIsoString(leadShell.createdAt, nowIso),
          finishedAt: null,
          quietSince: toOptionalIsoString(leadShell.kodoQuiet?.since),
          hasPendingApproval: leadShell.pendingRuntimeRequest !== null,
        },
      ];

      for (const childId of childIds) {
        const child = yield* threads
          .getThreadShell(childId)
          .pipe(Effect.mapError(toSwarmError("Could not read worker thread.")));
        if (child === null || child.deletedAt !== null) continue;
        const handle = kodoSwarmHandleFor(child.title, child.interactionMode, taken);
        taken.add(handle);
        const childStatus = toMemberState(child);
        const childModel = kodoThreadOwnModel(child);
        const lastPost = lastPostByHandle.get(handle);
        members.push({
          handle,
          displayName: child.title,
          role: "worker",
          threadId: child.id,
          projectId: child.projectId ?? null,
          mode: child.interactionMode ?? "code",
          model: childModel.model || "default",
          provider: childModel.instanceId ?? "default",
          providerDriver: resolveDriver(childModel.instanceId),
          emoji: emojiByHandle.get(handle.toLowerCase()) ?? null,
          state: childStatus.state,
          retired: childStatus.retired,
          taskSummary: child.title,
          lastPostSeq: lastPost?.seq ?? null,
          lastPostPreview: lastPost ? lastPost.body.slice(0, 140) : null,
          lastPostAt: lastPost?.createdAt ?? null,
          startedAt: toIsoString(child.createdAt, nowIso),
          finishedAt: TERMINAL_STATUSES.has(child.status)
            ? toIsoString(child.updatedAt, nowIso)
            : null,
          quietSince: toOptionalIsoString(child.kodoQuiet?.since),
          hasPendingApproval: child.pendingRuntimeRequest !== null,
        });
      }

      const plan =
        storedPlan ??
        synthesizeKodoSwarmPlan({
          title: leadDisplayName,
          isOrchestrator,
          members,
        });

      const live = members.some((m) => m.state === "working" || m.state === "quiet");

      // If no explicit board posts exist yet, synthesize lifecycle posts from delegated workers
      // so Board and Graph work out of the box for every provider.
      const effectivePosts: KodoSwarmBoardPost[] =
        posts.length > 0
          ? [...posts]
          : members
              .filter((m) => m.role === "worker")
              .flatMap((worker, idx) => {
                const baseSeq = idx * 2 + 1;
                const list: KodoSwarmBoardPost[] = [
                  {
                    seq: baseSeq,
                    leadThreadId,
                    authorHandle: leadHandle,
                    authorThreadId: leadShell.id,
                    mentions: [worker.handle],
                    kind: "brief",
                    body: `@${worker.handle} ${worker.taskSummary ?? worker.displayName}`,
                    createdAt: worker.startedAt,
                  },
                ];
                if (worker.finishedAt !== null) {
                  list.push({
                    seq: baseSeq + 1,
                    leadThreadId,
                    authorHandle: worker.handle,
                    authorThreadId: worker.threadId,
                    mentions: [leadHandle],
                    kind: worker.state === "done" ? "done" : "blocked",
                    body: `@${leadHandle} [${worker.state === "done" ? "done" : worker.state}] ${worker.displayName}`,
                    createdAt: worker.finishedAt,
                  });
                }
                return list;
              });

      return {
        leadThreadId,
        isOrchestrator,
        title: plan.goal.title || leadDisplayName,
        live,
        plan,
        members,
        posts: effectivePosts,
        updatedAt: nowIso,
      };
    });

    const postMessage: KodoSwarmBoardShape["postMessage"] = Effect.fn("KodoSwarmBoard.postMessage")(
      function* (input) {
        const body = input.body.trim();
        if (body.length === 0) {
          return yield* new KodoSwarmError({ reason: "Board post body cannot be empty." });
        }
        const leadThreadId = yield* resolveLeadThreadId(input.threadId);
        const mentions = parseKodoSwarmMentions(body);
        const kind: KodoSwarmPostKind =
          input.kind ??
          (/^\s*\[done\]/i.test(body)
            ? "done"
            : /^\s*\[blocked\]/i.test(body)
              ? "blocked"
              : "post");
        const nowIso = DateTime.formatIso(yield* DateTime.now);
        const authorHandle =
          input.authorHandle ?? (isKodoOrchestratorThreadId(leadThreadId) ? "shō" : "lead");
        return yield* appendSwarmBoardPost({
          leadThreadId,
          authorHandle,
          authorThreadId: input.authorThreadId ?? input.threadId,
          mentions,
          kind,
          body,
          createdAt: nowIso,
        }).pipe(
          Effect.provideService(SqlClient.SqlClient, sql),
          Effect.mapError(toSwarmError("Could not post to swarm board.")),
        );
      },
    );

    const readBoard: KodoSwarmBoardShape["readBoard"] = Effect.fn("KodoSwarmBoard.readBoard")(
      function* (input) {
        const leadThreadId = yield* resolveLeadThreadId(input.threadId);
        return yield* listSwarmBoardPosts(leadThreadId, {
          ...(input.since !== undefined ? { since: input.since } : {}),
          ...(input.limit !== undefined ? { limit: input.limit } : {}),
        }).pipe(
          Effect.provideService(SqlClient.SqlClient, sql),
          Effect.mapError(toSwarmError("Could not read swarm board.")),
        );
      },
    );

    const setPlan: KodoSwarmBoardShape["setPlan"] = Effect.fn("KodoSwarmBoard.setPlan")(
      function* (input) {
        const leadThreadId = yield* resolveLeadThreadId(input.threadId);
        const nowIso = DateTime.formatIso(yield* DateTime.now);
        return yield* setSwarmBoardPlan(leadThreadId, input.plan, nowIso).pipe(
          Effect.provideService(SqlClient.SqlClient, sql),
          Effect.mapError(toSwarmError("Could not save swarm plan.")),
        );
      },
    );

    return KodoSwarmBoard.of({
      getSnapshot,
      postMessage,
      readBoard,
      setPlan,
    });
  }),
);
