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
