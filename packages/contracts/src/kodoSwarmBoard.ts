// Kodo Swarm Board: shared message board, plan, roster, and graph contracts.
import * as Schema from "effect/Schema";

import { ProjectId, ThreadId } from "./baseSchemas.ts";

export const KodoSwarmGoal = Schema.Struct({
  title: Schema.String,
  line: Schema.String,
});
export type KodoSwarmGoal = typeof KodoSwarmGoal.Type;

export const KodoSwarmThreadGroup = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  goal: Schema.String,
  tasks: Schema.Array(Schema.String),
  emoji: Schema.optional(Schema.String),
});
export type KodoSwarmThreadGroup = typeof KodoSwarmThreadGroup.Type;

export const KodoSwarmPlan = Schema.Struct({
  goal: KodoSwarmGoal,
  tasks: Schema.Record(Schema.String, Schema.String),
  threads: Schema.Array(KodoSwarmThreadGroup),
  memberEmojis: Schema.optional(Schema.Record(Schema.String, Schema.String)),
});
export type KodoSwarmPlan = typeof KodoSwarmPlan.Type;

export const KodoSwarmPostKind = Schema.Literals([
  "brief",
  "post",
  "done",
  "blocked",
  "status",
  "system",
]);
export type KodoSwarmPostKind = typeof KodoSwarmPostKind.Type;

export const KodoSwarmBoardPost = Schema.Struct({
  seq: Schema.Number,
  leadThreadId: ThreadId,
  authorHandle: Schema.String,
  authorThreadId: Schema.NullOr(ThreadId),
  mentions: Schema.Array(Schema.String),
  kind: KodoSwarmPostKind,
  body: Schema.String,
  createdAt: Schema.String,
});
export type KodoSwarmBoardPost = typeof KodoSwarmBoardPost.Type;

export const KodoSwarmMemberState = Schema.Literals([
  "working",
  "waiting",
  "needs-you",
  "done",
  "failed",
  "stopped",
  "quiet",
]);
export type KodoSwarmMemberState = typeof KodoSwarmMemberState.Type;

export const KodoSwarmMember = Schema.Struct({
  handle: Schema.String,
  displayName: Schema.String,
  role: Schema.Literals(["coordinator", "worker"]),
  threadId: ThreadId,
  projectId: ProjectId,
  mode: Schema.String,
  model: Schema.String,
  provider: Schema.String,
  providerDriver: Schema.optional(Schema.String),
  emoji: Schema.optional(Schema.NullOr(Schema.String)),
  state: KodoSwarmMemberState,
  retired: Schema.Boolean,
  taskSummary: Schema.NullOr(Schema.String),
  lastPostSeq: Schema.NullOr(Schema.Number),
  lastPostPreview: Schema.NullOr(Schema.String),
  lastPostAt: Schema.NullOr(Schema.String),
  startedAt: Schema.String,
  finishedAt: Schema.NullOr(Schema.String),
  quietSince: Schema.NullOr(Schema.String),
  hasPendingApproval: Schema.Boolean,
});
export type KodoSwarmMember = typeof KodoSwarmMember.Type;

export const KodoSwarmSnapshot = Schema.Struct({
  leadThreadId: ThreadId,
  isOrchestrator: Schema.Boolean,
  title: Schema.String,
  live: Schema.Boolean,
  plan: Schema.NullOr(KodoSwarmPlan),
  members: Schema.Array(KodoSwarmMember),
  posts: Schema.Array(KodoSwarmBoardPost),
  updatedAt: Schema.String,
});
export type KodoSwarmSnapshot = typeof KodoSwarmSnapshot.Type;

export const KodoSwarmSnapshotInput = Schema.Struct({
  threadId: ThreadId,
});
export type KodoSwarmSnapshotInput = typeof KodoSwarmSnapshotInput.Type;

export const KodoSwarmPostInput = Schema.Struct({
  threadId: ThreadId,
  body: Schema.String,
  kind: Schema.optional(KodoSwarmPostKind),
});
export type KodoSwarmPostInput = typeof KodoSwarmPostInput.Type;

export const KodoSwarmPlanInput = Schema.Struct({
  threadId: ThreadId,
  plan: KodoSwarmPlan,
});
export type KodoSwarmPlanInput = typeof KodoSwarmPlanInput.Type;

export class KodoSwarmError extends Schema.TaggedError<KodoSwarmError>()("KodoSwarmError", {
  reason: Schema.String,
  cause: Schema.optional(Schema.Defect()),
}) {
  override get message(): string {
    return this.reason;
  }
}
