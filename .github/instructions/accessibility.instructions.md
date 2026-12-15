---
applyTo: 'index.html, app.js, styles.css, storage.js'
description: 'Accessibility guardrails for every change to the Team Tasks user interface'
---
# Accessibility guardrails

Team Tasks must work for everyone: keyboard-only users, screen reader users, people with low vision and people who are colour-blind. We aim for **WCAG 2.2 level AA**. These rules apply to every change to the user interface. The `accessibility-reviewer` agent checks them.

## 1. Every control has a name
- Every `<input>` has a visible `<label>` or an `aria-label`.
- Every task checkbox has a name that includes the task, for example `aria-label="Mark “Book the meeting room” as done"`.
- Buttons that only show a symbol (`×`, an icon, a sun or moon) have an `aria-label` that says what they do **and to what**, for example `Delete “Book the meeting room”`, `Switch to dark mode`.
- A toggle button (like dark mode) uses `aria-pressed="true"` / `"false"` so screen readers know its state.

## 2. Everything works with the keyboard
- Every action can be done with Tab, Shift+Tab, Enter and Space alone. No mouse-only actions.
- Use real `<button>` and `<input>` elements. Never put click handlers on a `<div>` or `<span>`.
- The tab order follows the visual order.
- After deleting a task, move focus to something sensible (the next task, or the input box), so focus doesn't disappear.
- Never remove the focus outline without replacing it. Every focusable element has a clearly visible `:focus-visible` style.

## 3. Changes are announced
- Validation errors go in the `#error` element, which has `role="alert"`, so screen readers read them out.
- The open-task counter (`#open-count`) has `aria-live="polite"`, so changes are announced without interrupting.
- New messages (like "3 completed tasks cleared") use the same polite live region.

## 4. Colour and contrast
- Normal text: contrast of at least **4.5:1** with its background. Large text (24px+, or 19px+ bold) and icons: at least **3:1**.
- This applies in **both light and dark mode**. Check both.
- Colour is never the only signal. An overdue task also shows the word **Overdue**. A finished task is also struck through.
- Our colours on white: green `#1f883d` (main action, 4.5:1), red `#cf222e` (errors and overdue, 5.4:1), grey text `#656d76` (5.3:1). `#6e7781` (4.6:1) is the lightest grey allowed for normal text. The light grey `#8c959f` (3.0:1) only passes for large symbols like the `×` button, never for text, including the titles of finished tasks.

## 5. Respect user settings
- Dark mode starts from the system setting (`prefers-color-scheme`) until the user picks a theme.
- Animations and transitions are turned off when `prefers-reduced-motion: reduce` is set.
- The page still works when zoomed to 200%: no text cut off, no horizontal scrolling at 320px wide.

## 6. Language and structure
- `<html lang="en">` stays in place.
- One `<h1>` per page. Headings in order.
- The task list is a real list (`<ul>` with `<li>`).
