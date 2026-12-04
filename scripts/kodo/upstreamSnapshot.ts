import { git, gitOrThrow, isAncestor } from "./git.ts";

const message = (source: string): string =>
  `chore(upstream): import T3 Code snapshot\n\nUpstream-commit: ${source}`;

// Keep the source tree and a real merge base, without linking to T3 Code's commits.
export const createUpstreamSnapshot = (root: string, source: string, parent?: string): string => {
  const date = gitOrThrow(root, ["show", "-s", "--format=%cI", source]).trim();
  return gitOrThrow(
    root,
    [
      "commit-tree",
      `${source}^{tree}`,
      ...(parent === undefined ? [] : ["-p", parent]),
      "--no-gpg-sign",
      "-m",
      message(source),
    ],
    {
      GIT_AUTHOR_NAME: "Kodo upstream import",
      GIT_AUTHOR_EMAIL: "upstream-import@kodo.invalid",
      GIT_AUTHOR_DATE: date,
      GIT_COMMITTER_NAME: "Kodo upstream import",
      GIT_COMMITTER_EMAIL: "upstream-import@kodo.invalid",
      GIT_COMMITTER_DATE: date,
    },
  ).trim();
};

const commitId = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;

export const hasUpstreamSnapshot = (root: string, source: string, snapshot: string): boolean => {
  if (
    source === snapshot ||
    !commitId.test(source) ||
    !commitId.test(snapshot) ||
    !isAncestor(root, snapshot, "HEAD") ||
    isAncestor(root, source, "HEAD")
  )
    return false;
  if (git(root, ["show", "-s", "--format=%B", snapshot]).stdout.trim() !== message(source))
    return false;

  // A normal clone contains the snapshot even when it has not fetched upstream.
  const sourceTree = git(root, ["rev-parse", "--verify", "--quiet", `${source}^{tree}`]);
  return (
    sourceTree.status !== 0 ||
    git(root, ["rev-parse", "--verify", `${snapshot}^{tree}`]).stdout.trim() ===
      sourceTree.stdout.trim()
  );
};
