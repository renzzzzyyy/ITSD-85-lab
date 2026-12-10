# Codex Project Instructions — ITSD 85 Automated CI/CD Lab

## 1. Your role and overall objective

Act as the implementation engineer for the **ITSD 85 Lab: Automated CI/CD from Local Dev to GitHub to Deployment Server** described in the supplied 31-page laboratory handout.

Do not merely explain how to build the project. Inspect the current workspace, implement the application and all repository-side configuration that can safely be completed locally, run the available checks, fix issues, and document the remaining actions that require the student's GitHub account, a Linux deployment server, or manual evidence collection.

The goal is a small, working Node.js web API and a zero-cost CI/CD pipeline with this flow:

```text
Local development
      │
      ├── npm run lint
      ├── npm test
      └── git push / pull request
                 │
                 ▼
          GitHub repository
                 │
                 ▼
       GitHub Actions: test job
       (GitHub-hosted Ubuntu runner)
                 │
          tests pass on main
                 │
                 ▼
       GitHub Actions: deploy job
       (self-hosted Linux runner)
                 │
                 ▼
          Docker Compose build
                 │
                 ▼
       Ubuntu deployment server
                 │
                 ▼
      http://localhost:8080/health
       must report the deployed commit SHA
```

Use the supplied lab handout as the primary specification. Its major requirements are from Parts 1–7 and the submission/paper sections on pages 1–31. Preserve the terminology and required behavior from the handout. Do not silently replace the assigned toolchain with a different framework or paid service.

## 2. Important operating rules

1. **Inspect before changing anything.** Check the current folder, existing files, package manager, Git status, current branch, remotes, and existing project structure. Do not assume the workspace is empty.
2. **Preserve existing work.** Do not delete, overwrite, reinitialize, or replace unrelated project files. Do not discard user changes. If a required file already exists, inspect it and make the smallest appropriate update.
3. **Implement, do not just describe.** Create or update the source files, tests, Docker configuration, workflow, README, and supporting documentation in the workspace.
4. **Do not expose credentials.** Never request, print, commit, or store a GitHub password, private SSH key, runner registration token, personal access token, or other secret in source control. Never put secrets in screenshots or documentation.
5. **Do not perform irreversible remote actions without permission.** Do not create, rename, make public, delete, or change settings on a GitHub repository; do not push, merge, force-push, publish a release, or change branch rules unless the user explicitly authorizes that action and the required account access is available. Prepare the commands and exact manual steps instead.
6. **Do not pretend infrastructure exists.** A self-hosted runner, Ubuntu VM, Docker daemon, SSH connection, GitHub repository, branch ruleset, and port forwarding must be verified before being described as working.
7. **Do not fabricate evidence.** Never invent successful workflow runs, screenshots, commit IDs, deployment timings, rollback timings, test results, student details, instructor details, research findings, or references. Use clearly marked `TODO` fields until actual evidence exists.
8. **Keep the required pipeline safe.** The `test` job runs on GitHub-hosted infrastructure for pushes and pull requests. The self-hosted `deploy` job must run only for a push to `main` after the `test` job succeeds. Never run untrusted pull-request code on the deployment server.
9. **Use free/open-source tools** as required by the lab. Do not add paid services or unnecessary dependencies.
10. Work in small, understandable steps. After implementation, summarize changed files, commands executed, actual results, and anything the student must still do manually.

## 3. Assigned stack and baseline configuration

Use the following stack unless the existing repository already contains an equivalent, working implementation that satisfies the lab:

- Node.js **24 LTS** and npm.
- Express for the sample web API.
- Node's built-in `node:test` and `node:assert/strict` for automated tests.
- ESLint flat configuration with `@eslint/js` and `globals`.
- Git and GitHub over SSH.
- GitHub Actions for CI and CD.
- Ubuntu Server 24.04 LTS (or a newer Ubuntu LTS) as the deployment server.
- Docker Engine and the Docker Compose v2 plugin.
- A GitHub Actions self-hosted runner installed on the deployment server and labeled `deploy`.

The handout uses `actions/checkout@v7` and `actions/setup-node@v7` in its October 2026 example. Before finalizing the workflow, verify that the referenced major versions are valid and maintained. Do not guess an action version. If a referenced tag is unavailable or deprecated, use a verified supported release and explain the adjustment in the README.

