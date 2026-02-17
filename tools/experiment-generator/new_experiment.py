#!/usr/bin/env python3
import os
import sys
import argparse
import subprocess
from pathlib import Path
from rich.console import Console
from rich.prompt import Prompt, Confirm

console = Console()

def run_command(command, cwd=None, shell=True):
    try:
        # capture_output=False allows stdout/stderr to flow to the terminal
        subprocess.run(command, cwd=cwd, shell=shell, check=True, capture_output=False)
        return True
    except subprocess.CalledProcessError:
        console.print(f"[bold red]Error running command:[/bold red] {command}")
        return False

def create_experiment(name):
    base_dir = Path("experiments")
    project_dir = base_dir / name
    
    if project_dir.exists():
        console.print(f"[bold red]Experiment '{name}' already exists![/bold red]")
        sys.exit(1)
    
    console.print(f"[bold green]🚀 Creating new experiment: {name}[/bold green]")
    base_dir.mkdir(exist_ok=True)
    
    # 1. Create Next.js App
    console.print("📦 Scaffolding Next.js app...")
    success = run_command(
        f"npx -y create-next-app@latest {name} --typescript --tailwind --eslint --no-src-dir --import-alias '@/*' --app --use-npm",
        cwd=base_dir
    )
    
    if not success:
        sys.exit(1)
        
    # 2. Write Dockerfile
    dockerfile_content = """
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
"""
    (project_dir / "Dockerfile").write_text(dockerfile_content)
    console.print("🐳 Dockerfile created.")

    # 3. Write GEMINI.md
    gemini_md_content = f"""# GEMINI.md - Context & Instructions for AI Agents

## Project Overview: {name}
This is a Vibe Coding experiment. The goal is to build fast, experiment freely, and deploy instantly.

## Architecture
- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React (install if needed: `npm install lucide-react`)
- **Deployment**: Google Cloud Run (Source Deploy)

## Deployment Workflow
To deploy this project to the live URL, simply run:
```bash
npm run deploy
```
This triggers a Google Cloud Build which builds the container remotely and updates the Cloud Run service.

## Critical Instructions for AI
1. **NO Local Docker**: Do not ask the user to run `docker build`. Use `npm run deploy` which uses `gcloud builds verify`.
2.  **Output Standalone**: This project uses `output: 'standalone'` in `next.config.js`. Do not remove it.
3.  **Vibe Check**: Keep the UI clean, modern, and "serene". Use the "Swiss Grid" aesthetic where applicable.

## Tools
-   **New Components**: Create in `components/`.
-   **Images**: Put in `public/`.
"""
    (project_dir / "GEMINI.md").write_text(gemini_md_content)
    console.print("🧠 GEMINI.md context file created.")

    # 4. Write deploy.sh
    deploy_sh_content = """#!/bin/bash
# Deploy script for Google Cloud Run
SERVICE_NAME=$(basename "$PWD")
REGION="us-central1"

echo "🚀 Deploying $SERVICE_NAME to Cloud Run..."
gcloud run deploy "$SERVICE_NAME" --source . --region "$REGION" --allow-unauthenticated
"""
    (project_dir / "deploy.sh").write_text(deploy_sh_content)
    run_command(f"chmod +x {project_dir}/deploy.sh")
    console.print("🚀 deploy.sh created and made executable.")

    # 4.5 Write .dockerignore
    dockerignore_content = """
node_modules
.next
build
dist
.git
.DS_Store
*.log
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
"""
    (project_dir / ".dockerignore").write_text(dockerignore_content)
    console.print("🙈 .dockerignore created.")

    # 5. Update next.config.js
    next_config_path = project_dir / "next.config.ts" # create-next-app makes .ts by default now? checking file extension...
    if not next_config_path.exists():
        next_config_path = project_dir / "next.config.js"
        if not next_config_path.exists():
             next_config_path = project_dir / "next.config.mjs"

    if next_config_path.exists():
        content = next_config_path.read_text()
        if "output: 'standalone'" not in content:
            # Simple replace for common next.config patterns
            if "const nextConfig = {" in content:
                new_content = content.replace("const nextConfig = {", "const nextConfig = {\n  output: 'standalone',")
                next_config_path.write_text(new_content)
                console.print("⚙️  Added output: 'standalone' to next.config")
            elif "const nextConfig: NextConfig = {" in content:
                 new_content = content.replace("const nextConfig: NextConfig = {", "const nextConfig: NextConfig = {\n  output: 'standalone',")
                 next_config_path.write_text(new_content)
                 console.print("⚙️  Added output: 'standalone' to next.config")
    
    # 6. Update package.json scripts
    import json
    pkg_path = project_dir / "package.json"
    if pkg_path.exists():
        with open(pkg_path, 'r+') as f:
            data = json.load(f)
            data['scripts']['deploy'] = "./deploy.sh"
            f.seek(0)
            json.dump(data, f, indent=2)
            f.truncate()
    console.print("📜 Added 'deploy' script to package.json")

    # 7. Overwrite README.md
    readme_content = f"""# {name}

This is a Vibe Coding experiment, designed to be deployed to Google Cloud Run.

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Deployment

To deploy to Google Cloud Run (Source Deploy):

```bash
npm run deploy
```

This uses `gcloud run deploy --source .` to build and deploy the container remotely.

## Project Structure

- `app/`: Next.js App Router pages
- `components/`: React components
- `public/`: Static assets
- `GEMINI.md`: Context for AI agents
"""
    (project_dir / "README.md").write_text(readme_content)
    console.print("📄 Overwrote README.md with Cloud Run instructions.")

    console.print(f"\n[bold green]✅ Experiment '{name}' setup complete![/bold green]")
    console.print(f"cd experiments/{name}")
    console.print("npm run dev")
    console.print("npm run deploy")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate a new experiment")
    parser.add_argument("name", help="Name of the experiment (folder name)")
    args = parser.parse_args()
    
    create_experiment(args.name)
