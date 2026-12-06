import { allTasks, storageReadError } from "./data.js";

document.addEventListener("DOMContentLoaded", () => {
    const exportButton = document.querySelector("#export");
    const exportScreen = document.querySelector("#screenexport");
    const copyButton = document.querySelector(".copy");
    if (!exportButton || !exportScreen || !copyButton) return;

    exportButton.addEventListener("click", () => {
        if (storageReadError) {
            const message = "Saved task data could not be read, so an empty export was not generated. Import a valid task list to restore it.";
            if (typeof Swal !== "undefined") {
                Swal.fire({ icon: "error", title: "Export unavailable", text: message });
            } else {
                window.alert(message);
            }
            return;
        }
        exportScreen.value = JSON.stringify(allTasks, null, 2);
    });

    copyButton.addEventListener("click", async () => {
        if (!exportScreen.value) {
            if (typeof Swal !== "undefined") {
                Swal.fire({ icon: "info", title: "Nothing to copy", text: "Generate an export first." });
            }
            return;
        }

        try {
            await navigator.clipboard.writeText(exportScreen.value);
            const originalText = copyButton.innerHTML;
            copyButton.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i>';
            setTimeout(() => {
                copyButton.innerHTML = originalText;
            }, 2000);
        } catch (error) {
            console.error("Unable to copy task export:", error);
            if (typeof Swal !== "undefined") {
                Swal.fire({ icon: "error", title: "Copy failed", text: "Select and copy the exported JSON manually." });
            } else {
                window.alert("Copy failed. Select and copy the exported JSON manually.");
            }
        }
    });
});