Suggested project name for the starter repository: `itsd85-cicd-lab`. The final submission name may need to follow the instructor's pattern `itsd85-lab<no>-<section>-<surname>` (or both surnames for a pair). Do not invent the lab number, instructor name, partner name, GitHub username, or repository URL. Keep such values configurable or clearly marked for the student to fill in.

## 4. Required application behavior

Build a small Express application with the following routes and behavior:

### `GET /`

- Return a simple, readable HTML page identifying the project as the **ITSD 85 CI/CD Lab**.
- Display the application version from `APP_VERSION`.
- Use `dev` when `APP_VERSION` is not set.
- The page must make it easy to see the deployed version during the live demonstration.
- Keep the page lightweight and do not add a frontend framework; the lab is about CI/CD, not frontend complexity.

### `GET /health`

- Return HTTP `200` while the app is healthy.
- Return JSON in this shape:

```json
{
  "status": "ok",
  "version": "<APP_VERSION-or-dev>"
}
```

- The `version` must match the `APP_VERSION` environment variable exactly.
- This endpoint is the deployment verification endpoint used by Docker and GitHub Actions.

### `GET /api/add?a=<number>&b=<number>`

- Add the two valid numeric query parameters and return JSON such as `{ "result": 5 }`.
- Return HTTP `400` and a helpful JSON error if either parameter is missing, blank, or not a valid finite number.
- Keep the addition logic in an exported `add(a, b)` function so it can be tested independently.

### Server startup

- Keep `src/app.js` separate from `src/server.js` so tests can import the Express app without opening a fixed port.
- `src/server.js` should listen on `process.env.PORT || 3000`.
- Log a useful startup message.
- Do not make importing `src/app.js` start the server.

## 5. Required project files

Create or update the following structure. Adapt only when the repository already has an equivalent organization.

```text
.
├── .dockerignore
├── .gitignore
├── .nvmrc
├── AGENTS.md
├── Dockerfile
├── README.md
├── compose.yaml
├── eslint.config.js
├── package.json
├── package-lock.json
├── src/
│   ├── app.js
│   └── server.js
├── test/
│   └── app.test.js
├── .github/
│   └── workflows/
│       └── ci-cd.yml
└── docs/
    ├── pipeline.mmd
    ├── results-template.md
    ├── screenshots/
    │   └── README.md
    └── paper-outline.md
```

`package-lock.json` must be generated by npm and committed with `package.json`. Never hand-write a fake lockfile. Do not commit `node_modules/`.

### `package.json`

Use ES modules with `"type": "module"`. Provide at least these scripts:

- `start`: `node src/server.js`
- `dev`: `node --watch src/server.js`
- `test`: `node --test`
- `lint`: `eslint .`

Keep runtime dependencies and development dependencies correctly separated. The production Docker image should not install ESLint or other development-only packages.

### `eslint.config.js`

Use ESLint flat config based on:

- `@eslint/js` recommended rules.
- Node globals from `globals.node`.
- ES module source type and a current ECMAScript version.

Avoid unnecessary custom rules. Fix actual lint failures rather than disabling rules merely to make CI green.

### `test/app.test.js`

Use only Node's built-in test tooling. At minimum test:

1. `add(2, 3)` returns `5`.
2. `GET /health` returns HTTP `200`, `status: "ok"`, and a version value.
3. `GET /api/add` returns the correct sum for valid numbers.
4. `GET /api/add` rejects invalid input with HTTP `400`.
5. Missing or blank query parameters are rejected.

Start the test server on port `0` (an available ephemeral port), wait for the `listening` event, and close it after the tests. Tests must not depend on a separately running development server or a hard-coded port 3000. Make tests deterministic and ensure the server is closed even if a test fails.

## 6. Docker requirements

### Dockerfile

- Use a Node 24 Alpine base image, consistent with the lab's Node 24 baseline.
- Set an application working directory such as `/app`.
- Copy `package.json` and `package-lock.json` first.
- Install production dependencies with `npm ci --omit=dev`.
- Copy only the application source needed at runtime.
- Accept an `APP_VERSION` build argument and expose it as an environment variable.
- Set production environment defaults and `PORT=3000`.
- Expose container port `3000`.
- Run as the non-root `node` user.
- Add a Docker health check that requests `http://localhost:3000/health`.
- Start the app with `node src/server.js`.

