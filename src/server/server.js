const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { openTaskDatabase, TaskNotFoundError } = require('./database');
const { TaskValidationError } = require('../shared/tasks');

const publicFiles = new Map([
  ['/', ['../client/index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['../client/index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['../client/styles.css', 'text/css; charset=utf-8']],
  ['/preferences.js', ['../client/preferences.js', 'text/javascript; charset=utf-8']],
  ['/app.js', ['../client/app.js', 'text/javascript; charset=utf-8']],
  ['/tasks.js', ['../shared/tasks.js', 'text/javascript; charset=utf-8']],
]);

class HttpError extends Error {
  /**
   * Create an HTTP protocol error with a user-facing message.
   * @param {number} status
   * @param {string} message
   * @returns {HttpError}
   */
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Send a non-cacheable JSON response.
 * @param {http.ServerResponse} response
 * @param {number} status
 * @param {object|Array} body
 * @returns {void}
 */
function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

/**
 * Read a bounded JSON request without destroying a rejected request's response.
 * @param {http.IncomingMessage} request
 * @returns {Promise<object>}
 */
async function readJson(request) {
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new HttpError(415, 'Please send task changes as JSON.');
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > 16384) {
      request.resume();
      throw new HttpError(413, 'That request is too large.');
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new HttpError(400, 'Please send valid JSON.');
  }
}

/**
 * Create the local API and static-file server without starting a listener.
 * @param {{databasePath: string, logError?: Function}} options
 * @returns {http.Server}
 */
function createTaskServer({ databasePath, logError = console.error }) {
  const database = openTaskDatabase(databasePath);

  /**
   * Route one request to the task API or an explicitly public asset.
   * @param {http.IncomingMessage} request
   * @param {http.ServerResponse} response
   * @returns {Promise<void>}
   */
  async function handle(request, response) {
    const url = new URL(request.url, 'http://localhost');
    const pathname = url.pathname;
    response.setHeader('X-Content-Type-Options', 'nosniff');

    if (pathname === '/api/tasks') {
      if (request.method === 'GET') {
        sendJson(response, 200, database.list());
        return;
      }
      if (request.method === 'POST') {
        const body = await readJson(request);
        if (!body || typeof body !== 'object' || Array.isArray(body)
            || Object.keys(body).some((key) => key !== 'title' && key !== 'dueDate')) {
          throw new HttpError(400, 'Please send only a task title and optional due date.');
        }
        sendJson(response, 201, database.add(body.title, body.dueDate));
        return;
      }
      response.setHeader('Allow', 'GET, POST');
      throw new HttpError(405, 'That task action is not supported.');
    }

    const match = pathname.match(/^\/api\/tasks\/(\d+)$/);
    if (match) {
      const id = Number(match[1]);
      if (!Number.isSafeInteger(id) || id < 1) {
        throw new HttpError(400, 'Please choose a valid task.');
      }
      if (request.method === 'PATCH') {
        sendJson(response, 200, database.update(id, await readJson(request)));
        return;
      }
      if (request.method === 'DELETE') {
        database.remove(id);
        response.writeHead(204, { 'Cache-Control': 'no-store' });
        response.end();
        return;
      }
      response.setHeader('Allow', 'PATCH, DELETE');
      throw new HttpError(405, 'That task action is not supported.');
    }

    const asset = publicFiles.get(pathname);
    if (!asset) throw new HttpError(404, 'That page or task endpoint could not be found.');
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.setHeader('Allow', 'GET, HEAD');
      throw new HttpError(405, 'That page action is not supported.');
    }
    const content = await fs.readFile(path.join(__dirname, asset[0]));
    response.writeHead(200, { 'Content-Type': asset[1], 'Cache-Control': 'no-store' });
    response.end(request.method === 'HEAD' ? undefined : content);
  }

  const server = http.createServer((request, response) => {
    handle(request, response).catch((error) => {
      if (error instanceof HttpError) {
        sendJson(response, error.status, { error: error.message });
      } else if (error instanceof TaskValidationError) {
        sendJson(response, 400, { error: error.message });
      } else if (error instanceof TaskNotFoundError) {
        sendJson(response, 404, { error: error.message });
      } else {
        logError(error);
        sendJson(response, 500, { error: 'The task service could not complete the request. Please try again.' });
      }
    });
  });
  server.requestTimeout = 10000;
  server.once('close', () => database.close());
  return server;
}

module.exports = { createTaskServer };
