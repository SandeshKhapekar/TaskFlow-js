import { isValidDate, key, localstorageSetter, normalizeTask } from "./data.js";

document.addEventListener("DOMContentLoaded", () => {
    const importInput = document.querySelector("#screenimport");
    const importButton = document.querySelector("#import");
    const pasteButton = document.querySelector("#paste");
    if (!importInput || !importButton || !pasteButton) return;

    const notify = (icon, title, text) => {
        if (typeof Swal !== "undefined") {
            return Swal.fire({ icon, title, text });
        }
        window.alert(`${title}: ${text}`);
        return Promise.resolve();
    };

    importButton.addEventListener("click", () => {
        const raw = importInput.value.trim();
        if (!raw) {
            notify("error", "Nothing to import", "Paste a JSON array of tasks first.");
            return;
        }

        try {
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) {
                throw new Error("The imported data must be an array of tasks.");
            }

            const tasks = parsed.map((task, index) => {
                const normalizedTask = normalizeTask(task, index);
                if (
                    !normalizedTask.title ||
                    normalizedTask.title.length > 100 ||
                    normalizedTask.content.length > 240 ||
                    !isValidDate(normalizedTask.date) ||
                    (task.status !== undefined && !["completed", "notcompleted"].includes(task.status))
                ) {
                    throw new Error(`Task ${index + 1} has invalid or incomplete fields.`);
                }
                return normalizedTask;
            });

            localstorageSetter(key, tasks);
            notify("success", "Import complete", `${tasks.length} task${tasks.length === 1 ? "" : "s"} imported successfully.`)
                .then(() => {
                    window.location.href = "index.html";
                });
        } catch (error) {
            console.error("Failed to import tasks:", error);
            notify("error", "Import failed", error instanceof Error ? error.message : "The tasks could not be imported.");
        }
    });

    pasteButton.addEventListener("click", async () => {
        try {
            importInput.value = await navigator.clipboard.readText();
            importInput.focus();
        } catch (error) {
            console.error("Unable to read clipboard:", error);
            notify("error", "Clipboard unavailable", "Allow clipboard access or paste the JSON into the field manually.");
        }
    });
});