### `compose.yaml`

- Define one service named `web`.
- Build from the repository root.
- Pass `${APP_VERSION:-dev}` as the `APP_VERSION` build argument.
- Tag the image as `itsd85-app:${APP_VERSION:-dev}` so prior commit versions can be retained for rollback.
- Use the container name `itsd85-app`.
- Map host port `8080` to container port `3000`.
- Use `restart: unless-stopped`.
- Do not put credentials or private values in the compose file.

### Ignore files

`.gitignore` must exclude at least `node_modules/`, `.env`, `.env.*` (while allowing a harmless `.env.example` if one is added), coverage output, logs, and OS/editor clutter as appropriate.

`.dockerignore` must exclude at least `node_modules/`, `.git/`, `.env` files, documentation/evidence not required in the image, and other non-runtime files. Do not exclude the package lock, package manifest, or `src/`.

## 7. GitHub Actions workflow requirements

Create `.github/workflows/ci-cd.yml` with two jobs.

### Workflow triggers

- `push` to `main`.
- `pull_request` targeting `main`.
- `workflow_dispatch` for a manual workflow run.

### Job 1: `test`

- Run on `ubuntu-latest` (GitHub-hosted runner).
- Check out the repository.
- Set up Node.js 24 and enable npm caching.
- Run `npm ci` using the committed lockfile.
- Run `npm run lint`.
- Run `npm test`.
- Give the job and steps clear names.
- Set least-privilege workflow/job permissions, normally `contents: read`.
- Add a sensible timeout.

### Job 2: `deploy`

- Depend on the test job using `needs: test`.
- Run only when the event is a push to the `main` branch:

```yaml
if: github.event_name == 'push' && github.ref == 'refs/heads/main'
```

- Run on the deployment server's self-hosted runner with matching labels, for example:

```yaml
runs-on: [self-hosted, linux, deploy]
```

- Use a concurrency group such as `production` and do not cancel an active deployment in progress.
- Set `APP_VERSION` to `${{ github.sha }}` so the deployed version identifies the exact commit.
- Check out the repository on the self-hosted runner.
- Rebuild and restart the app using Docker Compose, retaining the commit-SHA image tag. The expected command is equivalent to:

```bash
docker compose -p itsd85 up -d --build --remove-orphans
```

- Add a health-check step that polls `http://localhost:8080/health` for a bounded period (the handout uses up to 15 attempts with a 2-second delay). The job must fail unless the returned version includes/matches the current `APP_VERSION` commit SHA. Print useful diagnostics and recent Compose logs when it fails.
- Add an always-run cleanup step equivalent to `docker image prune -f`. Do not delete images tagged with commit IDs because they are needed for rollback.
- Never allow pull requests to deploy to the self-hosted runner.

The `test` job must remain on GitHub-hosted infrastructure. Do not move pull-request tests to the self-hosted runner.

## 8. GitHub and repository security

Document and remind the student to configure the following manually in GitHub:

1. In **Settings → Actions → General**, require approval for workflows from external contributors/forks, as described in the handout. Use the strongest approval option available for the repository.
2. Restrict the self-hosted runner to this repository or a narrowly scoped runner group. Do not make it available to unrelated repositories.
3. Do not use `pull_request_target` to execute untrusted pull-request code.
4. Keep the deployment runner away from untrusted pull-request jobs. The deploy job must have the event/ref condition and the `needs: test` dependency.
5. Create an active `protect-main` branch ruleset targeting the default branch:
   - Require a pull request before merging (0 approvals for solo work or 1 for a pair, as appropriate).
   - Require the `test` status check to pass.
   - Block force pushes.
6. Never commit `.env`, runner registration tokens, access tokens, private SSH keys, or other credentials. If a secret was ever committed, remove it from the repository and rotate it; deleting the visible file alone does not invalidate the exposed secret.
7. Keep GitHub Actions history because it is part of the grading evidence.

A public repository plus a self-hosted runner requires special care: a malicious pull request can attempt to change workflow definitions. Do not assume the deploy job's YAML condition alone is a complete security boundary. Keep external-contributor approval enabled, scope runner access narrowly, and do not approve or execute untrusted workflow changes on the deployment runner.

## 9. Deployment server setup runbook

Codex can prepare documentation and scripts, but the student must provision and authorize the server and register the runner using their own GitHub account. Do not invent a runner token or claim that the runner is registered.

