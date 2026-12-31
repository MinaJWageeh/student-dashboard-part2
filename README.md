# Student Dashboard, Part 2 — Make it Remember

**Author:** Mina Joseph Wageeh  
**Track:** GDG on Campus CIC — JavaScript BOM & GitHub Session  
**Repository:** [github.com/MinaJWageeh/student-dashboard-part2](https://github.com/MinaJWageeh/student-dashboard-part2)  
**Live Link:** [minajwageeh.github.io/student-dashboard-part2](https://minajwageeh.github.io/student-dashboard-part2/)

## Overview

A responsive Student Dashboard built with pure **HTML**, **CSS**, and **Vanilla JavaScript** (no frameworks or libraries). It persists user preferences and tasks in `localStorage`, keeps the active task filter in the URL via `URLSearchParams` and `history.replaceState`, shows a live clock, reacts to online/offline status changes, and renders all user data safely with `textContent`.

## Features

1. **Theme & Display Name (`localStorage` + `matchMedia`)**
   - Light/Dark mode toggle saved under `student-dashboard:theme`.
   - First-time visits automatically follow the device preference via `window.matchMedia("(prefers-color-scheme: dark)")`.
   - Display name saved under `student-dashboard:name` with a personalized greeting (`Welcome back, Mina Joseph Wageeh!`).
   - **Forget me** button prompts `confirm()` before clearing the saved name.
2. **Task List (`localStorage` + Safe JSON Helpers)**
   - Add, toggle complete, and delete tasks saved under `student-dashboard:tasks`.
   - Uses safe `loadJSON()` and `saveJSON()` helpers wrapped in `try/catch` with fallbacks.
   - Immutable state updates using spread (`...`), `map()`, and `filter()`.
3. **Filter in the URL (`URLSearchParams` + `history.replaceState`)**
   - Filter between `All`, `Pending`, and `Done` via `?filter=all`, `?filter=pending`, and `?filter=done`.
   - Reading on page load falls back to `all` if the query param is missing or invalid.
   - Switching filters updates the address bar without reloading the page.
4. **Live Info (Timers & Network Events)**
   - Live clock updated every second using a single tracked `setInterval` timer ID.
   - Offline status banner controlled by `navigator.onLine` and `online` / `offline` window events.
5. **Safety (`textContent` only)**
   - All user input and stored data are rendered with `textContent` — never `innerHTML`.
   - Entering `<b>hello</b>` as a task displays literally as `<b>hello</b>`.
6. **Bonus Features**
   - **Copy link** button using `navigator.clipboard.writeText()`.
   - **Debounced search** input to filter tasks quickly.
   - **Tab visit counter** using `sessionStorage` (`student-dashboard:tab-views`).

## How to Run Locally

1. Open this folder in **VS Code**.
2. Start **Live Server** (open `index.html` with Live Server — avoid opening via `file://`).
3. Refresh the page or share a link like `?filter=done` to test persistence.

## Screenshots

### Desktop View
![Student Dashboard Desktop View by Mina Joseph Wageeh](screenshot.png)

### Mobile View
![Student Dashboard Mobile View by Mina Joseph Wageeh](screenshot-mobile.png)

## Git Workflow

Built across three feature branches merged into `main`:

- `feature/theme-and-name` — Theme toggle, `matchMedia` default, display name, greeting, and Forget me flow.
- `feature/tasks` — Safe JSON helpers, immutable task CRUD, `textContent` rendering, and stats cards.
- `feature/url-filter-and-info` — URL filter syncing, live clock, offline banner, copy link, debounced search, and `sessionStorage` visit counter.

## Verification Checklist

- [x] Theme follows `matchMedia` on first visit and persists after refresh (`student-dashboard:theme`).
- [x] Display name is trimmed, saved (`student-dashboard:name`), and `Forget me` prompts `Forget your saved name?`.
- [x] Tasks support add (button & Enter), toggle, and delete with safe `loadJSON`/`saveJSON` helpers (`student-dashboard:tasks`).
- [x] Corrupted JSON in `localStorage` falls back cleanly without crashing the page.
- [x] Filter buttons (`All`, `Pending`, `Done`) sync with `?filter=` using `URLSearchParams` and `history.replaceState`.
- [x] Live clock runs on a single tracked `setInterval`, and the offline banner reacts to `online`/`offline` events.
- [x] All user and stored text is rendered with `textContent` (`<b>hello</b>` renders as plain text).

## Author

**Mina Joseph Wageeh** — GDG on Campus CIC
