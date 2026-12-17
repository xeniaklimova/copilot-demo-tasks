const test = require('node:test');
const assert = require('node:assert/strict');
const {
  THEME_STORAGE_KEY,
  isValidTheme,
  getSystemTheme,
  readSavedTheme,
  loadTheme,
  saveTheme,
} = require('../src/client/preferences');

/**
 * Create an in-memory Storage stub for preference tests.
 * @param {Record<string, string>} [initial]
 * @returns {Storage}
 */
function createMemoryStorage(initial = {}) {
  const entries = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return entries.has(key) ? entries.get(key) : null;
    },
    setItem(key, value) {
      entries.set(key, String(value));
    },
  };
}

test('isValidTheme accepts light and dark and rejects other values', () => {
  assert.equal(isValidTheme('light'), true);
  assert.equal(isValidTheme('dark'), true);
  for (const invalid of ['', 'system', 'DARK', null, undefined, 1, {}]) {
    assert.equal(isValidTheme(invalid), false);
  }
});

test('loadTheme returns a valid saved JSON preference under teamTasks.theme', () => {
  const darkStorage = createMemoryStorage({ [THEME_STORAGE_KEY]: JSON.stringify('dark') });
  const lightStorage = createMemoryStorage({ [THEME_STORAGE_KEY]: JSON.stringify('light') });

  assert.equal(loadTheme({ storage: darkStorage, matchMedia: () => ({ matches: false }) }), 'dark');
  assert.equal(loadTheme({ storage: lightStorage, matchMedia: () => ({ matches: true }) }), 'light');
});

test('loadTheme falls back to the system preference when no preference is saved', () => {
  const emptyStorage = createMemoryStorage();

  assert.equal(loadTheme({ storage: emptyStorage, matchMedia: () => ({ matches: true }) }), 'dark');
  assert.equal(loadTheme({ storage: emptyStorage, matchMedia: () => ({ matches: false }) }), 'light');
  assert.equal(getSystemTheme(null), 'light');
});

test('loadTheme ignores invalid or corrupt saved preferences and uses the system preference', () => {
  for (const raw of ['dark', '{', '""', 'null', '123', '{}', JSON.stringify('sepia')]) {
    const storage = createMemoryStorage({ [THEME_STORAGE_KEY]: raw });
    assert.equal(readSavedTheme(storage), null, `expected null for ${raw}`);
    assert.equal(loadTheme({ storage, matchMedia: () => ({ matches: true }) }), 'dark', `expected dark fallback for ${raw}`);
  }
});

test('saveTheme stores valid themes as JSON under teamTasks.theme and rejects invalid values', () => {
  const storage = createMemoryStorage();

  assert.deepEqual(saveTheme('dark', storage), { saved: true });
  assert.equal(storage.getItem(THEME_STORAGE_KEY), '"dark"');
  assert.equal(readSavedTheme(storage), 'dark');

  assert.throws(() => saveTheme('blue', storage), /light or dark/);
  assert.equal(storage.getItem(THEME_STORAGE_KEY), '"dark"');
});

test('loadTheme and saveTheme handle unavailable or throwing storage without crashing', () => {
  const failingStorage = {
    getItem() {
      throw new Error('Storage blocked');
    },
    setItem() {
      throw new Error('Quota exceeded');
    },
  };

  assert.equal(readSavedTheme(null), null);
  assert.equal(loadTheme({ storage: null, matchMedia: () => ({ matches: true }) }), 'dark');
  assert.equal(loadTheme({ storage: failingStorage, matchMedia: () => ({ matches: false }) }), 'light');

  const missingResult = saveTheme('dark', null);
  assert.equal(missingResult.saved, false);
  assert.match(missingResult.error, /could not save/);

  const failingResult = saveTheme('dark', failingStorage);
  assert.equal(failingResult.saved, false);
  assert.match(failingResult.error, /could not save/);
});
