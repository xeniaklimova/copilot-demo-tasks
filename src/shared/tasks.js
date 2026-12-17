/*
 * Task logic for Team Tasks.
 * Shared by the browser (window.Tasks) and Node tests (require('./tasks')).
 * No DOM code in this file.
 */
(function (root) {
  let nextId = 1;
  class TaskValidationError extends Error {}

  /**
   * Format a Date object as a local calendar date string (YYYY-MM-DD).
   * @param {Date} [date]
   * @returns {string}
   */
  function getLocalDateString(date = new Date()) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      throw new TaskValidationError('Please enter a valid due date (YYYY-MM-DD).');
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Validate a calendar date string in YYYY-MM-DD format.
   * @param {string} dueDate
   * @returns {string}
   */
  function validateDueDate(dueDate) {
    if (typeof dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      throw new TaskValidationError('Please enter a valid due date (YYYY-MM-DD).');
    }
    const [year, month, day] = dueDate.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (
      parsed.getUTCFullYear() !== year
      || parsed.getUTCMonth() !== month - 1
      || parsed.getUTCDate() !== day
    ) {
      throw new TaskValidationError('Please enter a valid due date (YYYY-MM-DD).');
    }
    return dueDate;
  }

  /**
   * Create a new task object.
   * @param {string} title - What needs doing.
   * @param {string} [dueDate] - Optional due date in YYYY-MM-DD format.
   * @returns {{id: number, title: string, done: boolean, value?: number, dueDate?: string}}
   */
  function createTask(title, dueDate) {
    if (typeof title !== 'string') {
      throw new TaskValidationError('Please give the task a title.');
    }
    const task = { id: nextId++, title: title, done: false };
    if (dueDate !== undefined) {
      task.dueDate = validateDueDate(dueDate);
    }
    return task;
  }

  /**
   * Return a new list with the task added at the end.
   * @param {Array} list
   * @param {string} title
   * @param {string} [dueDate]
   * @returns {Array}
   */
  function addTask(list, title, dueDate) {
    return [...list, createTask(title, dueDate)];
  }

  /**
   * Return a new list with the given task's done flag flipped.
   * @param {Array} list
   * @param {number} id
   * @returns {Array}
   */
  function toggleTask(list, id) {
    return list.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  }

  /**
   * Return a new list without the given task.
   * @param {Array} list
   * @param {number} id
   * @returns {Array}
   */
  function removeTask(list, id) {
    return list.filter((t) => t.id !== id);
  }

  /**
   * Set a task's value rating, or clear it when no value is supplied.
   * @param {Array} list
   * @param {number} id
   * @param {number} [value] - A rating from 1 (very low) to 5 (very high).
   * @returns {Array}
   */
  function setTaskValue(list, id, value) {
    if (value !== undefined && (!Number.isInteger(value) || value < 1 || value > 5)) {
      throw new TaskValidationError('Please choose a task value from Very low to Very high.');
    }
    if (!list.some((task) => task.id === id)) {
      throw new TaskValidationError('That task could not be found.');
    }

    return list.map((task) => {
      if (task.id !== id) return task;
      const updated = { ...task };
      if (value === undefined) {
        delete updated.value;
      } else {
        updated.value = value;
      }
      return updated;
    });
  }

  /**
   * Set a task's due date, or clear it when no due date is supplied.
   * @param {Array} list
   * @param {number} id
   * @param {string} [dueDate] - A calendar date in YYYY-MM-DD format.
   * @returns {Array}
   */
  function setTaskDueDate(list, id, dueDate) {
    if (dueDate !== undefined) {
      validateDueDate(dueDate);
    }
    if (!list.some((task) => task.id === id)) {
      throw new TaskValidationError('That task could not be found.');
    }

    return list.map((task) => {
      if (task.id !== id) return task;
      const updated = { ...task };
      if (dueDate === undefined) {
        delete updated.dueDate;
      } else {
        updated.dueDate = dueDate;
      }
      return updated;
    });
  }

  /**
   * Apply completion, value, or due date changes without changing the original list.
   * @param {Array} list
   * @param {number} id
   * @param {{done?: boolean, value?: number|null, dueDate?: string|null}} changes
   * @returns {Array}
   */
  function updateTask(list, id, changes) {
    if (!changes || typeof changes !== 'object' || Array.isArray(changes)
        || Object.keys(changes).length === 0
        || Object.keys(changes).some((key) => key !== 'done' && key !== 'value' && key !== 'dueDate')) {
      throw new TaskValidationError('Please update the task completion, value or due date.');
    }
    if (Object.hasOwn(changes, 'done') && typeof changes.done !== 'boolean') {
      throw new TaskValidationError('Please mark the task as done or not done.');
    }
    if (!list.some((task) => task.id === id)) {
      throw new TaskValidationError('That task could not be found.');
    }

    let updated = list;
    if (Object.hasOwn(changes, 'value')) {
      updated = setTaskValue(updated, id, changes.value === null ? undefined : changes.value);
    }
    if (Object.hasOwn(changes, 'dueDate')) {
      updated = setTaskDueDate(updated, id, changes.dueDate === null ? undefined : changes.dueDate);
    }
    if (Object.hasOwn(changes, 'done')) {
      updated = updated.map((task) => task.id === id ? { ...task, done: changes.done } : task);
    }
    return updated;
  }

  /**
   * Determine whether an unfinished task is past its local calendar due date.
   * @param {{done: boolean, dueDate?: string}} task
   * @param {string|Date} [today] - Local calendar date (YYYY-MM-DD or Date). Defaults to today.
   * @returns {boolean}
   */
  function isOverdue(task, today) {
    if (!task || task.done || task.dueDate === undefined) {
      return false;
    }
    const dueDate = validateDueDate(task.dueDate);
    const todayDate = today === undefined
      ? getLocalDateString(new Date())
      : today instanceof Date
        ? getLocalDateString(today)
        : validateDueDate(today);
    return dueDate < todayDate;
  }

  /**
   * Count tasks that are not done yet.
   * @param {Array} list
   * @returns {number}
   */
  function countOpen(list) {
    return list.filter((t) => !t.done).length;
  }

  const api = {
    createTask,
    addTask,
    toggleTask,
    removeTask,
    setTaskValue,
    setTaskDueDate,
    updateTask,
    isOverdue,
    getLocalDateString,
    countOpen,
    TaskValidationError,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Tasks = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
