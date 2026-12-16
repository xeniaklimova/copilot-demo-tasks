# Live demo: Copilot fundamentals, from editor to parallel agents

**Audience:** people getting started with GitHub Copilot in VS Code and the GitHub Copilot app.

**Timing:** allow 35-40 minutes including transitions and agent latency. The scripted sections total about 32 minutes; this is not a guaranteed 30-minute run. A shorter route appears at the end.

**The story:** "First we work alongside Copilot in VS Code and teach it our team's rules. Then we delegate two features to parallel sessions in the Copilot app, improve accessibility while they work, and review the results through pull requests."

**The three changes:**
- **VS Code:** Inline task title editing, a small full-stack feature we can understand, test and review together.
- **Copilot app, session A:** Dark mode with a remembered preference.
- **Copilot app, session B:** Optional due dates with an accessible overdue indicator.

Accessibility remediation improves the VS Code feature branch while the two app sessions run. It is not a fourth feature session.

## Run of show

| Part | Where | Target | What the audience learns |
|---|---|---|---|
| 1. Orient | VS Code | 4 min | Main views, chat controls, modes, permissions, models and Fusion |
| 2. Understand | VS Code | 2 min | Ask about real code, give context, try inline chat |
| 3. Teach Copilot | VS Code | 6 min | Instructions, path-specific rules, custom agents and skills |
| 4. Build a feature | VS Code | 7 min | A scoped prompt, tests, diff review, a skill and a custom reviewer |
| 5. Delegate two features | Copilot app | 3 min | Sessions, explicit worktree isolation and parallel execution |
| 6. Remediate accessibility | VS Code | 4 min | A specialist agent, browser evidence and a focused fix |
| 7. Review and land | Copilot app | 6 min | Inspect results, validate behavior, create PRs, inspect CI |

**Keep the concepts distinct:**
- **Model:** which intelligence does the work; Fusion can select and orchestrate models.
- **Mode:** how the agent collaborates, plans and continues.
- **Permissions:** which tool actions require approval.
- **Workspace/environment:** where files change and where commands execute.

Don't try to explain every available setting or command. Show the controls in your installed build, not a memorized screenshot.

---

## Rehearsal and setup

### Repository and backups
1. Use a disposable demo repository, not a working team repository. Commit and push the current baseline (`src/` layout, SQLite persistence, value ratings and updated `.github/` customizations) to `main` before creating rehearsal branches or parallel app worktrees.
2. Verify `npm run quality` passes and the CI workflow is green.
3. Configure a branch rule requiring **Quality checks and tests** before merging. CI alone does not prevent a merge without an appropriate repository rule.
4. Prepare two enhancement issues: **Dark mode** and **Optional due dates**, using the acceptance criteria in Part 5. Note their actual issue numbers or URLs.
5. Keep a completed rehearsal session and ready-to-review PR for each feature. Have screenshots or a short recording if the network fails.
6. Make a separate local branch or worktree for the VS Code work. Do not edit directly on `main`.
7. Leave the existing empty-title bug untouched for this route. It is an optional replacement exercise, not another required segment.
8. Use Node.js 24 or newer. Run `npm start` in each worktree; the app now needs its local API and cannot run by opening the HTML alone.
9. Each worktree creates its own ignored SQLite database at `data/tasks.sqlite`. For repeated runs in the same folder, stop the server and explicitly run `npm run db:reset` to restore sample tasks. Reloading or switching branches in that folder does not reset the database.

### Verify the installed clients
- Sign in to VS Code and the Copilot app with the intended demo account. Check organization policy, model availability and cloud access.
- In VS Code, locate Explorer, Search, Source Control, Run and Debug, Extensions, the terminal and Copilot Chat. Only Chat, Explorer, Source Control and the terminal need sustained attention.
- Verify the actual mode and permission labels. Copilot sessions can show Plan / Interactive / Autopilot; older Local harness sessions can show different agents and approval controls. Do not present them as exact equivalents.
- Find the model picker. Rehearse Auto and, if offered, **Copilot Fusion** and its Standard / High / Max tiers. Fusion availability depends on the account, service and configuration. If only Auto is available, use it and explain Fusion briefly.
- Start a fresh chat after updating the repository customizations. Check that `verify-change` and `prepare-pr` appear when typing `/`, and the four custom agents appear in the agent picker. Fix configuration problems before the talk.
- Verify the app can start two sessions with **New worktree**, from the same clean base branch. Also locate Changes, the terminal or run controls, the preview/browser, Create PR and CI results.
- Check GitHub access for creating PRs and reading issues. Use the configured GitHub tools or authenticated GitHub CLI. Do not depend on creating backlog issues live.

