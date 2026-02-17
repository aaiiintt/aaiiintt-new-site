# The Lobby

A project showcase and experiment launcher for the aaiiintt playground.

## Tech Stack

- **Next.js 15** (App Router)
- **Tailwind CSS**
- **Google Cloud Run** (deployment)

---

## Development Setup

### Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the lobby.

---

## Deployment to Cloud Run

This app deploys to Google Cloud Run with zero-config containerization.

### Option 1: Quick Deploy (Local)

Perfect for testing and quick iterations:

```bash
# Authenticate (one-time)
gcloud auth login

# Deploy
npm run deploy
```

The `deploy` script uses Cloud Build to automatically containerize and deploy your app. No Dockerfile needed.

### Option 2: Automated CI/CD (Production)

Push to `main` branch → Automatic deployment via GitHub Actions.

#### First-Time Setup

**1. Create GitHub Repository**

Create a new repository on GitHub:
- Name: `aaiiintt-new-site`
- Public or Private (your choice)

**2. Configure Workload Identity Federation**

This enables secure, keyless authentication from GitHub to GCP:

```bash
# Configure values in scripts/setup-workload-identity.sh (already set for this project)

# Run setup
chmod +x scripts/setup-workload-identity.sh
./scripts/setup-workload-identity.sh
```

The script configures all required permissions for Cloud Run source deploys.

**3. Initialize Git and Push**

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/aaiiintt/aaiiintt-new-site.git
git branch -M main
git push -u origin main
```

Deployment takes ~2-3 minutes. View progress in the **Actions** tab.

---

## Project Structure

```
.
├── app/              # Next.js pages and routes
├── components/       # React components
├── experiments/      # Individual experiment projects
├── .github/
│   └── workflows/
│       └── deploy.yml    # GitHub Actions CI/CD
├── scripts/
│   └── setup-workload-identity.sh
└── deploy.sh         # Local deployment script
```

---

## Environment Variables

Currently no environment variables required for the lobby itself.

Individual experiments in `/experiments` may have their own environment variable requirements.

---

## Adding New Experiments

Experiments live in the `/experiments` directory. Each experiment is a self-contained Next.js project.

To add a new experiment:
1. Create a new directory in `/experiments`
2. Add experiment metadata to `projects.json`
3. Build your Next.js app in the experiment directory
4. Deploy the experiment separately (each has its own deployment)
