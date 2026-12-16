# Browser verification checklist

Use only the scenarios relevant to the requested change, plus a small regression smoke check. This checklist supports verification; it is not a WCAG compliance certificate.

## Confirm the environment
- Identify the branch/worktree and server port; ensure the preview serves that worktree, not a previous rehearsal.
- When backend files under `src/server/` change, restart that worktree's preview server before testing—Node caches loaded server and database modules, so a browser reload alone hits the old API.
- Worktrees do not isolate ports. Use distinct ports for concurrent local previews.
- Task data is in each worktree's SQLite database. For destructive browser scenarios, start the server with `TASKS_DB_PATH` pointing to an isolated temporary database. Reloading the page doesn't reset tasks or ratings.
- Cloud `localhost` is not the presenter's laptop. Use the environment's supported preview address.
- Browser storage is scoped by origin, not branch. Use a separate preview origin or remove only known demo preferences with permission; never clear unrelated browser data.

## Check behavior
- Exercise the acceptance criteria with realistic input and record expected versus observed results.
- Include empty, invalid or missing values where the feature defines behavior for them.
- Check relevant transitions, not only the initial screenshot: hidden to visible, enabled to disabled, empty to populated.
- Smoke-test adding, completing and deleting a normal task if those flows could be affected.
- For task changes, reload and verify persistence, including completion and value. Verify failed saves are reported and that Reload tasks restores server state before retrying an unconfirmed mutation.
- When a browser preference should persist, change it and reload. Test unavailable or corrupt browser storage through focused tests or a controlled browser setup; report which method was used.
- For due dates, check optional dates, today versus overdue, completed tasks and text that does not rely on color alone.

## Check keyboard and semantics
- Use Tab and Shift+Tab to reach changed controls; check logical order and visible focus.
- Activate buttons with the keyboard and check focus after deleting or clearing content.
- Inspect accessible names, roles and state for changed controls. A snapshot helps inspect semantics but does not demonstrate actual screen-reader behavior.
- Check error and status announcements in the markup and test available behavior; state explicitly when assistive-technology testing was not performed.
- Measure contrast for affected text and controls in relevant themes if tools permit. Don't infer a contrast pass from appearance alone.
- The `accessibility-reviewer` owns the deeper review against repository guardrails; don't treat this smoke checklist as a replacement.

## Record useful evidence
- For each scenario, record the action, expected outcome, observed outcome and status.
- Attach a screenshot or tool result where it helps explain a finding.
- Distinguish observed results from manual steps suggested but not performed.
- After a fix, repeat affected checks on the updated code before reusing the result.