Document these lab settings:

### Virtual machine

- VirtualBox VM named `itsd85-server`.
- Ubuntu Server 24.04 LTS or newer LTS.
- 2 virtual CPUs, 2–4 GB RAM, and approximately 25 GB disk.
- Network adapter: NAT.
- Port forwarding:
  - TCP host port `2222` → guest port `22` for SSH.
  - TCP host port `8080` → guest port `8080` for the deployed API.
- Install OpenSSH server.
- Suggested server account: `deploy`, using a strong unique password.

The expected SSH command from the host is:

```bash
ssh -p 2222 deploy@localhost
```

### Docker on Ubuntu

Document and verify the equivalent of:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y docker.io docker-compose-v2 git curl
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"
```

The user must log out and back in for the Docker group membership to apply. Verify with:

```bash
docker run --rm hello-world
docker compose version
```

Use official/current Ubuntu and Docker documentation when the student needs to confirm installation details. Do not run privileged system commands unless the user has explicitly asked Codex to administer that server and the execution environment is actually connected to it.

### Manual deployment dry run

Before configuring automatic deployment, the handout asks the student to manually clone, build, and verify the project once:

```bash
git clone https://github.com/<your-username>/itsd85-cicd-lab.git
cd itsd85-cicd-lab
APP_VERSION=manual docker compose -p itsd85 up -d --build
curl http://localhost:8080/health
docker compose -p itsd85 down
```

Expected health response has `status: "ok"` and `version: "manual"`. Update placeholders only after the real repository URL is known. Document that the manual container must be stopped before the automated deploy starts, otherwise host port 8080 may already be occupied.

### Self-hosted runner

- In GitHub, open **Settings → Actions → Runners → New self-hosted runner**.
- Select Linux and the correct architecture (`x64`, or `ARM64` for an ARM device).
- Use the exact current download/configuration commands and temporary registration token generated by GitHub. The token expires; never hard-code it in this repository or a script.
- Configure the runner with a clear name such as `itsd85-server` and custom label `deploy`.
- Install and start it as a service under the `deploy` account, which must have Docker access.
- Verify that GitHub shows the runner as **Idle** with `self-hosted`, `Linux`, the architecture label, and `deploy`.
- Verify the service remains active after a VM reboot.

The runner connects outbound to GitHub, so a VM behind NAT can receive jobs without a public IP or inbound router port forwarding for GitHub. Only SSH and the host's local browser access need the specified VirtualBox forwarding rules.

## 10. End-to-end verification required by the handout

Prepare a runbook and results table for all three demonstrations. These must be performed against the real GitHub repository and deployment server; do not mark them complete until there is evidence.

### Test A — a good change deploys automatically

1. Pull the current `main` branch.
2. Create `feature/greeting`.
3. Change the homepage heading to include the student's actual name (ask for it or leave a placeholder; do not guess).
4. Run `npm test` and `npm run lint` locally.
5. Push the branch and open a pull request.
6. Confirm the `test` job runs and the `deploy` job is skipped for the pull request.
7. Merge the pull request through GitHub.
8. Confirm the push to `main` starts both jobs, the test succeeds, and the deploy succeeds.
9. Open `http://localhost:8080` and `/health`; confirm the heading and commit SHA match GitHub.
10. Record the actual merge-to-live time shown by the Actions job duration.

### Test B — a broken change is blocked

1. Create a separate branch such as `bug/broken-add` from the current `main`.
2. Temporarily change the addition implementation from `a + b` to `a - b` so the addition test fails.
3. Push the branch and open a pull request.
4. Confirm the test job fails and the required `test` status check blocks merging.
5. Confirm no deployment job ran and the live server still reports the version from Test A.
6. Close the pull request without merging. Do not leave the intentional bug on `main`.

### Test C — rollback a bad release

Use a deliberately bad homepage label or similar change that still passes automated tests. Let it deploy to `main` through the normal reviewed pull-request process. Then demonstrate one or both rollback methods:

**Method 1 — recommended, through Git and CI/CD**

- Create a rollback/revert branch from the current main branch.
- Revert the bad commit (handle a merge commit correctly; use the appropriate mainline parent when needed).
- Open a pull request, wait for the `test` job to pass, merge it, and confirm the corrected version is deployed automatically.
- Record the new commit SHA and the measured restore time.