### Browser and accessibility
1. Start the VS Code workspace's app with `npm start`, then open http://localhost:8080.
2. Start the Playwright MCP server during rehearsal and complete any installation, trust or browser setup prompts. The first run may download tooling.
3. The repo supplies workspace-root `.mcp.json` for compatible Copilot clients and `.vscode/mcp.json` for editor-managed Local harness compatibility. Which is used depends on the client and harness, not just its age. Verify the actual tools.
4. Select `accessibility-reviewer` in VS Code and verify it can use the configured browser tools. Read its findings once before presenting.
5. Use different ports for app sessions running locally on the same host. Worktrees do not isolate ports. For example, use 8081 for dark mode and 8082 for due dates; `scripts/serve.js` reads `PORT`.
   In PowerShell, start a session's server with:
   ```
   $env:PORT = '8081'; npm start
   ```
6. A cloud session's `localhost` is not your laptop's `localhost`. Rehearse its supported preview or port-forwarding path. If needed, use local worktrees for this demo.
7. Tasks and ratings live in SQLite, not browser storage. Each worktree has its own database by default; different ports in the same folder still share that database unless `TASKS_DB_PATH` is different.
8. Browser storage is only for future browser-local preferences such as theme. It is scoped by origin, so separate ports also separate those preferences.

### Optional extras to prepare, not build live
- A saved preview canvas, if you want to show a canvas. A browser preview is sufficient for the main route.
- A rehearsal PR with Agent Merge already demonstrated. Check the options and availability in your installed app.
- The empty-title bug report in `demo/issue-1.md`, if you prefer a bug fix instead of inline task title editing.

### Immediately before presenting
- Run the app and confirm the starting page. Warm the browser tools.
- Open `src/shared/tasks.js`, the `.github` folder, Copilot Chat and a terminal in VS Code.
- Open the Copilot app on the demo repository, with the two enhancement issues ready.
- Zoom both clients, enable Do Not Disturb, and keep the backup PRs accessible.
- Confirm each session's branch, worktree and preview address before sending prompts.

---

## Part 1: Orient in VS Code (4 min)

Show Team Tasks in the browser for five seconds:
> "A tiny app, so we can concentrate on Copilot rather than a framework."

Click a labeled value pill to introduce the baseline: Very low is blue, Low green, Medium pink, High orange and Very high red. Its color exactly matches the corresponding row background, with a white border marking selection. It saves immediately; select the same pill again to clear it. Reload once to show the rating persists in SQLite. This is value, not automatic prioritization; the task order stays unchanged.

### Main views (30 s)
Point to Explorer, Search, Source Control, Run and Debug, and Extensions. Briefly expand `src/` in Explorer (`client/`, `server/`, `shared/`) so the audience sees a clean full-stack layout before Part 3's path-specific rules. Open the terminal, then Copilot Chat using the Copilot icon or Command Palette.
> "These are the normal VS Code tools. Copilot works alongside them: it reads files, proposes edits, runs checks and helps us review changes."

Don't tour every tab. Source Control will matter again when we inspect the diff.

### Chat controls: four separate decisions (2 min)
Point to Add Context, tools, modes, permissions and models.

**Context and tools:**
> "Context is what I give it to reason about. Tools are what it can use to inspect or act. I can attach files, and it can search the project."

**Modes:** show the modes available in your build.
> "Plan researches an approach before implementation. Interactive is collaborative work. Autopilot keeps working toward the task's completion. The permission setting is separate."

**Permissions:** show your actual permission picker. Current Copilot controls can offer Manual, Assisted and Allow all; the app can use Ask every time, Assisted and Approve all.
> "This controls tool approvals. Manual doesn't guarantee every read or command asks. Assisted assesses actions and may still ask me. Autopilot doesn't grant unrestricted access."

