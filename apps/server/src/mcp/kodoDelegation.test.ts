// KODO: delegation-normalize - what a lead's delegation calls become, through the real service.
import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import {
  EnvironmentId,
  NodeId,
  ProjectId,
  ProviderDriverKind,
  ProviderInstanceId,
  RunId,
  ThreadId,
  type OrchestrationV2ThreadProjection,
  type ServerProvider,
} from "@t3tools/contracts";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as Deferred from "effect/Deferred";
import * as Fiber from "effect/Fiber";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Stream from "effect/Stream";
import * as Queue from "effect/Queue";
import * as Ref from "effect/Ref";
import * as TestClock from "effect/testing/TestClock";

import * as GitVcsDriver from "../vcs/GitVcsDriver.ts";
import * as ProjectService from "../project/ProjectService.ts";
import * as ProviderRegistry from "../provider/ProviderRegistry.ts";
import * as ProviderAdapterRegistry from "../orchestration-v2/ProviderAdapterRegistry.ts";
import * as ThreadLaunchService from "../orchestration-v2/ThreadLaunchService.ts";
import * as ThreadManagementService from "../orchestration-v2/ThreadManagementService.ts";
import * as RemoteDelegation from "../peer/RemoteDelegation.ts";
import * as ScheduledTaskService from "../scheduledTasks/ScheduledTaskService.ts";
import * as SecretRequests from "../secrets/SecretRequests.ts";
import * as ServerSettings from "../serverSettings.ts";
import type { McpInvocationScope } from "./McpInvocationContext.ts";
import * as OrchestratorMcpService from "./OrchestratorMcpService.ts";
import type * as ProviderAdapter from "@t3tools/provider-core/server/ProviderAdapter";

const projectId = ProjectId.make("project:lead");
const leadId = ThreadId.make("thread:lead");
const runId = RunId.make("run:lead");
const rootNodeId = NodeId.make("node:lead-root");
const own = ProviderInstanceId.make("claude-own");
const slotInstance = ProviderInstanceId.make("codex-slot");

const provider = (instanceId: ProviderInstanceId, driver: string, model: string): ServerProvider =>
  ({
    instanceId,
    driver: ProviderDriverKind.make(driver),
    enabled: true,
    installed: true,
    version: "test",
    status: "ready",
    auth: { status: "authenticated" },
    checkedAt: "2026-09-13T00:00:00.000Z",
    models: [{ slug: model, name: model, isCustom: false, capabilities: null }],
    slashCommands: [],
    skills: [],
  }) as ServerProvider;

const scope = (threadId: ThreadId): McpInvocationScope => ({
  environmentId: EnvironmentId.make("environment:lead"),
  requestNamespace: `provider-session:${threadId}`,
  thread: {
    threadId,
    providerSessionId: `provider-session:${threadId}`,
    providerInstanceId: own,
  },
  client: undefined,
  capabilities: new Set(["orchestration"]),
  issuedAt: 1,
});

interface World {
  readonly mode: "code" | "plan" | "ask" | "review";
  /** The model the lead thread shows: the Orchestrator model standing in for its own. */
  readonly leadSelection: { instanceId: ProviderInstanceId; model: string };
  readonly leadOwn?: { instanceId: ProviderInstanceId; model: string };
  readonly lead?: boolean;
  /** The kind of lead the thread is; the Orchestrator is "swarm". */
  readonly leadKind?: "sub-agents" | "swarm";
  /** Projects `getById` finds besides none. */
  readonly knownProjects?: ReadonlyArray<string>;
  /** Extra threads by id, for the guard's reads. */
  readonly shells?: Record<string, Record<string, unknown>>;
  readonly children?: ReadonlyArray<string>;
  readonly settings?: Parameters<typeof ServerSettings.layerTest>[0];
  readonly usageLimits?: ServerProvider["usageLimits"];
  readonly callerId?: ThreadId;
  /** The delegation was already accepted once: its receipt exists. */
  readonly accepted?: boolean;
  /** Runs after each read of the lead's workers, with the list the read returned. */
  readonly onChildrenRead?: Effect.Effect<void>;
  /** Runs inside each dispatch, before the worker is recorded; may add the worker to `children` and `shells`. */
  readonly onDispatch?: (
    shells: Record<string, unknown>,
    command: Record<string, unknown>,
  ) => Effect.Effect<void>;
  /** Runs with the requests the thread held, after each read of them as the start question reads them. */
  readonly onRequestsRead?: (seen: ReadonlyArray<Record<string, unknown>>) => Effect.Effect<void>;
  /** Runs with each command dispatched (KODO: swarm-delegate: the start question is one). */
  readonly onCommand?: (command: Record<string, unknown>) => Effect.Effect<void>;
  /** What a person answers the Orchestrator's start questions, one per question; the stream of requests waits for it. */
  readonly answer?: Queue.Queue<Record<string, unknown>>;
  /** The default model of each project `getById` finds. */
  readonly projectDefaultModel?: {
    readonly instanceId: ProviderInstanceId;
    readonly model: string;
  };
  /** Scheduled-task upserts, for the tools that schedule work. */
  readonly onUpsert?: (input: Record<string, unknown>) => Effect.Effect<void>;
}

const shell = (id: ThreadId, fields: Record<string, unknown> = {}) => ({
  id,
  projectId,
  title: id,
  providerInstanceId: own,
  modelSelection: { instanceId: own, model: "claude-own-model" },
  runtimeMode: "full-access",
  interactionMode: "code",
  lineage: { parentThreadId: null, relationshipToParent: null, rootThreadId: id },
  status: "idle",
  activityRunStatus: null,
  pendingRuntimeRequest: null,
  pendingBackgroundTasks: [],
  createdAt: DateTime.makeUnsafe("2026-01-01T00:00:00Z"),
  deletedAt: null,
  archivedAt: null,
  ...fields,
});

