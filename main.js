// main.js: the page. It keeps the tasks in one variable, draws them, and turns clicks and key presses into
// the changes in tasks.js.
import {
  MAX_LENGTH, FILTERS, addTask, toggleTask, editTask, removeTask, clearDone, filterTasks, leftText,
} from './tasks.js';
import { STORAGE_KEY, loadTasks, saveTasks } from './storage.js';

const $ = (selector) => document.querySelector(selector);

// The browser can have storage turned off; then even reading localStorage throws. null: nowhere to save.
const storage = (() => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
})();

let tasks = [];
let filter = 'all';
let editingId = null;                 // the id of the task being edited, or null
let tipIndex = 0;

const DEFAULT_TASKS = [
  { id: 1, text: 'Plan top priorities for today', done: true },
  { id: 2, text: 'Review dashboard layout and styling', done: false },
  { id: 3, text: 'Organize evening study notes', done: false },
];

const EMPTY = {
  all: 'Your board is clear. Add your first task above to start organizing your day.',
  active: 'Everything is wrapped up — no active tasks remaining.',
  done: 'No completed tasks yet. Tick off a task when you finish it.',
};

const VIEW_LABELS = {
  all: 'Showing all tasks',
  active: 'Showing active tasks',
  done: 'Showing completed tasks',
};

const TIPS = [
  'Start with one small, well-defined task to build momentum early in the day.',
  'Keep task titles action-oriented so you immediately know the next step.',
  'Use the Active filter during focus blocks to hide completed clutter.',
  'Break large goals into 15-minute tasks you can check off quickly.',
  'Clear completed items at the end of the day for a fresh start tomorrow.',
];

// ---------------------------------------------------------------- helpers

// Every change goes through here: keep the new array, save it, say what happened, draw the page again.
function update(next, message) {
  tasks = next;
  editingId = null;
  if (saveTasks(storage, tasks)) say(message);
  else say('This browser did not let the board save, so this change will be gone after a refresh.', 'error');
  render();
}

// A line in #status, which screen readers read out (role="status"). kind 'error' shows it in red.
function say(message, kind = 'info') {
  const status = $('#status');
  status.textContent = message;
  status.dataset.kind = kind;
}

// The filter lives in the address (#active), so a refresh, a bookmark and the Back button keep it.
function filterFromAddress() {
  const name = location.hash.slice(1);
  return FILTERS.includes(name) ? name : 'all';
}

function createSvgIcon(paths) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  for (const spec of paths) {
    const el = document.createElementNS(ns, spec.tag);
    for (const [key, value] of Object.entries(spec.attrs)) {
      el.setAttribute(key, value);
    }
    svg.append(el);
  }
  return svg;
}

function editIcon() {
  return createSvgIcon([
    { tag: 'path', attrs: { d: 'M12 20h9' } },
    { tag: 'path', attrs: { d: 'M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z' } },
  ]);
}

