---
name: make-contribution
description: Contribute a change to Team Tasks the way our team does it, from branch to pull request. Use when asked to contribute, open or prepare a pull request, or get a change ready for review.
---

# Making a contribution

1. **Check the branch.** Never work directly on `main`. If you're on `main`, create a branch first, named:
   - `fix/<short-description>` for bug fixes, for example `fix/empty-task-titles`
   - `feat/<short-description>` for new features, for example `feat/dark-mode`
   - `test/<short-description>` for changes that only add or improve tests
   - `chore/<short-description>` for anything else

   Use lowercase and hyphens.
2. **Make sure there are tests.** Every change needs at least one new or updated test in `tests/`, including the invalid cases. If tests are missing, write them first, following `.github/instructions/tests.instructions.md`.
3. **Run the quality checks** with the `quality-check` skill. If anything fails, fix it, or stop and report it. Never open a pull request with failing checks: our CI runs the same checks and will block the merge.
4. **Check the changelog.** `CHANGELOG.md` must have an entry under `[Unreleased]`. If it doesn't, write one with the `changelog-entry` skill.
5. **Commit** with a message in this form: `<type>: <what changed>`, for example `feat: add dark mode toggle`. Keep it under 72 characters.
6. **Write the pull request description** using `.github/pull_request_template.md`:
   - **What:** one or two sentences on what changed, for users.
   - **Why:** the problem it solves. If it fixes an issue, add `Closes #<number>` so the issue closes when the pull request is merged.
   - **How to test:** short steps a reviewer can follow in the browser.
   - **Checklist:** tick the items that are done.
7. **Push the branch and open the pull request** with the title from step 5.
8. **After opening it:** our CI workflow (`.github/workflows/ci.yml`) runs the quality checks and tests on the pull request. Tell the user to wait for it to pass, and suggest a review by the `code-reviewer` agent. If CI fails, read the failing step's log and fix the cause, not the check.
