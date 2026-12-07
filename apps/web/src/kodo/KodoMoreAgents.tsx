import { type EnvironmentId, ProviderDriverKind } from "@t3tools/contracts";
import { providerClients } from "@t3tools/client-runtime/provider-clients";
import type { CSSProperties } from "react";

import { ProviderInstanceIcon } from "../components/chat/ProviderInstanceIcon";
import { isConfiguredAcpRegistryAgent } from "../components/settings/AddProviderInstanceDialog.logic";
import { useEnvironmentQuery } from "../state/query";
import { serverEnvironment } from "../state/server";
import { msg, useGT } from "gt-react";

const ACP_REGISTRY_DRIVER = ProviderDriverKind.make("acpRegistry");
// Fetched once for the welcome page; enough to fill the fold after filtering.
const REGISTRY_FETCH_LIMIT = 24;
const SHOWN_IN_FOLD = 8;
const SHOWN_IN_PREVIEW = 6;
// Registry entries that are the built-in agents already shown in the carousel.
const FIRST_CLASS_REGISTRY_AGENT_IDS = new Set(
  providerClients.definitions.flatMap((definition) => definition.acpRegistryAgentIds ?? []),
);

export const KODO_MORE_AGENTS_LABEL = msg("Don’t see a familiar face? Let’s add more.");

interface RegistryAgent {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly icon: string | null;
}

/**
 * ACP Registry agents that are not in the welcome carousel: not a built-in agent and not
 * already added on this computer. Fetches only when the registry is allowed.
 */
export function useKodoRegistryAgents(
  environmentId: EnvironmentId,
  enabled: boolean,
  providerInstances: Parameters<typeof isConfiguredAcpRegistryAgent>[0] | undefined,
) {
  const search = useEnvironmentQuery(
    enabled
      ? serverEnvironment.searchAcpRegistry({
          environmentId,
          input: { query: "", limit: REGISTRY_FETCH_LIMIT },
        })
      : null,
  );
  const agents: ReadonlyArray<RegistryAgent> =
    search.data?.agents.filter(
      (agent) =>
        !FIRST_CLASS_REGISTRY_AGENT_IDS.has(agent.id) &&
        !isConfiguredAcpRegistryAgent(providerInstances ?? {}, agent.id),
    ) ?? [];
  return { agents, loading: search.isPending && search.data === null };
}

function RegistryIcon({
  agent,
  className,
}: {
  readonly agent: RegistryAgent;
  readonly className: string;
}) {
  return (
    <ProviderInstanceIcon
      driverKind={ACP_REGISTRY_DRIVER}
      displayName={agent.name}
      acpRegistryAgentId={agent.id}
      acpRegistryIconUrl={agent.icon ?? undefined}
      iconClassName={className}
    />
  );
}

// The fold's closed preview: logos of agents to add, none of which are in the carousel.
export function KodoRegistryLogoStack({
  agents,
}: {
  readonly agents: ReadonlyArray<RegistryAgent>;
}) {
  if (agents.length === 0) return null;
  return (
    <span className="flex items-center gap-2 opacity-60 grayscale" aria-hidden>
      {agents.slice(0, SHOWN_IN_PREVIEW).map((agent) => (
        <RegistryIcon key={agent.id} agent={agent} className="size-3.5 rounded-sm" />
      ))}
    </span>
  );
}

/** Registry agents to add, as logo cards. Each opens the add-agent dialog on the registry. */
export function KodoRegistryAgents({
  agents,
  loading,
  disabled,
  onAdd,
}: {
  readonly agents: ReadonlyArray<RegistryAgent>;
  readonly loading: boolean;
  readonly disabled: boolean;
  readonly onAdd: () => void;
}) {
  const gt = useGT();
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-2 py-2 sm:grid-cols-2" aria-busy>
        {["a", "b", "c", "d"].map((slot) => (
          <div key={slot} className="h-14 rounded-xl bg-muted/60" />
        ))}
      </div>
    );
  }
  if (agents.length === 0) return null;
  return (
    <div className="grid grid-cols-1 gap-2 py-2 sm:grid-cols-2">
      {agents.slice(0, SHOWN_IN_FOLD).map((agent, index) => (
        <button
          key={agent.id}
          type="button"
          data-kodo-registry-agent
          disabled={disabled}
          aria-label={gt`Add ${{ name: agent.name }}`}
          style={{ "--kodo-step": index } as CSSProperties}
          className="flex min-w-0 items-center gap-3 rounded-xl border bg-background/40 p-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:opacity-60"
          onClick={onAdd}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background/60 text-foreground">
            <RegistryIcon agent={agent} className="size-5 rounded-sm" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-foreground">{agent.name}</span>
            {agent.description ? (
              <span className="block truncate text-xs text-muted-foreground">
                {agent.description}
              </span>
            ) : null}
          </span>
        </button>
      ))}
    </div>
  );
}
