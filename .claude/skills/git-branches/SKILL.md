---
name: git-branches
description: Git workflow for this repo - create and push a branch first, commit and push every change on it, then merge, push main and release only when the user says so. Use before making any change to files in this repo, and when committing, pushing, merging or releasing.
---

# Git branches

Never commit changes directly to `main`. The user decides when to merge, push `main` and release. Each of these is a separate step: finishing one is not permission for the next.

## 1. Create a branch and push it

When the user asks for changes, before editing anything:

```bash
git switch main
git switch -c games-page
git push -u origin games-page
```

- Name: short, lowercase, words separated by `-`
- If already on a branch for the current work, stay on it

## 2. Commit and push every change

Make all the changes on the same branch, one after the other, until the user says the work is finished. After each change:

```bash
vp check
git add <files>
git commit -m "Move games to their own desktop page"
git push
```

## 3. Merge, only when the user says to merge

```bash
git switch main
git merge --no-ff --no-edit games-page
```

- Always use `--no-ff`, so the branch stays visible in the graph
- Keep the branch, locally and on origin. Don't delete it
- Don't push `main` yet

## 4. Push main, only when the user says to push

```bash
git push origin main
```

## 5. Release, only when the user says to release

From `apps/host`, on a clean `main` that matches `origin/main`:

```bash
npm run release
```

It commits, tags and pushes the build by itself.