Stay on Manual or Assisted for the demo. Explain approval scope when a real prompt appears: read the action, target and arguments before approving.

**Models and Fusion:** open the model picker.
> "I can choose a model, or use automatic selection. Auto selects a model per request. Fusion, when available, can select one model or orchestrate several for a scoped task."

If Fusion is offered, show Standard / High / Max and use Standard:
> "More effort can mean more time and AI credits. We'll keep the task small rather than turn every dial up."

If unavailable, leave Auto or an available model selected. Don't change rollout settings on stage.

### Start a clean conversation (30 s)
> "One task, one conversation is a useful default. A fresh chat clears conversation context; it doesn't undo files or Git changes."

---

## Part 2: Understand the app and give context (2 min)

Ask:
```
Explain this app in under 10 lines: what users can do, which files own
the UI and task logic, and how to run it and its tests.
Don't change any project files.
```

Point at the files or tool calls it actually used.
> "This is grounded in our project, not just a generic JavaScript answer."

Select `removeTask` in `src/shared/tasks.js`, open inline chat (Ctrl+I on Windows), and ask:
```
Explain this function and one edge case worth testing. Don't edit it.
```

Then show attaching `src/shared/tasks.js` through Add Context or the `#` picker:
> "A useful request has a goal, relevant context, constraints and a way to check success. Inline chat is convenient for a selection; the main chat is better for work across files."

Optional, only if rehearsed: show one inline completion, then reject it. Don't leave throwaway edits that need a destructive cleanup.

---

## Part 3: Teach Copilot through `.github` (6 min)

Expand this tree in Explorer:
```
.github/
  copilot-instructions.md
  instructions/
    task-logic.instructions.md
    ui.instructions.md
    tests.instructions.md
    storage.instructions.md
    accessibility.instructions.md
  agents/
    code-reviewer.agent.md
    test-writer.agent.md
    feature-planner.agent.md
    accessibility-reviewer.agent.md
  skills/
    verify-change/
      SKILL.md
      browser-checklist.md
      check-rules.js
    prepare-pr/
      SKILL.md
  workflows/ci.yml
  pull_request_template.md
```

> "These are versioned team customizations. We don't need to repeat our conventions in every prompt. The workflows and PR template are normal GitHub project files, not Copilot instructions."

### Instructions: project-wide and file-specific (2 min)
Open `copilot-instructions.md`. Point at the stack, commands, architecture and definition of done:
> "Our shared handbook: plain JavaScript, no packages, pure task logic, tests and our definition of done. Copilot receives this project guidance; we still verify the output."

Open `instructions/task-logic.instructions.md` and point at `applyTo`. Then briefly show storage and accessibility instructions:
> "Matching files get more specific guidance. Task logic stays testable without a browser. SQL belongs in the database module, HTTP in the server, and the UI waits for saved data. Theme preferences can stay in the browser. UI changes must work with a keyboard and communicate state accessibly."

Don't say every instruction is always loaded, or that loading guarantees compliance.

### Custom agents: specialist roles (1.5 min)
Open `agents/code-reviewer.agent.md` and show its description and `tools: ['read', 'search']`:
> "This is a reusable review role with a limited toolset. We'll actually select it, rather than just ask the default agent to pretend to be it."

Show all four in the agent picker:
- **code-reviewer:** review without editing tools.
- **test-writer:** test-focused instructions.
- **feature-planner:** planning without implementation.
- **accessibility-reviewer:** our guardrails plus browser testing.

> "A role instruction such as 'only edit tests' is not a filesystem sandbox. Tools, permissions and isolation provide different boundaries."

### Skills: repeatable workflows (1.5 min)
Open `skills/verify-change/SKILL.md`, then show its browser checklist and companion check script in Explorer:
> "A skill packages a repeatable workflow, not just another coding rule. This one turns acceptance criteria into checks, runs our scripts, exercises the UI and reports evidence or gaps. Its supporting resources load when needed."

Type `/` in Chat and show the repository skills:
> "We can invoke a skill explicitly. Copilot can also select relevant skills from their descriptions. We'll look for the actual invocation rather than assume it happened."

Open `skills/prepare-pr/SKILL.md` briefly:
> "Our second workflow prepares a reviewable handoff: the complete branch diff, verification evidence and our PR template. Preparing locally is different from permission to publish."

