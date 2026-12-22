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
