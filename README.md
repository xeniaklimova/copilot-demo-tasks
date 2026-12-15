# Team Tasks

A tiny to-do app for live GitHub Copilot demos. Plain HTML, CSS and JavaScript, with no dependencies and nothing to host.

## Run it
- **App:** `npm start`, then open http://localhost:8080 (or double-click `index.html`).
- **Tests:** `npm test` (needs Node 18 or newer).
- **Tests plus house-rule checks:** `npm run quality`

## What's inside
| File | What it is |
|---|---|
| `index.html`, `styles.css`, `app.js` | The page |
| `tasks.js` | The task logic, shared by the page and the tests |
| `tests/` | Tests, run with Node's built-in test runner |
| `CHANGELOG.md` | Release notes |
| `demo/issue-1.md` | The bug report to file as issue #1 before the demo |
| `DEMO-SCRIPT.md` | Presenter notes: setup, prompts, fallbacks and what to cut |

## How Copilot is set up for this repo (`.github/`)
| Path | What it is |
|---|---|
| `copilot-instructions.md` | Rules Copilot always follows in this repo: stack, structure, commands, conventions, definition of done |
| `instructions/task-logic.instructions.md` | Extra rules when working on `tasks.js` |
| `instructions/ui.instructions.md` | Extra rules for `app.js`, `index.html` and `styles.css` |
| `instructions/tests.instructions.md` | Extra rules for files in `tests/` |
| `instructions/browser-storage.instructions.md` | How we use the browser's `localStorage` |
| `instructions/accessibility.instructions.md` | Our accessibility guardrails (WCAG 2.2 AA), specific to this app |
| `agents/code-reviewer.agent.md` | A reviewer that only reads code and gives a verdict |
| `agents/test-writer.agent.md` | Writes and runs tests, only touches `tests/` |
| `agents/feature-planner.agent.md` | Turns a feature idea into a short plan, never edits |
| `agents/accessibility-reviewer.agent.md` | Checks changes against the accessibility guardrails, in the code and in a real browser with Playwright |
| `skills/changelog-entry/` | How to write a changelog entry |
| `skills/quality-check/` | How to run our quality checks, with its own check script |
| `skills/make-contribution/` | How our team contributes a change, from branch to pull request |
| `skills/add-task-field/` | Recipe for adding a new field to tasks, like a due date |
| `pull_request_template.md` | The template for pull request descriptions |
| `workflows/ci.yml` | CI: runs the quality checks and tests on every pull request |

## MCP servers
| File | What it is |
|---|---|
| `.mcp.json` | Configures the Playwright MCP server, so Copilot can use the app in a real browser (VS Code and the Copilot app) |
| `.vscode/mcp.json` | The same server in the format older VS Code versions read |
