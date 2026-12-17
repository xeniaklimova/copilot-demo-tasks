const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { openTaskDatabase, TaskNotFoundError } = require('../src/server/database');

/**
 * Create an isolated on-disk fixture that can be reopened before cleanup.
 * @param {import('node:test').TestContext} context
 * @returns {{open: Function}}
 */
function databaseFixture(context) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'team-tasks-db-'));
  const filename = path.join(directory, 'tasks.sqlite');
  let database;
  context.after(() => {
    if (database) database.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  /**
   * Reopen the same fixture, releasing the previous connection first.
   * @returns {object}
   */
  function open() {
    if (database) database.close();
    database = openTaskDatabase(filename);
    return database;
  }
  return { open };
}

test('database saves completion and rating across a restart', (context) => {
  const fixture = databaseFixture(context);
  const database = fixture.open();
  const task = database.add("Review the team's plans");
  database.update(task.id, { done: true, value: 5 });

  const reopened = fixture.open();

  assert.deepEqual(reopened.get(task.id), { ...task, done: true, value: 5 });
  assert.ok(reopened.add('Next task').id > task.id);
});

test('database seeds only once and stays empty after all tasks are deleted', (context) => {
  const fixture = databaseFixture(context);
  const database = fixture.open();
  assert.equal(database.list().length, 3);
  database.list().forEach((task) => database.remove(task.id));

  assert.deepEqual(fixture.open().list(), []);
});

test('separate database files keep rehearsal data isolated', (context) => {
  const first = databaseFixture(context).open();
  const second = databaseFixture(context).open();
  const task = first.add('Only in the first worktree');

  assert.equal(first.list().length, 4);
  assert.equal(second.list().length, 3);
  assert.throws(() => second.get(task.id), TaskNotFoundError);
});

test('database clears an optional rating without changing completion', (context) => {
  const database = databaseFixture(context).open();
  const task = database.add('A');
  database.update(task.id, { done: true, value: 3 });
  const result = database.update(task.id, { value: null });

  assert.deepEqual(result, { ...task, done: true });
  assert.deepEqual(database.get(task.id), result);
});

test('database rolls back an invalid update instead of saving part of it', (context) => {
  const database = databaseFixture(context).open();
  const task = database.add('A');

  assert.throws(() => database.update(task.id, { done: true, value: 9 }), /Please choose a task value/);
  assert.deepEqual(database.get(task.id), task);
});

test('database reports missing tasks rather than pretending mutations succeeded', (context) => {
  const database = databaseFixture(context).open();

  assert.throws(() => database.update(9999, { done: true }), TaskNotFoundError);
  assert.throws(() => database.remove(9999), TaskNotFoundError);
});

test('database reset explicitly restores the unrated sample tasks', (context) => {
  const database = databaseFixture(context).open();
  const task = database.add('Temporary rehearsal task');
  database.update(task.id, { value: 5 });
  database.remove(1);
  database.reset();

  const tasks = database.list();
  assert.equal(tasks.length, 3);
  assert.deepEqual(tasks.map((item) => item.id), [1, 2, 3]);
  assert.ok(tasks.every((item) => item.done === false && !Object.hasOwn(item, 'value') && !Object.hasOwn(item, 'dueDate')));
});

test('database persists and clears optional due dates across a restart', (context) => {
  const fixture = databaseFixture(context);
  const database = fixture.open();
  const dated = database.add('Submit report', '2026-12-20');
  const undated = database.add('Open-ended idea');

  assert.equal(dated.dueDate, '2026-12-20');
  assert.equal(Object.hasOwn(undated, 'dueDate'), false);

  const reopened = fixture.open();
  assert.deepEqual(reopened.get(dated.id), dated);
  assert.deepEqual(reopened.get(undated.id), undated);

  const cleared = reopened.update(dated.id, { dueDate: null });
  assert.equal(Object.hasOwn(cleared, 'dueDate'), false);
  assert.deepEqual(fixture.open().get(dated.id), cleared);
});

test('database migrates an existing schema without resetting existing tasks', (context) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'team-tasks-migrate-'));
  const filename = path.join(directory, 'tasks.sqlite');
  let migrated;
  context.after(() => {
    if (migrated) migrated.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const legacy = new DatabaseSync(filename);
  legacy.exec(`
    CREATE TABLE tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
      value INTEGER CHECK (value BETWEEN 1 AND 5)
    );
    INSERT INTO tasks (title, done, value) VALUES ('Legacy completed task', 1, 4);
    INSERT INTO tasks (title, done, value) VALUES ('Legacy open task', 0, NULL);
  `);
  legacy.close();

  migrated = openTaskDatabase(filename);
  assert.deepEqual(migrated.list(), [
    { id: 1, title: 'Legacy completed task', done: true, value: 4 },
    { id: 2, title: 'Legacy open task', done: false },
  ]);

  const updated = migrated.update(2, { dueDate: '2026-12-31' });
  assert.deepEqual(updated, { id: 2, title: 'Legacy open task', done: false, dueDate: '2026-12-31' });
});