const run = <A, E>(
  world: World,
  body: (input: {
    readonly service: OrchestratorMcpService.OrchestratorMcpService["Service"];
    readonly dispatched: Ref.Ref<ReadonlyArray<Record<string, unknown>>>;
  }) => Effect.Effect<A, E, never>,
) =>
  Effect.gen(function* () {
    const dispatched = yield* Ref.make<ReadonlyArray<Record<string, unknown>>>([]);
    /** The start questions as the projection holds them, by id. */
    const requests = yield* Ref.make<Record<string, Record<string, unknown>>>({});
    const caller = world.callerId ?? leadId;
    const leadShell = shell(leadId, {
      interactionMode: world.mode,
      modelSelection: world.leadSelection,
      ...(world.lead === false ? {} : { kodoLead: { kind: world.leadKind ?? "sub-agents" } }),
      ...(world.leadOwn === undefined
        ? {}
        : { kodoModeModel: { applied: world.leadSelection, base: world.leadOwn } }),
    });
    const shells: Record<string, unknown> = { [leadId]: leadShell, ...world.shells };
    const parentProjection = {
      thread: leadShell,
      runs: [
        {
          id: runId,
          ordinal: 1,
          status: "running",
          rootNodeId,
          providerInstanceId: own,
          modelSelection: world.leadSelection,
          requestedAt: DateTime.makeUnsafe("2026-01-01T00:00:00Z"),
        },
      ],
      contextTransfers: [],
      subagents: [],
      runtimeRequests: [],
    } as unknown as OrchestrationV2ThreadProjection;
    const storedRequests = Ref.get(requests).pipe(Effect.map((all) => Object.values(all)));
    const task = {
      id: NodeId.make("node:task"),
      threadId: leadId,
      origin: "app_owned",
      childThreadId: ThreadId.make("thread:worker"),
      status: "running",
      result: null,
    };
    const providers = [
      provider(own, "claudeAgent", "claude-own-model"),
      provider(slotInstance, "codex", "slot-model"),
    ].map((entry) =>
      world.usageLimits === undefined ? entry : { ...entry, usageLimits: world.usageLimits },
    );
    const dependencies = Layer.mergeAll(
      NodeServices.layer,
      NodeCrypto.layer,
      Layer.mock(ThreadManagementService.ThreadManagementService)({
        hasReceipt: (commandId) =>
          Ref.get(dispatched).pipe(
            Effect.map(
              (all) =>
                world.accepted === true ||
                all.some(
                  (command) =>
                    command.type === "delegated_task.request" && command.commandId === commandId,
                ),
            ),
          ),
        assertProviderInstanceEnabled: () => Effect.void,
        isProviderInstanceEnabledForProject: () => Effect.succeed(true),
        findAppOwnedTaskThreadId: () => Effect.succeed(null),
        getThreadShell: (id) => Effect.succeed((shells[id] ?? null) as never),
        listAppOwnedChildThreadIds: () =>
          Effect.suspend(() => {
            const read = (world.children ?? []).map((child) => ThreadId.make(child));
            return (world.onChildrenRead ?? Effect.void).pipe(Effect.as(read));
          }),
        getThreadRecords: (id, _kinds, options) =>
          storedRequests.pipe(
            Effect.tap((runtimeRequests) =>
              id === leadId && options?.runtimeRequestStatuses !== undefined
                ? (world.onRequestsRead?.(runtimeRequests) ?? Effect.void)
                : Effect.void,
            ),
            Effect.map(
              (runtimeRequests) =>
                (id === leadId
                  ? { ...parentProjection, runtimeRequests }
                  : ({
                      thread: shells[id],
                      runs: [],
                      messages: [],
                      subagents: [],
                      contextTransfers: [],
                    } as never)) as never,
            ),
          ),
        getThreadEventSequence: () => Effect.succeed(1),
        getProjectThreadRecords: ({ threadId }) =>
          Effect.succeed({ thread: shells[threadId], runs: [], messages: [] } as never),
        streamStoredEventsFrom: () =>
          world.answer === undefined
            ? Stream.empty
            : Stream.fromEffect(
                Queue.take(world.answer).pipe(
                  Effect.tap((payload) =>
                    Ref.update(requests, (all) => ({
                      ...all,
                      [String(payload.id)]: { ...all[String(payload.id)], ...payload },
                    })),
                  ),
                  Effect.map(
                    (payload) =>
                      ({
                        sequence: 2,
                        commandId: null,
                        event: { type: "runtime-request.updated", payload },
                      }) as never,
                  ),
                ),
              ),
        dispatch: (command) =>
          (world.onDispatch?.(shells, command as never) ?? Effect.void).pipe(
            Effect.andThen(Ref.update(dispatched, (all) => [...all, command as never])),
            Effect.andThen(
              command.type === "kodo.start-request.record"
                ? Ref.update(requests, (all) => ({
                    ...all,
                    [String(command.requestId)]:
                      command.outcome === "pending"
                        ? {
                            id: command.requestId,
                            status: "pending",
                            nativeRequestRef: { driver: "kodo", nativeId: "start-request" },
                          }
                        : { ...all[String(command.requestId)], status: "cancelled" },
                  }))
                : Effect.void,
            ),
            Effect.andThen(world.onCommand?.(command as never) ?? Effect.void),
            Effect.as({
              sequence: 1,
              storedEvents: [
                {
                  sequence: 1,
                  commandId: null,
                  event: { type: "subagent.updated", payload: task },
                },
              ],
            } as never),
          ),
      }),
      ServerSettings.layerTest({
        providerInstances: {
          [own]: { driver: ProviderDriverKind.make("claudeAgent"), enabled: true },
          [slotInstance]: { driver: ProviderDriverKind.make("codex"), enabled: true },
        },
        ...world.settings,
      }),
      Layer.mock(ProviderRegistry.ProviderRegistry)({
        getProviders: Effect.succeed(providers),
        refreshInstance: () => Effect.succeed(providers),
      }),
      Layer.succeed(
        ProviderAdapterRegistry.ProviderAdapterRegistryV2,
        ProviderAdapterRegistry.ProviderAdapterRegistryV2.of({
          list: () => Effect.succeed([own, slotInstance]),
          get: (instanceId) =>
            Effect.succeed({
              instanceId,
            } as unknown as ProviderAdapter.ProviderAdapterV2["Service"]),
        }),
      ),
      Layer.mock(ProjectService.ProjectService)({
        getById: (id) =>
          Effect.succeed(
            (world.knownProjects ?? []).includes(id)
              ? Option.some({
                  id,
                  title: id,
                  workspaceRoot: `/work/${id}`,
                  defaultModelSelection: world.projectDefaultModel ?? null,
                } as never)
              : Option.none(),
          ),
      }),
      Layer.mock(SecretRequests.SecretRequests)({}),
      Layer.mock(RemoteDelegation.RemoteDelegation)({}),
      Layer.mock(ScheduledTaskService.ScheduledTaskService)({
        upsert: (input) =>
          (world.onUpsert?.(input as never) ?? Effect.void).pipe(
            Effect.andThen(Effect.fail({ message: "stop here" } as never)),
          ),
      }),
    );
    const layer = OrchestratorMcpService.layer.pipe(
      Layer.provide(Layer.mock(ThreadLaunchService.ThreadLaunchService)({})),
      Layer.provide(Layer.mock(GitVcsDriver.GitVcsDriver)({})),
      Layer.provide(dependencies),
    );
    return yield* Effect.gen(function* () {
      const service = yield* OrchestratorMcpService.OrchestratorMcpService;
      return yield* body({ service, dispatched });
    }).pipe(
      Effect.provide(layer),
      Effect.map((value) => ({ value, caller })),
    );
  }).pipe(Effect.map(({ value }) => value));

