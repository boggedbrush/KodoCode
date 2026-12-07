// Kodo Swarm Board MCP tools: shared message board and structured plan for Shō (将),
// swarm leads, and their workers.
import {
  isKodoOrchestratorThreadId,
  KodoSwarmBoardPost,
  KodoSwarmPlan,
  KodoSwarmPostKind,
  OrchestratorMcpFailure,
} from "@t3tools/contracts";
import { kodoSwarmHandleFor } from "@t3tools/shared/kodoSwarmBoard";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import { Tool, Toolkit } from "effect/ai";
import * as McpSchema from "effect/ai/McpSchema";

import { KodoSwarmBoard } from "../kodo/swarm/swarmBoardService.ts";
import * as ThreadManagementService from "../orchestration-v2/ThreadManagementService.ts";
import * as McpInvocationContext from "./McpInvocationContext.ts";
import * as McpToolAccess from "./McpToolAccess.ts";
import { readCaller, unavailable } from "./threadAccess.ts";

const dependencies = [
  McpInvocationContext.McpInvocationContext,
  ThreadManagementService.ThreadManagementService,
  KodoSwarmBoard,
];

const SwarmBoardPostTool = Tool.make("t3_swarm_board_post", {
  description: "Post a message to the shared swarm board. Mention teammates with @handle or @all.",
  parameters: Schema.Struct({
    body: Schema.String,
    kind: Schema.optional(KodoSwarmPostKind),
  }),
  success: KodoSwarmBoardPost,
  failure: OrchestratorMcpFailure,
  failureMode: "return",
  dependencies,
})
  .annotate(Tool.Title, "Post to swarm board")
  .annotate(Tool.Destructive, false)
  .annotate(Tool.Idempotent, false);

const SwarmBoardReadTool = Tool.make("t3_swarm_board_read", {
  description: "Read posts from the shared swarm board. Pass since (seq) to read only newer posts.",
  parameters: Schema.Struct({
    since: Schema.optional(Schema.Number),
    limit: Schema.optional(Schema.Number),
  }),
  success: Schema.Struct({ posts: Schema.Array(KodoSwarmBoardPost) }),
  failure: OrchestratorMcpFailure,
  failureMode: "return",
  dependencies,
})
  .annotate(Tool.Title, "Read swarm board")
  .annotate(Tool.Readonly, true)
  .annotate(Tool.Destructive, false)
  .annotate(Tool.Idempotent, true)
  .annotate(McpSchema.EnabledWhen, McpInvocationContext.hiddenFromOutsideClients);

const SwarmPlanSetTool = Tool.make("t3_swarm_plan_set", {
  description:
    "Set swarm goal, tasks, threads. Emoji: threads[].emoji, memberEmojis by handle; else provider icon.",
  parameters: KodoSwarmPlan,
  success: KodoSwarmPlan,
  failure: OrchestratorMcpFailure,
  failureMode: "return",
  dependencies,
})
  .annotate(Tool.Title, "Set swarm plan")
  .annotate(Tool.Destructive, false)
  .annotate(Tool.Idempotent, true);

export const KodoSwarmBoardToolkit = Toolkit.make(
  SwarmBoardPostTool,
  SwarmBoardReadTool,
  SwarmPlanSetTool,
);

const handlers = {
  t3_swarm_board_post: McpToolAccess.writesThreads(
    () => [],
    ({ body, kind }) =>
      Effect.gen(function* () {
        const board = yield* KodoSwarmBoard;
        const { caller } = yield* readCaller();
        if (!caller) {
          return yield* new OrchestratorMcpFailure({
            code: "orchestration_error",
            message: "No active thread context for the swarm board.",
          });
        }
        const isCoordinator = caller.kodoLead != null || isKodoOrchestratorThreadId(caller.id);
        const authorHandle = isCoordinator
          ? isKodoOrchestratorThreadId(caller.id)
            ? "shō"
            : "lead"
          : kodoSwarmHandleFor(caller.title, caller.interactionMode, new Set(["shō", "lead"]));
        const sendPost = board.postMessage;
        return yield* sendPost({
          threadId: caller.id,
          body,
          ...(kind !== undefined ? { kind } : {}),
          authorHandle,
          authorThreadId: caller.id,
        }).pipe(Effect.mapError(unavailable));
      }),
  ),
  t3_swarm_board_read: McpToolAccess.readsAsCaller(({ since, limit }) =>
    Effect.gen(function* () {
      const board = yield* KodoSwarmBoard;
      const { caller } = yield* readCaller();
      if (!caller) {
        return yield* new OrchestratorMcpFailure({
          code: "orchestration_error",
          message: "No active thread context for the swarm board.",
        });
      }
      const posts = yield* board
        .readBoard({
          threadId: caller.id,
          ...(since !== undefined ? { since } : {}),
          ...(limit !== undefined ? { limit } : {}),
        })
        .pipe(Effect.mapError(unavailable));
      return { posts: [...posts] };
    }),
  ),
  t3_swarm_plan_set: McpToolAccess.writesThreads(
    () => [],
    (plan) =>
      Effect.gen(function* () {
        const board = yield* KodoSwarmBoard;
        const { caller } = yield* readCaller();
        if (!caller || (caller.kodoLead == null && !isKodoOrchestratorThreadId(caller.id))) {
          return yield* new OrchestratorMcpFailure({
            code: "capability_denied",
            message: "Only Shō (将) or a Sub-agents lead can set the swarm plan.",
          });
        }
        return yield* board
          .setPlan({ threadId: caller.id, plan })
          .pipe(Effect.mapError(unavailable));
      }),
  ),
} satisfies McpToolAccess.Handlers<typeof KodoSwarmBoardToolkit.tools>;

export const layer = McpToolAccess.toLayer(KodoSwarmBoardToolkit, handlers);
