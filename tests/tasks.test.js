const test = require('node:test');
const assert = require('node:assert/strict');
const { createTask, addTask, toggleTask, removeTask, countOpen } = require('../tasks');

test('createTask gives each task its own id', () => {
  const a = createTask('A');
  const b = createTask('B');
  assert.notEqual(a.id, b.id);
});

test('addTask appends a task that is not done', () => {
  const list = addTask([], 'Write slides');
  assert.equal(list.length, 1);
  assert.equal(list[0].title, 'Write slides');
  assert.equal(list[0].done, false);
});

test('toggleTask flips the done flag', () => {
  const list = addTask([], 'Write slides');
  const toggled = toggleTask(list, list[0].id);
  assert.equal(toggled[0].done, true);
});

test('removeTask removes only the matching task', () => {
  let list = addTask([], 'A');
  list = addTask(list, 'B');
  const result = removeTask(list, list[0].id);
  assert.deepEqual(result.map((t) => t.title), ['B']);
});

test('countOpen ignores finished tasks', () => {
  let list = addTask([], 'A');
  list = addTask(list, 'B');
  list = toggleTask(list, list[0].id);
  assert.equal(countOpen(list), 1);
});