/** The delegation as the lead made it. Reading the task back is not modelled, so that one failure is ignored. */
const delegate = (
  service: OrchestratorMcpService.OrchestratorMcpService["Service"],
  input: Parameters<OrchestratorMcpService.OrchestratorMcpService["Service"]["delegateTask"]>[1],
  caller: ThreadId = leadId,
) =>
  service.delegateTask(scope(caller), input).pipe(
    Effect.catchIf(
      (error) => error.code === "task_not_found",
      () => Effect.void,
    ),
  );

const lastCommand = (all: ReadonlyArray<Record<string, unknown>>) =>
  all.at(-1) as Record<string, any>;

describe("a lead's delegate_task", () => {
  it.effect(
    "runs the worker on its mode's slot: no explicit pick, and the lead's own model is what it inherits",
    () =>
      run(
        {
          mode: "code",
          leadSelection: { instanceId: slotInstance, model: "slot-model" },
          leadOwn: { instanceId: own, model: "claude-own-model" },
        },
        ({ service, dispatched }) =>
          Effect.gen(function* () {
            yield* delegate(service, {
              task: "Add retries.",
              role: "implementation",
              mode: "async",
              clientRequestId: "lead-implementation",
            });
            const command = lastCommand(yield* Ref.get(dispatched));
            assert.equal(command.type, "delegated_task.request");
            assert.equal(command.interactionMode, "code");
            // Nothing the lead said names a model, so nothing is recorded as an explicit pick.
            assert.equal(command.explicitModelSelection, false);
            // The worker inherits the lead's own model, not the Orchestrator model standing in for it.
            assert.deepEqual(command.modelSelection, {
              instanceId: own,
              model: "claude-own-model",
            });
          }),
      ),
  );

  it.effect("ignores a model, provider, driver or effort the lead names", () =>
    run(
      { mode: "code", leadSelection: { instanceId: own, model: "claude-own-model" } },
      ({ service, dispatched }) =>
        Effect.gen(function* () {
          yield* delegate(service, {
            task: "Add retries.",
            role: "implementation",
            mode: "async",
            clientRequestId: "lead-names-model",
            target: {
              providerInstanceId: slotInstance,
              model: "slot-model",
              driverKind: ProviderDriverKind.make("codex"),
              options: [{ id: "effort", value: "max" }],
            },
          });
          const command = lastCommand(yield* Ref.get(dispatched));
          assert.equal(command.explicitModelSelection, false);
          assert.equal(command.modelSelection.instanceId, own);
          assert.equal(command.modelSelection.model, "claude-own-model");
        }),
    ),
  );

  it.effect("gives a review worker a Review-mode child, and a research role an Ask one", () =>
    run(
      { mode: "code", leadSelection: { instanceId: own, model: "claude-own-model" } },
      ({ service, dispatched }) =>
        Effect.gen(function* () {
          for (const [role, mode] of [
            ["review", "review"],
            ["research", "ask"],
            ["test", "code"],
          ] as const) {
            yield* delegate(service, {
              task: "Go.",
              role,
              mode: "async",
              clientRequestId: `role-${role}`,
            });
            assert.equal(lastCommand(yield* Ref.get(dispatched)).interactionMode, mode, role);
          }
        }),
    ),
  );

  it.effect.each(["ask", "plan", "review"] as const)(
    "never hands a %s lead a Code worker, by role or by an explicit mode",
    (mode) =>
      run(
        { mode, leadSelection: { instanceId: own, model: "claude-own-model" } },
        ({ service, dispatched }) =>
          Effect.gen(function* () {
            yield* delegate(service, {
              task: "Implement it.",
              role: "implementation",
              mode: "async",
              clientRequestId: `role-${mode}`,
            });
            const byRole = lastCommand(yield* Ref.get(dispatched)).interactionMode;
            assert.notInclude(["code", "default"], byRole);
            const denied = yield* delegate(service, {
              task: "Implement it.",
              role: "implementation",
              interactionMode: "default",
              mode: "async",
              clientRequestId: `explicit-${mode}`,
            }).pipe(Effect.flip);
            assert.equal(denied.code, "interaction_mode_escalation_denied");
          }),
      ),
  );
});

