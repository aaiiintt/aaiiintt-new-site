# Lobby - Tech Stack & Architecture

## Overview

The Lobby is a project showcase and experiment launcher built with Next.js 15 and deployed to Google Cloud Run.

## Frontend Stack

- **Next.js 15** - React framework with App Router
- **Tailwind CSS** - Utility-first styling
- **React 19** - UI library
- **TypeScript** - Type safety

## Deployment Architecture

### Infrastructure
- **Google Cloud Run** - Serverless container platform
- **Cloud Build** - Automatic containerization from source
- **Artifact Registry** - Container storage
- **Workload Identity Federation** - Keyless GitHub → GCP authentication

### CI/CD Pipeline

```
Push to main
    ↓
GitHub Actions Triggered
    ↓
Authenticate via Workload Identity Federation
    ↓
Cloud Build: Source → Container (buildpacks)
    ↓
Deploy to Cloud Run
    ↓
Live at https://lobby-wfbfs7wsdq-uc.a.run.app
```

**Deployment time**: ~2-3 minutes  
**Authentication**: Keyless (Workload Identity Federation)  
**Build method**: Source deploy (no Dockerfile needed)

### Required GCP Permissions

The `github-actions@aaiiintt.iam.gserviceaccount.com` service account has these roles:

1. `roles/run.admin` - Deploy to Cloud Run
2. `roles/iam.serviceAccountUser` - Impersonate service accounts  
3. `roles/storage.admin` - Store build artifacts
4. `roles/artifactregistry.repoAdmin` - Create container repos
5. `roles/cloudbuild.builds.builder` - Execute builds
6. `roles/cloudbuild.builds.editor` - Manage builds
7. `roles/serviceusage.serviceUsageConsumer` - Use GCP APIs
8. `roles/iam.serviceAccountTokenCreator` - Generate access tokens

## Development

### Local Development
```bash
npm install
npm run dev
```

Runs on `http://localhost:3000`

### Local Deployment
```bash
npm run deploy
```

Uses `gcloud run deploy --source .` to deploy directly from your machine.

## Project Structure

```
lobby/
├── app/                      # Next.js App Router
│   ├── page.tsx             # Homepage (project grid)
│   └── layout.tsx           # Root layout
├── components/              # React components
│   ├── ExperimentCard.tsx   # Project cards
│   └── FallingBalls.tsx     # Physics animation
├── experiments/             # Individual experiment projects
│   └── my-first-experiment/ # Each has its own repo & deployment
├── .github/
│   └── workflows/
│       └── deploy.yml       # CI/CD automation
├── scripts/
│   └── setup-workload-identity.sh  # One-time GCP setup
├── deploy.sh                # Local deployment script
└── projects.json            # Experiment metadata

```

## Deployment Configuration

### GitHub Actions Workflow
- **Trigger**: Push to `main` branch
- **Runner**: `ubuntu-latest`
- **Authentication**: Workload Identity Federation
- **Deployment**: `google-github-actions/deploy-cloudrun@v2`

### Cloud Run Service
- **Service name**: `lobby`
- **Region**: `us-central1`
- **Authentication**: Allow unauthenticated (public)
- **Auto-scaling**: On (default Cloud Run behavior)

## Environment Variables

Currently none required for the lobby itself.

Individual experiments may have their own environment variables configured in their respective GitHub Secrets.

## Experiments

Each experiment in `/experiments` is:
- A self-contained Next.js project
- Has its own GitHub repository
- Deploys independently to Cloud Run
- Linked from `projects.json`

The lobby serves as a meta-project that showcases all experiments.

## Links

- **Live Site**: https://lobby-wfbfs7wsdq-uc.a.run.app
- **GitHub Repo**: https://github.com/aaiiintt/aaiiintt-new-site
- **GCP Project**: `aaiiintt` (project ID)
