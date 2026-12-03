# AI co-author merge check

The **No AI co-authors** check rejects commits in a pull request or merge queue
group that declare a known AI coding assistant in a `Co-authored-by` trailer.
The workflow contains the list of recognized names and email patterns. Ordinary
mentions in a commit message and human co-author trailers are allowed.

## Enable merge enforcement

After this workflow is on the default branch and has reported on a pull request,
add **No AI co-authors** as a required status check in the GitHub branch ruleset
or branch protection rule for `main` and any other protected merge targets.
Select GitHub Actions as the expected source when GitHub offers that option.
An advisory check alone does not stop a merge.

To require a human in the loop, also require an independent human approval,
dismiss stale approvals when new commits are pushed, and limit bypass access.
Protect changes to `.github/workflows/` with required code-owner review so a PR
cannot approve itself by changing the check.

The check detects declared attribution. A passing check does not establish who
wrote or reviewed the code.
