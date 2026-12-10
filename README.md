# ITSD 85 Lab <no>: Automated CI/CD Pipeline

Student(s): <full names>  
Section: <section>  
Instructor: <name>

## What this project does

This repository contains the Express API required by the ITSD 85 CI/CD lab. `GET /` shows the deployed version, `GET /health` returns deployment status and commit version, and `GET /api/add?a=<number>&b=<number>` adds two finite numbers.

The existing `backend/` and `frontend/` folders are separate Student Information Management repositories in this workspace; the lab implementation is the Node.js project at this root.

## Pipeline diagram

See [docs/pipeline.mmd](docs/pipeline.mmd). Export it to `docs/pipeline.png` with Mermaid Live or diagrams.net when preparing the paper; no PNG is claimed until it is exported.

## How to run locally

Requires Node.js 24 and npm.

```powershell
npm ci
npm run lint
npm test
npm start
```

Open `http://localhost:3000`, `/health`, or `/api/add?a=2&b=3`. Set `APP_VERSION=manual` to display a custom version.

## How the deployment works

Pull requests targeting `main` run `test` on a GitHub-hosted Ubuntu runner. A push to `main` runs that quality gate, then `deploy` runs only after it passes on a narrowly scoped self-hosted Linux runner labeled `deploy`. Docker Compose builds `itsd85-app:<commit-sha>`, maps host port 8080, and the workflow polls `/health` until the current SHA is reported. See [docs/paper-outline.md](docs/paper-outline.md) for the server setup and security runbook.

The workflow uses verified current releases `actions/checkout@v7` (v7.0.1) and `actions/setup-node@v7` (v7.1.0), checked against their official release pages on 2026-12-10. Pull requests never run on the deployment runner.

This workspace has no root Git repository or GitHub remote yet. After reviewing the files, the student should create or select the assigned repository, add this root project, configure SSH and the `protect-main` ruleset, and push only after filling in the student and instructor placeholders. Do not commit runner tokens, passwords, keys, `.env` files, or other secrets.

The complete VM, Docker, self-hosted runner, manual dry run, branch protection, and end-to-end demonstration runbook is in [docs/paper-outline.md](docs/paper-outline.md).

## Results

Use [docs/results-template.md](docs/results-template.md) for Tests A, B, and C and at least five real deployment measurements. No infrastructure or run result is claimed until the student performs it.

## Screenshots

Capture required evidence using [docs/screenshots/README.md](docs/screenshots/README.md), without credentials or fabricated results.

## Paper

Use [docs/paper-outline.md](docs/paper-outline.md) after collecting measurements and verifying references. Add `docs/paper.pdf` only after the paper is complete and checked.

## Troubleshooting

| Symptom | Likely cause | Check/fix |
|---|---|---|
| `Permission denied (publickey)` | SSH key or remote is wrong | Register the public key in GitHub and confirm `git remote -v` uses SSH. |
| `npm ci` fails | Lockfile is missing or stale | Run `npm install` after intentional dependency changes and commit both manifests. |
| ESLint reports an unused variable | Incomplete code | Remove or use the variable, then rerun `npm run lint`. |
| Deploy waits for a runner | VM offline or label mismatch | Start the VM and confirm the runner is Idle with `deploy`. |
| Docker socket permission denied | Runner lacks Docker access | Add the runner account to the Docker group and restart its service. |
| Port 8080 is allocated | Manual container or another app is running | Inspect `docker ps` and stop only the confirmed conflict. |
| Health check times out | App/container/version problem | Inspect Compose logs, health state, port mapping, and `APP_VERSION`. |
| Host browser cannot open port 8080 | VirtualBox forwarding missing | Verify host 8080 forwards to guest 8080. |
| Runner token is invalid | Temporary token expired | Generate a fresh token from GitHub's runner page; never commit it. |
| Server disk fills | Old tagged images accumulate | Inspect `docker image ls itsd85-app`; delete only confirmed-safe images, preserving deployed and rollback tags. |
