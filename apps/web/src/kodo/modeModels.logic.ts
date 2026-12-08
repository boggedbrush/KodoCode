// Composer-side view of per-mode models: what the composer shows for the thread's mode, from the
// same rule the server applies at turn start (@t3tools/shared/kodoModeModel).
import type {
  KodoModeModels,
  KodoRunModel,
  ModelSelection,
  ProjectId,
  ServerProvider,
  ServerSettings,
  ThreadInteractionMode,
} from "@t3tools/contracts";
import {
  type KodoModeModelThread,
  type KodoResolvedModel,
  kodoAvailabilityFromProviders,
  kodoInstanceTurnedOff,
  kodoModeHasDefault,
  kodoModeModelSlot,
  kodoThreadOwnModel,
  resolveKodoModeModelSelection,
} from "@t3tools/shared/kodoModeModel";
import { msg } from "gt-react";

import { m, type MessageResolver } from "../i18n/messages";

export type KodoModelNote =
  | { readonly kind: "mode-default"; readonly label: string; readonly title: string }
  | { readonly kind: "picked"; readonly label: string; readonly title: string }
  | { readonly kind: "unavailable"; readonly label: string; readonly title: string };

export interface KodoComposerModel {
  readonly resolved: KodoResolvedModel;
  /** The thread's own model, which a send carries when no default is shown. */
  readonly own: ModelSelection;
  /** The configured selection the composer shows in place of the draft's, or null. */
  readonly shown: ModelSelection | null;
  readonly note: KodoModelNote | null;
}

const MODE_LABEL: Record<string, string> = {
  ask: msg("Ask"),
  plan: msg("Design"),
  code: msg("Code"),
  review: msg("Review"),
  orchestrator: msg("Lead"), // KODO: sub-agents - a lead's turns read the Orchestrator slot
};

export { kodoModeHasDefault };

/** What a note says for the model of a thread that leads sub-agents ("Lead model", "Lead default"). */
const KODO_LEAD_LABEL = MODE_LABEL.orchestrator!;

export function resolveKodoComposerModel(input: {
  /** A thread mode, or `orchestrator` while the thread leads sub-agents. */
  readonly mode: ThreadInteractionMode | "orchestrator" | undefined;
  readonly thread: KodoModeModelThread | null | undefined;
  readonly modeModels: KodoModeModels;
  readonly providers: ReadonlyArray<ServerProvider>;
  /** The driver a thread that cannot switch providers is tied to, else null. */
  readonly lockedDriver: string | null;
  /** The draft holds a pick made in this composer. */
  readonly explicitPick: boolean;
  /** Provider instances settings turn off, for the project the thread belongs to. */
  readonly instanceSettings?: {
    readonly settings: Pick<ServerSettings, "providerInstances" | "projectSettingsOverrides">;
    readonly projectId: ProjectId | null;
  };
  /** Components pass `useMessages()`; code outside React keeps the default. */
  readonly resolve?: MessageResolver;
}): KodoComposerModel | null {
  const resolve = input.resolve ?? m;
  if (input.thread == null || !kodoModeHasDefault(input.modeModels, input.mode)) return null;
  const own = kodoThreadOwnModel(input.thread);
  const providerCheck = kodoAvailabilityFromProviders(input.providers);
  const resolved = resolveKodoModeModelSelection({
    mode: input.mode,
    own,
    modeModels: input.modeModels,
    availability: (selection) => {
      const reason = providerCheck(selection);
      if (reason !== null) return reason;
      if (
        input.instanceSettings !== undefined &&
        kodoInstanceTurnedOff(
          input.instanceSettings.settings,
          input.instanceSettings.projectId,
          selection.instanceId,
        )
      ) {
        return "its provider is turned off for this project";
      }
      const driver = input.providers.find((p) => p.instanceId === selection.instanceId)?.driver;
      return input.lockedDriver !== null && driver !== input.lockedDriver
        ? "this thread cannot switch providers"
        : null;
    },
  });
  const label = resolve(
    input.mode === "orchestrator"
      ? KODO_LEAD_LABEL
      : (MODE_LABEL[kodoModeModelSlot(input.mode)] ?? msg("Mode")),
  );
  if (input.explicitPick) {
    return {
      resolved,
      own,
      shown: null,
      note: {
        kind: "picked",
        label: resolve(msg("picked")),
        title:
          input.mode === "orchestrator"
            ? resolve(
                msg`You picked this model for the next message. ${{ label }} runs on ${{ model: resolved.selection.model }}; it applies again after you send.`,
              )
            : resolve(
                msg`You picked this model for the next message. ${{ label }} defaults to ${{ model: resolved.selection.model }}; it applies again after you send or switch mode.`,
              ),
      },
    };
  }
  if (resolved.unavailable !== null) {
    return {
      resolved,
      own,
      shown: null,
      note: {
        kind: "unavailable",
        label:
          input.mode === "orchestrator"
            ? resolve(msg("Lead model unavailable"))
            : resolve(msg`${{ label }} default unavailable`),
        title: resolve(
          msg`${{ model: resolved.unavailable.wanted.model }} is unavailable (${{ reason: resolved.unavailable.reason }}), so this message uses the thread's model.`,
        ),
      },
    };
  }
  const providerChange = kodoProviderChange(
    input.providers,
    input.thread.modelSelection,
    resolved.selection,
  );
  return {
    resolved,
    own,
    shown: resolved.selection,
    note: {
      kind: "mode-default",
      label:
        input.mode === "orchestrator"
          ? resolve(msg("Lead model"))
          : resolve(msg`${{ label }} default`),
      title:
        (input.mode === "orchestrator"
          ? resolve(
              msg(
                "This thread leads sub-agents, so its turns run on the Lead / Shō (将) model (Settings, Models by mode).",
              ),
            )
          : resolve(msg`${{ label }} mode runs on this model (Settings, Models by mode).`)) +
        " " +
        resolve(msg("Pick another model to override it for the next message.")) +
        (providerChange === null
          ? ""
          : " " +
            resolve(
              msg`This message runs on ${{ to: providerChange.to }} instead of ${{ from: providerChange.from }}, and the conversation carries over as a summary.`,
            )),
    },
  };
}

