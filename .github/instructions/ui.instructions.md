---
applyTo: 'src/client/**'
description: 'Rules for the browser user interface in src/client'
---
# User interface (src/client/)

## app.js
- `src/client/app.js` connects the page to the logic in `src/shared/tasks.js`. Business rules and validation live in the shared module, never here.
- When a function from `src/shared/tasks.js` throws an error, catch it and show `error.message` in the `#error` element. Clear `#error` again on the next successful action.
- Never use `alert()`, `confirm()` or `prompt()`.
- Build elements with `document.createElement` and set text with `textContent`. Never use `innerHTML` with task titles or any other user input: that would let someone inject HTML.
- After every change to the task list, call `render()` once.
- Load and mutate tasks through the API. Disable duplicate actions while saving, preserve keyboard focus after asynchronous rendering, and offer Reload tasks after an unavailable or unconfirmed server response. Don't present failed saves as successful.

## index.html
- Every input has a visible label or an `aria-label`.
- Buttons that only show an icon or a symbol (like `×`) need an `aria-label`.
- Keep the `#error` element with `role="alert"`, so screen readers announce errors.

## styles.css
- Keep text at 18px or larger.
- Text must have enough contrast with its background (at least 4.5:1).
- Use the existing colours where possible: green `#1f883d` for the main action, red `#cf222e` for errors and warnings.
- Don't use colour alone to show meaning. An overdue task, for example, also needs a word or icon.
