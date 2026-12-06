import { ThreadId, type KodoSwarmPlan } from "@t3tools/contracts";
import { it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import { expect } from "vite-plus/test";

import * as SqlitePersistence from "../../persistence/Sqlite.ts";

import {
  appendSwarmBoardPost,
  ensureKodoSwarmBoardTables,
  getSwarmBoardPlan,
  listSwarmBoardPosts,
  setSwarmBoardPlan,
} from "./swarmBoardStore.ts";

const withInMemorySql = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  effect.pipe(Effect.provide(SqlitePersistence.layerMemory));

it.effect("appends board posts with sequential seq numbers and persists swarm plans", () =>
  withInMemorySql(
    Effect.gen(function* () {
      yield* ensureKodoSwarmBoardTables();
      const leadId = ThreadId.make("kodo-orchestrator");

      const p1 = yield* appendSwarmBoardPost({
        leadThreadId: leadId,
        authorHandle: "shō",
        authorThreadId: leadId,
        mentions: ["verifier"],
        kind: "brief",
        body: "@verifier check the diff",
        createdAt: "2026-12-05T15:00:00.000Z",
      });
      const p2 = yield* appendSwarmBoardPost({
        leadThreadId: leadId,
        authorHandle: "verifier",
        authorThreadId: ThreadId.make("w-1"),
        mentions: ["shō"],
        kind: "done",
        body: "@shō [done] All checks pass",
        createdAt: "2026-12-05T15:05:00.000Z",
      });

      expect(p1.seq).toBe(1);
      expect(p2.seq).toBe(2);

      const listed = yield* listSwarmBoardPosts(leadId, { since: 1 });
      expect(listed).toHaveLength(1);
      expect(listed[0]?.seq).toBe(2);

      const plan: KodoSwarmPlan = {
        goal: { title: "Ship release", line: "Verify everything before tagging." },
        tasks: { verifier: "Run full release verification" },
        memberEmojis: { verifier: "🧪" },
        threads: [
          {
            id: "t-verify",
            title: "Verification",
            goal: "Confirm tests and release gate pass.",
            tasks: ["verifier"],
            emoji: "🚀",
          },
        ],
      };
      yield* setSwarmBoardPlan(leadId, plan, "2026-12-05T15:01:00.000Z");
      const loaded = yield* getSwarmBoardPlan(leadId);
      expect(loaded).toEqual(plan);
    }),
  ),
);
