import { ProjectId, ThreadId, type KodoSwarmSnapshot } from "@t3tools/contracts";
import { describe, expect, it } from "@effect/vitest";

import {
  formatKodoSwarmDuration,
  kodoSwarmHandleFor,
  normalizeKodoSwarmEmoji,
  parseKodoSwarmMentions,
  projectKodoSwarmTimeline,
  synthesizeKodoSwarmPlan,
} from "./kodoSwarmBoard.ts";

describe("kodoSwarmBoard", () => {
  it("extracts @mentions while ignoring inline and fenced code", () => {
    const body = [
      "@verifier [done] Updated `@ignored` and ```ts\nconst x = '@also-ignored';\n```",
      "CC @docs and @all and @ō and duplicate @verifier.",
    ].join("\n");
    expect(parseKodoSwarmMentions(body)).toEqual(["verifier", "docs", "all", "ō"]);
  });

  it("generates unique lowercase worker handles", () => {
    const taken = new Set(["ō", "release-ci"]);
    expect(kodoSwarmHandleFor("Release CI", "code", taken)).toBe("release-ci-2");
    expect(kodoSwarmHandleFor("Docs & README", "review", taken)).toBe("docs-readme");
    expect(kodoSwarmHandleFor("!!!", "code", taken)).toBe("code");
  });

  it("formats elapsed durations cleanly", () => {
    expect(formatKodoSwarmDuration("2026-12-05T15:00:00.000Z", "2026-12-05T15:21:18.000Z")).toBe(
      "21m 18s",
    );
    expect(formatKodoSwarmDuration("2026-12-05T15:00:00.000Z", "2026-12-05T15:00:42.000Z")).toBe(
      "42s",
    );
  });

  it("projects timeline scrubbing, Hive hexes, and Mentions graph with Expand @all", () => {
    const leadId = ThreadId.make("kodo-orchestrator");
    const projectId = ProjectId.make("proj-1");
    const snapshot: KodoSwarmSnapshot = {
      leadThreadId: leadId,
      isOrchestrator: true,
      title: "Pre-release fixes",
      live: false,
      plan: null,
      updatedAt: "2026-12-05T15:20:00.000Z",
      members: [
        {
          handle: "ō",
          displayName: "Shō (将)",
          role: "coordinator",
          threadId: leadId,
          projectId,
          mode: "plan",
          model: "claude-sonnet-4",
          provider: "claude",
          state: "waiting",
          retired: false,
          taskSummary: "Coordinates work across projects",
          lastPostSeq: 3,
          lastPostPreview: "All done",
          lastPostAt: "2026-12-05T15:20:00.000Z",
          startedAt: "2026-12-05T15:00:00.000Z",
          finishedAt: null,
          quietSince: null,
          hasPendingApproval: false,
        },
        {
          handle: "release-ci",
          displayName: "Release CI",
          role: "worker",
          threadId: ThreadId.make("w-1"),
          projectId,
          mode: "code",
          model: "claude-haiku-4",
          provider: "claude",
          state: "done",
          retired: true,
          taskSummary: "Fix macOS manifest cleanup",
          lastPostSeq: 2,
          lastPostPreview: "[done] Fixed workflow",
          lastPostAt: "2026-12-05T15:10:00.000Z",
          startedAt: "2026-12-05T15:00:00.000Z",
          finishedAt: "2026-12-05T15:10:00.000Z",
          quietSince: null,
          hasPendingApproval: false,
        },
      ],
      posts: [
        {
          seq: 1,
          leadThreadId: leadId,
          authorHandle: "ō",
          authorThreadId: leadId,
          mentions: ["release-ci"],
          kind: "brief",
          body: "@release-ci fix manifest cleanup",
          createdAt: "2026-12-05T15:00:00.000Z",
        },
        {
          seq: 2,
          leadThreadId: leadId,
          authorHandle: "release-ci",
          authorThreadId: ThreadId.make("w-1"),
          mentions: ["ō"],
          kind: "done",
          body: "@ō [done] Fixed workflow",
          createdAt: "2026-12-05T15:10:00.000Z",
        },
        {
          seq: 3,
          leadThreadId: leadId,
          authorHandle: "ō",
          authorThreadId: leadId,
          mentions: ["all"],
          kind: "status",
          body: "@all Pre-release verified",
          createdAt: "2026-12-05T15:20:00.000Z",
        },
      ],
    };

    const synth = synthesizeKodoSwarmPlan(snapshot);
    expect(synth.threads).toHaveLength(1);

    const atSeq1 = projectKodoSwarmTimeline(snapshot, 1);
    expect(atSeq1.doneCount).toBe(0);
    expect(atSeq1.threads[0]?.status).toBe("working");
    expect(atSeq1.hiveHexes).toHaveLength(2);

    const atEnd = projectKodoSwarmTimeline(snapshot, null, { expandAll: true });
    expect(atEnd.doneCount).toBe(1);
    expect(atEnd.totalCount).toBe(1);
    expect(atEnd.allPostCount).toBe(1);
    expect(atEnd.durationLabel).toBe("20m 0s");
    expect(atEnd.mentionEdges).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ from: "ō", to: "release-ci", count: 2 }),
        expect.objectContaining({ from: "release-ci", to: "ō", count: 1 }),
      ]),
    );
    expect(atEnd.hiveHexes[1]?.emoji).toBeNull();
    expect(atEnd.hiveHexes[1]?.memberBadges).toEqual([
      { handle: "release-ci", emoji: null, provider: "claude" },
    ]);
    expect(atEnd.mentionNodes.find((n) => n.handle === "release-ci")).toMatchObject({
      emoji: null,
      provider: "claude",
    });

    expect(normalizeKodoSwarmEmoji("  🧪  ")).toBe("🧪");
    expect(normalizeKodoSwarmEmoji("two words")).toBeNull();
    expect(normalizeKodoSwarmEmoji("")).toBeNull();

    const withPlanEmojis = projectKodoSwarmTimeline(
      {
        ...snapshot,
        members: snapshot.members.map((m) =>
          m.handle === "release-ci" ? { ...m, providerDriver: "claudeAgent" } : m,
        ),
        plan: {
          goal: { title: "Pre-release fixes", line: "Ship cleanly." },
          tasks: { "release-ci": "Fix macOS manifest cleanup" },
          memberEmojis: { "release-ci": "🧪" },
          threads: [
            {
              id: "t-release",
              title: "Release CI",
              goal: "Fix manifest",
              tasks: ["release-ci"],
              emoji: "🚀",
            },
          ],
        },
      },
      null,
    );
    expect(withPlanEmojis.hiveHexes[1]?.emoji).toBe("🚀");
    expect(withPlanEmojis.hiveHexes[1]?.memberBadges).toEqual([
      { handle: "release-ci", emoji: "🧪", provider: "claudeAgent" },
    ]);
    expect(withPlanEmojis.mentionNodes.find((n) => n.handle === "release-ci")).toMatchObject({
      emoji: "🧪",
      provider: "claudeAgent",
    });
  });
});
