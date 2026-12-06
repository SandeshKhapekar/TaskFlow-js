//  Javascript File
import { createdom } from "./createDom.module.js";
import {
    allTasks,
    categories,
    isValidDate,
    key,
    localstorageSetter,
    priorities,
    storageReadError
} from "./data.js";

let currentSearch = "";
let currentFilter = "all";
let currentCategory = "all";
let currentSort = "created";
let editingTaskId = null;

const priorityOrder = { high: 0, medium: 1, low: 2 };
const priorityLabels = { high: "High", medium: "Medium", low: "Low" };
const categoryLabels = {
    work: "Work",
    study: "Study",
    personal: "Personal",
    other: "Other"
};

const showStorageMessage = (message) => {
    const element = document.querySelector("#storageMessage");
    if (!element) return;
    element.textContent = message;
    element.classList.remove("d-none");
};

const saveTasks = (tasks) => {
    if (storageReadError) {
        showStorageMessage("Saved task data could not be read, so changes are blocked to protect it. Use Import to replace it with a valid task list.");
        return false;
    }

    try {
        localstorageSetter(key, tasks);
        allTasks.splice(0, allTasks.length, ...tasks);
        const storageMessage = document.querySelector("#storageMessage");
        if (storageMessage) {
            storageMessage.classList.add("d-none");
            storageMessage.textContent = "";
        }
        return true;
    } catch (error) {
        console.error("Unable to save tasks:", error);
        showStorageMessage("Your changes could not be saved. Check browser storage permissions and available space, then try again.");
        return false;
    }
};

const updateStats = () => {
    const total = allTasks.length;
    const completed = allTasks.filter((task) => task.status === "completed").length;

    const totalTasks = document.querySelector("#totalTasks");
    const completedTasks = document.querySelector("#completedTasks");
    const pendingTasks = document.querySelector("#pendingTasks");

    if (totalTasks) totalTasks.textContent = total;
    if (completedTasks) completedTasks.textContent = completed;
    if (pendingTasks) pendingTasks.textContent = total - completed;
};

const getFilteredTasks = () => {
    const filteredTasks = allTasks.filter((task) => {
        const searchText = `${task.title} ${task.content} ${task.category} ${task.priority}`.toLowerCase();
        const matchesSearch = searchText.includes(currentSearch);
        const matchesStatus = currentFilter === "all" || task.status === currentFilter;
        const matchesCategory = currentCategory === "all" || task.category === currentCategory;
        return matchesSearch && matchesStatus && matchesCategory;
    });

    return filteredTasks.sort((first, second) => {
        if (currentSort === "deadline") {
            return first.date.localeCompare(second.date) || String(second.id).localeCompare(String(first.id));
        }
        if (currentSort === "priority") {
            return priorityOrder[first.priority] - priorityOrder[second.priority] ||
                first.date.localeCompare(second.date);
        }
        return second.createdAt.localeCompare(first.createdAt);
    });
};

const renderEmptyState = (tasksContainer) => {
    const emptyState = createdom("div", tasksContainer, "", "empty-state");
    const isFiltered = currentSearch || currentFilter !== "all" || currentCategory !== "all";

    createdom("i", emptyState, "", "fa-regular fa-note-sticky");
    createdom("h3", emptyState, isFiltered ? "No tasks match these filters." : "No tasks yet.", "h4 mb-2");
    createdom(
        "p",
        emptyState,
        isFiltered
            ? "Try changing your search or filters to find your tasks."
            : "Create your first task to start planning your day.",
        "mb-0"
    );
};

const updateContentCount = () => {
    const content = document.querySelector("#content");
    const contentCount = document.querySelector("#contentCount");
    if (!content || !contentCount) return;
    contentCount.textContent = content.value.length;
};

