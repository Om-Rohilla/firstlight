# FirstLight

Your overnight test reliability engineer.

A test passes alone. After a particular neighbour, it fails. FirstLight is being built to answer two questions in the morning. Which order triggered the failure? What evidence says the fix is safe to review?

**Project status** · Local Omega investigation, recovery and recorded playback are available for the booking sample. Patch approval and the qualifying run remain blocked. See the [evidence register](docs/SUBMISSION.md).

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

## Run the local investigation

Install [Ollama](https://ollama.com/) and start the local service. The demo uses the local Qwen model. Download it first if needed.

```sh
ollama pull qwen3.5:9b
npm run demo -- rehearsal-01
npm run test:recovery
```

Use a fresh ID for each independent run. Repeat the demo with the same ID in the same unchanged checkout to resume or reopen it. Run one coordinator at a time. Keep the Git checkout clean and avoid changing files between attempts. The fingerprint covers HEAD, lockfile and model, and cannot detect all uncommitted edits. The database and raw agent messages in `.state/` are private. The recovery test exercises SIGKILL without a model.

Omega runs four local agent steps and a deterministic tool in sequence. The tool uses two concurrent workers, a repeated order, an isolated control and a reduced pair. A confirmed finding describes the original failure only. The coordinator and verifier currently provide advice. Neither can approve changes.

## Rehearse the schedule

Start from a clean checkout on a dedicated development branch. Run the preflight and read each line. A missing Cloud account blocks approval. The rehearsal only needs local Git, Node, installed dependencies and the local Ollama model.

```sh
npm run doctor
npm run shift -- --id demo-01 --minutes 15
npm run resume -- --id demo-01
npm run report -- --id demo-01
npm run verify:evidence -- --id demo-01
```

Use a new ID for every independent rehearsal. Leave the revision and environment unchanged. The first command after doctor starts the investigation. The other commands reopen the same run, export the recording and compare it with the saved data. Allow time for the model to finish. A slow initial workflow can exceed a short requested duration. Each due interval can add another observed pair of seeds to the private log.

The event checker tests internal consistency. Someone with write access to the ledger can replace local data. The command cannot prove unattended operation, account ownership or a hosted gate.

### Qualification remains blocked

Do not start a qualifying run until external checks, recovery, power, budgets, owner approval and a frozen revision have been verified. The development CLI rejects long runs. These are the reserved command forms.

```sh
npm run shift -- --id night-01 --minutes 390
npm run report -- --id night-01
npm run verify:evidence -- --id night-01
```

## Read the Morning Report

Use the ID from the demo above.

```sh
npm run report -- --id rehearsal-01
npm run dev
```

Open [the local report](http://127.0.0.1:4317/). Select a saved investigation. Step through the **Original** order, then compare **Reverse**, **Isolated** and **Reduced**. The last view removes the unrelated seat. Expand **Reproduce locally** to inspect the exact command. Replay uses recorded results and never launches tests. Refresh to read new checkpoints.

The report command writes a single investigation to `runs/rehearsal-01/report.html` and `report.md`. The HTML embeds both fonts, the recording and the viewer so it can be opened offline. The browser export includes the loaded history. Review test names, paths, commands and assertion text before sharing any export.

## Intended workflow

Scout selects a case. Investigator replays it in isolated Vitest processes. The repair coordinator delegates setup or teardown changes to Tirion. An independent verifier challenges the patch with the original order, unseen seeds and revision-specific checks. A human decides whether to merge.

Use a trusted personal repository only. Running a test executes its code. The project targets Node 22.18 or newer, npm, Git, GitHub CLI, Omega and Tirion with SonarQube Cloud.

[Architecture](docs/ARCHITECTURE.md) · [Milestones](ROADMAP.md) · [Event requirements](docs/HACKATHON.md) · [Evidence checklist](docs/SUBMISSION.md)

## Attribution

Om Rohilla owns the project. Codex (OpenAI) coordinates research, design, implementation briefs, review, QA, documentation and GitHub operations. ChatGPT supplied the conversation interface. Tirion CLI using Qwen 3.5 9B via local Ollama wrote the application, configs and tests. See [builder evidence](docs/BUILDER.md).

The report embeds local Latin subsets of [DM Sans](docs/licenses/DM-Sans-OFL.txt) and [Inter](docs/licenses/Inter-OFL.txt), distributed through Fontsource under the SIL Open Font License.

[MIT](LICENSE)

## Connect SonarQube Cloud

Import this public repository via GitHub and use CI-based analysis. Disable automatic analysis to avoid duplicate scans. Keep the event gate unchanged. In GitHub Actions add repository variables `SONAR_PROJECT_KEY` and `SONAR_ORGANIZATION` using the actual Cloud keys. Configure `SONAR_TOKEN` as a repository secret with analysis permission. This workflow targets the default EU region. It intentionally fails closed without configuration. Do not expose secrets to forks.

In Tirion open `/config vortex`, sign in, select the same region, organization and project, then verify `tirion vortex status` from this checkout. Keep both Vortex results and the candidate Cloud analysis. See [setup references](docs/HACKATHON.md).
