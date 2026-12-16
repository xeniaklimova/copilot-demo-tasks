/*
 * Task logic for Team Tasks.
 * Shared by the browser (window.Tasks) and Node tests (require('./tasks')).
 * No DOM code in this file.
 */
(function (root) {
  let nextId = 1;
  class TaskValidationError extends Error {}

  /**
   * Create a new task object.
   * @param {string} title - What needs doing.
   * @returns {{id: number, title: string, done: boolean, value?: number}}
   */
  function createTask(title) {
    if (typeof title !== 'string') {
      throw new TaskValidationError('Please give the task a title.');
    }
    return { id: nextId++, title: title, done: false };
  }

  /**
   * Return a new list with the task added at the end.
   * @param {Array} list
   * @param {string} title
   * @returns {Array}
   */
  function addTask(list, title) {
    return [...list, createTask(title)];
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
   * Apply completion or value changes without changing the original list.
   * @param {Array} list
   * @param {number} id
   * @param {{done?: boolean, value?: number|null}} changes
   * @returns {Array}
   */
  function updateTask(list, id, changes) {
    if (!changes || typeof changes !== 'object' || Array.isArray(changes)
        || Object.keys(changes).length === 0
        || Object.keys(changes).some((key) => key !== 'done' && key !== 'value')) {
      throw new TaskValidationError('Please update the task completion or value.');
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
    if (Object.hasOwn(changes, 'done')) {
      updated = updated.map((task) => task.id === id ? { ...task, done: changes.done } : task);
    }
    return updated;
  }

  /**
   * Count tasks that are not done yet.
   * @param {Array} list
   * @returns {number}
   */
  function countOpen(list) {
    return list.filter((t) => !t.done).length;
  }

  const api = { createTask, addTask, toggleTask, removeTask, setTaskValue, updateTask, countOpen, TaskValidationError };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Tasks = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
