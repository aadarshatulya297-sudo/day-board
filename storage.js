// storage.js: keeping the tasks after a refresh. In the page, storage is the browser's localStorage; check.mjs
// passes a stand-in with the same two methods, so these functions can be tested without a browser.
//
// localStorage keeps text only, one value per key, for this site, in this browser. Every page on the same
// address shares it (all your GitHub Pages projects live on YOUR-NAME.github.io), so the key starts with
// the app's name.

export const STORAGE_KEY = 'day-board.tasks';

// saveTasks(storage, tasks): serializes tasks as JSON under STORAGE_KEY; returns false if storage fails.
// loadTasks(storage): reads and validates stored tasks from STORAGE_KEY, returning [] on invalid data or errors.
function isValidTask(entry) {
  return (
    entry !== null &&
    typeof entry === 'object' &&
    Number.isInteger(entry.id) &&
    entry.id > 0 &&
    typeof entry.text === 'string' &&
    entry.text.trim().length > 0 &&
    typeof entry.done === 'boolean'
  );
}

export function saveTasks(storage, tasks) {
  try {
    if (!storage) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}

export function loadTasks(storage) {
  try {
    if (!storage) return [];
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidTask)
      .map((entry) => ({ id: entry.id, text: entry.text, done: entry.done }));
  } catch {
    return [];
  }
}
