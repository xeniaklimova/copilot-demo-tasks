/*
 * Task logic for Team Tasks.
 * Shared by the browser (window.Tasks) and Node tests (require('./tasks')).
 * No DOM code in this file.
 */
(function (root) {
  let nextId = 1;

  /**
   * Create a new task object.
   * @param {string} title - What needs doing.
   * @returns {{id: number, title: string, done: boolean}}
   */
  function createTask(title) {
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
   * Count tasks that are not done yet.
   * @param {Array} list
   * @returns {number}
   */
  function countOpen(list) {
    return list.filter((t) => !t.done).length;
  }

  const api = { createTask, addTask, toggleTask, removeTask, countOpen };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Tasks = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
