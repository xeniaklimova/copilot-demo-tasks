const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const Tasks = require('../shared/tasks');

class TaskNotFoundError extends Error {}

const sampleTitles = [
  'Prepare Copilot fundamentals deck',
  'Rehearse the live demo',
  'Book the meeting room',
];

/**
 * Convert a database row to a task, omitting unset optional fields.
 * @param {object} row
 * @returns {object}
 */
function toTask(row) {
  const task = { id: row.id, title: row.title, done: Boolean(row.done) };
  if (row.value !== null) task.value = row.value;
  if (row.due_date !== null) task.dueDate = row.due_date;
  return task;
}

/**
 * Open a worktree-local task database and seed a newly created schema.
 * @param {string} filename
 * @returns {object}
 */
function openTaskDatabase(filename) {
  if (filename !== ':memory:') fs.mkdirSync(path.dirname(filename), { recursive: true });
  const database = new DatabaseSync(filename);

  try {
    database.exec('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;');
    database.exec('BEGIN IMMEDIATE');
    try {
      const exists = database.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'tasks'").get();
      database.exec(`
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
          value INTEGER CHECK (value BETWEEN 1 AND 5),
          due_date TEXT
        )
      `);
      if (!exists) {
        const seed = database.prepare('INSERT INTO tasks (title) VALUES (?)');
        sampleTitles.forEach((title) => seed.run(title));
      } else {
        const columns = database.prepare("PRAGMA table_info('tasks')").all();
        if (!columns.some((column) => column.name === 'due_date')) {
          database.exec('ALTER TABLE tasks ADD COLUMN due_date TEXT');
        }
      }
      database.exec('COMMIT');
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  } catch (error) {
    database.close();
    throw error;
  }

  const selectAll = database.prepare('SELECT id, title, done, value, due_date FROM tasks ORDER BY id');
  const selectOne = database.prepare('SELECT id, title, done, value, due_date FROM tasks WHERE id = ?');
  const insert = database.prepare('INSERT INTO tasks (title, due_date) VALUES (?, ?)');
  const update = database.prepare('UPDATE tasks SET done = ?, value = ?, due_date = ? WHERE id = ?');
  const remove = database.prepare('DELETE FROM tasks WHERE id = ?');

  /**
   * Return the tasks in their original insertion order.
   * @returns {Array}
   */
  function listTasks() {
    return selectAll.all().map(toTask);
  }

  /**
   * Read a task or explicitly report its absence.
   * @param {number} id
   * @returns {object}
   */
  function getTask(id) {
    const row = selectOne.get(id);
    if (!row) throw new TaskNotFoundError('That task could not be found.');
    return toTask(row);
  }

  /**
   * Save a validated task title and optional due date using a database-assigned ID.
   * @param {string} title
   * @param {string} [dueDate]
   * @returns {object}
   */
  function addTask(title, dueDate) {
    const task = Tasks.createTask(title, dueDate);
    const result = insert.run(task.title, task.dueDate ?? null);
    return getTask(Number(result.lastInsertRowid));
  }

  /**
   * Atomically validate and save a task update.
   * @param {number} id
   * @param {object} changes
   * @returns {object}
   */
  function updateTask(id, changes) {
    database.exec('BEGIN IMMEDIATE');
    try {
      const current = getTask(id);
      const task = Tasks.updateTask([current], id, changes)[0];
      update.run(Number(task.done), task.value ?? null, task.dueDate ?? null, id);
      database.exec('COMMIT');
      return task;
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  }

  /**
   * Delete a task or explicitly report its absence.
   * @param {number} id
   * @returns {void}
   */
  function removeTask(id) {
    if (remove.run(id).changes === 0) {
      throw new TaskNotFoundError('That task could not be found.');
    }
  }

  /**
   * Explicitly reset demo data; never called during normal startup.
   * @returns {void}
   */
  function reset() {
    database.exec('BEGIN IMMEDIATE');
    try {
      database.exec("DELETE FROM tasks; DELETE FROM sqlite_sequence WHERE name = 'tasks';");
      sampleTitles.forEach((title) => insert.run(title, null));
      database.exec('COMMIT');
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  }

  /**
   * Release the database connection.
   * @returns {void}
   */
  function close() {
    database.close();
  }

  return { list: listTasks, get: getTask, add: addTask, update: updateTask, remove: removeTask, reset, close };
}

module.exports = { openTaskDatabase, TaskNotFoundError };