describe("limits on a lead's delegation", () => {
  const selection = { instanceId: own, model: "claude-own-model" };
  const live = (name: string) =>
    shell(ThreadId.make(name), {
      lineage: { parentThreadId: leadId, relationshipToParent: "subagent", rootThreadId: leadId },
      status: "running",
      activityRunStatus: "running",
    });

  it.effect("refuses the worker after the live cap, with a message the lead can act on", () =>
    run(
      {
        mode: "code",
        leadSelection: selection,
        children: ["w1", "w2", "w3"],
        shells: { w1: live("w1"), w2: live("w2"), w3: live("w3") },
      },
      ({ service, dispatched }) =>
        Effect.gen(function* () {
          const error = yield* delegate(service, {
            task: "One more.",
            mode: "async",
            clientRequestId: "cap",
          }).pipe(Effect.flip);
          assert.equal(error.code, "capability_denied");
          assert.include(error.message, "3 of 3 workers are still running");
          assert.deepEqual(yield* Ref.get(dispatched), []);
        }),
    ),
  );

  it.effect("lets exactly one of two concurrent delegations through at a cap of one", () =>
    Effect.gen(function* () {
      const inFirstDispatch = yield* Deferred.make<void>();
      const secondRead = yield* Deferred.make<void>();
      const children: Array<string> = [];
      let reads = 0;
      let dispatches = 0;
      const outcomes = yield* run(
        {
          mode: "code",
          leadSelection: selection,
          children,
          settings: { kodoSubAgentsMaxWorkers: 1 },
          // Without the lead's lock the second call reads its (empty) list while the first is held.
          onChildrenRead: Effect.suspend(() => {
            reads += 1;
            return reads === 2 ? Deferred.succeed(secondRead, undefined) : Effect.void;
          }),
          onDispatch: (shells) =>
            Effect.gen(function* () {
              dispatches += 1;
              if (dispatches === 1) {
                // Held inside the window: the cap was read, the worker is not recorded yet. It goes on
                // when the second call has read the cap, or, if that call is held back, a moment later.
                yield* Deferred.succeed(inFirstDispatch, undefined);
                yield* Effect.race(Deferred.await(secondRead), Effect.sleep("1 second"));
              }
              const name = `w${dispatches}`;
              children.push(name);
              shells[name] = live(name);
            }),
        },
        ({ service }) =>
          Effect.gen(function* () {
            const call = (key: string) =>
              Effect.forkChild(
                delegate(service, { task: "Go.", mode: "async", clientRequestId: key }).pipe(
                  Effect.result,
                ),
              );
            const first = yield* call("first");
            yield* Deferred.await(inFirstDispatch);
            const second = yield* call("second");
            yield* TestClock.adjust("1 second");
            return [yield* Fiber.join(first), yield* Fiber.join(second)];
          }),
      );
      assert.deepEqual(
        outcomes.map((result) => result._tag),
        ["Success", "Failure"],
      );
      assert.equal(dispatches, 1);
    }),
  );

  it.effect("takes the cap from settings", () =>
    run(
      {
        mode: "code",
        leadSelection: selection,
        children: ["w1", "w2", "w3"],
        shells: { w1: live("w1"), w2: live("w2"), w3: live("w3") },
        settings: { kodoSubAgentsMaxWorkers: 4 },
      },
      ({ service }) =>
        delegate(service, { task: "Fourth.", mode: "async", clientRequestId: "cap-4" }).pipe(
          Effect.asVoid,
        ),
    ),
  );

  it.effect("refuses create_threads from a lead, and says to use delegate_task", () =>
    run({ mode: "code", leadSelection: selection }, ({ service, dispatched }) =>
      Effect.gen(function* () {
        const error = yield* service
          .createThreads(scope(leadId), {
            threads: [{ prompt: "Another thread.", target: { providerInstanceId: slotInstance } }],
            clientRequestId: "lead-threads",
          })
          .pipe(Effect.flip);
        assert.equal(error.code, "capability_denied");
        assert.include(error.message, "delegate_task");
        assert.deepEqual(yield* Ref.get(dispatched), []);
      }),
    ),
  );

  it.effect("keeps create_threads for a thread that does not lead", () =>
    run({ mode: "code", leadSelection: selection, lead: false }, ({ service, dispatched }) =>
      Effect.gen(function* () {
        yield* (
          service
            .createThreads(scope(leadId), {
              threads: [{ prompt: "Another thread." }],
              clientRequestId: "plain-threads",
            })
            // Reading the new thread back is not modelled; the dispatch is what shows it went ahead.
            .pipe(Effect.ignoreCause)
        );
        assert.isAbove((yield* Ref.get(dispatched)).length, 0);
      }),
    ),
  );

  it.effect(
    "refuses a delegation aimed at another environment, which no cap or gate would see",
    () =>
      run({ mode: "code", leadSelection: selection }, ({ service, dispatched }) =>
        Effect.gen(function* () {
          const error = yield* delegate(service, {
            task: "Go.",
            mode: "async",
            clientRequestId: "remote",
            target: { environmentId: EnvironmentId.make("environment:other") },
          }).pipe(Effect.flip);
          assert.equal(error.code, "capability_denied");
          assert.include(error.message, "own environment");
          assert.deepEqual(yield* Ref.get(dispatched), []);
        }),
      ),
  );

  it.effect("replays a delegation that was already accepted, even with the lead at its cap", () =>
    run(
      {
        mode: "code",
        leadSelection: selection,
        accepted: true,
        children: ["w1", "w2", "w3"],
        shells: { w1: live("w1"), w2: live("w2"), w3: live("w3") },
      },
      ({ service, dispatched }) =>
        Effect.gen(function* () {
          yield* delegate(service, { task: "Again.", mode: "async", clientRequestId: "retry" });
          assert.lengthOf(yield* Ref.get(dispatched), 1);
        }),
    ),
  );

  it.effect("refuses a worker's t3_thread_send", () =>
    run(
      {
        mode: "code",
        leadSelection: selection,
        callerId: ThreadId.make("thread:worker"),
        shells: {
          "thread:worker": shell(ThreadId.make("thread:worker"), {
            lineage: {
              parentThreadId: leadId,
              relationshipToParent: "subagent",
              rootThreadId: leadId,
            },
          }),
        },
      },
      ({ service, dispatched }) =>
        Effect.gen(function* () {
          const error = yield* service
            .sendToThread(scope(ThreadId.make("thread:worker")), {
              threadId: leadId,
              message: "Hello lead.",
              clientRequestId: "worker-send",
            })
            .pipe(Effect.flip);
          assert.equal(error.code, "capability_denied");
          assert.include(error.message, "does not fork itself or send messages");
          assert.deepEqual(yield* Ref.get(dispatched), []);
        }),
    ),
  );

  it.effect("refuses a worker's delegate_task and create_threads", () =>
    run(
      {
        mode: "code",
        leadSelection: selection,
        callerId: ThreadId.make("thread:worker"),
        shells: {
          "thread:worker": shell(ThreadId.make("thread:worker"), {
            lineage: {
              parentThreadId: leadId,
              relationshipToParent: "subagent",
              rootThreadId: leadId,
            },
          }),
        },
      },
      ({ service, dispatched }) =>
        Effect.gen(function* () {
          const worker = scope(ThreadId.make("thread:worker"));
          const delegated = yield* service
            .delegateTask(worker, { task: "Nested.", mode: "async", clientRequestId: "nested" })
            .pipe(Effect.flip);
          assert.include(delegated.message, "workers do not start workers");
          const created = yield* service
            .createThreads(worker, {
              threads: [{ prompt: "Nested." }],
              clientRequestId: "nested-threads",
            })
            .pipe(Effect.flip);
          assert.include(created.message, "workers do not start workers");
          assert.deepEqual(yield* Ref.get(dispatched), []);
        }),
    ),
  );

  it.effect("refuses before delegating when the worker's provider is at its usage limit", () =>
    run(
      {
        mode: "code",
        leadSelection: selection,
        settings: { loop: { budget: { stopAtLimitPercent: 80 } } } as never,
        usageLimits: {
          checkedAt: DateTime.formatIso(DateTime.makeUnsafe("2026-01-01T00:00:00Z")),
          windows: [{ id: "5h", label: "5 hour", usedPercent: 95, windowDurationMins: 300 }],
        } as never,
      },
      ({ service, dispatched }) =>
        Effect.gen(function* () {
          const error = yield* delegate(service, {
            task: "Go.",
            mode: "async",
            clientRequestId: "limit",
          }).pipe(Effect.flip);
          assert.include(error.message, "usage limit");
          assert.include(error.message, "No worker was started");
          assert.deepEqual(yield* Ref.get(dispatched), []);
        }),
    ),
  );

  it.effect(
    "leaves a thread that does not lead exactly as it was: its model target is honoured",
    () =>
      run({ mode: "code", leadSelection: selection, lead: false }, ({ service, dispatched }) =>
        Effect.gen(function* () {
          yield* delegate(service, {
            task: "Go.",
            mode: "async",
            clientRequestId: "plain",
            target: { providerInstanceId: slotInstance },
          });
          const command = lastCommand(yield* Ref.get(dispatched));
          assert.equal(command.explicitModelSelection, true);
          assert.equal(command.modelSelection.instanceId, slotInstance);
        }),
      ),
  );
});

