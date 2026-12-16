# FirstLight

Your overnight test reliability engineer.

A test passes alone. After a particular neighbour, it fails. FirstLight is being built to answer two questions in the morning. Which order triggered the failure? What evidence says the fix is safe to review?

**Project status** · The first slice records Vitest order and assertion evidence. The autonomous shift and qualifying run are pending.

## Reproduce the controlled case

Use Node 22.18 or newer and a Git checkout. Run these commands from the root.

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run coverage
```

The sample holds a seat for one minute. Its isolated unit tests pass. A separate controlled fixture deliberately shares a cache between tests. It is excluded from the default suite and exercised in child processes.

```sh
node node_modules/vitest/vitest.mjs run --config trial.config.ts tests/fixtures/order.spec.ts --sequence.shuffle.tests --sequence.seed=1 -t 'available seat'
node node_modules/vitest/vitest.mjs run --config trial.config.ts tests/fixtures/order.spec.ts --sequence.shuffle.tests --sequence.seed=1
node node_modules/vitest/vitest.mjs run --config trial.config.ts tests/fixtures/order.spec.ts --sequence.shuffle.tests --sequence.seed=3
```

The first command passes. The second intentionally exits 1 after the prior reservation of A causes the availability assertion to fail. The third passes in the reverse order. The reporter emits observed test positions. Filtered runs can leave gaps.

## Intended workflow

Scout selects a case. Investigator replays it in isolated Vitest processes. The repair coordinator delegates setup or teardown changes to Tirion. An independent verifier challenges the patch with the original order, unseen seeds and revision-specific checks. A local Morning Report will show the recording and gaps in evidence. A human decides whether to merge.

Use a trusted personal repository only. Running a test executes its code. The project targets Node 22.18 or newer, npm, Git, GitHub CLI, Omega and Tirion with SonarQube Cloud.

[Architecture](docs/ARCHITECTURE.md) · [Milestones](ROADMAP.md) · [Event requirements](docs/HACKATHON.md) · [Evidence checklist](docs/SUBMISSION.md)

## Attribution

Om Rohilla owns the project. Codex (OpenAI) coordinates research, design, implementation briefs, review, QA, documentation and GitHub operations. ChatGPT supplied the conversation interface. Tirion CLI using Qwen 3.5 9B via local Ollama wrote the TypeScript, configs and tests. See [builder evidence](docs/BUILDER.md).

[MIT](LICENSE)

## Connect SonarQube Cloud

Import this public repository via GitHub and use CI-based analysis. Disable automatic analysis to avoid duplicate scans. Keep the event gate unchanged. In GitHub Actions add repository variables `SONAR_PROJECT_KEY` and `SONAR_ORGANIZATION` using the actual Cloud keys. Configure `SONAR_TOKEN` as a repository secret with analysis permission. This workflow targets the default EU region. It intentionally fails closed without configuration. Do not expose secrets to forks.

In Tirion open `/config vortex`, sign in, select the same region, organization and project, then verify `tirion vortex status` from this checkout. Keep both Vortex results and the candidate Cloud analysis. See [setup references](docs/HACKATHON.md).
