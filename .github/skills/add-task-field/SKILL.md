---
name: add-task-field
description: Step-by-step recipe for adding a new field to tasks in Team Tasks, such as a due date, priority, category or note. Use when a feature needs tasks to store something new.
---

# Adding a new field to tasks

A task is `{ id, title, done }`. Follow these steps in order to add a field, for example `dueDate`.

## 1. Task logic: `tasks.js`
- Decide the field's name (camelCase), its type and its default when it's missing. The field is **optional**: older tasks won't have it.
- Let `createTask` accept the new value as an optional second argument, for example `createTask(title, { dueDate })`, and pass it through from `addTask`.
- Validate the value in `tasks.js`. If it's invalid, throw an `Error` with a friendly message, for example `Please pick a valid due date.`
- If the feature needs it, add a small pure helper, for example `isOverdue(task, today)`. Pass "today" in as an argument instead of reading the clock inside the function, so it's easy to test.
- Add every new function to the `api` object.
- Give every new or changed function a JSDoc comment.

## 2. Tests: `tests/tasks.test.js`
Add tests for:
- creating a task **with** the field
- creating a task **without** it (the default)
- an **invalid** value, which throws
- any new helper, including its edge cases

## 3. User interface
- `index.html`: add the input next to the title box, with a visible label or `aria-label`.
- `app.js`: read the value from the form, pass it to `addTask`, and show it in each list item. Show errors in `#error`.
- `styles.css`: style it with the existing colours. Don't rely on colour alone. An overdue task, for example, also gets the word "Overdue".

## 4. Saving
If tasks are saved in `localStorage`, follow `.github/instructions/browser-storage.instructions.md`, and make sure tasks saved before this change still load.

## 5. Finish
- Run the `quality-check` skill.
- Write a changelog entry with the `changelog-entry` skill.
