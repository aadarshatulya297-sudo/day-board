# Day Board

**Day Board** is a modern, SaaS-style daily productivity dashboard built with semantic HTML5, CSS3, and vanilla ES-module JavaScript. Organize tasks in clean task cards, track real-time completion progress, filter by status with URL hash routing, and persist everything safely in browser `localStorage`.

**Built for:** Workora Web Development — Task 3 (Interactive Task Board in JavaScript)

- **Live Demo:** [Add your GitHub Pages URL here](https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/)
- **GitHub Repository:** [Add your repository URL here](https://github.com/YOUR-USERNAME/YOUR-REPO-NAME)

## Dashboard Screenshot

![Day Board dashboard](screenshot.png)

> *Note: Run `node serve.mjs`, open `http://localhost:8080`, and save a screenshot as `screenshot.png` in this folder before pushing to GitHub.*

## Features

- **SaaS Dashboard Overview**
  - Branded header with welcome copy and dynamic current date pill.
  - Three statistic cards (**Total Tasks**, **Active Tasks**, **Completed Tasks**) with inline SVG icons and live tabular counts.
  - **Daily Progress** side card with dynamic completion percentage and progress bar, a **Focus Tip** card with working tip cycling, and a **Keyboard Shortcuts** reference card.
- **Task Management**
  - Add tasks with **Add Task** or **Enter**, with a live character counter (`0 / 120`) and inline validation for empty or over-limit inputs.
  - Task cards featuring custom accessible checkboxes, clear **Active** / **Done** status badges, and **Edit** / **Delete** icon buttons.
  - Inline task editing (**Enter** to save, **Escape** to cancel) and a **Clear completed** action.
- **Filters & URL Hash Navigation**
  - **All**, **Active**, and **Done** filter tabs with live count pills and `aria-pressed` states.
  - Synced with URL hashes (`#all`, `#active`, `#done`) to preserve filter state on refresh and support browser **Back** and **Forward** navigation.
- **Tasteful Empty State & Accessibility**
  - Custom SVG illustration and encouraging message when no tasks match the current view.
  - Safe DOM creation via `document.createElement`, `document.createElementNS`, `textContent`, and `append` (never `innerHTML`).
  - Polite screen-reader announcements via `role="status"` and keyboard focus preservation across re-renders.
- **Resilient Local Storage**
  - Automatically saves and restores tasks under `day-board.tasks` and safely handles malformed JSON, invalid entries, or disabled storage.

## Technologies Used

- **HTML5** — Semantic dashboard landmarks, accessible forms, inline SVG iconography, and ARIA live regions
- **CSS3** — Lavender/indigo palette, CSS custom properties, Grid/Flexbox responsive layout, custom checkboxes, and subtle transitions
- **Vanilla JavaScript (ES Modules)** — Pure state helpers (`tasks.js`), resilient `localStorage` layer (`storage.js`), event delegation & focus management (`main.js`)
- **Node.js (v20+)** — Local static server (`serve.mjs`) and automated test suite (`check.mjs`) with zero external dependencies

## Installation and Running Locally

No `npm install` or build step is required. You only need **Node.js 20 or newer**.

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
   cd YOUR-REPO-NAME
   ```
2. Start the local web server:
   ```bash
   node serve.mjs
   ```
3. Open `http://localhost:8080` in your browser (or specify a custom port such as `node serve.mjs 8081`).

## Testing

### Automated Checks

Run the included verification suite:

```bash
node check.mjs
```

All **26 automated checks** verify the HTML structure, pure functions in `tasks.js`, `localStorage` handling in `storage.js`, and safe DOM/event wiring in `main.js`.

### Manual Verification Checklist

1. **Add & Validate:** Add tasks with **Add Task** and **Enter**; submit spaces-only input to confirm the error announcement in `#status`.
2. **Edit & Cancel:** Click **Edit**, press **Escape** to cancel without changes, then **Edit** again and press **Enter** to save.
3. **Complete & Clear:** Toggle task checkboxes to confirm the status badge, statistic cards, and **Daily Progress** bar update immediately; test **Delete** and **Clear completed**.
4. **Filters & History:** Switch between **All**, **Active**, and **Done**, then use browser **Back** and **Forward** buttons.
5. **Persistence:** Refresh the page and verify tasks persist under `localStorage` key `day-board.tasks`.
6. **Keyboard & Responsive Layout:** Verify keyboard navigation (**Tab**, **Enter**, **Space**, **Escape**) and check desktop, tablet, and mobile viewports.

## What I Learned

- Keeping task transformations pure in `tasks.js` and `storage.js` made it easy to redesign the entire dashboard UI in `index.html`, `style.css`, and `main.js` without breaking business logic or automated checks.
- Using `event.target.closest('[data-part]')` in delegated click listeners ensures nested SVG icons inside action buttons trigger actions reliably.
- Building dynamic SVG icons with `document.createElementNS` and task text with `textContent` delivers rich UI iconography while maintaining strict XSS protection.
