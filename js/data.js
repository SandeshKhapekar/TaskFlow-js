export const key = "tasks";
export const priorities = ["high", "medium", "low"];
export const categories = ["work", "study", "personal", "other"];

const normalizeTask = (task, index = 0) => {
    if (!task || typeof task !== "object" || Array.isArray(task)) {
        throw new Error(`Task ${index + 1} must be an object.`);
    }

    if (
        typeof task.title !== "string" ||
        typeof task.date !== "string" ||
        typeof task.content !== "string"
    ) {
        throw new Error(`Task ${index + 1} is missing a valid title, date, or description.`);
    }

    const id = task.id ?? Date.now() + index;
    const legacyCreatedAt = Number.isFinite(Number(id))
        ? new Date(Number(id)).toISOString()
        : new Date(0).toISOString();

    return {
        ...task,
        id,
        title: task.title.trim(),
        date: task.date,
        content: task.content.trim(),
        status: task.status === "completed" ? "completed" : "notcompleted",
        priority: priorities.includes(task.priority) ? task.priority : "medium",
        category: categories.includes(task.category) ? task.category : "other",
        createdAt: typeof task.createdAt === "string" ? task.createdAt : legacyCreatedAt
    };
};

export let storageReadError = null;
export let allTasks = [];

try {
    const storedTasks = localStorage.getItem(key);
    if (storedTasks) {
        const parsedTasks = JSON.parse(storedTasks);
        if (!Array.isArray(parsedTasks)) {
            throw new Error("Saved tasks must be a JSON array.");
        }
        allTasks = parsedTasks.map(normalizeTask);
    }
} catch (error) {
    storageReadError = error instanceof Error ? error : new Error("Unable to read saved tasks.");
    console.error("Unable to load saved tasks:", storageReadError);
}

export const localstorageSetter = (storageKey, tasks) => {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
};

export const deleteTask = (taskToRemove, tasks) => {
    const remainingTasks = tasks.filter((task) => task.id !== taskToRemove.id);
    localstorageSetter(key, remainingTasks);
    return remainingTasks;
};

export { normalizeTask };
