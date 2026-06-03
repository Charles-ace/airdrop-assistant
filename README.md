# Airdrop Research Assistant

AI-powered tool for researching and tracking crypto airdrop opportunities, powered by the DeepSeek API.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Add your DeepSeek API key to `.env`:
   ```
   VITE_DEEPSEEK_API_KEY=sk-your_key_here
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```

4. Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build

```bash
npm run build
```

Output goes to `dist/`.

## Features

- **AI Research Chat** — Ask DeepSeek about any airdrop project, strategy, or ecosystem
- **Airdrop Tracker Board** — Kanban board to organize projects across Researching → Active → Completed → Claimed stages
- **Quick Alpha Sidebar** — One-click research prompts and custom project analysis
- **Project Notes** — Per-card notes and checklists with persistence

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS
- @dnd-kit (Kanban drag and drop)
- react-markdown (AI response rendering)
- DeepSeek API (streaming completions)