> "We don't need a skill just to add a field or run one command. Architecture rules belong in instructions; skills coordinate multi-step workflows with clear boundaries."

### Project delivery files (1 min)
Open `workflows/ci.yml` and the PR template briefly:
> "CI runs the same quality command on GitHub. The PR template asks for what changed, why and how to test it. Branch rules decide whether checks block a merge."

Close with:
> "Instructions are the rules; agents are the roles; skills are the workflows. MCP supplies tools those workflows can use. Now let's see them influence actual work."

---

## Part 4: Build inline task title editing in VS Code (7 min)

Use the prepared feature branch. Select the normal implementation agent, not the read-only reviewer.

### Request a scoped feature (1 min)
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

> "The request tells it what success looks like and where to stop. The repository supplies the shared conventions."

If it plans first, approve the approach after checking scope. If it asks a relevant question, answer it; don't pretend the exchange is deterministic.

### Inspect, don't just accept (2 min)
While it works, show real tool calls and approve only understood actions. When it finishes:
- Open Source Control and inspect the relevant diff across `src/shared/`, `src/server/`, `src/client/`, and `tests/`.
- Find the pure task helper, API/SQLite persistence, UI wiring and focused tests.
- Check it preserves completion, value ratings and task order, leaves `createTask` intact, and did not introduce a package.
- Show instruction references or customization/tool details if your build exposes them. These show supplied context, not proof every rule was obeyed.
- **Restart the VS Code worktree's `npm start` server** if `src/server/server.js` or `src/server/database.js` changed. Node caches loaded backend modules, so reloading the browser alone will still hit the old API.

### Demonstrate verification as a skill (2 min)
Select `/verify-change` from the slash picker and send:
```
Verify inline task title editing against the acceptance criteria above.
The running app is at http://localhost:8080; confirm it is this worktree.
Use our tests and browser checklist. Report evidence and anything not verified.
Don't fix or publish changes.
```

If it already ran on the current code, open the invocation and evidence instead of repeating it for theater.
> "The skill coordinates the workflow; the test runner and browser tools perform the checks. Passing tests is one piece of evidence, not the entire verdict."

Show expected versus observed browser behavior and at least one command's actual result. If it requests the accessibility specialist, retain that report for Part 6. Explain Partially verified honestly if a required check is unavailable.

### Demonstrate a custom reviewer (1 min)
Actually select **code-reviewer** in the agent picker:
```
Review the inline task title editing changes against our repository instructions.
Focus on behavior, immutability and missing test cases. Don't edit files.
```

Show its verdict and evidence. Switch back to the implementation agent to fix any real blockers; rerun affected checks after fixes.

### Try the feature yourself (1 min)
In the running app, briefly confirm the behavior the skill checked:
1. Click **Edit** on a rated task, change its title and press Enter; show the rating and position stay intact.
2. Reload the page to confirm the updated title persisted in SQLite.
3. Open **Edit** again, type a change and press Escape to confirm canceling restores the previous title.

If an accessibility review already ran automatically, acknowledge it and keep its evidence for Part 6. Otherwise do not call the UI finished yet.

---

## Part 5: Start two parallel features in the Copilot app (3 min)

> "In VS Code we stayed close to one change. Here we manage two delegated tasks while we do other work."

Start each session from its prepared issue, or paste its issue URL and the prompt below.
For **both**, explicitly select **New worktree** and the same clean base branch. Don't use the unfinished VS Code branch as the base.

Show environment, workspace, mode, permissions and model briefly:
> "Environment chooses the machine. Worktree separates file edits. Mode controls collaboration; permissions control tool approvals."

### Session A: dark mode
Use Plan, review its approach, then implement with Autopilot if available, retaining the chosen permission level:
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

### Session B: optional due dates
Start it without waiting for dark mode to finish:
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

Use Interactive or Autopilot with the rehearsed permission level.

> "Due dates don't need a feature-specific recipe. Copilot works out the implementation from the request and our instructions; the reusable skill checks whether the result meets the requirements."

Pause to show **two active sessions**, their distinct branches/worktrees and status:
> "Both are making progress independently. Their files are separate, but they still touch shared concepts. Combining the branches will need review and fresh tests."

