# Experiment Generator

A "Slick" utility to scaffold new Vibe Coding experiments with production-ready defaults.

## Usage

Simply run the wrapper script from the project root:

```bash
./tools/new.sh <experiment-name>
```

## Features

-   **Next.js Scaffolding**: Uses `create-next-app` with TypeScript, Tailwind, and App Router.
-   **Cloud Run Ready**:
    -   Generates an optimized multi-stage `Dockerfile`.
    -   Configures `next.config.js` with `output: 'standalone'`.
    -   Includes a `deploy.sh` script for one-command deployment (`npm run deploy`).
-   **AI Context**:
    -   Generates a `GEMINI.md` file to onboard the AI agent to the project's specific context and "vibe".

## Architecture

-   **Language**: Python 3 (running in a local `venv`).
-   **Location**: `tools/experiment-generator/new_experiment.py`.
-   **Dependencies**: Only standard library + `rich` for beautiful output.
