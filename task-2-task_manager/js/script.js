// ====================================
// TASKFLOW - SMART TASK MANAGER
// ====================================

// APPLICATION STATE
let tasks = [];

// DOM ELEMENTS
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const statusFilter = document.getElementById("statusFilter");
const emptyMessage = document.getElementById("emptyMessage");

const themeToggle = document.getElementById("themeToggle");

// ====================================
// LOCAL STORAGE
// ====================================

function saveToLocalStorage() {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
}

function loadFromLocalStorage() {
    try {
        const savedTasks = localStorage.getItem("taskflow-tasks");
        const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

        tasks = Array.isArray(parsedTasks) ? parsedTasks : [];
    } catch (error) {
        console.error("Storage error:", error);
        tasks = [];
    }

    displayTasks();
}

// ====================================
// ADD TASK
// ====================================

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();
    const category = categoryInput.value;

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        category: category,
        completed: false,
        createdAt: new Date().toLocaleDateString()
    };

    tasks.unshift(newTask);

    saveToLocalStorage();

    taskInput.value = "";

    displayTasks();

    taskInput.focus();
});

// ====================================
// DISPLAY TASKS
// ====================================

function displayTasks() {
    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = filterCategory.value;
    const selectedStatus = statusFilter.value;

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            task.category === selectedCategory;

        const matchesStatus =
            selectedStatus === "All" ||
            (selectedStatus === "Completed" && task.completed) ||
            (selectedStatus === "Pending" && !task.completed);

        return matchesSearch && matchesCategory && matchesStatus;
    });

    filteredTasks.forEach(task => {
        const taskElement = document.createElement("div");

        taskElement.className = "task-item";
        taskElement.dataset.id = task.id;
        taskElement.draggable = true;

        if (task.completed) {
            taskElement.classList.add("completed");
        }

        taskElement.innerHTML = `
            <div class="task-left">
                <input
                    type="checkbox"
                    class="complete-checkbox"
                    ${task.completed ? "checked" : ""}
                >

                <div class="task-details">
                    <h3>${escapeHTML(task.title)}</h3>
                    <p>Created: ${escapeHTML(task.createdAt || "")}</p>
                    <span class="category">${escapeHTML(task.category)}</span>
                </div>
            </div>

            <div class="task-actions">
                <button class="delete-btn">Delete</button>
            </div>
        `;

        taskElement.querySelector(".complete-checkbox")
            .addEventListener("change", () => toggleTask(task.id));

        taskElement.querySelector(".delete-btn")
            .addEventListener("click", () => deleteTask(task.id));

        addDragEvents(taskElement);

        taskList.appendChild(taskElement);
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    updateStatistics();
}

// ====================================
// SAFE HTML
// ====================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// ====================================
// COMPLETE TASK
// ====================================

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveToLocalStorage();
    displayTasks();
}

// ====================================
// DELETE TASK
// ====================================

function deleteTask(id) {
    if (!confirm("Do you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    saveToLocalStorage();
    displayTasks();
}

// ====================================
// STATISTICS
// ====================================

function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
}

// ====================================
// SEARCH AND FILTER
// ====================================

searchInput.addEventListener("input", displayTasks);
filterCategory.addEventListener("change", displayTasks);
statusFilter.addEventListener("change", displayTasks);

// ====================================
// SIDEBAR NAVIGATION
// ====================================

document.querySelectorAll(".nav-item").forEach(link => {
    link.addEventListener("click", function() {
        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        if (this.dataset.filter) {
            filterCategory.value = this.dataset.filter;
        } else {
            filterCategory.value = "All";
        }

        displayTasks();
    });
});

// ====================================
// DRAG AND DROP
// ====================================

let draggedTaskId = null;

function addDragEvents(element) {
    element.addEventListener("dragstart", function() {
        draggedTaskId = Number(this.dataset.id);
        this.classList.add("dragging");
    });

    element.addEventListener("dragend", function() {
        this.classList.remove("dragging");
    });

    element.addEventListener("dragover", function(event) {
        event.preventDefault();
    });

    element.addEventListener("drop", function(event) {
        event.preventDefault();

        const targetId = Number(this.dataset.id);

        if (
            draggedTaskId === null ||
            draggedTaskId === targetId ||
            searchInput.value ||
            filterCategory.value !== "All" ||
            statusFilter.value !== "All"
        ) {
            return;
        }

        const draggedIndex = tasks.findIndex(
            task => task.id === draggedTaskId
        );

        const targetIndex = tasks.findIndex(
            task => task.id === targetId
        );

        if (draggedIndex === -1 || targetIndex === -1) return;

        const [movedTask] = tasks.splice(draggedIndex, 1);
        tasks.splice(targetIndex, 0, movedTask);

        saveToLocalStorage();
        displayTasks();

        draggedTaskId = null;
    });
}

// ====================================
// DARK / LIGHT THEME
// ====================================

function loadTheme() {
    const savedTheme = localStorage.getItem("taskflow-theme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
        themeToggle.textContent = "☾";
    } else {
        document.body.classList.remove("dark-mode");
        themeToggle.textContent = "☀";
    }
}

themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem(
        "taskflow-theme",
        isDark ? "dark" : "light"
    );

    themeToggle.textContent = isDark ? "☾" : "☀";
});

// ====================================
// INITIALIZE APPLICATION
// ====================================

loadTheme();
loadFromLocalStorage();