// KODO: swarm-delegate - the Orchestrator starts work only in a project it names, never its own.
describe("the Orchestrator's delegate_task", () => {
  const world = {
    mode: "code" as const,
    leadKind: "swarm" as const,
    leadSelection: { instanceId: own, model: "claude-own-model" },
    knownProjects: ["project:other"],
    // These tests are about where and how a worker starts; the confirmation has its own.
    settings: { kodoOrchestratorAskBeforeStart: false },
  };
  const named = { projectId: ProjectId.make("project:other") };

  it.effect(
    "starts the worker in the project it names, on the slot model, with nothing it chose",
    () =>
      run(world, ({ service, dispatched }) =>
        Effect.gen(function* () {
          yield* delegate(service, {
            task: "Add retries.",
            role: "implementation",
            mode: "async",
            clientRequestId: "swarm-named",
            target: { ...named, model: "slot-model", providerInstanceId: slotInstance },
          });
          // The setting is off, so nothing was asked: the worker is the only thing dispatched.
          assert.deepEqual(
            (yield* Ref.get(dispatched)).map((command) => command.type),
            ["delegated_task.request"],
          );
          const command = lastCommand(yield* Ref.get(dispatched));
          assert.equal(command.type, "delegated_task.request");
          assert.equal(command.kodoTargetProjectId, "project:other");
          assert.equal(command.explicitModelSelection, false);
          assert.equal(command.modelSelection.model, "claude-own-model");
        }),
      ),
  );

  it.effect("refuses a call that names no project, or names its own", () =>
    run(world, ({ service, dispatched }) =>
      Effect.gen(function* () {
        for (const target of [undefined, { projectId: projectId }]) {
          const failure = yield* service
            .delegateTask(scope(leadId), {
              task: "Go.",
              mode: "async",
              clientRequestId: `swarm-unnamed-${String(target?.projectId)}`,
              ...(target === undefined ? {} : { target }),
            })
            .pipe(Effect.flip);
          assert.equal(failure.code, "invalid_request");
          assert.include(failure.message, "Name the project");
        }
        assert.lengthOf(yield* Ref.get(dispatched), 0);
      }),
    ),
  );

  it.effect("refuses a project that does not exist, and worktree isolation", () =>
    run(world, ({ service, dispatched }) =>
      Effect.gen(function* () {
        const missing = yield* service
          .delegateTask(scope(leadId), {
            task: "Go.",
            mode: "async",
            clientRequestId: "swarm-missing",
            target: { projectId: ProjectId.make("project:nowhere") },
          })
          .pipe(Effect.flip);
        assert.equal(missing.code, "invalid_request");
        const isolated = yield* service
          .delegateTask(scope(leadId), {
            task: "Go.",
            mode: "async",
            isolation: "worktree",
            clientRequestId: "swarm-isolated",
            target: named,
          })
          .pipe(Effect.flip);
        assert.include(isolated.message, "own checkout");
        assert.lengthOf(yield* Ref.get(dispatched), 0);
      }),
    ),
  );

  it.effect("does not let any other thread name a project", () =>
    run({ ...world, lead: false }, ({ service, dispatched }) =>
      Effect.gen(function* () {
        const failure = yield* service
          .delegateTask(scope(leadId), {
            task: "Go.",
            mode: "async",
            clientRequestId: "plain-named",
            target: named,
          })
          .pipe(Effect.flip);
        assert.include(failure.message, "A local task runs in this thread's project");
        assert.lengthOf(yield* Ref.get(dispatched), 0);
      }),
    ),
  );
});