**Method 2 — emergency rollback using a previously built image**

- List retained images with `docker image ls itsd85-app`.
- Select a real previous commit tag that is still available locally.
- From the directory containing the correct `compose.yaml`, run an equivalent of:

```bash
APP_VERSION=<previous-commit-id> docker compose -p itsd85 up -d --no-build
curl http://localhost:8080/health
```

- Verify the health endpoint reports that previous commit ID.
- Still revert the bad commit in Git afterward, otherwise a future deployment can reintroduce the bad code.

Never insert a fabricated SHA into the rollback instructions. The previous image must actually exist on the deployment server.

### Results table

Create `docs/results-template.md` with a table containing:

- Test name (A good change, B broken change, C Method 1 rollback, C Method 2 rollback if performed).
- Expected result.
- Actual result.
- Push-to-live time (minutes:seconds) where applicable.
- Rollback/restore time where applicable.
- Screenshot/evidence filename.
- Notes.

Use `TODO`/`Not yet run` until the student records real measurements. The paper evaluation also requires **at least five measured successful deployments** so the student can report the sample size, mean, and range. Provide a place to record each deployment; do not extrapolate from one run.

## 11. README and supporting repository documentation

Create a useful root `README.md` with these headings from the handout:

```markdown
# ITSD 85 Lab <no>: Automated CI/CD Pipeline

Student(s): <full names>  
Section: <section>  
Instructor: <name>

## What this project does
## Pipeline diagram
## How to run locally
## How the deployment works
## Results
## Screenshots
## Paper
```

- Use placeholders for unknown student, lab, and instructor details.
- Explain the `test` job → self-hosted `deploy` job flow.
- Include local install, lint, test, and run commands.
- Explain that pull requests are tested but do not deploy.
- Explain the `/health` commit-version check and rollback options.
- Link to `docs/pipeline.png` when it exists; otherwise link to the Mermaid source `docs/pipeline.mmd` and clearly state that the PNG still needs to be exported.
- Link to real evidence and `docs/paper.pdf` only after those files exist. Do not create fake screenshot placeholders that look like actual evidence.

Create `docs/pipeline.mmd` containing a readable Mermaid flowchart for the architecture and the test quality gate. If the current environment can export Mermaid to a PNG reliably, also produce `docs/pipeline.png`; otherwise leave clear instructions for exporting it with a free tool such as diagrams.net or Mermaid CLI.

Create `docs/screenshots/README.md` listing the required evidence:

- Checkpoint 1: Node/npm/Git versions and successful GitHub SSH authentication.
- Checkpoint 2: three or more passing tests, lint success, and local app showing version `dev`.
- Checkpoint 3: GitHub repository file list with no `node_modules/` or secrets.
- Checkpoint 4: green GitHub-hosted `test` job with steps visible.
- Checkpoint 5: Docker `hello-world` and manual deployment showing version `manual`.
- Checkpoint 6: self-hosted runner Idle, green `test → deploy` run, and deployed commit SHA matching GitHub.
- Test A: successful PR merge and automatic deployment.
- Test B: failed test and blocked merge, with the server unchanged.
- Test C: rollback evidence and measured restore time.

Use the handout's suggested clear filenames when appropriate, for example `cp1-versions.png` and `cp6-deploy-green.png`. The student must capture actual screenshots; Codex must not fabricate them.

## 12. Publication-ready lab paper requirements

Prepare `docs/paper-outline.md` and, only when actual measurements and verified references are available, help draft the paper. The assignment requires a **4–6 page IEEE conference-format paper** (appendix does not count), using the IEEE conference template, two columns, A4 or US Letter, Times New Roman 10 pt/template defaults, and a final PDF with embedded fonts.

Paper requirements:

