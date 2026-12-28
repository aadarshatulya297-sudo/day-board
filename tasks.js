// tasks.js: the tasks as plain data, and every change you can make to them. Nothing here touches the page,
// so check.mjs can test each function on its own; main.js draws the result.
//
// A task is an object: { id: 3, text: 'Push the landing page', done: false }. The board is an array of them,
// in the order they were added. No function here changes the array or the tasks it is given: each one
// returns a new array, and main.js swaps its old one for it: tasks = addTask(tasks, text).

export const MAX_LENGTH = 120;
export const FILTERS = ['all', 'active', 'done'];

// cleanText(text): trims whitespace at both ends and collapses internal whitespace runs to a single space.
// Throws a readable Error when empty or longer than MAX_LENGTH.
// addTask(tasks, text): returns a new array with { id, text: cleanText(text), done: false } appended.
export function cleanText(text) {
  const cleaned = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (cleaned.length === 0) {
    throw new Error('Write a few words first.');
  }
  if (cleaned.length > MAX_LENGTH) {
    throw new Error(`Keep it to ${MAX_LENGTH} characters: this one has ${cleaned.length}.`);
  }
  return cleaned;
}

export function addTask(tasks, text) {
  const cleaned = cleanText(text);
  const maxId = tasks.reduce((max, task) => (task.id > max ? task.id : max), 0);
  return [...tasks, { id: maxId + 1, text: cleaned, done: false }];
}

// toggleTask, editTask, removeTask, clearDone: pure immutable updates returning a new array.
export function toggleTask(tasks, id) {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
}

export function editTask(tasks, id, text) {
  const cleaned = cleanText(text);
  return tasks.map((task) => (task.id === id ? { ...task, text: cleaned } : task));
}

export function removeTask(tasks, id) {
  return tasks.filter((task) => task.id !== id);
}

export function clearDone(tasks) {
  return tasks.filter((task) => !task.done);
}

// filterTasks(tasks, filter): returns tasks matching 'all', 'active', or 'done' (defaults to all).
// leftText(tasks): returns the summary count string for the board footer.
export function filterTasks(tasks, filter) {
  if (filter === 'active') return tasks.filter((task) => !task.done);
  if (filter === 'done') return tasks.filter((task) => task.done);
  return [...tasks];
}

export function leftText(tasks) {
  if (tasks.length === 0) return 'No tasks yet';
  const activeCount = tasks.filter((task) => !task.done).length;
  if (activeCount === 0) return 'All done';
  return activeCount === 1 ? '1 task left' : `${activeCount} tasks left`;
}