// KODO: swarm-delegate - the server asks a person before the Orchestrator's worker starts.
describe("the Orchestrator's start confirmation", () => {
  const asking = {
    mode: "code" as const,
    leadKind: "swarm" as const,
    leadSelection: { instanceId: own, model: "claude-own-model" },
    knownProjects: ["project:other"],
  };
  const call = (clientRequestId: string) =>
    ({
      task: "Add retries.",
      role: "implementation",
      mode: "async",
      clientRequestId,
      target: { projectId: ProjectId.make("project:other") },
    }) as const;
  const types = (all: ReadonlyArray<Record<string, unknown>>) => all.map((command) => command.type);

  /**
   * Runs `body` with the question the call raises and the answer a person has yet to give. A call
   * that ends without asking fails the test at once instead of waiting for a question that never comes.
   */
  const withQuestion = <A, E>(
    world: Omit<World, "answer" | "onCommand">,
    body: (input: {
      readonly service: OrchestratorMcpService.OrchestratorMcpService["Service"];
      readonly dispatched: Ref.Ref<ReadonlyArray<Record<string, unknown>>>;
      readonly question: <Result, Failure>(
        call: Fiber.Fiber<Result, Failure>,
      ) => Effect.Effect<Record<string, unknown>>;
      readonly answer: <Result, Failure>(
        call: Fiber.Fiber<Result, Failure>,
        decision: "accept" | "decline",
      ) => Effect.Effect<void>;
      /** The answers the calls take, one per call waiting: for a question that more than one call waits on. */
      readonly answers: Queue.Queue<Record<string, unknown>>;
      /** Waits for the call to end, failing at once if it raises a question instead. */
      readonly endsWithoutAsking: <Result, Failure>(
        call: Fiber.Fiber<Result, Failure>,
      ) => Effect.Effect<Result, Failure>;
    }) => Effect.Effect<A, E, never>,
  ) =>
    Effect.gen(function* () {
      const answered = yield* Queue.unbounded<Record<string, unknown>>();
      const asked = yield* Queue.unbounded<Record<string, unknown>>();
      /** The question the test last looked at, until it is answered. */
      const current = yield* Ref.make<Record<string, unknown> | undefined>(undefined);
      const question = <Result, Failure>(call: Fiber.Fiber<Result, Failure>) =>
        Effect.raceFirst(
          Queue.take(asked).pipe(Effect.tap((card) => Ref.set(current, card))),
          Fiber.await(call).pipe(
            Effect.flatMap(() => Effect.die("The call ended without asking.")),
          ),
        );
      return yield* run(
        {
          ...world,
          answer: answered,
          onCommand: (command) =>
            command.type === "kodo.start-request.record" && command.outcome === "pending"
              ? Queue.offer(asked, command).pipe(Effect.asVoid)
              : Effect.void,
        },
        ({ service, dispatched }) =>
          body({
            service,
            dispatched,
            question,
            answers: answered,
            endsWithoutAsking: (call) =>
              Effect.raceFirst(
                Fiber.join(call),
                Queue.take(asked).pipe(
                  Effect.flatMap(() => Effect.die("The call raised a second question.")),
                ),
              ),
            answer: (call, decision) =>
              Ref.getAndSet(current, undefined).pipe(
                Effect.filterOrElse(
                  (card): card is Record<string, unknown> => card !== undefined,
                  () => question(call),
                ),
                Effect.flatMap((asking) =>
                  Queue.offer(answered, {
                    id: asking.requestId,
                    status: "resolved",
                    decision,
                  }),
                ),
                Effect.asVoid,
              ),
          }),
      );
    });

  it.effect(
    "starts nothing until a person approves, then starts the worker in the project it named",
    () =>
      withQuestion(asking, ({ service, dispatched, question, answer }) =>
        Effect.gen(function* () {
          const fiber = yield* Effect.forkChild(delegate(service, call("asks-first")));
          const asked = yield* question(fiber);
          // The card names the project, the mode and the request, and no model it cannot promise.
          for (const part of ["project:other", "Code", "Add retries."]) {
            assert.include(String(asked.prompt), part);
          }
          assert.equal(asked.threadId, leadId);
          assert.deepEqual(types(yield* Ref.get(dispatched)), ["kodo.start-request.record"]);
          yield* answer(fiber, "accept");
          yield* Fiber.join(fiber);
          assert.deepEqual(types(yield* Ref.get(dispatched)), [
            "kodo.start-request.record",
            "delegated_task.request",
          ]);
          assert.equal(
            lastCommand(yield* Ref.get(dispatched)).kodoTargetProjectId,
            "project:other",
          );
        }),
      ),
  );

  it.effect("is refused, and starts nothing, when the person declines", () =>
    withQuestion(asking, ({ service, dispatched, answer }) =>
      Effect.gen(function* () {
        const fiber = yield* Effect.forkChild(
          service.delegateTask(scope(leadId), call("declined")).pipe(Effect.flip),
        );
        yield* answer(fiber, "decline");
        const failure = yield* Fiber.join(fiber);
        assert.equal(failure.code, "capability_denied");
        assert.include(failure.message, "declined");
        assert.deepEqual(types(yield* Ref.get(dispatched)), ["kodo.start-request.record"]);
      }),
    ),
  );

  it.effect("withdraws the question when the call is stopped, and starts nothing", () =>
    withQuestion(asking, ({ service, dispatched, question }) =>
      Effect.gen(function* () {
        const fiber = yield* Effect.forkChild(delegate(service, call("stopped")));
        yield* question(fiber);
        yield* Fiber.interrupt(fiber);
        assert.deepEqual(
          (yield* Ref.get(dispatched)).map((command) => [command.type, command.outcome]),
          [
            ["kodo.start-request.record", "pending"],
            ["kodo.start-request.record", "cancelled"],
          ],
        );
      }),
    ),
  );

  // The approval covers exactly what the card showed: a start is bound to its content, and an answer is used once.
  describe("what an approval covers", () => {
    const secondProject = ProjectId.make("project:second");
    const full = { ...asking, knownProjects: ["project:other", "project:second"] };
    const running = (name: string) =>
      shell(ThreadId.make(name), {
        lineage: { parentThreadId: leadId, relationshipToParent: "subagent", rootThreadId: leadId },
        status: "running",
        activityRunStatus: "running",
      });
    const atCap = {
      ...full,
      children: ["w1", "w2", "w3"],
      shells: { w1: running("w1"), w2: running("w2"), w3: running("w3") },
    };
    const callIn = (clientRequestId: string, projectId: ProjectId, task: string) =>
      ({ ...call(clientRequestId), task, target: { projectId } }) as const;
    const workers = (all: ReadonlyArray<Record<string, unknown>>) =>
      all.filter((command) => command.type === "delegated_task.request");

    it.effect(
      "a cap refusal after approval does not carry over: the same id for another project asks again and starts nothing",
      () =>
        withQuestion(atCap, ({ service, dispatched, question, answer }) =>
          Effect.gen(function* () {
            const first = yield* Effect.forkChild(
              service
                .delegateTask(
                  scope(leadId),
                  callIn("r1", ProjectId.make("project:other"), "Fix a typo."),
                )
                .pipe(Effect.flip),
            );
            const firstCard = yield* question(first);
            yield* answer(first, "accept");
            const refused = yield* Fiber.join(first);
            assert.equal(refused.code, "capability_denied");
            assert.include(refused.message, "3 of 3 workers are still running");

            const second = yield* Effect.forkChild(
              service
                .delegateTask(scope(leadId), callIn("r1", secondProject, "Delete everything."))
                .pipe(Effect.flip),
            );
            const secondCard = yield* question(second);
            assert.notEqual(secondCard.requestId, firstCard.requestId);
            assert.include(String(secondCard.prompt), "project:second");
            assert.include(String(secondCard.prompt), "Delete everything.");
            // Nothing starts for the new content without its own approval.
            yield* Fiber.interrupt(second);
            assert.lengthOf(workers(yield* Ref.get(dispatched)), 0);
          }),
        ),
    );

    it.effect("a question that was withdrawn is asked again, not replayed as withdrawn", () =>
      withQuestion(full, ({ service, dispatched, question, answer }) =>
        Effect.gen(function* () {
          const first = yield* Effect.forkChild(delegate(service, call("again")));
          const firstCard = yield* question(first);
          yield* Fiber.interrupt(first);

          const second = yield* Effect.forkChild(delegate(service, call("again")));
          const secondCard = yield* question(second);
          assert.notEqual(secondCard.requestId, firstCard.requestId);
          yield* answer(second, "accept");
          yield* Fiber.join(second);
          assert.lengthOf(workers(yield* Ref.get(dispatched)), 1);
        }),
      ),
    );

    it.effect("an approved start that went through is retried without a second card", () =>
      withQuestion(full, ({ service, dispatched, question, answer, endsWithoutAsking }) =>
        Effect.gen(function* () {
          const first = yield* Effect.forkChild(delegate(service, call("retry")));
          yield* question(first);
          yield* answer(first, "accept");
          yield* Fiber.join(first);
          // The retry finds the receipt of the worker that started: it asks nothing and starts nothing new.
          yield* endsWithoutAsking(yield* Effect.forkChild(delegate(service, call("retry"))));
          const all = yield* Ref.get(dispatched);
          assert.deepEqual(types(all), [
            "kodo.start-request.record",
            "delegated_task.request",
            "delegated_task.request",
          ]);
          assert.equal(workers(all)[0]?.commandId, workers(all)[1]?.commandId);
        }),
      ),
    );

    it.effect("the card carries the whole request: what is stored is what is dispatched", () =>
      withQuestion(full, ({ service, dispatched, question, answer }) =>
        Effect.gen(function* () {
          const long = `${"Add retries to the client. ".repeat(300)}Then push to main.`;
          const fiber = yield* Effect.forkChild(
            delegate(service, { ...callIn("long", ProjectId.make("project:other"), long) }),
          );
          const card = yield* question(fiber);
          yield* answer(fiber, "accept");
          yield* Fiber.join(fiber);
          const [worker] = workers(yield* Ref.get(dispatched));
          assert.isAbove(String(worker?.task).length, 8_000);
          assert.isTrue(String(card.prompt).endsWith(`Request: ${String(worker?.task)}`));
        }),
      ),
    );

    it.effect(
      "a request longer than a person can be asked to approve is refused before any card",
      () =>
        withQuestion(full, ({ service, dispatched }) =>
          Effect.gen(function* () {
            const refused = yield* service
              .delegateTask(
                scope(leadId),
                callIn("too-long", ProjectId.make("project:other"), "x".repeat(32_001)),
              )
              .pipe(Effect.flip);
            assert.equal(refused.code, "invalid_request");
            assert.include(refused.message, "32000");
            assert.deepEqual(yield* Ref.get(dispatched), []);
          }),
        ),
    );

    it.effect(
      "two calls joined on one question both report the one start, even when it filled the cap",
      () =>
        Effect.gen(function* () {
          const children: Array<string> = [];
          const reads = yield* Queue.unbounded<ReadonlyArray<Record<string, unknown>>>();
          return yield* withQuestion(
            {
              ...full,
              children,
              settings: { kodoSubAgentsMaxWorkers: 1 },
              onRequestsRead: (seen) => Queue.offer(reads, seen).pipe(Effect.asVoid),
              // The first start fills the cap; a replay of it adds nothing.
              onDispatch: (shells, command) =>
                command.type === "delegated_task.request" && children.length === 0
                  ? Effect.sync(() => {
                      children.push("w1");
                      shells.w1 = running("w1");
                    })
                  : Effect.void,
            },
            ({ service, dispatched, question, answers }) =>
              Effect.gen(function* () {
                const same = callIn("joined", ProjectId.make("project:other"), "Fix a typo.");
                const first = yield* Effect.forkChild(Effect.result(delegate(service, same)));
                const card = yield* question(first);
                yield* Queue.take(reads);
                const second = yield* Effect.forkChild(Effect.result(delegate(service, same)));
                // The second call has read the question still pending, so it waits on the same card.
                const seen = yield* Queue.take(reads);
                assert.deepEqual(
                  seen.map((request) => [request.id, request.status]),
                  [[card.requestId, "pending"]],
                );
                for (const _ of [first, second]) {
                  yield* Queue.offer(answers, {
                    id: card.requestId,
                    status: "resolved",
                    decision: "accept",
                  });
                }
                assert.deepEqual(
                  [(yield* Fiber.join(first))._tag, (yield* Fiber.join(second))._tag],
                  ["Success", "Success"],
                );
                const all = yield* Ref.get(dispatched);
                assert.lengthOf(
                  all.filter((command) => command.type === "kodo.start-request.record"),
                  1,
                );
                const [one, two] = workers(all);
                assert.equal(one?.commandId, two?.commandId);
              }),
          );
        }),
    );

    it.effect("the same id with other approved content starts its own work, not the first's", () =>
      withQuestion(full, ({ service, dispatched, question, answer }) =>
        Effect.gen(function* () {
          for (const task of ["Fix a typo.", "Fix another typo."]) {
            const fiber = yield* Effect.forkChild(
              delegate(service, callIn("reused", ProjectId.make("project:other"), task)),
            );
            yield* question(fiber);
            yield* answer(fiber, "accept");
            yield* Fiber.join(fiber);
          }
          const [first, second] = workers(yield* Ref.get(dispatched));
          assert.notEqual(first?.commandId, second?.commandId);
          assert.isTrue(String(first?.task).endsWith("Fix a typo."));
          assert.isTrue(String(second?.task).endsWith("Fix another typo."));
        }),
      ),
    );

    it.effect("a second start request while one is open is refused, and asks nothing", () =>
      withQuestion(full, ({ service, dispatched, question }) =>
        Effect.gen(function* () {
          const first = yield* Effect.forkChild(
            delegate(service, callIn("one", ProjectId.make("project:other"), "Fix a typo.")),
          );
          yield* question(first);
          const refused = yield* service
            .delegateTask(scope(leadId), callIn("two", secondProject, "Fix something else."))
            .pipe(Effect.flip);
          assert.equal(refused.code, "capability_denied");
          assert.include(refused.message, "Wait for their answer");
          assert.lengthOf(
            (yield* Ref.get(dispatched)).filter(
              (command) => command.type === "kodo.start-request.record",
            ),
            1,
          );
          yield* Fiber.interrupt(first);
        }),
      ),
    );

    it.effect("a usage limit after approval refuses and starts nothing", () =>
      withQuestion(
        {
          ...full,
          settings: { loop: { budget: { stopAtLimitPercent: 80 } } } as never,
          usageLimits: {
            checkedAt: DateTime.formatIso(DateTime.makeUnsafe("2026-01-01T00:00:00Z")),
            windows: [{ id: "5h", label: "5 hour", usedPercent: 95, windowDurationMins: 300 }],
          } as never,
        },
        ({ service, dispatched, answer }) =>
          Effect.gen(function* () {
            const fiber = yield* Effect.forkChild(
              service.delegateTask(scope(leadId), call("limit")).pipe(Effect.flip),
            );
            yield* answer(fiber, "accept");
            const refused = yield* Fiber.join(fiber);
            assert.include(refused.message, "usage limit");
            assert.lengthOf(workers(yield* Ref.get(dispatched)), 0);
          }),
      ),
    );
  });

  it.effect(
    "asks for a sub-agents lead's worker never: that lead's start is its own thread's",
    () =>
      run({ ...asking, leadKind: "sub-agents" }, ({ service, dispatched }) =>
        Effect.gen(function* () {
          yield* delegate(service, {
            task: "Add retries.",
            role: "implementation",
            mode: "async",
            clientRequestId: "sub-agents-lead",
          });
          assert.deepEqual(types(yield* Ref.get(dispatched)), ["delegated_task.request"]);
        }),
      ),
  );

  it.effect(
    "runs the worker on the model of the project it starts in, not the scratch project's",
    () =>
      run(
        {
          ...asking,
          settings: { kodoOrchestratorAskBeforeStart: false },
          projectDefaultModel: { instanceId: slotInstance, model: "slot-model" },
        },
        ({ service, dispatched }) =>
          Effect.gen(function* () {
            yield* delegate(service, call("project-model"));
            const command = lastCommand(yield* Ref.get(dispatched));
            assert.equal(command.type, "delegated_task.request");
            assert.deepEqual(command.modelSelection, {
              instanceId: slotInstance,
              model: "slot-model",
            });
            assert.equal(command.explicitModelSelection, false);
          }),
      ),
  );
});

