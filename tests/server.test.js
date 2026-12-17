const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createTaskServer } = require('../src/server/server');

/**
 * Start an isolated API on an ephemeral loopback port with a temporary database.
 * @param {import('node:test').TestContext} context
 * @returns {Promise<{request: Function, restart: Function}>}
 */
async function serverFixture(context) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'team-tasks-api-'));
  const errors = [];
  let server;
  let baseUrl;

  /**
   * Start or restart the API against the same temporary database.
   * @returns {Promise<void>}
   */
  async function restart() {
    if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    server = createTaskServer({
      databasePath: path.join(directory, 'tasks.sqlite'),
      logError: (error) => errors.push(error),
    });
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    baseUrl = 'http://127.0.0.1:' + server.address().port;
  }

  context.after(async () => {
    if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    fs.rmSync(directory, { recursive: true, force: true });
    assert.deepEqual(errors, []);
  });
  await restart();

  /**
   * Send a request to the current fixture server.
   * @param {string} pathname
   * @param {object} [options]
   * @returns {Promise<Response>}
   */
  function request(pathname, options) {
    return fetch(baseUrl + pathname, options);
  }
  return { request, restart };
}

/**
 * Build a JSON task request.
 * @param {string} method
 * @param {object} body
 * @returns {object}
 */
function jsonRequest(method, body) {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

test('API creates a task with a persistent ID and returns a fresh task list', async (context) => {
  const api = await serverFixture(context);
  const response = await api.request('/api/tasks', jsonRequest('POST', { title: "Plan the team's work" }));
  const task = await response.json();

  assert.equal(response.status, 201);
  assert.deepEqual(task, { id: 4, title: "Plan the team's work", done: false });
  const list = await api.request('/api/tasks');
  assert.equal(list.headers.get('cache-control'), 'no-store');
  assert.equal((await list.json()).length, 4);
});

test('API persists ratings and completion through a server restart', async (context) => {
  const api = await serverFixture(context);
  const response = await api.request('/api/tasks/1', jsonRequest('PATCH', { done: true, value: 4 }));
  assert.equal(response.status, 200);
  await api.restart();

  const tasks = await (await api.request('/api/tasks')).json();
  assert.deepEqual(tasks[0], { id: 1, title: 'Prepare Copilot fundamentals deck', done: true, value: 4 });
});

test('API clears a rating and deletes a task without reseeding', async (context) => {
  const api = await serverFixture(context);
  await api.request('/api/tasks/1', jsonRequest('PATCH', { value: 3 }));
  const cleared = await api.request('/api/tasks/1', jsonRequest('PATCH', { value: null }));
  assert.equal(Object.hasOwn(await cleared.json(), 'value'), false);

  for (const id of [1, 2, 3]) {
    assert.equal((await api.request('/api/tasks/' + id, { method: 'DELETE' })).status, 204);
  }
  await api.restart();
  assert.deepEqual(await (await api.request('/api/tasks')).json(), []);
});

test('API rejects invalid task changes without changing data', async (context) => {
  const api = await serverFixture(context);
  const before = await (await api.request('/api/tasks')).json();

  for (const changes of [{ done: 'yes' }, { value: 0 }, { value: 6 }, {}, { title: 'Unexpected' }]) {
    const response = await api.request('/api/tasks/1', jsonRequest('PATCH', changes));
    assert.equal(response.status, 400);
    assert.equal(typeof (await response.json()).error, 'string');
  }
  assert.deepEqual(await (await api.request('/api/tasks')).json(), before);
});

test('API rejects non-text task titles', async (context) => {
  const api = await serverFixture(context);
  const response = await api.request('/api/tasks', jsonRequest('POST', { title: 123 }));

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /task a title/);
});

