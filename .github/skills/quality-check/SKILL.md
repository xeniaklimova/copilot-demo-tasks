---
name: quality-check
description: Run Team Tasks' quality checks and report the results. Use before committing, before opening a pull request, or when asked to check, verify or review the quality of changes.
---

# Running the quality checks

1. From the repository root, run:
   ```
   npm run quality
   ```
   This runs two things:
   - `check-rules.js` in this skill's folder, which checks our house rules:
     - no `alert()`, `confirm()` or `prompt()` in the app
     - no `console.log` in the app
     - `tasks.js` doesn't touch the DOM, `window` or `localStorage`
     - every function in `tasks.js` has a JSDoc comment
     - every function `tasks.js` exports is used in at least one test
   - all tests, with `node --test`
2. Report the results as a short table: one row per check, with **Passed** or **Failed**, and for failures the file and the problem.
3. If something failed:
   - Explain each failure in one plain sentence.
   - Suggest the fix, but **ask before changing any files**.
4. If everything passed, say so in one line and remind the user that `CHANGELOG.md` also needs an entry (the `changelog-entry` skill can write it).