const resetForm = () => {
    const form = document.querySelector("#taskForm");
    const createButton = document.querySelector("#create");
    const cancelButton = document.querySelector("#cancelEdit");
    const formMessage = document.querySelector("#formMessage");
    form.reset();
    editingTaskId = null;
    createButton.textContent = "Add Task";
    cancelButton.classList.add("d-none");
    formMessage.textContent = "";
    updateContentCount();
};

const renderTasks = (tasks) => {
    const tasksContainer = document.querySelector("#tasks");
    if (!tasksContainer) return;
    tasksContainer.replaceChildren();

    if (!tasks.length) {
        renderEmptyState(tasksContainer);
        updateStats();
        return;
    }

    tasks.forEach((task) => {
        const card = createdom("article", tasksContainer, "", `task-card${task.status === "completed" ? " is-completed" : ""}`);
        const check = createdom("input", card, "", "form-check-input");
        check.type = "checkbox";
        check.setAttribute("aria-label", `Mark ${task.title} as completed`);
        check.checked = task.status === "completed";

        check.addEventListener("change", () => {
            const updatedTasks = allTasks.map((item) =>
                item.id === task.id
                    ? { ...item, status: check.checked ? "completed" : "notcompleted" }
                    : item
            );
            if (saveTasks(updatedTasks)) renderActiveView();
            else check.checked = !check.checked;
        });

        const taskBody = createdom("div", card, "", "task-body");
        const badgeRow = createdom("div", taskBody, "", "task-badges");
        createdom(
            "span",
            badgeRow,
            task.status === "completed" ? "Completed" : "Pending",
            `task-status-badge ${task.status === "completed" ? "completed" : "pending"}`
        );
        createdom("span", badgeRow, priorityLabels[task.priority], `priority-badge priority-${task.priority}`);
        createdom("span", badgeRow, categoryLabels[task.category], "category-badge");

        const title = createdom("h3", taskBody, "", "task-title");
        title.textContent = task.title;
        const dueDate = new Date(`${task.date}T00:00:00`);
        const dateLabel = Number.isNaN(dueDate.getTime())
            ? task.date
            : dueDate.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
        const dueDateElement = createdom("small", taskBody, "", "task-date");
        dueDateElement.textContent = `Due ${dateLabel}`;
        const description = createdom("p", taskBody, "", "task-description");
        description.textContent = task.content;

        const actions = createdom("div", card, "", "task-actions");
        const editButton = createdom(
            "button",
            actions,
            `<i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>`,
            "btn btn-sm btn-outline-info"
        );
        editButton.type = "button";
        editButton.setAttribute("aria-label", `Edit ${task.title}`);
        editButton.addEventListener("click", () => {
            document.querySelector("#title").value = task.title;
            document.querySelector("#date").value = task.date;
            document.querySelector("#content").value = task.content;
            document.querySelector("#priority").value = task.priority;
            document.querySelector("#category").value = task.category;
            editingTaskId = task.id;
            document.querySelector("#create").textContent = "Save Changes";
            document.querySelector("#cancelEdit").classList.remove("d-none");
            document.querySelector("#formMessage").textContent = "";
            updateContentCount();
            document.querySelector("#title").focus();
        });

        const deleteButton = createdom(
            "button",
            actions,
            `<i class="fa-solid fa-trash" aria-hidden="true"></i>`,
            "btn btn-sm btn-outline-danger"
        );
        deleteButton.type = "button";
        deleteButton.setAttribute("aria-label", `Delete ${task.title}`);
        deleteButton.addEventListener("click", () => {
            const updatedTasks = allTasks.filter((item) => item.id !== task.id);
            if (saveTasks(updatedTasks)) renderActiveView();
        });
    });

    updateStats();
};

const renderActiveView = () => renderTasks(getFilteredTasks());

const setMinDate = () => {
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);
    document.querySelector("#date").min = localDate;
};

