---
name: verify-change
description: Verify a Team Tasks change against its acceptance criteria using focused tests, repository checks and, for UI changes, browser evidence. Use when asked to verify a feature, validate a fix or check whether a change works.
---

# Verify a change

Produce evidence that a specific change works, not just a successful test command. This workflow verifies and reports; it does not fix code or publish anything.

## 1. Establish the scope

- Read the request or linked issue and the applicable repository instructions. Turn the acceptance criteria into a short list of observable checks. Ask if a material behavior is unspecified; don't invent requirements.
- Confirm the workspace/worktree, branch and intended base branch. Inspect the branch diff against the base, staged and unstaged changes, and relevant untracked files. Do not assume the latest commit represents the whole change.
- Identify which files and behavior belong to the requested change. Leave unrelated work untouched.
- Note the current revision and any uncommitted changes so results can be associated with the state tested. Don't reuse results from another worktree or from before relevant edits.

## 2. Run the relevant checks

- For changed behavior, inspect the focused tests: do they cover the acceptance criteria, meaningful edge cases and invalid inputs where applicable? Report missing coverage; don't manufacture tests for documentation-only changes.
- Run the smallest relevant test command, then `npm run quality` for application changes or before declaring a PR ready. That command runs this skill's `check-rules.js` and the Node test suite.
- Documentation-only verification needs a scope/accuracy check and `git diff --check`; run executable checks if a command, script or configuration they depend on changed.
- Record each exact command and its result, including failures and skipped tests. Passing house-rule checks is not proof of correct behavior.
- If a command fails, report the failure and its relevance. Do not weaken checks, silently fix files, or describe the change as verified.

## 3. Verify UI behavior when it changed

- Read [the browser checklist](./browser-checklist.md) and select the scenarios relevant to the acceptance criteria.
- Confirm the preview belongs to this worktree. Check an existing server before reusing it; otherwise start the app from this workspace on an available port and verify it responds.
- Use the available browser tools, such as Playwright MCP, to perform the selected scenarios. Record expected and observed behavior, not just a screenshot.
- Request the configured `accessibility-reviewer` for a UI change as required by the repository instructions. Reuse an existing review only if it covers the current relevant UI state. Routine browser checks don't replace that specialist review.
- If browser tools, a preview, or the specialist are unavailable, explicitly mark those checks **Not verified**. Offer concrete manual steps; don't mark unperformed steps as passed.
- Stop helpers started solely for this check when finished. Do not stop a user's existing server or another session's process.

## 4. Report

Start with **Verified**, **Failed**, or **Partially verified**. Only use Verified when all applicable acceptance criteria and required checks have evidence; use Partially verified when evidence is missing.

Then report:
- **Scope:** branch/worktree, base and tested revision, plus whether relevant changes were uncommitted.
- **Checks:** each criterion or command, status (**Passed**, **Failed**, **Not verified**, or **Not applicable**), and evidence. Explain every Not applicable.
- **Limitations:** missing tools, skipped checks, unrelated baseline failures and remaining risks.
- **Next step:** the smallest action needed; ask before making fixes.

For example, for inline task title editing, check that saving updates the title and persists across reload without changing ratings or order, canceling with Escape restores the original title, empty titles show an error, and keyboard focus returns to a usable control. A passing Node test does not establish those browser behaviors.

Don't commit, push, create a PR, or change merge settings as part of verification.
