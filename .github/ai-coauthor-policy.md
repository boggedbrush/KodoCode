# AI co-author merge check

The **No AI co-authors** check rejects commits in a pull request or merge queue
group that declare a known AI coding assistant in a `Co-authored-by` trailer.
`scripts/ai-coauthors.mjs` contains the list of recognized names and email patterns. Ordinary
mentions in a commit message and human co-author trailers are allowed.

## Enable merge enforcement

After this workflow is on the default branch and has reported on a pull request,
add **No AI co-authors** as a required status check in the GitHub branch ruleset
or branch protection rule for `main` and any other protected merge targets.
Select GitHub Actions as the expected source when GitHub offers that option.
An advisory check alone does not stop a merge.

To require a human in the loop, also require an independent human approval,
dismiss stale approvals when new commits are pushed, and limit bypass access.
Protect changes to `.github/workflows/` and `scripts/ai-coauthors.mjs` with required code-owner review so a PR
cannot approve itself by changing the check.

The check detects declared attribution. A passing check does not establish who
wrote or reviewed the code.

## Repair unmerged commits

Only remove trailers that incorrectly credit an AI assistant. Review the changes
before publishing a repaired branch. From the PR branch, with the target branch
fetched, run:

```sh
node scripts/ai-coauthors.mjs repair "$(git rev-parse origin/main)" "$(git rev-parse HEAD)" my-pr-repaired
```

This creates a new local branch with the same file contents and commit topology,
minus the blocked trailers in the selected range. It does not change the original
branch, rewrite the target branch, or push. It stops if rewriting would remove
a signature. Review the repaired commits, then push the new branch and open
a replacement PR for human review.

## Automatic closure

After this policy is merged, a separate bot closes open PRs targeting the
default branch with blocked trailers and posts a comment asking for human review before reopening. It reads
the PR commits but runs only the policy code from the target branch. If scanning
fails for a reason other than a blocked trailer, the bot leaves the PR open and
the merge check reports the error.

## Clean future commit messages

Enable the optional local hook with `git config --local core.hooksPath .githooks`
if you do not already have a hooks path configured. If you already use a
`commit-msg` hook, add a call to
`node scripts/ai-coauthors.mjs clean-message "$1"` to it instead. The hook
removes matching trailers before Git writes the commit. It does not replace
human review.
