const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createTask, addTask, toggleTask, removeTask, setTaskValue, setTaskDueDate, updateTask,
  isOverdue, getLocalDateString, countOpen, TaskValidationError,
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

test('setTaskValue assigns valid ratings 1 to 5 without changing the original tasks', () => {
  for (const value of [1, 2, 3, 4, 5]) {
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
  }
});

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

test('setTaskValue rejects invalid ratings', () => {
  for (const value of [0, 6, 1.5, '3', null, NaN, Infinity]) {
    assert.throws(
      () => setTaskValue([{ id: 1, title: 'A', done: false }], 1, value),
      /Please choose a task value/
    );
  }
});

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

test('updateTask rejects invalid changes', () => {
  for (const changes of [null, [], {}, { title: 'Changed' }, { done: 'yes' }, { value: 6 }]) {
    assert.throws(
      () => updateTask([{ id: 1, title: 'A', done: false }], 1, changes),
      TaskValidationError
    );
  }
});

test('updateTask reports a missing task', () => {
  assert.throws(() => updateTask([], 1, { done: true }), /task could not be found/);
});

test('createTask and addTask accept a valid dueDate and omit it when absent', () => {
  const withoutDate = createTask('No deadline');
  assert.equal(Object.hasOwn(withoutDate, 'dueDate'), false);

  const original = [withoutDate];
  const withDate = addTask(original, 'Ship release', '2026-12-20');
  const leapDay = createTask('Leap day review', '2024-02-29');

  assert.equal(withDate[1].dueDate, '2026-12-20');
  assert.equal(leapDay.dueDate, '2024-02-29');
  assert.equal(original.length, 1);
});

test('createTask rejects invalid due dates', () => {
  for (const dueDate of ['', null, 20261220, '2026-2-5', '2026-13-01', '2026-02-29', '2026-04-31', 'not-a-date']) {
    assert.throws(() => createTask('Check date', dueDate), /valid due date/);
  }
});

test('setTaskDueDate sets and clears a due date without changing the original list', () => {
  const list = [{ id: 1, title: 'A', done: false, value: 2 }];
  const withDate = setTaskDueDate(list, 1, '2026-12-25');
  assert.deepEqual(withDate, [{ id: 1, title: 'A', done: false, value: 2, dueDate: '2026-12-25' }]);
  assert.equal(Object.hasOwn(list[0], 'dueDate'), false);

  const cleared = setTaskDueDate(withDate, 1);
  assert.deepEqual(cleared, [{ id: 1, title: 'A', done: false, value: 2 }]);
  assert.equal(withDate[0].dueDate, '2026-12-25');
});

test('setTaskDueDate rejects invalid dates and missing tasks', () => {
  assert.throws(() => setTaskDueDate([{ id: 1, title: 'A', done: false }], 1, '2026-02-30'), /valid due date/);
  assert.throws(() => setTaskDueDate([], 1, '2026-12-20'), /task could not be found/);
});

test('updateTask sets and clears dueDate using null without mutating the original list', () => {
  const list = [{ id: 1, title: 'A', done: false }];
  const updated = updateTask(list, 1, { dueDate: '2026-12-20' });
  assert.deepEqual(updated, [{ id: 1, title: 'A', done: false, dueDate: '2026-12-20' }]);
  assert.equal(Object.hasOwn(list[0], 'dueDate'), false);

  const cleared = updateTask(updated, 1, { dueDate: null });
  assert.deepEqual(cleared, [{ id: 1, title: 'A', done: false }]);
  assert.equal(updated[0].dueDate, '2026-12-20');

  assert.throws(() => updateTask(list, 1, { dueDate: '2026-02-29' }), TaskValidationError);
});

test('isOverdue marks unfinished past-due tasks overdue, but not today, future, absent, or completed tasks', () => {
  const today = '2026-12-17';

  assert.equal(isOverdue({ id: 1, title: 'Past', done: false, dueDate: '2026-12-16' }, today), true);
  assert.equal(isOverdue({ id: 2, title: 'Today', done: false, dueDate: '2026-12-17' }, today), false);
  assert.equal(isOverdue({ id: 3, title: 'Future', done: false, dueDate: '2026-12-18' }, today), false);
  assert.equal(isOverdue({ id: 4, title: 'No date', done: false }, today), false);
  assert.equal(isOverdue({ id: 5, title: 'Done past', done: true, dueDate: '2026-12-10' }, today), false);
});

test('getLocalDateString and isOverdue use local calendar dates', () => {
  const localMidnight = new Date(2026, 11, 17, 0, 5, 0);
  assert.equal(getLocalDateString(localMidnight), '2026-12-17');
  assert.equal(isOverdue({ id: 1, title: 'Today', done: false, dueDate: '2026-12-17' }, localMidnight), false);
  assert.equal(isOverdue({ id: 2, title: 'Yesterday', done: false, dueDate: '2026-12-16' }, localMidnight), true);
});
