# Rhythm

Rhythm is a lightweight habit and task planner for building consistent routines and keeping everyday work in one place. Track weekly habit check-ins and streaks, organize tasks with custom tags, and adjust the layout to fit your preferences.

## Features

- Track habit check-ins by date and calculate current streaks.
- Add, edit, and delete habits. Habit descriptions are optional.
- Add, edit, complete, and delete tasks with a time and a built-in or custom tag.
- Search and filter tasks.
- Browse weeks and choose whether the week starts on Monday or Sunday.
- Use light or dark appearance and a compact layout.
- Export planner data as a JSON backup or restore the sample data.
- Save habits, tasks, tags, and preferences in browser local storage.
- Use the responsive mobile navigation drawer on smaller screens.

## Tech stack

- React
- Vite
- Lucide React

## Getting started

Install a current version of Node.js, then run:

```bash
npm install
npm run dev
```

Vite prints a local URL in the terminal. Open that URL in your browser.

## Production build

```bash
npm run build
npm run preview
```

`npm run build` creates the production files in `dist`. `npm run preview` serves that build locally.

## Data and privacy

Rhythm stores planner data in the current browser's local storage. Data stays in that browser unless you export it or clear the browser's site data. There is no account or cloud sync.