No separate test-writer session: each feature owns its tests.

---

## Part 6: Accessibility remediation while the sessions work (VS Code, 4 min)

Return to the VS Code inline task title editing branch. Confirm the workspace and preview are still the right ones (and that the server was restarted after Part 4's backend edits; browser checks run against that worktree's live SQLite database).

Actually select **accessibility-reviewer** and ask:
```
Review this branch's UI, including inline task title editing, against our accessibility
guardrails. Use the running app at http://localhost:8080.
Test with the keyboard, check accessible control names, Enter/Escape handling
and focus when entering, saving or canceling edit mode.
Separate verified findings from checks you couldn't perform. Report first;
don't change files yet.
```

> "The feature can pass unit tests and still be difficult to use. This specialist combines our policy, code inspection and browser evidence."

Show one or two real findings, not an entire compliance lecture. The value-rating baseline already improves task control names, finished-text contrast, focus restoration and counter announcements. Check the new feature for real gaps, including edit-input labels, focus after saving or canceling, and interaction with rated rows; never promise a particular finding.

Ask the same agent:
```
Fix the verified Must fix findings from your report, keeping the changes
focused on accessibility. Add or update tests where behavior changes,
rerun our quality checks and repeat the affected keyboard/browser checks.
Don't commit or push yet.
```

Show the before/after for one finding: for example, an edit control's accessible name or where focus returns after saving or canceling an edit.

> "This is targeted remediation, not a certificate of WCAG compliance. Browser snapshots help inspect semantics; they are not a substitute for testing with assistive technology."

If there are no Must fix findings, say so and demonstrate the successful keyboard check. Don't manufacture an issue.

---

## Part 7: Review results and create PRs in the app (6 min)

### Inspect both sessions (2 min)
Return to the Copilot app. Confirm which session is active.
For each feature:
- Open Changes and inspect the implementation and tests.
- Inspect actual check output, including any failures or skipped checks.
- Check the diff stays within the requested feature.
- If an accessibility review is missing, request the configured reviewer before considering the UI ready.

> "A completed session is an invitation to review, not proof that the feature works."

### Show the app, not just the chat (1 min)
Use the rehearsed browser/preview for the dark mode session (for example `http://localhost:8081` started from the dark mode worktree):
- Toggle themes; reload and check the remembered preference.
- Verify colored value rows and pills stay readable with their white selection border in dark mode.
- Show keyboard operation and the toggle's accessible state.

Then start or restart the due dates worktree's server (for example `http://localhost:8082`, so its new SQLite migration and API routes load) and show due dates briefly: one overdue task with an explicit text indicator (including on a rated row), and a task without a date.

If local, ensure each preview points to its own worktree's server and port.
If a session is unfinished, use the completed rehearsal session and say so.

### Create a PR from a session (2 min)
Ask in the dark mode session:
```
Use our prepare-pr skill to open this feature's pull request.
Use the intended base branch and link the actual issue so it closes.
You may commit the scoped feature changes, push this feature branch and create the PR.
Don't merge or enable automatic merging.
```

Review the proposed actions before approving. Open the PR in the app:
- Show the template-based description and linked issue.
- Show Files changed or the diff.
- Show CI status and the required branch check.

> "The workflow reuses verification only when it still matches the code. It reviews the full branch diff, uses our template and records actual results. Opening the PR was an explicit instruction, not a side effect of asking for a draft."

Use the same skill for due dates if time permits; otherwise show a prepared second PR. Never claim an uncreated PR or pending CI has completed.

Mention the VS Code branch also needs its normal PR workflow. To show the boundary without publishing it, ask:
```
/prepare-pr Prepare a PR for inline task title editing and the accessibility fixes.
Don't commit, push or create a remote PR.
```
Only run this extra step if time permits; otherwise describe the local-draft option.

### Optional finale: Agent Merge (1 min)
Only show this if rehearsed and time allows:
> "We can let an agent address selected blockers such as CI failures, conflicts and review feedback. Merging is a separate choice, still governed by GitHub's requirements."

Show the actual options in your app. Keep automatic merging off for the main demo so humans can inspect repairs. For a live repair, use a prepared PR and allow extra time; do not introduce a failure into an audience's working repository.

