---
name: dabba-commit-workflow
description: Commit and PR workflow for the Dabba repo. Use whenever the user says commit, push, open a PR, or asks to save changes to git.
---

# Dabba commit and PR workflow

## Steps
1. Draft and show the user, before any git command that writes:
   - commit title (conventional commit, no Jira key),
   - commit body,
   - PR title and description (when a PR is requested).
2. Wait for explicit confirmation. If the user edits the text and the change is non-trivial, show the final version again.
3. Only then stage, commit, push or open the PR.
4. Commit through plumbing so no tool can add a trailer:
   ```bash
   git add -A
   TREE=$(git write-tree)
   SHA=$(printf '%s\n' "<title>" "" "<body lines>" | git commit-tree "$TREE" -p HEAD -F -)
   git update-ref refs/heads/<branch> "$SHA"
   git reset -q
   ```
   Use `-p HEAD` for every commit except the very first one in a repo.
5. Verify: `git log -1 --format='%an <%ae>%n---%n%B'`. There must be no `Co-authored-by` line or any Cursor/AI mention. If one appears, rebuild the commit with `commit-tree` as above.

## Rules
- Title format: `type(scope): short lowercase description`. Types: feat, fix, docs, chore, refactor, test, ci, perf.
- Branch format: `type/short-description`, short-lived, squash merged.
- PR body: `## Summary` (what and why), `## Test plan` (checkboxes), and the risk checklist from `.github/pull_request_template.md`.
- Mention untested areas and release-order dependencies when they exist.
- Never put Cursor or any AI name on a commit or PR. Author and committer are only the user's git identity.
- Never push or force-push to `main` without being asked.
