# Team Tasks: how we work in this repo

Team Tasks is a small to-do app for teams: add tasks, tick them off, delete them, and see how many are still open. It runs in the browser from a single HTML page, with no build step and no server.

## Tech stack
- Plain HTML, CSS and JavaScript. No frameworks, no bundler, no TypeScript.
- Tests use Node's built-in test runner (`node:test` and `node:assert/strict`).
- No dependencies. Don't add any npm packages. If something seems to need a package, explain why and ask first.

## Project structure
| Path | What it is |
|---|---|
| `index.html` | The page markup |
| `styles.css` | All styling |
| `app.js` | UI wiring: reads the form, renders the list, shows errors |
| `tasks.js` | All task logic. Pure functions, shared by the page and the tests |
| `tests/` | Tests, one file per module, named `<module>.test.js` |
| `CHANGELOG.md` | Release notes for users |
| `scripts/serve.js` | A tiny local web server for `npm start` |

`tasks.js` uses a small wrapper so the same file works in the browser (`window.Tasks`) and in Node (`require('./tasks')`). Keep that wrapper when editing the file.

## Commands
- Run the tests: `npm test`
- Run the tests plus our quality checks: `npm run quality`
- Run the app: `npm start`, then open http://localhost:8080 (or open `index.html` directly in a browser)

## Testing in a real browser
The repo configures the **Playwright MCP server** (`.mcp.json`, and `.vscode/mcp.json` for older VS Code versions). It lets Copilot open the running app in a real browser and use it like a person: click, type, use the keyboard, take screenshots. To check a change end to end, start the app with `npm start` and test it on http://localhost:8080 with the Playwright tools.

## Accessibility
Every UI change must follow `.github/instructions/accessibility.instructions.md` (WCAG 2.2 AA). Before a UI change is done, ask the `accessibility-reviewer` agent to check it.

## Architecture rules
- Task logic belongs in `tasks.js`. It must never touch the DOM, `window` or `localStorage`, so Node can test it.
- `app.js` only connects the logic to the page. Keep it free of business rules.
- Task functions are pure: they take a list and return a **new** list. Never change the list that was passed in.
- A task is an object: `{ id, title, done }`. New fields must be optional, so older saved tasks keep working.

## Coding conventions
- Every function gets a JSDoc comment with `@param` and `@returns`.
- Use `const` by default, `let` only when the value changes. Never `var`.
- Use small functions with clear names. Prefer early returns over nested `if`s.
- Validation happens in `tasks.js`. When input is invalid, throw an `Error` with a short, friendly message written for end users, for example `Please give the task a title.`
- In the UI, show error messages in the `#error` element. Never use `alert()`, `confirm()` or `prompt()`.
- No `console.log` in committed code.

## Definition of done
A change is done when:
1. It comes with at least one new or updated test, including the invalid cases.
2. `npm run quality` passes.
3. `CHANGELOG.md` has an entry under `[Unreleased]`.
4. It's in a pull request (never pushed straight to `main` for features) and our CI workflow passes.

## Continuous integration
- `.github/workflows/ci.yml` runs `npm run quality` on every pull request and every push to `main`.
- If CI fails, fix the cause. Never weaken or skip a check or a test to make CI pass.

## More guidance in this repo
- **Path-specific instructions** in `.github/instructions/` add rules for each part of the app (task logic, UI, tests, browser storage) and our accessibility guardrails.
- **Skills** in `.github/skills/` describe how to do specific jobs: writing a changelog entry, running quality checks, making a contribution (branch to pull request), and adding a new field to tasks.
- **Custom agents** in `.github/agents/` are specialist roles: a code reviewer, a test writer, a feature planner and an accessibility reviewer.