const providerName = (providers: ReadonlyArray<ServerProvider>, instanceId: string) => {
  const provider = providers.find((entry) => entry.instanceId === instanceId);
  return provider?.displayName ?? provider?.driver ?? instanceId;
};

/**
 * The provider names of a switch that replaces the live conversation with a summary of it, as the
 * server's handoff does; null when the model stays on the same provider (or one that continues it).
 */
export function kodoProviderChange(
  providers: ReadonlyArray<ServerProvider>,
  from: ModelSelection,
  to: ModelSelection,
): { readonly from: string; readonly to: string } | null {
  if (from.instanceId === to.instanceId) return null;
  const source = providers.find((entry) => entry.instanceId === from.instanceId);
  const target = providers.find((entry) => entry.instanceId === to.instanceId);
  const sharesConversation =
    source?.continuation?.groupKey !== undefined &&
    source.driver === target?.driver &&
    source.continuation.groupKey === target.continuation?.groupKey;
  return sharesConversation
    ? null
    : {
        from: providerName(providers, from.instanceId),
        to: providerName(providers, to.instanceId),
      };
}

/**
 * What the timeline says about a run whose mode default could not run, from the record the server
 * keeps on it: the model that ran and why the wanted one did not. Null when nothing was displaced.
 */
export function kodoRunModelNotice(
  run: { readonly modelSelection: ModelSelection; readonly kodoModel?: KodoRunModel | undefined },
  modelName: (selection: ModelSelection) => string,
  providerLabel: (instanceId: ModelSelection["instanceId"]) => string = (instanceId) => instanceId,
  resolve: MessageResolver = m,
): { readonly label: string; readonly detail: string } | null {
  const unavailable = run.kodoModel?.unavailable;
  if (unavailable === undefined) return null;
  // The wanted model is named with its provider when that is not the provider that ran.
  const wanted =
    unavailable.wanted.instanceId === run.modelSelection.instanceId
      ? modelName(unavailable.wanted)
      : resolve(
          msg`${{ model: modelName(unavailable.wanted) }} on ${{ provider: providerLabel(unavailable.wanted.instanceId) }}`,
        );
  return {
    label: resolve(msg`Used ${{ model: modelName(run.modelSelection) }}`),
    detail: resolve(
      msg`${{ wanted }} not used: ${{ reason: unavailable.reason.replace(/\.$/, "") }}`,
    ),
  };
}
