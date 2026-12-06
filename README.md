# TaskFlow

TaskFlow is a lightweight task planner that runs in your browser. Organize work, study, personal, and other tasks; set deadlines and priorities; and keep your list available with browser storage.

## Features

- **Task management:** create, edit, complete, and delete tasks.
- **Priorities:** mark each task high, medium, or low priority.
- **Categories:** classify tasks as work, study, personal, or other.
- **Find and organize:** search task details, filter by completion status or category, and sort by deadline, priority, or newest first.
- **At-a-glance progress:** see total, completed, and pending counts.
- **Light and dark themes:** switch themes from the navigation bar; your preference is saved locally.
- **Validation and guidance:** required fields, length limits, deadline validation, helpful empty states, and clear storage/import errors.
- **Backup and restore:** export tasks as JSON and import a previously exported JSON array.
- **Responsive layout:** use the dashboard on desktop, tablet, or mobile.

## Screenshots

![TaskFlow dashboard showing task creation, filters, progress, and categorized task cards](docs/screenshots/dashboard.png)

The dashboard is responsive and also supports a narrow mobile layout.

## Getting started

TaskFlow uses browser ES modules, so run it from a local web server rather than opening the HTML files directly.

### Option 1: VS Code Live Server

1. Open this folder in VS Code.
2. Start the **Live Server** extension from `index.html`.
3. Open the local URL shown by the extension.

### Option 2: Node.js

From the project directory, run:

```bash
npx serve .
```

Then open the local address printed in the terminal.

## Using TaskFlow

1. Enter a task title, deadline, priority, category, and details, then select **Add Task**.
2. Use the checkbox to mark a task complete. Select the edit or delete action to manage it.
3. Search by task text, filter by status or category, or choose a sort order.
4. Use **Export** to generate a JSON backup. On **Import**, paste a compatible JSON array to replace the current task list.
5. Switch between light and dark mode with the theme button in the top navigation.

Task titles are limited to 100 characters and details to 240 characters. New deadlines must be today or later.

## Data and privacy

Tasks and the selected theme are saved in this browser's `localStorage`. They are not sent to a server. Clearing browser storage removes locally saved tasks, so export a JSON backup if you need to move or preserve your list.

A task exported by TaskFlow has this shape:

```json
{
  "id": 1733500000000,
  "title": "Prepare project update",
  "date": "2026-12-10",
  "content": "Collect notes and share the summary.",
  "status": "notcompleted",
  "priority": "medium",
  "category": "work",
  "createdAt": "2026-12-06T12:00:00.000Z"
}
```

Older task exports without `priority`, `category`, or `createdAt` remain supported. Missing values are assigned medium priority, other category, and a stable legacy creation date when loaded.

## Project structure

```text
.
├── index.html          # Main dashboard and task form
├── import.html         # JSON task import
├── export.html         # JSON task export
├── css/
│   └── style.css       # Responsive dashboard and theme styles
└── js/
    ├── createDom.module.js
    ├── data.js         # Task normalization and localStorage helpers
    ├── script.js       # Dashboard, task actions, filters, sorting, and theme
    ├── import.js
    └── export.js
```

## Built with

- HTML, CSS, and vanilla JavaScript (ES modules)
- Bootstrap 5 for responsive layout and components
- Font Awesome for interface icons
- SweetAlert2 for import/export dialogs

## License

This project is distributed under the terms in [LICENSE](LICENSE).
