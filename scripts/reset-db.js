#!/usr/bin/env node
const path = require('node:path');
const { openTaskDatabase } = require('../src/server/database');

const filename = path.resolve(process.env.TASKS_DB_PATH || path.join(__dirname, '..', 'data', 'tasks.sqlite'));
const database = openTaskDatabase(filename);
try {
  database.reset();
  process.stdout.write(`Reset demo tasks and ratings in ${filename}\n`);
} finally {
  database.close();
}