test('API explicitly reports missing tasks and invalid IDs', async (context) => {
  const api = await serverFixture(context);
  const missing = await api.request('/api/tasks/999', jsonRequest('PATCH', { value: 1 }));

  assert.equal(missing.status, 404);
  assert.match((await missing.json()).error, /could not be found/);
  assert.equal((await api.request('/api/tasks/999', { method: 'DELETE' })).status, 404);
  assert.equal((await api.request('/api/tasks/0', { method: 'DELETE' })).status, 400);
});

test('API rejects malformed JSON', async (context) => {
  const api = await serverFixture(context);
  const response = await api.request('/api/tasks', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{',
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /valid JSON/);
});

test('API rejects non-JSON and oversized requests', async (context) => {
  const api = await serverFixture(context);
  const wrongType = await api.request('/api/tasks', { method: 'POST', body: 'title=A' });
  assert.equal(wrongType.status, 415);

  const oversized = await api.request('/api/tasks', jsonRequest('POST', { title: 'a'.repeat(17000) }));
  assert.equal(oversized.status, 413);
  assert.match((await oversized.json()).error, /too large/);
});

test('server exposes only public app assets, never database or repository files', async (context) => {
  const api = await serverFixture(context);
  const assets = [
    ['/', 'client/index.html', 'text/html; charset=utf-8'],
    ['/index.html', 'client/index.html', 'text/html; charset=utf-8'],
    ['/styles.css', 'client/styles.css', 'text/css; charset=utf-8'],
    ['/preferences.js', 'client/preferences.js', 'text/javascript; charset=utf-8'],
    ['/app.js', 'client/app.js', 'text/javascript; charset=utf-8'],
    ['/tasks.js', 'shared/tasks.js', 'text/javascript; charset=utf-8'],
  ];
  for (const [url, source, contentType] of assets) {
    const response = await api.request(url);
    assert.equal(response.status, 200, url);
    assert.equal(response.headers.get('content-type'), contentType, url);
    assert.equal(await response.text(), fs.readFileSync(path.join(__dirname, '..', 'src', source), 'utf8'), url);
  }
  for (const file of [
    '/data/tasks.sqlite', '/database.js', '/.git/config', '/package.json',
    '/src/server/database.js', '/src/server/server.js', '/src/client/index.html',
  ]) {
    assert.equal((await api.request(file)).status, 404);
  }
});

test('API reports unsupported methods with an Allow header', async (context) => {
  const api = await serverFixture(context);
  const response = await api.request('/api/tasks', { method: 'PUT' });

  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET, POST');
});

test('API persists optional dueDate through creation, updates, clearing, and restart', async (context) => {
  const api = await serverFixture(context);
  const created = await api.request('/api/tasks', jsonRequest('POST', { title: 'Prepare demo', dueDate: '2026-12-20' }));
  assert.equal(created.status, 201);
  const task = await created.json();
  assert.deepEqual(task, { id: 4, title: 'Prepare demo', done: false, dueDate: '2026-12-20' });

  await api.restart();
  const afterRestart = await (await api.request('/api/tasks')).json();
  assert.deepEqual(afterRestart.find((item) => item.id === 4), task);

  const cleared = await api.request('/api/tasks/4', jsonRequest('PATCH', { dueDate: null }));
  assert.equal(cleared.status, 200);
  assert.equal(Object.hasOwn(await cleared.json(), 'dueDate'), false);
});

test('API rejects invalid dueDate values on POST and PATCH without changing data', async (context) => {
  const api = await serverFixture(context);
  const before = await (await api.request('/api/tasks')).json();

  for (const dueDate of ['', null, '2026-02-29', 'not-a-date']) {
    const postRes = await api.request('/api/tasks', jsonRequest('POST', { title: 'Bad date', dueDate }));
    assert.equal(postRes.status, 400);
    assert.match((await postRes.json()).error, /valid due date/);
  }
  const patchRes = await api.request('/api/tasks/1', jsonRequest('PATCH', { dueDate: '2026-13-01' }));
  assert.equal(patchRes.status, 400);
  assert.match((await patchRes.json()).error, /valid due date/);
  assert.deepEqual(await (await api.request('/api/tasks')).json(), before);
});
