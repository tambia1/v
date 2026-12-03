---
name: git-branches
description: Git branch workflow for this repo - every change gets its own branch, merged to main at the end with a merge commit. Use before making any change to files in this repo, and when committing or merging.
---

# Git branches

Never commit changes directly to `main`. Every change gets its own branch and is merged to `main` when it's done.

## 1. Start

Before editing, create a branch from `main`:

```bash
git switch main
git switch -c games-page
```

- Name: short, lowercase, words separated by `-`
- One branch per topic. Follow-up changes to the same topic stay on the same branch
- If there are already uncommitted changes on `main`, create the branch first; they move with it

## 2. Work

Commit on the branch. Run `vp check` before each commit.

## 3. Merge

When the change is done and checked, merge it to `main` with a merge commit:

```bash
git switch main
git merge --no-ff --no-edit games-page
git branch -d games-page
```

Always use `--no-ff`. A fast-forward puts the commits on the main line and the branch disappears from the graph.

## Don't

- Don't push unless asked
- Don't rewrite commits that are already pushed
- The release script is the only thing that commits directly to `main`
