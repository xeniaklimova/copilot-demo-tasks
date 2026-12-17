# Team Tasks: how we work in this repo

Team Tasks is a small to-do app for teams: add tasks, rate their value, tick them off, delete them, and see how many are still open. A small local Node server serves the page and a task API; SQLite persists the shared task data. There is no build step.

## Tech stack
- Plain HTML, CSS and JavaScript. No frameworks, no bundler, no TypeScript.
- Node.js 24 or newer, using built-in `node:http` and `node:sqlite`. No external database service or driver package.
- Tests use Node's built-in test runner (`node:test` and `node:assert/strict`).
- No dependencies. Don't add any npm packages. If something seems to need a package, explain why and ask first.

## Project structure
| Path | What it is |
|---|---|
| `src/client/index.html` | The page markup |
| `src/client/styles.css` | All styling |
| `src/client/app.js` | UI wiring: calls the task API, renders saved data, shows errors |
| `src/shared/tasks.js` | Pure task logic, shared by the browser, server and tests |
| `src/server/database.js` | Parameterized SQLite queries, schema and sample data |
| `src/server/server.js` | Task API and an allowlist of public page assets |
| `data/tasks.sqlite` | Worktree-local task data, ignored by Git |
| `tests/` | Tests, one file per module, named `<module>.test.js` |
| `scripts/serve.js` | Starts the local server for `npm start` |
| `scripts/reset-db.js` | Explicitly resets demo tasks and ratings |

`src/shared/tasks.js` uses a small wrapper so the same file works in the browser (`window.Tasks`) and in Node (`require('./src/shared/tasks')` from the repository root). Keep that wrapper when editing the file. The server explicitly serves this shared module at `/tasks.js`; source folders are not public routes.

## Commands
- Run the tests: `npm test`
- Run the tests plus our quality checks: `npm run quality`
- Run the app: `npm start`, then open http://localhost:8080. Opening `src/client/index.html` directly cannot access the API.
- Reset demo tasks and ratings: stop the server, then run `npm run db:reset`. Never do this without an explicit request.

## Testing in a real browser
The repo configures the **Playwright MCP server** (`.mcp.json`, and `.vscode/mcp.json` for older VS Code versions). It lets Copilot open the running app in a real browser and use it like a person: click, type, use the keyboard, take screenshots. To check a change end to end, start the app with `npm start` and test it on http://localhost:8080 with the Playwright tools.

## Accessibility
Every UI change must follow `.github/instructions/accessibility.instructions.md` (WCAG 2.2 AA). Run the `accessibility-reviewer` agent explicitly when reviewing UI changes before opening a PR.

## Architecture rules
- Task logic belongs in `src/shared/tasks.js`. It must never touch the DOM, `window` or `localStorage`, so Node can test it.
- `src/client/app.js` only connects the logic to the page. Keep it free of business rules.
- SQL stays in `src/server/database.js`; HTTP routing stays in `src/server/server.js`. The UI updates from saved server data and must explicitly report failed or unconfirmed saves.
- SQLite assigns persistent task IDs. Each worktree uses its own ignored database unless `TASKS_DB_PATH` explicitly overrides it.
- Task functions are pure: they take a list and return a **new** list. Never change the list that was passed in.
- A task is an object: `{ id, title, done, value? }`. New fields must be optional, so older saved tasks keep working; migrate the SQLite schema without resetting user data.

## Coding conventions
- Every function gets a JSDoc comment with `@param` and `@returns`.
- Use `const` by default, `let` only when the value changes. Never `var`.
- Use small functions with clear names. Prefer early returns over nested `if`s.
- Validation happens in `src/shared/tasks.js`. When input is invalid, throw an `Error` with a short, friendly message written for end users, for example `Please give the task a title.`
- In the UI, show error messages in the `#error` element. Never use `alert()`, `confirm()` or `prompt()`.
- No `console.log` in committed code.

## Definition of done
A change is done when:
1. It comes with at least one new or updated test, including the invalid cases.
2. `npm run quality` passes.
3. It's in a pull request (never pushed straight to `main` for features) and our CI workflow passes.

## Continuous integration
- `.github/workflows/ci.yml` runs `npm run quality` on every pull request and every push to `main`.
- If CI fails, fix the cause. Never weaken or skip a check or a test to make CI pass.

## More guidance in this repo
- **Path-specific instructions** in `.github/instructions/` add rules for each part of the app (task logic, UI, tests, SQLite/API storage and browser preferences) and our accessibility guardrails.
- **Skills** in `.github/skills/` describe repeatable workflows: `verify-change` checks acceptance criteria with tests and browser evidence; `prepare-pr` reviews the complete change, prepares the PR using our template, and publishes only when requested.
- **Custom agents** in `.github/agents/` are specialist roles: a code reviewer, a test writer, a feature planner and an accessibility reviewer.
