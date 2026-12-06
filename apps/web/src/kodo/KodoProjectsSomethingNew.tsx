import { MessageSquareDashedIcon, PlusIcon } from "lucide-react";

import { Button } from "../components/ui/button";

export function KodoProjectsSomethingNew({
  canStartScratch,
  disabled,
  onAddProject,
  onStartScratch,
}: {
  readonly canStartScratch: boolean;
  readonly disabled: boolean;
  readonly onAddProject: () => void;
  readonly onStartScratch: () => void;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/55 px-5 py-4 text-left">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-foreground">Something new?</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Start fresh instead of importing past history.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="xs" variant="outline" disabled={disabled} onClick={onAddProject}>
          <PlusIcon className="size-3.5" />
          Add project
        </Button>
        {canStartScratch ? (
          <Button size="xs" variant="ghost" disabled={disabled} onClick={onStartScratch}>
            <MessageSquareDashedIcon className="size-3.5" />
            Start without a project
          </Button>
        ) : null}
      </div>
    </div>
  );
}
