/*
 * UI wiring for Team Tasks. All task logic lives in tasks.js.
 */
(function () {
  const { addTask, toggleTask, removeTask, countOpen } = window.Tasks;

  let tasks = [];
  tasks = addTask(tasks, 'Prepare Copilot fundamentals deck');
  tasks = addTask(tasks, 'Rehearse the live demo');
  tasks = addTask(tasks, 'Book the meeting room');

  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const listEl = document.getElementById('task-list');
  const countEl = document.getElementById('open-count');
  const errorEl = document.getElementById('error');

  /**
   * Redraw the task list and the open-task counter.
   * @returns {void}
   */
  function render() {
    listEl.replaceChildren();
    tasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = task.done ? 'task done' : 'task';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.done;
      checkbox.addEventListener('change', () => {
        tasks = toggleTask(tasks, task.id);
        render();
      });

      const label = document.createElement('span');
      label.className = 'title';
      label.textContent = task.title;

      const del = document.createElement('button');
      del.className = 'delete';
      del.setAttribute('aria-label', 'Delete task');
      del.textContent = '×';
      del.addEventListener('click', () => {
        tasks = removeTask(tasks, task.id);
        render();
      });

      li.append(checkbox, label, del);
      listEl.appendChild(li);
    });

    const open = countOpen(tasks);
    countEl.textContent = open === 1 ? '1 task open' : open + ' tasks open';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    errorEl.textContent = '';
    tasks = addTask(tasks, input.value);
    input.value = '';
    render();
  });

  render();
})();
