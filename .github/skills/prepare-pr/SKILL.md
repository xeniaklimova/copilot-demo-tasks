---
name: prepare-pr
description: Prepare a Team Tasks pull request with a complete diff review, verification evidence and the repository template. Use when asked to prepare changes for review or open a pull request; publish only within the user's requested scope.
---

# Prepare a pull request

Turn a change into a reviewable handoff. Preparing, publishing and merging are separate decisions.

## 1. Confirm scope and destination

- Read the request, applicable repository instructions and any linked issue.
- Confirm the repository, workspace/worktree, current branch and intended PR base. Ask if the target is ambiguous. Don't assume every PR targets `main`.
- If work is on `main`, create a topic branch before edits or commits: `fix/`, `feat/`, `test/` or `chore/` followed by lowercase hyphenated words. Don't discard changes or switch away from someone else's work.
- Establish the authorized stopping point. "Prepare a PR" alone means prepare the changes and draft its title/body for review; don't infer permission to commit, push or create a remote PR. "Open a PR" authorizes the necessary commit/push/create steps for the scoped changes, subject to tool approvals.
- Never infer permission to merge, enable auto-merge/Agent Merge, force-push, or modify branch protections.

## 2. Review the complete change

- Compare the feature branch with the intended base using the merge-base diff (for example, `git diff <base>...HEAD`). Also inspect staged/unstaged changes and relevant untracked files; committed branch work alone is not the whole pending PR.
- Identify unrelated edits and secrets before staging or publishing. Do not include unrelated changes, generated evidence or local configuration without explicit scope.
- Check the implementation against acceptance criteria and repository architecture. New behavior needs focused tests, including meaningful invalid cases; documentation-only changes don't need invented tests.
- Report blockers and ask before making implementation fixes outside the request.

## 3. Gather verification evidence

- Use the `verify-change` skill. Reuse evidence only when it covers the same relevant code, workspace and acceptance criteria; rerun affected checks after edits.
- Before publishing, run `npm run quality` on the final state. Do not open a PR with failing quality checks.
- Report unverified browser/accessibility checks explicitly. If required validation is unavailable, stop at a local draft and explain the blocker rather than declaring the PR ready.

## 4. Draft the review handoff

- Inspect `.github/pull_request_template.md` and `.github/PULL_REQUEST_TEMPLATE/` if present. Preserve the selected template's headings, comments, ordering and checklist items.
- Fill in what changed, why and reproducible testing steps. Add exact validation commands with their actual results, plus browser evidence and limitations.
- Mark checklist items only when supported by evidence. For documentation-only changes, leave the tests item unchecked and explain why it is not applicable.
- Link the real issue; use `Closes #<number>` only when merging will fully resolve it.
- Use a title matching `<type>: <what changed>`, under 72 characters, such as `feat: add inline task title editing`.
- Show the proposed title/body and summarize readiness or remaining blockers.

## 5. Publish only when requested

- If publication isn't authorized, stop with the local draft. Do not commit or push "just to prepare."
- Otherwise, stage only explicitly scoped paths, inspect what will be committed, and commit using the agreed title style and any required co-author trailer. Do not amend existing commits unless asked.
- Push only the feature branch and create the PR using the repository template. Respect a requested draft status.
- Report the PR URL and actual CI state. If CI hasn't completed, say pending; do not claim a green result.
- If CI fails, inspect the logs and report the cause. Fix only within the authorized scope, preserve all checks, and rerun affected validation.
- Leave merging and any automation disabled unless separately requested.

Example requests:
- "Prepare a PR for inline task title editing; don't commit or push." Stop with a local draft and verification evidence.
- "Open a PR for dark mode that closes issue #12; don't merge." Verify, commit the scoped changes, push the feature branch and create the PR.
