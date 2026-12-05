// Persistent SQLite store for Kodo Swarm shared board posts and structured plans.
// Uses Kodo's own `kodo_schema` table (same pattern as loopLedgerStore.ts) so it stays
// independent of upstream's migration sequence.
import {
  type KodoSwarmBoardPost,
  KodoSwarmPlan,
  type KodoSwarmPostKind,
  ThreadId,
} from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import * as SqlClient from "effect/sql/SqlClient";
import type * as SqlError from "effect/sql/SqlError";

const SCHEMA_NAME = "swarm_board";

type Sql = SqlClient.SqlClient;

const decodePlan = Schema.decodeUnknownSync(Schema.fromJsonString(KodoSwarmPlan));
const encodePlan = Schema.encodeSync(Schema.fromJsonString(KodoSwarmPlan));
const decodeMentions = Schema.decodeUnknownSync(Schema.fromJsonString(Schema.Array(Schema.String)));
const encodeMentions = Schema.encodeSync(Schema.fromJsonString(Schema.Array(Schema.String)));

const SCHEMA_STEPS: ReadonlyArray<(sql: Sql) => Effect.Effect<void, SqlError.SqlError>> = [
  (sql) =>
    Effect.gen(function* () {
      yield* sql`
        CREATE TABLE IF NOT EXISTS kodo_swarm_board_posts (
          lead_thread_id TEXT NOT NULL,
          seq INTEGER NOT NULL,
          author_handle TEXT NOT NULL,
          author_thread_id TEXT,
          mentions_json TEXT NOT NULL,
          kind TEXT NOT NULL,
          body TEXT NOT NULL,
          created_at TEXT NOT NULL,
          PRIMARY KEY (lead_thread_id, seq)
        )
      `;
      yield* sql`
        CREATE TABLE IF NOT EXISTS kodo_swarm_plans (
          lead_thread_id TEXT PRIMARY KEY,
          plan_json TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `;
    }),
];

export const ensureKodoSwarmBoardTables = Effect.fn("KodoSwarmBoard.ensureTables")(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE IF NOT EXISTS kodo_schema (
      name TEXT PRIMARY KEY,
      version INTEGER NOT NULL
    )
  `;
  const rows = yield* sql<{ readonly version: number }>`
    SELECT version FROM kodo_schema WHERE name = ${SCHEMA_NAME}
  `;
  let current = rows[0]?.version ?? 0;
  for (let i = current; i < SCHEMA_STEPS.length; i += 1) {
    yield* SCHEMA_STEPS[i]!(sql);
    current = i + 1;
    yield* sql`
      INSERT INTO kodo_schema (name, version) VALUES (${SCHEMA_NAME}, ${current})
      ON CONFLICT(name) DO UPDATE SET version = excluded.version
    `;
  }
});

interface BoardPostRow {
  readonly lead_thread_id: string;
  readonly seq: number;
  readonly author_handle: string;
  readonly author_thread_id: string | null;
  readonly mentions_json: string;
  readonly kind: string;
  readonly body: string;
  readonly created_at: string;
}

const rowToPost = (row: BoardPostRow): KodoSwarmBoardPost => ({
  seq: row.seq,
  leadThreadId: ThreadId.make(row.lead_thread_id),
  authorHandle: row.author_handle,
  authorThreadId: row.author_thread_id === null ? null : ThreadId.make(row.author_thread_id),
  mentions: (() => {
    try {
      return [...decodeMentions(row.mentions_json)];
    } catch {
      return [];
    }
  })(),
  kind: row.kind as KodoSwarmPostKind,
  body: row.body,
  createdAt: row.created_at,
});

export const appendSwarmBoardPost = Effect.fn("KodoSwarmBoard.appendPost")(function* (input: {
  readonly leadThreadId: ThreadId;
  readonly authorHandle: string;
  readonly authorThreadId: ThreadId | null;
  readonly mentions: ReadonlyArray<string>;
  readonly kind: KodoSwarmPostKind;
  readonly body: string;
  readonly createdAt: string;
}): Effect.fn.Return<KodoSwarmBoardPost, SqlError.SqlError, SqlClient.SqlClient> {
  const sql = yield* SqlClient.SqlClient;
  const maxRows = yield* sql<{ readonly max_seq: number | null }>`
    SELECT MAX(seq) AS max_seq FROM kodo_swarm_board_posts WHERE lead_thread_id = ${input.leadThreadId}
  `;
  const seq = (maxRows[0]?.max_seq ?? 0) + 1;
  const mentionsJson = encodeMentions([...input.mentions]);
  yield* sql`
    INSERT INTO kodo_swarm_board_posts (
      lead_thread_id, seq, author_handle, author_thread_id, mentions_json, kind, body, created_at
    ) VALUES (
      ${input.leadThreadId}, ${seq}, ${input.authorHandle}, ${input.authorThreadId},
      ${mentionsJson}, ${input.kind}, ${input.body}, ${input.createdAt}
    )
  `;
  return {
    seq,
    leadThreadId: input.leadThreadId,
    authorHandle: input.authorHandle,
    authorThreadId: input.authorThreadId,
    mentions: [...input.mentions],
    kind: input.kind,
    body: input.body,
    createdAt: input.createdAt,
  };
});

export const listSwarmBoardPosts = Effect.fn("KodoSwarmBoard.listPosts")(function* (
  leadThreadId: ThreadId,
  options: { readonly since?: number; readonly limit?: number } = {},
): Effect.fn.Return<ReadonlyArray<KodoSwarmBoardPost>, SqlError.SqlError, SqlClient.SqlClient> {
  const sql = yield* SqlClient.SqlClient;
  const since = options.since ?? 0;
  const limit = Math.max(1, Math.min(options.limit ?? 200, 500));
  const rows = yield* sql<BoardPostRow>`
    SELECT lead_thread_id, seq, author_handle, author_thread_id, mentions_json, kind, body, created_at
    FROM kodo_swarm_board_posts
    WHERE lead_thread_id = ${leadThreadId} AND seq > ${since}
    ORDER BY seq ASC
    LIMIT ${limit}
  `;
  return rows.map(rowToPost);
});

export const getSwarmBoardPlan = Effect.fn("KodoSwarmBoard.getPlan")(function* (
  leadThreadId: ThreadId,
): Effect.fn.Return<KodoSwarmPlan | null, SqlError.SqlError, SqlClient.SqlClient> {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* sql<{ readonly plan_json: string }>`
    SELECT plan_json FROM kodo_swarm_plans WHERE lead_thread_id = ${leadThreadId}
  `;
  const raw = rows[0]?.plan_json;
  if (!raw) return null;
  return yield* Effect.try({
    try: () => decodePlan(raw),
    catch: () => null,
  }).pipe(Effect.orElseSucceed(() => null));
});

export const setSwarmBoardPlan = Effect.fn("KodoSwarmBoard.setPlan")(function* (
  leadThreadId: ThreadId,
  plan: KodoSwarmPlan,
  updatedAt: string,
): Effect.fn.Return<KodoSwarmPlan, SqlError.SqlError, SqlClient.SqlClient> {
  const sql = yield* SqlClient.SqlClient;
  const json = encodePlan(plan);
  yield* sql`
    INSERT INTO kodo_swarm_plans (lead_thread_id, plan_json, updated_at)
    VALUES (${leadThreadId}, ${json}, ${updatedAt})
    ON CONFLICT(lead_thread_id) DO UPDATE SET
      plan_json = excluded.plan_json,
      updated_at = excluded.updated_at
  `;
  return plan;
});
