/*
 * Student Dashboard, Part 2 — Make it Remember
 * Author: Mina Joseph Wageeh
 * GDG on Campus CIC | Pure Vanilla JavaScript (No frameworks or libraries)
 */

"use strict";

const STORAGE_PREFIX = "student-dashboard:";
const THEME_KEY = `${STORAGE_PREFIX}theme`;
const NAME_KEY = `${STORAGE_PREFIX}name`;
const TASKS_KEY = `${STORAGE_PREFIX}tasks`;
const VIEWS_KEY = `${STORAGE_PREFIX}tab-views`;

const VALID_FILTERS = ["all", "pending", "done"];
const DEFAULT_DISPLAY_NAME = "Student";

// Shared DOM references
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebar-overlay");

function openMobileSidebar() {
    sidebar.classList.add("open");
    sidebarOverlay.hidden = false;
}

function closeMobileSidebar() {
    sidebar.classList.remove("open");
    sidebarOverlay.hidden = true;
}

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", openMobileSidebar);
}
if (sidebarCloseBtn) {
    sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
}
if (sidebarOverlay) {
    sidebarOverlay.addEventListener("click", closeMobileSidebar);
}

// Safe storage helpers for plain strings
function readStorageItem(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeStorageItem(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        console.warn("Could not save", key);
    }
}

function removeStorageItem(key) {
    try {
        localStorage.removeItem(key);
    } catch {
        console.warn("Could not remove", key);
    }
}

// ============================================================
// Feature 1: Theme and Display Name (localStorage + matchMedia)
// ============================================================

const themeToggleBtn = document.getElementById("theme-toggle-btn");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");
const greetingEl = document.getElementById("greeting");
const sidebarNameEl = document.getElementById("sidebar-name");
const sidebarAvatarEl = document.getElementById("sidebar-avatar");
const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const forgetNameBtn = document.getElementById("forget-name-btn");
const nameFeedback = document.getElementById("name-feedback");

const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const savedTheme = readStorageItem(THEME_KEY);
let currentTheme =
    savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : prefersDark
          ? "dark"
          : "light";

function applyTheme(theme) {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", currentTheme);

    if (themeIcon) {
        themeIcon.textContent = currentTheme === "dark" ? "☀️" : "🌙";
    }
    if (themeLabel) {
        themeLabel.textContent =
            currentTheme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
    }
}

function toggleTheme() {
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    writeStorageItem(THEME_KEY, nextTheme);
}

function getInitials(name) {
    const parts = name
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (parts.length === 0) {
        return "MJ";
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderGreeting() {
    const savedName = (readStorageItem(NAME_KEY) ?? "").trim();

    if (savedName) {
        greetingEl.textContent = `Welcome back, ${savedName}!`;
        sidebarNameEl.textContent = savedName;
        sidebarAvatarEl.textContent = getInitials(savedName);
        nameInput.value = savedName;
        forgetNameBtn.disabled = false;
    } else {
        greetingEl.textContent = `Welcome back, ${DEFAULT_DISPLAY_NAME}!`;
        sidebarNameEl.textContent = "Mina Joseph Wageeh";
        sidebarAvatarEl.textContent = "MJ";
        nameInput.value = "";
        forgetNameBtn.disabled = true;
    }
}

function showNameFeedback(message) {
    if (nameFeedback) {
        nameFeedback.textContent = message;
    }
}

function handleSaveName(event) {
    event.preventDefault();
    const trimmed = nameInput.value.trim();

    if (!trimmed) {
        showNameFeedback("Please enter a name before saving.");
        nameInput.focus();
        return;
    }

    writeStorageItem(NAME_KEY, trimmed);
    renderGreeting();
    showNameFeedback("Name saved! It will stay after refreshing.");
}

function handleForgetName() {
    const currentName = (readStorageItem(NAME_KEY) ?? "").trim();
    if (!currentName) {
        return;
    }

    const confirmed = window.confirm(
        `Forget "${currentName}" and reset your greeting?`
    );
    if (!confirmed) {
        return;
    }

    removeStorageItem(NAME_KEY);
    renderGreeting();
    showNameFeedback("Saved name removed.");
}

applyTheme(currentTheme);
renderGreeting();

if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", toggleTheme);
}
if (nameForm) {
    nameForm.addEventListener("submit", handleSaveName);
}
if (forgetNameBtn) {
    forgetNameBtn.addEventListener("click", handleForgetName);
}

// ============================================================
// Feature 2 & 5: Task List (Safe JSON + Immutable + textContent)
// ============================================================

function loadJSON(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        if (raw === null) {
            return fallback;
        }
        const parsed = JSON.parse(raw);
        return parsed === null ? fallback : parsed;
    } catch {
        return fallback;
    }
}

function saveJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        console.warn("Could not save", key);
    }
}

function sanitizeTasks(rawTasks) {
    if (!Array.isArray(rawTasks)) {
        return [];
    }
    return rawTasks.filter(
        (item) =>
            item !== null &&
            typeof item === "object" &&
            typeof item.id === "number" &&
            typeof item.text === "string"
    ).map((item) => ({
        id: item.id,
        text: item.text,
        done: item.done === true
    }));
}

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const emptyStateTitle = document.getElementById("empty-state-title");
const emptyStateDesc = document.getElementById("empty-state-desc");
const statTotalEl = document.getElementById("stat-total");
const statPendingEl = document.getElementById("stat-pending");
const statDoneEl = document.getElementById("stat-done");
const statProgressEl = document.getElementById("stat-progress");
const progressFillEl = document.getElementById("progress-fill");

let tasks = sanitizeTasks(loadJSON(TASKS_KEY, []));
let activeFilter = "all";
let searchQuery = "";

function updateStats() {
    const total = tasks.length;
    const doneCount = tasks.filter((task) => task.done).length;
    const pendingCount = total - doneCount;
    const progress = total === 0 ? 0 : Math.round((doneCount / total) * 100);

    statTotalEl.textContent = String(total);
    statPendingEl.textContent = String(pendingCount);
    statDoneEl.textContent = String(doneCount);
    statProgressEl.textContent = `${progress}%`;
    progressFillEl.style.width = `${progress}%`;
}

function getVisibleTasks() {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
        const matchesFilter =
            activeFilter === "all" ||
            (activeFilter === "pending" && !task.done) ||
            (activeFilter === "done" && task.done);
        const matchesSearch =
            normalizedQuery === "" ||
            task.text.toLowerCase().includes(normalizedQuery);
        return matchesFilter && matchesSearch;
    });
}

function createTaskElement(task) {
    const listItem = document.createElement("li");
    listItem.className = task.done ? "task-item done" : "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.id = `task-${task.id}`;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const label = document.createElement("label");
    label.className = "task-text";
    label.htmlFor = checkbox.id;
    // Feature 5: ALWAYS use textContent, never innerHTML
    label.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "task-delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete task: ${task.text}`);
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    listItem.append(checkbox, label, deleteBtn);
    return listItem;
}

function renderEmptyState() {
    if (tasks.length === 0) {
        emptyStateTitle.textContent = "No tasks yet";
        emptyStateDesc.textContent =
            "Add your first task above to start tracking your semester.";
        return;
    }

    if (searchQuery.trim() !== "") {
        emptyStateTitle.textContent = "No matching tasks";
        emptyStateDesc.textContent = `Nothing matched "${searchQuery.trim()}". Try a different search or filter.`;
        return;
    }

    if (activeFilter === "pending") {
        emptyStateTitle.textContent = "All caught up!";
        emptyStateDesc.textContent = "You have no pending tasks right now.";
        return;
    }

    if (activeFilter === "done") {
        emptyStateTitle.textContent = "No completed tasks yet";
        emptyStateDesc.textContent =
            "Check off a task to see it appear under Done.";
    }
}

function renderTasks() {
    const visibleTasks = getVisibleTasks();
    taskList.replaceChildren();

    visibleTasks.forEach((task) => {
        taskList.appendChild(createTaskElement(task));
    });

    if (visibleTasks.length === 0) {
        renderEmptyState();
        emptyState.hidden = false;
    } else {
        emptyState.hidden = true;
    }

    updateStats();
}

function addTask(text) {
    const cleanText = text.trim();
    if (!cleanText) {
        return;
    }

    const newTask = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        text: cleanText,
        done: false
    };

    tasks = [...tasks, newTask];
    saveJSON(TASKS_KEY, tasks);
    renderTasks();
}

function toggleTask(id) {
    tasks = tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
    );
    saveJSON(TASKS_KEY, tasks);
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    saveJSON(TASKS_KEY, tasks);
    renderTasks();
}