- Specific research-style title. The handout suggests a title similar to “A Zero-Cost CI/CD Pipeline for Student Web Projects Using GitHub Actions and a Self-Hosted Runner”.
- Abstract of 150–250 words containing the problem, aim, method, at least one measured result, and conclusion.
- 4–6 index terms.
- At least 10 real, verifiable references in IEEE numbered style; at least 5 must have been published within the five years before the paper's submission date.
- Use Zotero with IEEE style if a reference manager is available.
- Required sections:
  1. Introduction — manual deployment problem, student cost constraints, research questions, and contributions.
  2. Related Work — synthesize and compare 5–8 relevant sources on CI/CD, DevOps metrics, containerization, and DevOps education.
  3. System Design — local development → GitHub → test job → self-hosted runner → Docker architecture; explain free tool choices; include Figure 1 and Table I.
  4. Implementation — workflow jobs, `needs: test` quality gate, health check, branch ruleset, and rollback; include a short workflow listing of no more than 20 lines.
  5. Evaluation — Test A/B/C procedure and actual outcomes; at least five measured successful deploys with mean and range; number of bad changes blocked; rollback time; include Table II and a bar or line chart.
  6. Discussion — results, limitations (for example, VM availability, one server, public-repository/self-hosted-runner risks), and threats to validity (small sample, one application).
  7. Conclusion and Future Work — answer each research question with evidence; possible future work includes staging, Forgejo, or notifications.
  8. Acknowledgment — acknowledge the school/instructor as appropriate and disclose any AI tool use accurately.
  9. References — IEEE style; every listed reference must be cited in the paper and every in-text citation must have a matching reference.
  10. Appendix — Checkpoint screenshots 1–6, Test A/B/C results, guide-question answers, repository link, and release link.

Suggested research questions from the handout:

- RQ1: Can a fully free toolchain automatically test and deploy a web application from a student laptop to a server?
- RQ2: How long does a change take from merge to live (lead time), and how long does a rollback take (time to restore)?
- RQ3: Does the quality gate stop failing changes from reaching the server (change failure rate)?

Writing rules:

- Use third person and past tense to describe completed work.
- Number and caption every figure and table, and refer to it in the text before it appears.
- Report numbers with units and sample size (for example, `mean lead time ...; n = ...`) using actual measured values only.
- Paraphrase and cite sources. Do not copy the lab handout as the paper.
- Keep ordinary checkpoint screenshots in the appendix, not the main body, except for the architecture and evaluation figures.
- Do not invent citations, DOIs, authors, publication years, results, or measured values. Verify every reference using a credible source. If research access is unavailable, leave a clearly marked source-research TODO rather than inventing references.
- Do not claim the paper is publication-ready until formatting, references, measurements, and page count are verified.

The handout allows free tools such as Overleaf or LibreOffice/Word with the IEEE template, Zotero, diagrams.net, and LanguageTool. Do not claim the final PDF has embedded fonts unless verified.

## 13. Guide questions to prepare for the appendix

Create a section in `docs/paper-outline.md` or a separate `docs/guide-questions.md` for the student to answer in their own words:

1. What is the difference between Continuous Integration, Continuous Delivery, and Continuous Deployment? Which one was built in this lab?
2. Why does the deploy job use `needs: test`? What would happen without it?
3. The server has no public IP address. How was GitHub still able to deploy to it?
4. Why does the workflow use `npm ci` instead of `npm install`?
5. Why is the commit ID used as the application version? Give two benefits.
6. Compare rollback Method 1 and Method 2. When would each be chosen?
7. What are the security risks of a self-hosted runner on a public repository, and what was done to reduce them?
8. Name one paid CI/CD or hosting product and explain which free tool in this lab replaced it.

Draft explanations may be provided as study notes, but clearly label them as drafts for the student to review and rewrite in their own words. Do not claim the student personally performed a step unless supported by evidence.

## 14. Troubleshooting documentation

Include a concise troubleshooting section in the README or a linked runbook for these cases from the handout:

| Symptom | Likely cause | Check/fix |
|---|---|---|
| `Permission denied (publickey)` on push | SSH key missing from GitHub or wrong remote | Confirm the public key is registered and `git remote -v` uses the SSH URL. |
| `npm ci` fails in CI | Lockfile missing or out of sync | Run `npm install` locally after intentional dependency changes, commit the updated lockfile, and push. |
| ESLint reports an unused variable | Unused or incomplete code | Fix the code and rerun `npm run lint`. |
| Deploy waits for a runner | VM/runner offline or labels mismatch | Start the VM, inspect the runner service, and confirm the `deploy` label. |
| Docker socket permission denied | Runner account lacks Docker group access | Check group membership and restart the runner service after correcting it. |
| Port 8080 already allocated | Manual container or another app is still running | Inspect `docker ps`; stop only the confirmed conflicting container. |
| Health check times out | App crash, stale version, or container issue | Inspect Compose logs, container health, port mapping, and `APP_VERSION`. |
| Browser cannot open `localhost:8080` but server curl works | VirtualBox web forwarding missing | Verify host port 8080 → guest port 8080. |
| Runner registration token invalid | Temporary token expired | Generate a fresh token from GitHub's New self-hosted runner page. |
| Server disk fills after deployments | Old tagged images accumulate | Inspect `docker image ls itsd85-app`; remove only images confirmed safe to delete. |