const validateForm = () => {
    const title = document.querySelector("#title").value.trim();
    const date = document.querySelector("#date").value;
    const content = document.querySelector("#content").value.trim();
    const formMessage = document.querySelector("#formMessage");
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);
    const originalTask = allTasks.find((task) => task.id === editingTaskId);

    let message = "";
    if (!title || !date || !content) {
        message = "Add a title, deadline, and task details before saving.";
    } else if (title.length > 100) {
        message = "Keep the title within 100 characters.";
    } else if (content.length > 240) {
        message = "Keep the task details within 240 characters.";
    } else if (!isValidDate(date)) {
        message = "Choose a valid deadline.";
    } else if (date < localToday && date !== originalTask?.date) {
        message = "Choose today or a future date for the deadline.";
    } else if (!priorities.includes(document.querySelector("#priority").value)) {
        message = "Choose a valid priority.";
    } else if (!categories.includes(document.querySelector("#category").value)) {
        message = "Choose a valid category.";
    }

    formMessage.textContent = message;
    return !message;
};

const initializeTheme = () => {
    const toggle = document.querySelector("#themeToggle");
    const savedTheme = (() => {
        try {
            return localStorage.getItem("taskflow-theme");
        } catch (error) {
            console.error("Unable to read theme preference:", error);
            return null;
        }
    })();

    const applyTheme = (theme) => {
        document.documentElement.dataset.theme = theme;
        const isDark = theme === "dark";
        toggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
        toggle.querySelector(".theme-toggle-label").textContent = isDark ? "Light mode" : "Dark mode";
    };

    toggle.querySelector("i, svg")?.remove();
    applyTheme(savedTheme === "light" ? "light" : "dark");
    toggle.addEventListener("click", () => {
        const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(theme);
        try {
            localStorage.setItem("taskflow-theme", theme);
        } catch (error) {
            console.error("Unable to save theme preference:", error);
            showStorageMessage("Your theme changed, but the preference could not be saved.");
        }
    });
};

if (document.querySelector("#tasks")) {
    const form = document.querySelector("#taskForm");
    const search = document.querySelector("#search");
    const formMessage = document.querySelector("#formMessage");

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!validateForm()) return;

        const existingTask = allTasks.find((task) => task.id === editingTaskId);
        const task = {
            id: existingTask?.id ?? Date.now(),
            title: document.querySelector("#title").value.trim(),
            date: document.querySelector("#date").value,
            content: document.querySelector("#content").value.trim(),
            status: existingTask?.status ?? "notcompleted",
            priority: document.querySelector("#priority").value,
            category: document.querySelector("#category").value,
            createdAt: existingTask?.createdAt ?? new Date().toISOString()
        };
        const updatedTasks = existingTask
            ? allTasks.map((item) => item.id === existingTask.id ? task : item)
            : [task, ...allTasks];

        if (saveTasks(updatedTasks)) {
            resetForm();
            formMessage.textContent = "";
            renderActiveView();
        }
    });

    document.querySelector("#cancelEdit").addEventListener("click", resetForm);
    document.querySelector("#content").addEventListener("input", updateContentCount);
    search.addEventListener("input", () => {
        currentSearch = search.value.trim().toLowerCase();
        renderActiveView();
    });
    document.querySelector("#categoryFilter").addEventListener("change", (event) => {
        currentCategory = event.target.value;
        renderActiveView();
    });
    document.querySelector("#sortTasks").addEventListener("change", (event) => {
        currentSort = event.target.value;
        renderActiveView();
    });

    const makeFilter = (id, label, status) => {
        document.querySelector(`#${id}`).addEventListener("click", (event) => {
            event.preventDefault();
            currentFilter = status;
            document.querySelector(".screen").textContent = label;
            renderActiveView();
        });
    };
    makeFilter("showcompleted", "Completed", "completed");
    makeFilter("shownotcompleted", "Pending", "notcompleted");
    makeFilter("all", "All statuses", "all");

    setMinDate();
    updateContentCount();
    initializeTheme();
    if (storageReadError) {
        showStorageMessage("Saved tasks could not be loaded. Your browser storage may contain invalid data; export or repair it before making changes.");
    }
    renderActiveView();
}
