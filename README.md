# Arena — Tournament Tracker

React + TypeScript + Vite app for building and tracking tournament brackets.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL Vite prints (usually `http://localhost:5173`).

## Scripts

| Command        | Description              |
| -------------- | ------------------------ |
| `npm run dev`  | Start the dev server     |
| `npm run build`| Typecheck + production build |
| `npm run preview` | Preview the production build |

## App flow

1. **Home** — choose a format (Cup is live; League, Swiss, Round Robin are stubs for later).
2. **Cup setup** — name the tournament and pick 2–64 teams.
3. **Teams** — double-click a name to rename; double-click the color icon for the picker.
4. **Bracket** — pan/zoom the tree and click a team in a match to crown the winner.

## Project structure

```
src/
  components/     # UI building blocks (bracket, teams, layout, common)
  context/        # Tournament state
  hooks/          # Pan/zoom and other hooks
  pages/          # Route-level screens
  styles/         # Global design tokens
  tournaments/    # Format registry + cup bracket logic
  types/          # Shared TypeScript types
  utils/          # Helpers (colors, etc.)
```

To add a new format later: register it in `src/tournaments/registry.ts`, add routes in `src/App.tsx`, and create pages under `src/pages/`.
