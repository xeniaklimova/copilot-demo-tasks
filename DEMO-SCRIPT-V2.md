# Live demo v2: Copilot in VS Code, from chat to parallel agents

**Audience:** Developers getting started with GitHub Copilot in VS Code.
**Format:** VS Code–only (no Copilot app), ~22–25 minutes.
**The story:** "We start in VS Code Chat, teach Copilot our team's rules, build inline task editing together, then launch two parallel features in VS Code's Agents window while we fix accessibility and land a PR."

**The three features:**
- **Main VS Code chat:** Inline task title editing (full-stack: `tasks.js`, API, SQLite, UI, tests).
- **Agents window, session A (worktree):** Dark mode with a browser-remembered preference.
- **Agents window, session B (worktree):** Optional due dates with an accessible overdue indicator.

## Run of show

| Part | Target | Focus |
|---|---|---|
| 1. Chat controls & context | 3 min | Modes, permissions, models/Fusion, grounded Q&A + inline chat |
| 2. Teach Copilot (`.github/`) | 3 min | One instruction, one agent, one skill, plus CI & PR template |
| 3. Build inline task editing | 6 min | Scoped prompt, diff check, `/verify-change` skill, quick live test |
| 4. Parallel sessions in Agents window | 3 min | Start Dark mode & Due dates in isolated worktrees from `main` |
| 5. Accessibility remediation | 4 min | Live `accessibility-reviewer` agent on `:8080`, targeted fix |
| 6. Review results & open a PR | 5 min | Inspect Agents window diffs/previews, `/prepare-pr`, show CI |

---

## Pre-flight checklist

- Disposable demo repo with clean `main` (`npm run quality` green, branch rule requiring **Quality checks and tests**).
- Node.js 24+ installed; `npm start` running on `http://localhost:8080` from a feature branch/worktree (not `main`).
- Two enhancement issues ready (**Dark mode**, **Optional due dates**) + backup completed sessions/PRs in case of slow latency.
- Browser checks ready: `accessibility-reviewer` uses VS Code's built-in browser tools (no Playwright MCP warm-up or external Chromium download needed), and `npm run quality` runs fast static accessibility checks.
- Ports reserved for local worktree previews: `:8080` (main inline-editing branch), `:8081` (Dark mode), `:8082` (Due dates).
  - Worktrees isolate files and `data/tasks.sqlite`, **not ports**. Start extra previews with `$env:PORT = '8081'; npm start`.
- Open in VS Code: `src/shared/tasks.js`, `.github/`, Copilot Chat, and a terminal. Zoom UI and enable Do Not Disturb.

---

## Part 1: Chat controls & grounded context (3 min)

Show Team Tasks at `http://localhost:8080` for 5 seconds: click a value pill, reload to show SQLite persistence.
> "A tiny plain-JS app with SQLite, so we can focus on Copilot rather than a framework."

Skip the general VS Code view tour—go straight to **Copilot Chat** and point out four separate controls:
- **Context & tools:** Attach files (`#` / Add Context); Copilot can also search and run tools.
- **Mode:** Plan (research first), Interactive (collaborate), Autopilot (keep working to completion).
- **Permissions:** Controls tool approvals (stay on Manual or Assisted; read actions before approving).
- **Model / Fusion:** Auto picks per request; Fusion (if available—use Standard) can orchestrate models for a scoped task.

Run one grounded prompt in a fresh chat:
```
Explain this app in under 10 lines: what users can do, which files own
the UI and task logic, and how to run it and its tests.
Don't change any project files.
```

Then highlight `removeTask` in `src/shared/tasks.js`, press `Ctrl+I` (inline chat), and ask:
```
Explain this function and one edge case worth testing. Don't edit it.
```
> "Inline chat is great for a selection; main chat handles multi-file work."

---

## Part 2: Teach Copilot through `.github/` (3 min)

Expand `.github/` in Explorer and open **one example of each** (name the rest):
- **Instructions:** Open `copilot-instructions.md` (stack, pure logic, definition of done) and mention `applyTo` in `instructions/` (`task-logic`, `ui`, `tests`, `storage`, `accessibility`).
- **Custom agents:** Open `agents/accessibility-reviewer.agent.md` (or show the agent picker: `code-reviewer`, `test-writer`, `feature-planner`, `accessibility-reviewer`).
- **Skills:** Open `skills/verify-change/SKILL.md` and type `/` in Chat to show `/verify-change` and `/prepare-pr`.
- **Delivery:** Briefly mention `workflows/ci.yml` (`npm run quality`) and `pull_request_template.md`.

> "Instructions are the rules; agents are the roles; skills are the repeatable workflows; MCP supplies browser and GitHub tools."

---

## Part 3: Build inline task title editing (6 min)

Stay on the prepared feature branch with the default implementation agent. Send:
```
Add inline editing for task titles.
Each task row should have an "Edit" button that turns the title into an editable input with Save and Cancel actions (Enter saves, Escape cancels).
Keep task logic in src/shared/tasks.js (reject empty or whitespace-only edited titles with a friendly error message, without changing createTask) and don't mutate the input list.
Persist title changes through PATCH /api/tasks/:id and SQLite while keeping the task's completion status, value rating and position unchanged; reloading must keep the updated title.
Add focused tests for valid edits, empty or whitespace titles, missing tasks, immutability, and API/SQLite persistence.
Follow our accessibility instructions, including accessible control labels and focus management when entering, saving or canceling edit mode. Don't add dependencies.
Run our quality checks.
Don't commit, push or open a PR yet.
```

