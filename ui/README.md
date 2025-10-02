Conductor Workflow Editor (Vite + Vue 3)

This UI lets you build a workflow visually then generates the Conductor JSON and calls the local Conductor API.

Quick start

1. Start Conductor (from repo root):
   - docker compose up -d
   - sh import.sh (or run on Windows WSL Git Bash)
2. Start the UI:
   - cd ui
   - npm install
   - npm run dev
     The app runs at http://localhost:5173 and proxies /api to http://localhost:8080

Features

- Canvas on left, add tasks with + buttons (INLINE, HTTP, SIMPLE)
- Click a node to edit properties in the right panel
- Code tab shows generated JSON
- Buttons to GET existing workflow definitions and POST/PUT new ones

Config

- Set VITE_CONDUCTOR_URL environment variable to point to a different Conductor server if not using the dev proxy.
