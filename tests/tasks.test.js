const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createTask, addTask, toggleTask, removeTask, setTaskValue, updateTask, countOpen, TaskValidationError,
} = require('../src/shared/tasks');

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

for (const value of [1, 2, 3, 4, 5]) {
  test(`setTaskValue assigns rating ${value} without changing the original tasks`, () => {
    const list = [
      { id: 1, title: 'A', done: true },
      { id: 2, title: 'B', done: false },
    ];
    const original = list.map((task) => ({ ...task }));
    const result = setTaskValue(list, 1, value);

    assert.deepEqual(result, [{ ...list[0], value }, list[1]]);
    assert.deepEqual(list, original);
    assert.notEqual(result, list);
    assert.notEqual(result[0], list[0]);
  });
}

test('setTaskValue replaces a previous rating while preserving other task fields', () => {
  const list = [{ id: 1, title: 'A', done: false, value: 1, dueDate: '2026-12-20' }];
  const result = setTaskValue(list, 1, 5);

  assert.deepEqual(result, [{ ...list[0], value: 5 }]);
  assert.equal(list[0].value, 1);
});

test('setTaskValue clears a rating without changing the original task', () => {
  const list = [{ id: 1, title: 'A', done: false, value: 3 }];
  const result = setTaskValue(list, 1);

  assert.deepEqual(result, [{ id: 1, title: 'A', done: false }]);
  assert.equal(list[0].value, 3);
});

test('setTaskValue can leave an older task unrated', () => {
  const list = [{ id: 1, title: 'A', done: false }];
  const result = setTaskValue(list, 1);

  assert.deepEqual(result, list);
  assert.notEqual(result, list);
});

for (const value of [0, 6, 1.5, '3', null, NaN, Infinity]) {
  test(`setTaskValue rejects invalid rating ${String(value)}`, () => {
    assert.throws(
      () => setTaskValue([{ id: 1, title: 'A', done: false }], 1, value),
      /Please choose a task value/
    );
  });
}

test('setTaskValue reports a task that does not exist', () => {
  assert.throws(() => setTaskValue([], 1, 3), /task could not be found/);
});

test('createTask rejects a non-text title with a validation error', () => {
  assert.throws(() => createTask(null), TaskValidationError);
});

test('updateTask changes completion and value without changing the original list', () => {
  const list = [{ id: 1, title: 'A', done: false, value: 1 }, { id: 2, title: 'B', done: false }];
  const result = updateTask(list, 1, { done: true, value: 5 });

  assert.deepEqual(result, [{ id: 1, title: 'A', done: true, value: 5 }, list[1]]);
  assert.deepEqual(list[0], { id: 1, title: 'A', done: false, value: 1 });
  assert.notEqual(result, list);
});

test('updateTask clears a value using the API null representation', () => {
  const list = [{ id: 1, title: 'A', done: true, value: 2 }];
  const result = updateTask(list, 1, { value: null });

  assert.deepEqual(result, [{ id: 1, title: 'A', done: true }]);
  assert.equal(list[0].value, 2);
});

for (const changes of [null, [], {}, { title: 'Changed' }, { done: 'yes' }, { value: 6 }]) {
  test(`updateTask rejects invalid changes ${JSON.stringify(changes)}`, () => {
    assert.throws(
      () => updateTask([{ id: 1, title: 'A', done: false }], 1, changes),
      TaskValidationError
    );
  });
}

test('updateTask reports a missing task', () => {
  assert.throws(() => updateTask([], 1, { done: true }), /task could not be found/);
});
