import { FolderOpenIcon } from "lucide-react";
import { T, Var } from "gt-react";

export function KodoProjectsEmptyState({ label }: { readonly label: string }) {
  return (
    <div
      data-kodo-stagger
      className="flex items-start gap-3.5 rounded-2xl border border-border/60 bg-card/50 p-5 text-left"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border bg-background/70 text-muted-foreground">
        <FolderOpenIcon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">
          <T>
            No recent agent history found on <Var>{label}</Var> yet.
          </T>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          <T>You can open any project folder right after setup.</T>
        </p>
      </div>
    </div>
  );
}