Distinguish app behavior from GitHub's cloud Watch and fix plus auto-merge flow; their controls are not interchangeable. Don't promise every client keeps doing work after it closes.

After integrating branches, rerun checks on the combined result. Passing feature-branch tests alone does not establish integration correctness.

### Close
> "We worked alongside Copilot in the editor, taught it our team's rules, delegated two features in parallel, checked accessibility and reviewed pull requests. The habit to keep is: give context, set boundaries, inspect changes and verify outcomes."

---

## Shorter route: about 25-30 minutes

Keep the two app features, the `.github` explanation and accessibility remediation.
Cut:
1. Inline completion and most of the general VS Code view tour.
2. Opening every instruction and agent file: open one of each, name the rest.
3. The extra code-reviewer invocation if accessibility-reviewer will demonstrate a custom agent live.
4. Watching a plan finish in the app: show a rehearsed plan, then start implementation.
5. A second full preview walkthrough and live creation of every PR.
6. Live CI waiting, merging and Agent Merge repair; show a completed rehearsal PR.

If the slot is strictly 30 minutes, use completed app-session backups for the ending. Two live implementations plus remediation have variable latency.

## Advanced extras, not fundamentals prerequisites

- **Canvas:** show a saved canvas as another shared work surface. `/create-canvas` builds a customization; it is not simply an Open Preview command. Live preview and element-selection capabilities must be implemented and rehearsed.
- **More models or effort levels:** compare a real task only when it serves a learning goal.
- **Test-writer or feature-planner:** show their configuration without adding more live sessions.
- **Empty-title bug:** replace inline task title editing with the issue in `demo/issue-1.md`; don't add it to the core route.
- **Issue creation from chat:** optional if GitHub tools and permissions are rehearsed.

## Fallbacks

- **Fusion unavailable:** use Auto or an available model; briefly explain the distinction.
- **Agent or skill missing:** show its file and explain the intended behavior. Asking an agent to "act as" it does not reproduce its configured tool restrictions.
- **Instruction references absent:** show relevant tool/customization details if available, then verify behavior in the diff. Don't invent evidence that a file was loaded.
- **Browser tools unavailable:** perform the same checks manually, identify unverified accessibility checks, and use rehearsal evidence honestly.
- **Session slow:** continue the independent VS Code work, then use a labeled rehearsal result if necessary.
- **CI pending:** show the pending state and a completed rehearsal PR; don't claim success.
- **Network unavailable:** switch to the backup recording.

## Reset safely after rehearsal

- For repeated rehearsals, keep `main` as the unchanged starter. Save the demo instructions there first, then create fresh VS Code and app worktrees from it for every run. Do not merge rehearsal PRs into `main`.
- If you want to rehearse actual merging, use a fresh disposable repository for that run.
- Keep the latest useful sessions and PRs as backups.
- Use a fresh disposable repository copy for a pristine next run, or create fresh worktrees/branches from the known starter commit.
- Stop only the preview servers you started, using their known process/session handles.
- After stopping a server, `npm run db:reset` explicitly resets that workspace's SQLite tasks and ratings. Confirm `TASKS_DB_PATH` before running it. Fresh worktrees create independent databases; switching branches within a folder does not.
- Close obsolete demo PRs and issues intentionally; keep actual issue numbers in the notes.
- Do not force-push `main`, disable branch protections, broadly discard local changes, or delete untracked files as a routine reset.
- Remember: resetting SQLite does not reset browser-local theme preferences. Use the prepared separate preview origins or clear only this demo's saved preferences.

## Official references checked for this script

- [Copilot sessions in the app](https://docs.github.com/en/copilot/how-tos/github-copilot-app/agent-sessions)
- [VS Code permissions and approvals](https://code.visualstudio.com/docs/agents/run/approvals)
- [Auto and Copilot Fusion](https://code.visualstudio.com/docs/agent-customization/automatic-model-selection)
- [Custom agents](https://code.visualstudio.com/docs/agent-customization/custom-agents)
- [MCP configuration](https://code.visualstudio.com/docs/agent-customization/mcp-servers)
- [App issues and pull requests](https://docs.github.com/en/copilot/how-tos/github-copilot-app/managing-issues-and-pull-requests)
- [Canvas extensions](https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-canvas-extensions)
