#!/usr/bin/env node
const path = require('node:path');

if (Number(process.versions.node.split('.')[0]) < 24) {
  throw new Error('Team Tasks needs Node.js 24 or newer for built-in SQLite.');
}

const { createTaskServer } = require('../src/server/server');
const port = Number(process.env.PORT ?? 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Please choose a PORT between 1 and 65535.');
}
const databasePath = path.resolve(process.env.TASKS_DB_PATH || path.join(__dirname, '..', 'data', 'tasks.sqlite'));
const server = createTaskServer({ databasePath });

server.on('error', (error) => {
  console.error(error);
  server.close();
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  process.stdout.write(`Team Tasks is running at http://localhost:${port}\nDatabase: ${databasePath}\n`);
});
process.once('SIGINT', () => server.close());
process.once('SIGTERM', () => server.close());