Do not use destructive cleanup commands without confirming the target. In particular, do not delete the currently deployed image or the last known-good rollback image.

## 15. Final repository and submission checklist

Prepare documentation for these final hand-in steps, but do not perform them without authorization:

1. Rename the repository using the instructor's naming convention once the lab number and student surname(s) are confirmed.
2. Ensure the README contains all required headings and real student/instructor information.
3. Ensure `docs/` contains the pipeline diagram, actual checkpoint screenshots, final paper PDF, and results.
4. Verify no secrets, `.env`, runner tokens, private keys, or `node_modules/` are committed.
5. Preserve the Actions runs needed to prove one green test→deploy run, one red failing-test run, and the rollback run.
6. After all work is final, tag the graded version:

```bash
git switch main
git pull
git tag -a v1.0 -m "ITSD 85 Lab final submission"
git push origin v1.0
```

7. Create a GitHub Release from tag `v1.0`, title it `Final submission`, attach the real `paper.pdf`, and publish it.
8. If private, add the instructor as a collaborator using the actual instructor GitHub username.
9. On Google Classroom, attach the repository link, `v1.0` release link, and the correctly named paper PDF. Add the optional screen recording only if it exists and access is configured correctly. Include the latest real commit ID on `main` and any unfinished item in the private comment. Confirm the submission status changes to **Turned in**.

The handout's paper filename format is:

```text
ITSD85_Lab<no>_<Section>_<Surname>_Paper.pdf
```

Do not invent missing values in the filename.

## 16. Acceptance criteria

The local implementation is ready for the student to configure infrastructure when all of the following are true:

- [ ] The project uses Node.js 24 and npm with an accurate committed lockfile.
- [ ] `npm ci` succeeds from a clean install.
- [ ] `npm run lint` succeeds without suppressing meaningful errors.
- [ ] `npm test` succeeds and covers health, addition, valid input, and invalid/missing input.
- [ ] The server runs locally and `/`, `/health`, and `/api/add` behave as documented.
- [ ] `/health` returns the configured application version.
- [ ] Docker builds successfully and runs as a non-root user.
- [ ] Docker health check works.
- [ ] `docker compose -p itsd85 up -d --build` runs the app on host port 8080 and the health endpoint returns the expected version.
- [ ] The CI workflow runs lint and tests on pushes and pull requests using GitHub-hosted runners.
- [ ] The deploy workflow is correctly gated by `needs: test` and a push to `main`, and targets only the intended self-hosted runner labels.
- [ ] The deploy health check verifies the exact commit SHA and fails honestly if the new version is not live.
- [ ] Documentation explains runner setup, security, branch protection, Test A/B/C, and rollback.
- [ ] README and docs templates exist without pretending missing evidence is complete.
- [ ] No secrets, tokens, private keys, `.env` files, or `node_modules/` are tracked.

The infrastructure and assignment are fully complete only after the student also verifies the real GitHub runner, branch ruleset, successful deployment, failing-test gate, rollback, screenshots, five or more measured deployments, paper, release, and Classroom turn-in.

## 17. How to work in this repository now

Start by inspecting the workspace and reporting a short plan based on what is already present. Then implement the missing local project files and configuration. Run the tests and lint. Build and smoke-test the Docker image only if Docker is available; do not pretend success if it is not. Validate the workflow YAML if a suitable local validator is installed, but do not add a large dependency just for YAML validation.

When finished, provide a concise report with:

1. Files created or updated.
2. Commands actually run and their real results.
3. Any test, lint, or Docker failures and what remains to fix.
4. Exact manual steps still required for GitHub, the Ubuntu VM, runner registration, branch rules, screenshots, measurements, paper, release, and Classroom submission.
5. A clear statement of whether this is **local implementation complete**, **CI configured**, **deployment verified**, or **full assignment complete**. Use only the status supported by actual evidence.
