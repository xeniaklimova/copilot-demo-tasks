---
applyTo: 'src/server/**, src/client/app.js, src/client/preferences.js, scripts/*.js'
description: 'SQLite task persistence, the local HTTP API and browser-only preferences'
---
# Storage and the task API

## Tasks: SQLite on the server
- `src/server/database.js` owns all SQL and `node:sqlite` access. Use parameterized statements and transactions for related writes. Business rules and validation stay in `src/shared/tasks.js`.
- SQLite assigns persistent task IDs. Never use a browser-generated ID as the database primary key.
- `src/server/server.js` exposes the task API and serves only explicitly allowed public assets from `src/client` plus the shared task module at `/tasks.js`. Never expose source directories, database files, private server/configuration files or arbitrary repository paths.
- `src/client/app.js` calls the API. Do not copy task data to `localStorage` or pretend a failed save succeeded. Show request errors in `#error` and provide a way to reload the server state.
- Keep optional task fields backward-compatible and migrate schema changes without resetting existing data. JSON uses `value: null` to clear a rating; stored SQL NULL is returned as an absent optional field.
- Use `data/tasks.sqlite` in the current worktree by default. `TASKS_DB_PATH` can override it. Database files and sidecars must stay out of Git.
- Seed sample tasks only when creating the schema. An intentionally emptied database must remain empty after restart.
- Tests use temporary databases or `:memory:`, never the demo database. Do not reset a database unless explicitly requested.

## Preferences: browser-local, when needed
- Theme is a preference of this browser, not shared task data. A future dark-mode feature may use `localStorage` through a small `src/client/preferences.js` module; it isn't implemented in the baseline.
- Prefix keys with `teamTasks.`, such as `teamTasks.theme`, and serialize values as JSON.
- Validate saved values. Missing or corrupt data uses the system preference. Catch unavailable storage, keep the app usable, and notify the user if a chosen preference couldn't be saved.
- Browser storage is scoped by origin, not by branch or database. Never store secrets or personal data.
