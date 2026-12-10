# Screenshot checklist

Capture real evidence only. Never include passwords, tokens, private keys, or other secrets.

- Checkpoint 1: Node/npm/Git versions and successful GitHub SSH authentication (`cp1-versions.png`).
- Checkpoint 2: at least three passing tests, lint success, and local app showing `dev` (`cp2-local-checks.png`).
- Checkpoint 3: GitHub repository file list without `node_modules/` or secrets (`cp3-repository-files.png`).
- Checkpoint 4: green GitHub-hosted `test` job with steps visible (`cp4-test-green.png`).
- Checkpoint 5: Docker `hello-world` and manual deployment showing `version: manual` (`cp5-manual-deploy.png`).
- Checkpoint 6: self-hosted runner Idle, green `test → deploy` run, and deployed SHA matching GitHub (`cp6-deploy-green.png`).
- Test A: successful PR merge and automatic deployment (`test-a-success.png`).
- Test B: failed test, blocked merge, and unchanged server (`test-b-blocked.png`).
- Test C: rollback evidence and measured restore time (`test-c-rollback.png`).
