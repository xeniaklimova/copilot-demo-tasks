---
applyTo: 'app.js, storage.js'
description: 'How we use the browser''s localStorage to save data'
---
# Browser storage (localStorage)

We use the browser's `localStorage` to remember things between visits, such as the tasks or the dark mode setting.

- All `localStorage` code lives in a small module, `storage.js`, never in `tasks.js` and never scattered through `app.js`. If `storage.js` doesn't exist yet, create it.
- Every key starts with `teamTasks.`, for example `teamTasks.tasks` or `teamTasks.theme`, so we never clash with other apps on the same page.
- Store data as JSON with `JSON.stringify`, and read it back with `JSON.parse`.
- Always wrap reads and writes in `try`/`catch`. `localStorage` can be unavailable (private browsing, storage full, blocked by settings). If it fails, the app must keep working and simply not remember the value.
- When reading, check the data looks right before using it. If it's missing or broken, fall back to a sensible default.
- Never store personal data or anything secret.
