# Git workflow

## Flow
Trunk-based. `main` is always demo-able. Work happens on short-lived branches
created from `main` and merged back within a day or two. Unfinished work stays
behind a feature flag.

## Branch names
`type/short-description`, in kebab-case.
Examples: `feat/skip-cutoff`, `fix/ledger-rounding`, `chore/ci-setup`,
`docs/requirements-register`.

## Commits
[Conventional Commits](https://www.conventionalcommits.org/):
`type(scope): short description`.

Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `perf`.
Example: `feat(subscriptions): lock orders at cutoff`.

Keep commits small and atomic. No Jira key in this project.

## Pull requests
- One concern per PR, ideally under about 400 changed lines.
- Title follows the conventional commit format.
- Use the PR template: Summary, Test plan, Risk checklist.
- Merge with **squash**; the PR title becomes the commit message.
- Before merge: CI green, a review pass (Bugbot; Security Review for auth,
  payments and personal data), no secrets.
- Delete the branch after merge.

## Confirmation rule
Before any commit, push or PR, show the title, body and PR text and wait for
explicit confirmation. No Cursor or AI attribution anywhere. After each commit,
check `git log -1 --format=%B` for a stray `Co-authored-by` trailer.

## Releases
Tag milestones with SemVer (`v0.1.0`). Record changes in `CHANGELOG.md`.

## `main` protection (once a remote exists)
Require a PR and passing CI for everyone except the repository owner, who may
push directly. Other developers cannot.
