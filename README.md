# SmartTeammates Mod Control Deck

SmartTeammates by Skyline is an interactive control deck that showcases a full tactical AI stack for allied squadmates. It blends a configurable mod options panel with a live combat sandbox so you can tune squad behaviour and immediately observe the impact.

## Features

- **Damage Multiplier** &mdash; Tune Skyline bot damage output from `1x` through `5x` using a smooth slider.
- **Movement Speed Presets** &mdash; Instantly shift between Standard, Fast, and Very Fast traversal modes.
- **Command Modes** &mdash; Direct the squad to Hold, Advance, or Protect to watch how the AI reprioritises objectives.
- **Intelligent AI Loop** &mdash; Bots pathfind around obstacles, seek cover, triage threats, fire in formation, and trigger abilities such as Shield Drone and Suppression Pulse on carefully chosen conditions.
- **Combat Telemetry** &mdash; Follow the tactical event feed as the Skyline squad adapts in real time.

## Getting Started

```bash
npm install
npm run dev
```

Navigate to `http://localhost:3000` and experiment with the SmartTeammates options.

## Build & Lint

```bash
npm run lint
npm run build
```

## Deployment

This project is ready for deployment on Vercel. Use the provided production command to ship:

```bash
vercel deploy --prod --yes --token "$VERCEL_TOKEN" --name agentic-a2ff90bc
```

## Tech Stack

- Next.js App Router
- TypeScript + Tailwind CSS
- Zustand state management

## Project Structure

```
app/                // App Router entrypoints
components/         // UI components (mod options, canvas, intel feed)
lib/                // Simulation engine, store, and utilities
tailwind.config.ts  // Skyline theme accents
```

Enjoy orchestrating Skyline&apos;s SmartTeammates squads.
