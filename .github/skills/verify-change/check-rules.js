#!/usr/bin/env node
/*
 * House-rule checks for Team Tasks. Run from the repository root:
 *   node .github/skills/verify-change/check-rules.js
 * Exits with code 1 if any check fails.
 */
const fs = require('node:fs');
const path = require('node:path');

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const taskFile = 'src/shared/tasks.js';
const appFiles = [taskFile, 'src/client/app.js'];
const preferencesFile = 'src/client/preferences.js';
if (fs.existsSync(path.join(root, preferencesFile))) appFiles.push(preferencesFile);
const serverFiles = ['src/server/server.js', 'src/server/database.js'];
const sourceFiles = [...appFiles, ...serverFiles];

const testDir = path.join(root, 'tests');
const testSource = fs.existsSync(testDir)
  ? fs.readdirSync(testDir)
      .filter((f) => f.endsWith('.test.js'))
      .map((f) => fs.readFileSync(path.join(testDir, f), 'utf8'))
      .join('\n')
  : '';

const results = [];

/**
 * Record the result of one check.
 * @param {string} name
 * @param {string[]} problems - Empty when the check passed.
 */
function record(name, problems) {
  results.push({ name, problems });
}

/**
 * Find code lines in the given files that match a pattern. Comment lines are skipped.
 * @param {string[]} files
 * @param {RegExp} pattern
 * @returns {string[]} One "file:line" entry per match.
 */
function findLines(files, pattern) {
  const hits = [];
  for (const file of files) {
    read(file).split('\n').forEach((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('*') || trimmed.startsWith('//') || trimmed.startsWith('/*')) return;
      if (pattern.test(line)) hits.push(`${file}:${i + 1}: ${trimmed}`);
    });
  }
  return hits;
}

// 1. No browser pop-ups.
record('No alert(), confirm() or prompt()', findLines(appFiles, /\b(alert|confirm|prompt)\s*\(/));

// 2. No console.log.
record('No console.log', findLines(sourceFiles, /console\.log\s*\(/));

// 3. tasks.js stays free of the DOM and browser storage.
//    The wrapper line that checks `typeof window` is allowed.
record(
  'tasks.js has no DOM, window or localStorage code',
  findLines([taskFile], /\b(document\.|localStorage|window\.)/)
);

// 4. Every function in tasks.js has a JSDoc comment right above it.
{
  const lines = read(taskFile).split('\n');
  const missing = [];
  lines.forEach((line, i) => {
    const match = line.match(/^\s*function\s+([A-Za-z0-9_]+)\s*\(/);
    if (!match) return;
    let j = i - 1;
    while (j >= 0 && lines[j].trim() === '') j--;
    if (j < 0 || !lines[j].trim().endsWith('*/')) missing.push(`${taskFile}:${i + 1}: ${match[1]}()`);
  });
  record('Every function in tasks.js has a JSDoc comment', missing);
}

// 5. Every exported function is used in at least one test.
{
  const apiMatch = read(taskFile).match(/const\s+api\s*=\s*\{([^}]*)\}/);
  const exported = apiMatch
    ? apiMatch[1].split(',').map((s) => s.split(':')[0].trim()).filter(Boolean)
    : [];
  const untested = exported.filter((name) => !new RegExp(`\\b${name}\\b`).test(testSource));
  record('Every exported function has a test', untested.map((n) => `${taskFile}: ${n}()`));
}

// Report.
let failed = 0;
for (const { name, problems } of results) {
  if (problems.length === 0) {
    console.log(`PASSED  ${name}`);
  } else {
    failed++;
    console.log(`FAILED  ${name}`);
    problems.forEach((p) => console.log(`        - ${p}`));
  }
}
console.log(failed === 0 ? '\nAll house-rule checks passed.' : `\n${failed} check(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
