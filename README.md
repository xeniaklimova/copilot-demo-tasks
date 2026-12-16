# Team Tasks

A small to-do app for live GitHub Copilot demos. Plain HTML, CSS and JavaScript, backed by a lightweight Node API and a local SQLite database. No npm dependencies, accounts or cloud services.

## Task value
Choose a labeled pill to immediately rate a task's value: **Very low** (blue), **Low** (green), **Medium** (pink), **High** (orange), or **Very high** (red). Each pill uses exactly the same color as its corresponding row background. The selected pill has a white border and bold label; select it again to clear the rating. Tab to a pill and use Enter or Space to select it. Ratings do not reorder tasks and are separate from future prioritization. Tasks, completion and ratings persist across page reloads and server restarts.

## Demo flow
Allow 35-40 minutes: start in VS Code with its main views, modes, permissions and models; explain the `.github` instructions, agents and skills; then build inline task title editing. Delegate dark mode and due dates to two isolated sessions in the Copilot app, remediate accessibility in VS Code while they work, and finish by reviewing changes, pull requests and CI. The [presenter script](./DEMO-SCRIPT.md) includes a shorter route and rehearsal fallbacks; for a concise VS Code–only route (~22–25 min using the Agents window), see [DEMO-SCRIPT-V2.md](./DEMO-SCRIPT-V2.md).

## Run it
- **Requires:** Node.js 24 or newer, which includes `node:sqlite`. No package installation is needed.
- **App:** `npm start`, then open http://localhost:8080. The API requires the server; opening the HTML directly no longer works.
- **Tests:** `npm test`.
- **Tests plus house-rule checks:** `npm run quality`

## How storage works
The page calls a small same-origin HTTP API. The server validates changes through the shared task logic, then saves them to SQLite:

```
Browser -> task API -> task logic + SQLite -> saved tasks -> browser
```

- The database is `data/tasks.sqlite`, relative to this worktree. It and its journal files are ignored by Git.
- The first start creates the schema and three sample tasks. Later starts keep your data, even if you have deleted all tasks.
- SQLite assigns IDs, so adding tasks after a server restart does not reuse an existing task's ID.
- A failed or unconfirmed save is shown in the page's error area. Use **Reload tasks** to recover server state before retrying.
- Task data is not kept in browser storage. A future dark-mode feature can remember the theme locally in that browser; that preference is separate from task data.
- This is a local demo server, bound to loopback, without authentication. It is not a production hosting setup.

### Rehearsals and isolated data
Each new worktree gets its own database. Switching branches in the **same folder** does not reset its ignored database, and different ports alone do not isolate data.

To deliberately restore the three sample tasks and clear ratings, stop that workspace's server and run:
```
npm run db:reset
```
This changes only the selected database, not Git branches or files. Do not run it against data you want to keep.

For an isolated test/demo server, override the database path and port in PowerShell:
```
$env:TASKS_DB_PATH = Join-Path $env:TEMP 'team-tasks-rehearsal.sqlite'
$env:PORT = '8081'
npm start
```
Use a unique path for independent rehearsals. `db:reset` uses the same `TASKS_DB_PATH` override when set. Tests always create their own temporary databases and ports.

### Task API
- `GET /api/tasks`: list tasks in insertion order.
- `POST /api/tasks` with JSON `{ "title": "Buy milk" }`: create a task.
- `PATCH /api/tasks/:id` with `{ "done": true }` or `{ "value": 1 }`: update a task. Values range from 1 to 5; `{ "value": null }` clears the optional rating.
- `DELETE /api/tasks/:id`: delete a task.

The empty/whitespace-title validation gap is intentionally retained for the optional bug-fix demo in [demo/issue-1.md](./demo/issue-1.md). That file is draft issue text, not an already-created GitHub issue.

## What's inside
```text
src/
  client/   Browser markup, styling and UI wiring
  server/   HTTP API and SQLite persistence
  shared/   Pure task logic for the browser and server
tests/      Node test files
scripts/    Launch and database-reset commands
data/       Runtime SQLite database (Git-ignored)
.github/    Copilot customizations and CI
```

The server maps explicit public URLs to these source files; it does not expose the source directories. The shared task module is served at `/tasks.js`, so it works in the browser and Node without a build step or a duplicate copy.

| File | What it is |
|---|---|
| `src/client/index.html`, `src/client/styles.css`, `src/client/app.js` | The page |
| `src/shared/tasks.js` | Pure task logic, shared by the browser, server and tests |
| `src/server/database.js` | SQLite schema, queries, sample data and persistent IDs |
| `src/server/server.js` | HTTP task API and public-asset allowlist |
| `scripts/serve.js` | Starts the local app and API |
| `scripts/reset-db.js` | Explicitly resets the selected demo database |
| `tests/` | Tests, run with Node's built-in test runner |
| `demo/issue-1.md` | An optional bug-fix exercise instead of the VS Code feature |
| `DEMO-SCRIPT.md` | Presenter notes: setup, prompts, fallbacks and what to cut |

## How Copilot is set up for this repo (`.github/`)
| Path | What it is |
|---|---|
| `copilot-instructions.md` | Project-wide guidance for Copilot: stack, structure, commands, conventions, definition of done |
| `instructions/task-logic.instructions.md` | Extra rules when working on `src/shared/tasks.js` |
| `instructions/ui.instructions.md` | Extra rules for the browser files in `src/client/` |
| `instructions/tests.instructions.md` | Extra rules for files in `tests/` |
| `instructions/storage.instructions.md` | SQLite/API rules and the distinction between task data and browser preferences |
| `instructions/accessibility.instructions.md` | Our accessibility guardrails (WCAG 2.2 AA), specific to this app |
| `agents/code-reviewer.agent.md` | A reviewer that only reads code and gives a verdict |
| `agents/test-writer.agent.md` | Writes and runs tests, only touches `tests/` |
| `agents/feature-planner.agent.md` | Turns a feature idea into a short plan, never edits |
| `agents/accessibility-reviewer.agent.md` | Checks changes against the accessibility guardrails, in the code and in a real browser with Playwright |
| `skills/verify-change/` | Acceptance-driven verification with the existing check script, a browser checklist and an evidence-based report |
| `skills/prepare-pr/` | Complete diff review, verification and template-based PR preparation; publication only when requested |
| `pull_request_template.md` | The template for pull request descriptions |
| `workflows/ci.yml` | CI: runs the quality checks and tests on every pull request |

## MCP servers
| File | What it is |
|---|---|
| `.mcp.json` | Workspace Playwright MCP configuration for compatible Copilot clients and harnesses |
| `.vscode/mcp.json` | Playwright configuration for editor-managed Local harness compatibility; verify which configuration your client uses |

## Try the skills
- `/verify-change Verify inline task title editing against its acceptance criteria. The preview is at http://localhost:8080.` Reports what passed, failed or was not verified; it does not fix or publish changes.
- `/prepare-pr Prepare a PR for this feature; don't commit or push.` Prepares a local review handoff using the PR template and verification evidence.
- `/prepare-pr Open a PR for this feature; don't merge.` Authorizes the normal commit, feature-branch push and PR creation, subject to tool approvals and successful validation.

Instructions define coding rules, custom agents provide specialist roles, and these skills coordinate repeatable workflows. The accessibility reviewer remains responsible for the deeper UI review; the verification checklist is not a substitute.