function deleteIcon() {
  return createSvgIcon([
    { tag: 'polyline', attrs: { points: '3 6 5 6 21 6' } },
    { tag: 'path', attrs: { d: 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' } },
    { tag: 'path', attrs: { d: 'M10 11v6' } },
    { tag: 'path', attrs: { d: 'M14 11v6' } },
  ]);
}

function updateCharHint() {
  const box = $('#task-text');
  const hint = $('#char-count');
  if (box && hint) {
    hint.textContent = `${box.value.length} / ${MAX_LENGTH}`;
  }
}

// Drawing the list again replaces its elements, and the keyboard focus would be lost with them. render()
// notes which part of which task had the focus, draws, then gives the focus to that part of the new element.
function render() {
  const before = document.activeElement;
  const item = before && before.closest ? before.closest('.task') : null;
  const part = before && before.dataset ? before.dataset.part : null;
  drawList();
  for (const button of document.querySelectorAll('.filters button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
  $('#clear-done').hidden = !tasks.some((task) => task.done);
  const editBox = $('#task-list .edit-box');
  if (editBox) {
    editBox.focus();
    editBox.select();
  } else if (item && part) {
    const wanted = part === 'edit-box' ? 'edit' : part;
    const again = $(`#task-list .task[data-id="${item.dataset.id}"] [data-part="${wanted}"]`);
    (again || $('#task-text')).focus();
  }
}

// The filter buttons only change the address; the hashchange event then redraws. Clear done is one update().
function setupFilters() {
  $('.filters').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (button) location.hash = button.dataset.filter;
  });
  window.addEventListener('hashchange', () => {
    filter = filterFromAddress();
    render();
  });
  $('#clear-done').addEventListener('click', () => {
    const count = tasks.filter((task) => task.done).length;
    update(clearDone(tasks), `Cleared ${count} completed ${count === 1 ? 'task' : 'tasks'}.`);
  });
}

// ---------------------------------------------------------------- drawing the list

function taskItem(task) {
  const li = document.createElement('li');
  li.className = task.done ? 'task done' : 'task';
  li.dataset.id = String(task.id);

  if (task.id === editingId) {
    const editBox = document.createElement('input');
    editBox.className = 'edit-box';
    editBox.type = 'text';
    editBox.value = task.text;
    editBox.maxLength = MAX_LENGTH;
    editBox.dataset.part = 'edit-box';
    editBox.setAttribute('aria-label', 'Edit task');
    li.append(editBox);
    return li;
  }

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.id = `task-${task.id}`;
  checkbox.checked = task.done;
  checkbox.dataset.part = 'check';

  const label = document.createElement('label');
  label.htmlFor = checkbox.id;
  label.textContent = task.text;

  const badge = document.createElement('span');
  badge.className = task.done ? 'task-badge is-done' : 'task-badge is-active';
  badge.textContent = task.done ? 'Done' : 'Active';

  const actions = document.createElement('span');
  actions.className = 'task-actions';

  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.className = 'edit';
  editButton.dataset.part = 'edit';
  editButton.setAttribute('aria-label', `Edit: ${task.text}`);
  const editLabel = document.createElement('span');
  editLabel.textContent = 'Edit';
  editButton.append(editIcon(), editLabel);

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete';
  deleteButton.dataset.part = 'delete';
  deleteButton.setAttribute('aria-label', `Delete: ${task.text}`);
  const deleteLabel = document.createElement('span');
  deleteLabel.textContent = 'Delete';
  deleteButton.append(deleteIcon(), deleteLabel);

  actions.append(editButton, deleteButton);
  li.append(checkbox, label, badge, actions);
  return li;
}

function updateStatsAndProgress() {
  const totalCount = tasks.length;
  const doneCount = tasks.filter((task) => task.done).length;
  const activeCount = totalCount - doneCount;
  const percent = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const totalEl = $('#stat-total');
  const activeEl = $('#stat-active');
  const doneEl = $('#stat-done');
  if (totalEl) totalEl.textContent = String(totalCount);
  if (activeEl) activeEl.textContent = String(activeCount);
  if (doneEl) doneEl.textContent = String(doneCount);

  const filterAll = $('#filter-count-all');
  const filterActive = $('#filter-count-active');
  const filterDone = $('#filter-count-done');
  if (filterAll) filterAll.textContent = String(totalCount);
  if (filterActive) filterActive.textContent = String(activeCount);
  if (filterDone) filterDone.textContent = String(doneCount);

  const viewLabel = $('#view-label');
  if (viewLabel) viewLabel.textContent = VIEW_LABELS[filter] || VIEW_LABELS.all;

  const progressPct = $('#progress-pct');
  const progressFill = $('#progress-fill');
  const progressCaption = $('#progress-caption');
  if (progressPct) progressPct.textContent = `${percent}%`;
  if (progressFill) progressFill.style.width = `${percent}%`;
  if (progressCaption) {
    if (totalCount === 0) {
      progressCaption.textContent = "Add your first task to begin tracking today's momentum.";
    } else if (doneCount === totalCount) {
      progressCaption.textContent = `All ${totalCount} ${totalCount === 1 ? 'task' : 'tasks'} completed today. Nice work!`;
    } else {
      progressCaption.textContent = `${doneCount} of ${totalCount} ${totalCount === 1 ? 'task' : 'tasks'} completed.`;
    }
  }
}

function drawList() {
  const shown = filterTasks(tasks, filter);
  const list = $('#task-list');
  list.replaceChildren();
  for (const task of shown) {
    list.append(taskItem(task));
  }

  $('#count').textContent = leftText(tasks);
  $('#empty').textContent = shown.length === 0 ? EMPTY[filter] : '';
  const emptyState = $('#empty-state');
  if (emptyState) emptyState.hidden = shown.length > 0;

  updateStatsAndProgress();
}

// ---------------------------------------------------------------- events

function createTask(rawText) {
  try {
    const next = addTask(tasks, rawText);
    const added = next[next.length - 1];
    update(next, `Added: ${added.text}`);
    return true;
  } catch (err) {
    say(err.message, 'error');
    return false;
  }
}

function setupEvents() {
  const form = $('#new-task');
  const box = $('#task-text');
  const list = $('#task-list');
  const suggestions = $('.quick-suggestions');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (createTask(box.value)) {
      box.value = '';
      updateCharHint();
    }
    box.focus();
  });

  if (suggestions) {
    suggestions.addEventListener('click', (event) => {
      const chip = event.target.closest('button[data-suggestion]');
      if (!chip) return;
      createTask(chip.dataset.suggestion);
    });
  }

  box.addEventListener('input', updateCharHint);

  box.addEventListener('invalid', () => {
    say('Write a few words first.', 'error');
  });

  list.addEventListener('click', (event) => {
    const item = event.target.closest('.task');
    if (!item) return;
    const partEl = event.target.closest('[data-part]');
    if (!partEl) return;

    const id = Number(item.dataset.id);
    const part = partEl.dataset.part;
    const current = tasks.find((task) => task.id === id);
    if (!current) return;

    if (part === 'check') {
      const next = toggleTask(tasks, id);
      const updated = next.find((task) => task.id === id);
      update(next, `${updated.done ? 'Completed' : 'Reopened'}: ${updated.text}`);
    } else if (part === 'delete') {
      update(removeTask(tasks, id), `Deleted: ${current.text}`);
    } else if (part === 'edit') {
      editingId = id;
      say(`Editing: ${current.text}`);
      render();
    }
  });

  list.addEventListener('keydown', (event) => {
    if (event.target.dataset.part !== 'edit-box') return;
    const item = event.target.closest('.task');
    if (!item) return;
    const id = Number(item.dataset.id);

    if (event.key === 'Enter') {
      event.preventDefault();
      try {
        const next = editTask(tasks, id, event.target.value);
        const updated = next.find((task) => task.id === id);
        update(next, `Updated: ${updated.text}`);
      } catch (err) {
        say(err.message, 'error');
        event.target.focus();
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      editingId = null;
      say('Edit cancelled.');
      render();
    }
  });

  const nextTipBtn = $('#next-tip');
  const tipText = $('#tip-text');
  if (nextTipBtn && tipText) {
    nextTipBtn.addEventListener('click', () => {
      tipIndex = (tipIndex + 1) % TIPS.length;
      tipText.textContent = TIPS[tipIndex];
    });
  }
}

// ---------------------------------------------------------------- starting up

let shownTodo = Infinity;
function showProblem(err) {
  const box = $('#todo-note');
  const todo = /^TODO (\d+)/.exec(err.message);
  if (todo && Number(todo[1]) > shownTodo) return;
  if (todo) shownTodo = Number(todo[1]);
  box.textContent = todo
    ? `${err.message}. Write it, save, and reload the page. node check.mjs shows what it must do.`
    : `Something went wrong: ${err.message}. Press F12 and open the Console to see where.`;
  box.hidden = false;
}

function hasStoredTasks() {
  try {
    return storage !== null && storage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function start() {
  $('#today').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  if (!$('#new-task') || !$('#task-text') || !$('#status')) {
    throw new Error('TODO 1: the form and #status are not in index.html yet');
  }
  for (const selector of ['.filters', '#task-list', '#empty', '#count', '#clear-done']) {
    if (!$(selector)) throw new Error(`TODO 2: ${selector} is not in index.html yet`);
  }
  try {
    if (hasStoredTasks()) {
      tasks = loadTasks(storage);
    } else {
      tasks = DEFAULT_TASKS.map((task) => ({ ...task }));
      saveTasks(storage, tasks);
    }
  } catch (err) {
    showProblem(err);
  }
  filter = filterFromAddress();
  updateCharHint();
  setupFilters();
  setupEvents();
  render();
}

try {
  start();
} catch (err) {
  showProblem(err);
}
window.dayBoard = { get tasks() { return tasks; } };        // type dayBoard.tasks in the Console
