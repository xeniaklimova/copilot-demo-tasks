---
applyTo: 'src/shared/tasks.js'
description: 'Rules for the shared task logic in src/shared/tasks.js'
---
# Task logic (src/shared/tasks.js)

- Every function in this file is **pure**: same input, same output, no side effects. No DOM, no `window`, no `localStorage`, no network.
- Functions take the current list and return a **new** list. Use `map`, `filter` and the spread operator (`[...list]`, `{ ...task }`). Never use `push`, `splice` or direct assignment on a task from the list.
- Validate input at the start of the function and throw an `Error` with a friendly message for end users. Examples:
  - `Please give the task a title.`
  - `That task title is too long. Keep it under 120 characters.`
- Trim whitespace from titles before validating and saving them.
- Every function that other files use must be added to the `api` object at the bottom of the file.
- Keep the wrapper at the top and bottom of the file that makes it work in both the browser and Node.
- A task is `{ id, title, done, value? }`. Any new field must be optional, with a sensible default when it's missing. SQLite assigns the authoritative saved ID; keep SQL and HTTP outside this module.
