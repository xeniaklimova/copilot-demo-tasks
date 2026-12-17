/*
 * Browser-local preferences for Team Tasks.
 * Shared by the browser (window.Preferences) and Node tests (require('./preferences')).
 */
(function (root) {
  const THEME_STORAGE_KEY = 'teamTasks.theme';
  const VALID_THEMES = new Set(['light', 'dark']);

  /**
   * Check whether a value is a supported theme name.
   * @param {unknown} value
   * @returns {boolean}
   */
  function isValidTheme(value) {
    return typeof value === 'string' && VALID_THEMES.has(value);
  }

  /**
   * Safely resolve the default browser localStorage object when available.
   * @returns {Storage|null}
   */
  function getDefaultStorage() {
    try {
      return typeof root.localStorage === 'undefined' ? null : root.localStorage;
    } catch {
      return null;
    }
  }

  /**
   * Determine the system theme from prefers-color-scheme.
   * @param {Function} [matchMediaFn]
   * @returns {'light'|'dark'}
   */
  function getSystemTheme(matchMediaFn) {
    const matcher = matchMediaFn ?? (typeof root.matchMedia === 'function' ? root.matchMedia.bind(root) : null);
    if (typeof matcher !== 'function') return 'light';
    try {
      return matcher('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  /**
   * Read and validate a saved theme preference from browser storage.
   * @param {Storage|null} [storage]
   * @returns {'light'|'dark'|null}
   */
  function readSavedTheme(storage) {
    const target = storage === undefined ? getDefaultStorage() : storage;
    if (!target || typeof target.getItem !== 'function') return null;

    let raw;
    try {
      raw = target.getItem(THEME_STORAGE_KEY);
    } catch {
      return null;
    }
    if (typeof raw !== 'string') return null;

    try {
      const parsed = JSON.parse(raw);
      return isValidTheme(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  /**
   * Resolve the active theme from a valid saved preference or the system setting.
   * @param {{storage?: Storage|null, matchMedia?: Function}} [options]
   * @returns {'light'|'dark'}
   */
  function loadTheme(options = {}) {
    const saved = readSavedTheme(options.storage);
    if (saved) return saved;
    return getSystemTheme(options.matchMedia);
  }

  /**
   * Save a validated theme preference as JSON in browser storage.
   * @param {'light'|'dark'} theme
   * @param {Storage|null} [storage]
   * @returns {{saved: boolean, error?: string}}
   */
  function saveTheme(theme, storage) {
    if (!isValidTheme(theme)) {
      throw new Error('Please choose light or dark mode.');
    }

    const target = storage === undefined ? getDefaultStorage() : storage;
    if (!target || typeof target.setItem !== 'function') {
      return {
        saved: false,
        error: 'Theme updated for this session, but this browser could not save your preference.',
      };
    }

    try {
      target.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
      return { saved: true };
    } catch {
      return {
        saved: false,
        error: 'Theme updated for this session, but this browser could not save your preference.',
      };
    }
  }

  const api = {
    THEME_STORAGE_KEY,
    isValidTheme,
    getSystemTheme,
    readSavedTheme,
    loadTheme,
    saveTheme,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Preferences = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