function handleAddTaskSubmit(event) {
    event.preventDefault();
    addTask(taskInput.value);
    taskInput.value = "";
    taskInput.focus();
}

if (taskForm) {
    taskForm.addEventListener("submit", handleAddTaskSubmit);
}

// ============================================================
// Feature 3: Filter in the URL (URLSearchParams + replaceState)
// ============================================================

const filterButtons = document.querySelectorAll(".filter-btn");

function readFilterFromURL() {
    const params = new URLSearchParams(window.location.search);
    const value = (params.get("filter") ?? "all").toLowerCase();
    return VALID_FILTERS.includes(value) ? value : "all";
}

function updateFilterButtons() {
    filterButtons.forEach((button) => {
        const isActive = button.dataset.filter === activeFilter;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });
}

function setFilter(nextFilter) {
    const safeFilter = VALID_FILTERS.includes(nextFilter) ? nextFilter : "all";
    activeFilter = safeFilter;

    const params = new URLSearchParams(window.location.search);
    params.set("filter", safeFilter);
    const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);

    updateFilterButtons();
    renderTasks();
}

activeFilter = readFilterFromURL();
updateFilterButtons();

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        setFilter(button.dataset.filter);
    });
});

renderTasks();

// ============================================================
// Feature 4: Live Clock and Online / Offline Banner
// ============================================================

const liveClockEl = document.getElementById("live-clock");
const offlineBanner = document.getElementById("offline-banner");
const networkDot = document.getElementById("network-dot");

let clockIntervalId = null;

function updateClock() {
    if (liveClockEl) {
        liveClockEl.textContent = new Date().toLocaleTimeString();
    }
}

function startClock() {
    if (clockIntervalId !== null) {
        window.clearInterval(clockIntervalId);
    }
    updateClock();
    clockIntervalId = window.setInterval(updateClock, 1000);
}

function updateNetworkStatus() {
    const isOnline = navigator.onLine;
    if (offlineBanner) {
        offlineBanner.hidden = isOnline;
    }
    if (networkDot) {
        networkDot.classList.toggle("offline", !isOnline);
    }
}

window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);
window.addEventListener("beforeunload", () => {
    if (clockIntervalId !== null) {
        window.clearInterval(clockIntervalId);
        clockIntervalId = null;
    }
});

startClock();
updateNetworkStatus();

// ============================================================
// Bonus Features: Copy Link, Debounced Search & Tab Visit Counter
// ============================================================

const copyLinkBtn = document.getElementById("copy-link-btn");
const copyLinkLabel = document.getElementById("copy-link-label");
const taskSearchInput = document.getElementById("task-search");
const visitCounterEl = document.getElementById("visit-counter");

let copyFeedbackTimerId = null;

async function handleCopyLink() {
    try {
        await navigator.clipboard.writeText(window.location.href);
        copyLinkLabel.textContent = "Copied!";
    } catch {
        copyLinkLabel.textContent = "Copy failed";
    }

    if (copyFeedbackTimerId !== null) {
        window.clearTimeout(copyFeedbackTimerId);
    }
    copyFeedbackTimerId = window.setTimeout(() => {
        copyLinkLabel.textContent = "Copy link";
        copyFeedbackTimerId = null;
    }, 1800);
}

let searchDebounceId = null;

function handleSearchInput(event) {
    const nextValue = event.target.value;
    if (searchDebounceId !== null) {
        window.clearTimeout(searchDebounceId);
    }
    searchDebounceId = window.setTimeout(() => {
        searchQuery = nextValue;
        renderTasks();
        searchDebounceId = null;
    }, 200);
}

function updateTabVisitCounter() {
    if (!visitCounterEl) {
        return;
    }
    try {
        const previous = Number.parseInt(sessionStorage.getItem(VIEWS_KEY) ?? "0", 10);
        const safePrevious = Number.isNaN(previous) ? 0 : previous;
        const nextCount = safePrevious + 1;
        sessionStorage.setItem(VIEWS_KEY, String(nextCount));
        visitCounterEl.textContent = `Views in this tab: ${nextCount}`;
    } catch {
        visitCounterEl.textContent = "Views in this tab: 1";
    }
}

if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", handleCopyLink);
}
if (taskSearchInput) {
    taskSearchInput.addEventListener("input", handleSearchInput);
}

updateTabVisitCounter();