When it finishes:
1. Open **Source Control** and spot-check `src/shared/tasks.js`, `src/server/`, `src/client/`, and `tests/` (confirm `createTask` was left intact and no packages were added).
2. **Restart `npm start`** in the terminal so Node loads the updated `src/server/` code.
3. Run `/verify-change` from the slash picker (skip a separate `code-reviewer` run—Part 5 covers custom agents live):
```
Verify inline task title editing against the acceptance criteria above.
The running app is at http://localhost:8080; confirm it is this worktree.
Use our tests and browser checklist. Report evidence and anything not verified.
Don't fix or publish changes.
```
4. Quick live check in the browser: edit a rated task (`Enter` to save), reload to verify SQLite persistence, then open Edit and press `Escape` to confirm cancel.

---

## Part 4: Launch two parallel sessions in VS Code Agents window (3 min)

Open the **Agents window** in VS Code. Start **two background sessions** from the same clean `main` branch, each in its own **isolated worktree** (do not branch from the unfinished inline-editing branch).

### Session A: Dark mode
Use Plan (review briefly or show rehearsed plan) → Autopilot/Interactive with your chosen permission level:
```
Add an accessible dark mode toggle in the top-right corner of the card.
Remember the preference in this browser using src/client/preferences.js and our storage instructions.
Keep task data in SQLite; don't add theme to the shared task database.
Preserve readable contrast and the white selection border on colored value rows and pills in both themes.
Expose the toggle state to assistive technology and verify readable
contrast in both themes. Add focused tests, including unavailable or
invalid saved preferences. Run our quality checks.
Use verify-change to check the acceptance criteria and report any unverified checks.
Keep the scope to this feature. Don't push or open a PR yet.
```

### Session B: Optional due dates
Launch immediately without waiting for Session A:
```
Add an optional due date to tasks, following our task-logic instructions.
Persist it through SQLite and the API. Migrate existing data without resetting tasks.
Tasks without a due date must keep working. Show the date next to the title.
Mark unfinished tasks overdue after their due date, using text as well as color,
and keep the overdue indicator readable on colored value rows as well as unrated rows.
Use local calendar dates; today is not overdue. Don't mark completed tasks overdue.
Add focused tests for valid, absent and invalid dates, today and completed tasks.
Follow our accessibility instructions and run quality checks.
Use verify-change to check the acceptance criteria and report any unverified checks.
Keep the scope to this feature. Don't push or open a PR yet.
```

Pause 10 seconds to show both active sessions running in parallel in separate worktrees.
> "Their files and SQLite databases are isolated in separate worktrees, so we can keep working here while both run."

---

## Part 5: Accessibility remediation while agents work (4 min)

Back in the main VS Code chat (inline task title editing branch, server running at `http://localhost:8080`), select **`accessibility-reviewer`** in the agent picker:
```
Review this branch's UI, including inline task title editing, against our accessibility
guardrails. Use the running app at http://localhost:8080.
Test with the keyboard, check accessible control names, Enter/Escape handling
and focus when entering, saving or canceling edit mode.
Separate verified findings from checks you couldn't perform. Report first;
don't change files yet.
```

Highlight one or two real findings, then ask the same agent to fix them:
```
Fix the verified Must fix findings from your report, keeping the changes
focused on accessibility. Add or update tests where behavior changes,
rerun our quality checks and repeat the affected keyboard/browser checks.
Don't commit or push yet.
```
Show one concrete before/after (e.g., accessible label on the edit input or focus returning to the Edit button after Save/Cancel). If there are no Must-fix findings, show the passing keyboard check honestly.

---

## Part 6: Review parallel results & open a PR (5 min)

Return to VS Code's **Agents window** and inspect Session A (Dark mode) and Session B (Due dates):
- Review **Changes** and actual test/verification output (staying within scope; note any unverified checks).
- Preview at least one completed worktree on its own port (e.g., `$env:PORT = '8081'; npm start` for Dark mode—toggle theme, reload, check colored pills; `$env:PORT = '8082'; npm start` for Due dates—show overdue text indicator on a rated row). If a session is still running, switch to your labeled rehearsal backup.
- In the completed Dark mode session, open a PR with `/prepare-pr`:
```
Use our prepare-pr skill to open this feature's pull request.
Use the intended base branch and link the actual issue so it closes.
You may commit the scoped feature changes, push this feature branch and create the PR.
Don't merge or enable automatic merging.
```
- Show the PR description (filled from `.github/pull_request_template.md`), linked issue, diff, and CI check status (or show your completed rehearsal PR if CI is still pending).

### Close
> "All inside VS Code: we taught Copilot our team's rules, built and verified a full-stack feature, delegated two more in parallel worktrees, remediated accessibility with a specialist agent, and landed a reviewable PR with CI."

---

## Quick fallbacks & safe reset

- **Session still running / CI pending:** Switch to the completed rehearsal session or PR and label it honestly.
- **Browser tools unavailable:** Walk through the keyboard checks manually and mark unverified automated checks explicitly.
- **Fusion unavailable:** Use Auto or an available model and explain Fusion in one sentence.
- **Resetting demo data after rehearsal:** Keep `main` unchanged. Stop only the preview server you started, confirm `TASKS_DB_PATH`, and run `npm run db:reset` if reusing a worktree. Fresh worktrees get their own `data/tasks.sqlite`.
