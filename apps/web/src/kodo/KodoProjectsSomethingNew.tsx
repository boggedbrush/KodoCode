import { MessageSquareDashedIcon, PlusIcon } from "lucide-react";

import { Button } from "../components/ui/button";
import { T } from "gt-react";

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
        <h3 className="text-sm font-semibold text-foreground">
          <T>Something new?</T>
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          <T>Start fresh instead of importing past history.</T>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="xs" variant="outline" disabled={disabled} onClick={onAddProject}>
          <PlusIcon className="size-3.5" />
          <T>Add project</T>
        </Button>
        {canStartScratch ? (
          <Button size="xs" variant="ghost" disabled={disabled} onClick={onStartScratch}>
            <MessageSquareDashedIcon className="size-3.5" />
            <T>Start without a project</T>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
