import type { EnvironmentId } from "@t3tools/contracts";
import type { CSSProperties } from "react";

import { APP_BASE_NAME } from "../branding";
import { ProjectFavicon } from "../components/ProjectFavicon";
import { T, Var, part, plural, useGT } from "gt-react";

const NAMED_PROJECTS = 3;

interface SuggestedProject {
  readonly environmentId: EnvironmentId;
  readonly path: string;
  readonly title: string;
  readonly lastActiveAt: string | null;
}

/**
 * The welcome page's import row, in Kodo's voice: asks about the projects the checkbox would
 * bring over by name and with their own icons (most recent first), so the offer reads as
 * picking up where the user left off rather than a generic "Import projects" line.
 */
export function KodoProjectsInvite({
  suggested,
  selectedCount,
  sourcesLabel,
}: {
  readonly suggested: ReadonlyArray<SuggestedProject>;
  readonly selectedCount: number;
  readonly sourcesLabel: string;
}) {
  const gt = useGT();
  const named = [...suggested]
    .sort((a, b) => (b.lastActiveAt ?? "").localeCompare(a.lastActiveAt ?? ""))
    .slice(0, NAMED_PROJECTS);
  const more = suggested.length - named.length;
  const list = (conjunction: string) => (
    <>
      {named.map((project, index) => (
        <span key={project.path}>
          <ProjectChip project={project} step={index} />
          {joiner(index, named.length, more, conjunction)}
        </span>
      ))}
      {more > 0 ? gt`${{ more }} more` : null}
    </>
  );
  return (
    <span data-kodo-projects-invite className="block min-w-0 flex-1">
      {selectedCount > 0 ? (
        <>
          <span className="block text-sm font-medium text-foreground">
            {gt`Bringing ${plural(
              { count: selectedCount },
              {
                one: part`${{ count: selectedCount }} project`,
                other: part`${{ count: selectedCount }} projects`,
              },
            )} over, threads included.`}
          </span>
          <span className="block text-sm leading-7 text-muted-foreground">
            <T>
              Right where you left off in <Var>{list(gt`and`)}</Var>.
            </T>
          </span>
        </>
      ) : (
        <>
          <span className="block text-sm leading-7 font-medium text-foreground">
            <T>
              Want to keep working on <Var>{list(gt`or`)}</Var>?
            </T>
          </span>
          <span className="block text-sm text-muted-foreground">
            <T>
              <Var>{APP_BASE_NAME}</Var> is ready to pick up right where you left off.
            </T>
          </span>
        </>
      )}
      <span className="mt-0.5 block text-xs text-muted-foreground">
        <T>
          Found in your <Var>{sourcesLabel}</Var> history.
        </T>
      </span>
    </span>
  );
}

function ProjectChip({
  project,
  step,
}: {
  readonly project: SuggestedProject;
  readonly step: number;
}) {
  return (
    <span
      data-kodo-project-chip
      style={{ "--kodo-step": step } as CSSProperties}
      className="inline-flex items-center gap-1.5 rounded-md bg-muted py-0.5 pr-1.5 pl-1 align-middle leading-5"
    >
      <ProjectFavicon
        project={{
          environmentId: project.environmentId,
          workspaceRoot: project.path,
          title: project.title,
          faviconPath: null,
          projectIcon: null,
        }}
        className="size-4.5"
      />
      {project.title}
    </span>
  );
}

// "X, Y, or Z" (or "and"), where a trailing "N more" counts as the last item.
function joiner(index: number, count: number, more: number, conjunction: string): string {
  const total = count + (more > 0 ? 1 : 0);
  const position = index + 1;
  if (position === total) return "";
  if (position === total - 1) return total === 2 ? ` ${conjunction} ` : `, ${conjunction} `;
  return ", ";
}