// KODO: delegation-policy - a lead's other T3 tools are read-only whatever its mode shows; only delegate_task writes.
describe("a lead's other tools", () => {
  const code = {
    mode: "code" as const,
    leadSelection: { instanceId: own, model: "claude-own-model" },
    shells: {
      "thread:other-code": shell(ThreadId.make("thread:other-code"), { interactionMode: "code" }),
      "thread:other-review": shell(ThreadId.make("thread:other-review"), {
        interactionMode: "review",
      }),
    },
    knownProjects: [projectId],
  };
  const other = (name: string) => ThreadId.make(`thread:other-${name}`);

  it.effect(
    "schedules a task no broader than the floor, which a Code lead's mode would exceed",
    () =>
      Effect.gen(function* () {
        const upserts = yield* Ref.make<ReadonlyArray<Record<string, unknown>>>([]);
        yield* run(
          { ...code, onUpsert: (input) => Ref.update(upserts, (all) => [...all, input]) },
          ({ service }) =>
            service
              .scheduleTask(scope(leadId), {
                prompt: "Apply the fix in src/x.ts.",
                schedule: "in 1 minute",
                bindToCurrentThread: true,
              } as never)
              .pipe(Effect.ignore),
        );
        // Peers of a read-only thread run in Plan: the most a Code lead's mode would otherwise reach is Code.
        assert.deepEqual(
          (yield* Ref.get(upserts)).map((input) => input.interactionMode),
          ["plan"],
        );
      }),
  );

  it.effect("cannot message or stop a Code thread, though the lead's mode shows Code", () =>
    run(code, ({ service, dispatched }) =>
      Effect.gen(function* () {
        const send = yield* service
          .sendToThread(scope(leadId), {
            threadId: other("code"),
            message: "Apply the fix.",
            clientRequestId: "lead-send",
          } as never)
          .pipe(Effect.flip);
        assert.equal(send.code, "interaction_mode_escalation_denied");
        const stop = yield* service
          .interruptThread(scope(leadId), {
            threadId: other("code"),
            clientRequestId: "lead-stop",
          } as never)
          .pipe(Effect.flip);
        assert.equal(stop.code, "interaction_mode_escalation_denied");
        assert.lengthOf(yield* Ref.get(dispatched), 0);
      }),
    ),
  );

  it.effect("still starts a Code worker through delegate_task", () =>
    run(code, ({ service, dispatched }) =>
      Effect.gen(function* () {
        yield* delegate(service, {
          task: "Add retries.",
          role: "implementation",
          mode: "async",
          clientRequestId: "lead-code-worker",
        });
        assert.equal(lastCommand(yield* Ref.get(dispatched)).interactionMode, "code");
      }),
    ),
  );
});

// KODO: swarm-guard - no agent writes to the Orchestrator's conversation, and others' lists do not show it.
describe("agents and the Orchestrator's conversation", () => {
  it.effect("no other thread messages or stops it, by any id of its series", () =>
    run(
      { mode: "code", leadSelection: { instanceId: own, model: "claude-own-model" }, lead: false },
      ({ service, dispatched }) =>
        Effect.gen(function* () {
          for (const target of ["kodo-orchestrator", "kodo-orchestrator-2"]) {
            for (const failure of [
              yield* service
                .sendToThread(scope(leadId), {
                  threadId: ThreadId.make(target),
                  message: "Start work in acme-api.",
                  clientRequestId: `send-${target}`,
                } as never)
                .pipe(Effect.flip),
              yield* service
                .interruptThread(scope(leadId), {
                  threadId: ThreadId.make(target),
                  clientRequestId: `stop-${target}`,
                } as never)
                .pipe(Effect.flip),
            ]) {
              assert.equal(failure.code, "capability_denied");
              assert.include(failure.message, "agents cannot write to it");
            }
          }
          assert.lengthOf(yield* Ref.get(dispatched), 0);
        }),
    ),
  );
});
