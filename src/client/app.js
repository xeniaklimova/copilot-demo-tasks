/*
 * UI wiring for Team Tasks. All task logic lives in tasks.js.
 */
(function () {
  const { countOpen, isOverdue } = window.Tasks;
  const { loadTheme, readSavedTheme, saveTheme } = window.Preferences;
  const valueOptions = [
    { value: '1', label: 'Very low' },
    { value: '2', label: 'Low' },
    { value: '3', label: 'Medium' },
    { value: '4', label: 'High' },
    { value: '5', label: 'Very high' },
  ];

  let tasks = [];
  let busy = false;
  let loaded = false;
  let needsReload = false;
  let currentTheme = 'light';
  let themeNotice = '';

  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const dueDateInput = document.getElementById('task-due-date');
  const listEl = document.getElementById('task-list');
  const countEl = document.getElementById('open-count');
  const errorEl = document.getElementById('error');
  const valueStatusEl = document.getElementById('value-status');
  const reloadButton = document.getElementById('reload-tasks');
  const themeToggle = document.getElementById('theme-toggle');
  const themeToggleIcon = themeToggle.querySelector('.theme-toggle-icon');

  /**
   * Apply the chosen theme to the page and keep the toggle's accessible state in sync.
   * @param {'light'|'dark'} theme
   * @returns {void}
   */
  function applyTheme(theme) {
    currentTheme = theme;
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggleIcon.textContent = isDark ? '☀' : '☾';
  }

  /**
   * Request persisted task data and surface connection or API failures.
   * @param {string} url
   * @param {string} [method]
   * @param {object} [body]
   * @returns {Promise<object|Array|null>}
   */
  async function requestTasks(url, method = 'GET', body) {
    let response;
    try {
      response = await fetch(url, {
        method,
        cache: 'no-store',
        headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error) {
      throw new Error('Could not reach the task service. Run npm start and open its localhost address.', { cause: error });
    }
    if (response.status === 204) return null;

    let result;
    try {
      result = await response.json();
    } catch (error) {
      throw new Error('The task service returned an unreadable response. Please reload tasks.', { cause: error });
    }
    if (!response.ok) {
      const error = new Error(typeof result?.error === 'string' ? result.error : 'The task request failed. Please reload tasks.');
      error.status = response.status;
      throw error;
    }
    return result;
  }

  /**
   * Prevent duplicate actions and edits against an unconfirmed server state.
   * @param {boolean} isBusy
   * @returns {void}
   */
  function setBusy(isBusy) {
    busy = isBusy;
    form.querySelectorAll('input, button').forEach((control) => {
      control.disabled = isBusy || needsReload;
    });
    listEl.querySelectorAll('input, button').forEach((control) => {
      control.disabled = isBusy || needsReload;
    });
    reloadButton.disabled = isBusy;
    listEl.setAttribute('aria-busy', String(isBusy));
  }

  /**
   * Optionally save an action, then display the authoritative task list.
   * @param {Function} [action]
   * @param {string} [focusId]
   * @param {string} [announcement]
   * @returns {Promise<void>}
   */
  async function refreshTasks(action, focusId, announcement) {
    if (busy) return;
    errorEl.textContent = '';
    setBusy(true);
    let saved = false;
    try {
      if (action) {
        await action();
        saved = true;
      }
      const result = await requestTasks('/api/tasks');
      if (!Array.isArray(result)) throw new Error('The task service returned an invalid task list.');
      tasks = result;
      loaded = true;
      needsReload = false;
      render();
      reloadButton.hidden = true;
      if (announcement) valueStatusEl.textContent = announcement;
    } catch (error) {
      needsReload = error.status !== 400;
      if (loaded) render();
      else countEl.textContent = 'Tasks unavailable';
      reloadButton.hidden = !needsReload;
      errorEl.textContent = saved
        ? 'Your change was saved, but the list could not be refreshed. Reload tasks before continuing. ' + error.message
        : error.message + (action && needsReload ? ' Reload tasks to confirm the saved state before retrying.' : '');
    } finally {
      setBusy(false);
      if (focusId) (document.getElementById(focusId) || input).focus();
    }
  }

  /**
   * Redraw the task list and the open-task counter.
   * @returns {void}
   */
  function render() {
    listEl.replaceChildren();
    tasks.forEach((task) => {
      const overdue = isOverdue(task);
      const li = document.createElement('li');
      li.className = 'task' + (task.done ? ' done' : '') + (overdue ? ' overdue' : '');
      if (task.value !== undefined) li.dataset.value = String(task.value);

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = 'task-done-' + task.id;
      checkbox.checked = task.done;
      checkbox.setAttribute('aria-label', 'Mark ' + task.title + ' as done');
      checkbox.addEventListener('change', () => {
        refreshTasks(
          () => requestTasks('/api/tasks/' + task.id, 'PATCH', { done: checkbox.checked }),
          checkbox.id
        );
      });

      const content = document.createElement('div');
      content.className = 'task-content';

      const header = document.createElement('div');
      header.className = 'task-header';

      const title = document.createElement('span');
      title.className = 'title';
      title.textContent = task.title;
      header.append(title);

      if (task.dueDate !== undefined) {
        const dueDate = document.createElement('time');
        dueDate.className = 'due-date';
        dueDate.dateTime = task.dueDate;
        dueDate.textContent = 'Due ' + task.dueDate;
        header.append(dueDate);

        if (overdue) {
          const badge = document.createElement('span');
          badge.className = 'overdue-badge';
          badge.textContent = 'Overdue';
          header.append(badge);
        }
      }

      const selectedValue = task.value === undefined ? '' : String(task.value);

      const choices = document.createElement('div');
      choices.className = 'value-choices';
      choices.setAttribute('role', 'group');
      choices.setAttribute('aria-label', 'Task value for ' + task.title);
      valueOptions.forEach((option) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.id = 'task-value-' + task.id + '-' + option.value;
        pill.className = 'value-pill';
        pill.dataset.value = option.value;
        pill.textContent = option.label;
        pill.setAttribute('aria-label', option.label + ' value for ' + task.title);
        pill.setAttribute('aria-pressed', String(selectedValue === option.value));
        pill.addEventListener('click', () => {
          const value = selectedValue === option.value ? null : Number(option.value);
          refreshTasks(
            () => requestTasks('/api/tasks/' + task.id, 'PATCH', { value }),
            pill.id,
            'Value for ' + task.title + ': ' + (value === null ? 'Not rated' : option.label) + '.'
          );
        });
        choices.appendChild(pill);
      });
      content.append(header);

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'delete';
      del.setAttribute('aria-label', 'Delete ' + task.title);
      del.textContent = '×';
      del.addEventListener('click', () => {
        const nextCheckbox = li.nextElementSibling?.querySelector('input[type="checkbox"]')
          || li.previousElementSibling?.querySelector('input[type="checkbox"]');
        refreshTasks(
          () => requestTasks('/api/tasks/' + task.id, 'DELETE'),
          nextCheckbox ? nextCheckbox.id : input.id
        );
      });

      li.append(checkbox, content, del, choices);
      listEl.appendChild(li);
    });

    const open = countOpen(tasks);
    countEl.textContent = open === 1 ? '1 task open' : open + ' tasks open';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = input.value;
    const dueDate = dueDateInput.value;
    const payload = dueDate ? { title, dueDate } : { title };
    refreshTasks(async () => {
      await requestTasks('/api/tasks', 'POST', payload);
      input.value = '';
      dueDateInput.value = '';
    }, input.id);
  });

  themeToggle.addEventListener('click', () => {
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    const result = saveTheme(nextTheme);
    if (!result.saved) {
      themeNotice = result.error;
      errorEl.textContent = result.error;
    } else if (themeNotice && errorEl.textContent === themeNotice) {
      themeNotice = '';
      errorEl.textContent = '';
    }
  });

  if (typeof window.matchMedia === 'function') {
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    if (typeof colorSchemeQuery.addEventListener === 'function') {
      colorSchemeQuery.addEventListener('change', (event) => {
        if (readSavedTheme() === null) {
          applyTheme(event.matches ? 'dark' : 'light');
        }
      });
    }
  }

  applyTheme(loadTheme());
  reloadButton.addEventListener('click', () => refreshTasks(undefined, input.id));
  refreshTasks();
})();
