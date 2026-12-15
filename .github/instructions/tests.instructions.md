---
applyTo: 'tests/**'
description: 'How we write tests'
---
# Tests (tests/)

- Use only Node's built-in test runner: `const test = require('node:test');` and `const assert = require('node:assert/strict');`. No Jest, Mocha or other libraries.
- One test file per module, named `<module>.test.js`. Tests for `tasks.js` go in `tests/tasks.test.js`.
- Name each test as a sentence that describes the behaviour, for example `test('addTask rejects an empty title', …)`.
- Each test checks one behaviour. Arrange the data, call the function once, then assert.
- For every validation rule, test both sides: one valid input that passes and one invalid input that throws. Use `assert.throws(() => …, /part of the message/)`.
- Check that functions don't change the list they were given: keep the original list and compare it after the call.
- Tests must not depend on each other or on the order they run in.
- Run `npm test` after writing tests and make sure they pass.
