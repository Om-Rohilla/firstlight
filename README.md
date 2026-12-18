# FirstLight

FirstLight finds tests that fail only when another test runs first. It compares recorded test orders, narrows the failure to the smallest observed pair and checks a proposed repair before human review.

In the booking sample, one test reserves seat A. A later test expects the seat to be free. The morning report shows the failure, the same check passing alone and the result after a local repair.

**Project status** · The supervised local repair passed five replays and 20 held-out seeds across all six orders of the booking sample. [See the recorded trials](docs/rehearsal.json). Patch approval and qualification remain blocked. The implementation is on the [draft feature branch](https://github.com/Om-Rohilla/firstlight/pull/1). See the [evidence register](docs/SUBMISSION.md).

## Reproduce the controlled case

Use macOS or Linux with Node 22.18 or newer. Install npm alongside the Node executable and Git at `/usr/bin/git`. Remote checks use GitHub CLI from `/usr/bin`, `/opt/homebrew/bin` or `/usr/local/bin`. The verifier resolves these executables independently of the caller's search path. To try the current implementation from a new directory, start with the feature branch.

```sh
git clone --branch feat/investigation https://github.com/Om-Rohilla/firstlight.git
cd firstlight
```

Run these commands from the root.

```sh
npm ci --ignore-scripts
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

Omega runs four local agent steps and a deterministic tool in sequence. The tool uses two concurrent workers, a repeated order, an isolated control and a reduced pair. A confirmed finding describes the original failure only. The coordinator and verifier provide advice during this recording. For a real candidate, use the separate repair rehearsal below. Local verification cannot approve changes.

New investigations can recall up to five prior failure signatures for the same fixture in this checkout. Omega keeps these in `.state/findings.json`. A signature includes the revision in its hash. Use a second ID to see the same case tested again. Reopening an existing ID keeps the input saved in its checkpoint.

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

### Watch an existing PR during a rehearsal

Start on the exact head of PR 1 with GitHub CLI authenticated for read access. Use a fresh ID. Keep the same PR number when resuming.

```sh
FIRSTLIGHT_PR=1 npm run shift -- --id pr-watch --minutes 15
FIRSTLIGHT_PR=1 npm run resume -- --id pr-watch
```

After the Omega investigation and each subsequent seed batch, the scheduler records a request and checks the published revision twice. A changed revision, inconsistent response or unavailable API blocks the check. The local experiments can still finish. Open **Trial history and agent log** for the UTC result and workflow URL when available. Leave `FIRSTLIGHT_PR` unset for a local-only rehearsal.

### Reproduce a lost draft receipt locally

Run `npm run test:recovery` on a system with SIGKILL support. Alongside the interrupted investigation, the draft test starts a child process with its own temporary ledger. The child records its intent, writes a local file to simulate the remote effect and terminates before recording a PR number. The restarted coordinator must refuse to retry creation while the effect is uncertain. The test then supplies one matching draft and checks that the recovered number is durable.

The [draft recovery contract](docs/ARCHITECTURE.md#recovering-a-draft-number) uses a local test double. This command cannot publish an actual patch. The existing development PR and the hosted gate require separate checks.

### Look up an authorized candidate

Keep publication off during local rehearsals. The separate draft command requires an owner-reviewed repair that has already been committed and pushed to `firstlight/<case-id>`. The base must still be the current main commit. The local checkout must contain the commit object and the original verification ledger. Use the full 40-character SHA and the original case ID.

```sh
node dist/publish.js "$CASE_ID" "$CANDIDATE_SHA"
```

This form only looks for an existing draft. It refuses an empty or ambiguous result. Creating a draft requires separate permission for that specific patch, the environment setting `PUBLISH_DRAFTS=true` and the additional flag `--create`. The command cannot push a branch, mark a draft ready or merge. If a write times out, inspect GitHub and the saved intent. Use the lookup command to recover a matching draft number. Keep the ledger intact.

### Qualification remains blocked

Keep qualification disabled until the [release checks](docs/READINESS.md) and host preparation are complete. Development runs must be shorter than six hours. The only longer duration supported is 390 minutes, with a separate authorization for the exact run and commit. Leave both approval variables unset during development. These command forms are reserved for an authorized attempt.

```sh
npm run shift -- --id night-01 --minutes 390
npm run report -- --id night-01
npm run verify:evidence -- --id night-01
```

Never resume an interrupted qualifying attempt. Preserve the failed record and use a new ID after review and authorization. Local consistency checks cannot establish that nobody intervened.

## Read the Morning Report

Use the ID from the demo above.

```sh
npm run report -- --id rehearsal-01
npm run dev
```

Open [the local report](http://127.0.0.1:4317/) and select a saved investigation. **Test replay** reads recorded results. Selecting a scenario or a test never runs a command.

| Scenario | What to look for |
| --- | --- |
| **Original** | Start at the failed availability check. Select the earlier booking to see what it did first. |
| **Reversed** | Run the availability check before the booking and compare the result. |
| **Isolated** | See how the availability check behaves on its own. |
| **Reduced** | Remove the unrelated seat and keep the two tests needed to show the failure. |
| **Patched** | Where a repair was verified locally, compare the same order after the change. |

Select a row or use **Previous** and **Next**. Expand **Reproduce locally** to inspect the command. Run it in the checkout corresponding to the recording. The patched comparison requires the repaired file. The source link opens the original file at the recorded revision.

**Review status** separates the evidence for the local repair from external checks. The counts describe original replays, previously unseen shuffle seeds and distinct test orders. Several seeds can produce the same order. A passing local comparison does not approve a patch.

The loopback page checks for unfinished Omega workflows every three seconds. **Checking test order** lists the run ID, next scheduled step, last checkpoint time, saved trial count and model request reservations. When a timed investigation finishes its graph, the panel shows the saved batch count, task and latest CI state until the shift ends. After twelve minutes without a scheduler event, inspect the coordinator. A saved checkpoint can outlive the process. The panel cannot determine whether a separate repair worker is running.

The report history refreshes every ten seconds. A case appears after it has both a finding and a checkpoint. If a refresh fails, the last recording stays visible. **Trial history and agent log** includes the scheduler's UTC events when available. Reordering history preserves the run selection. A change to the recording reopens the original order and selects the first failure, or the first test when every step passed.

The report command writes a single investigation to `runs/rehearsal-01/report.html` and `report.md`. The HTML embeds both fonts, the recording and the viewer so it can be opened offline. The browser export includes all loaded recordings and reopens on the selected run. It omits the temporary connection warning and live progress panel. Review test names, paths, commands and assertion text before sharing any export.

## Local repair contract

The baseline is a fixed failing detector fixture. Keep the candidate as a separate path under tests/fixtures so the full suite can continue checking that the detector identifies a known failure. Reproduce the candidate itself before patching. Run the application from a trusted, clean checkout. Use a new detached worktree for each case and keep every repository credential out of the worker environment. No publishing credentials, general-purpose command execution or automatic merge. The local rehearsal remains separate from Vortex and Cloud approval.

For this one fixture, permit only a beforeEach that restores the clock and constructs a fresh service. Require the same test names, assertion tokens, inventory and file paths. Keep a single writer. Persist an intent before invoking Tirion, then the session ID, status and a digest of the accepted change. Leave ambiguous outcomes blocked. Retain the worktree so the owner can inspect the result.

Use previously unseen seeds 900 through 919 and repeat the original seed five times. Require observed order equality on the five, with complete passing inventory on every trial. Record distinct permutations as a separate quantity. Run the full suite, type checking, lint and LCOV. Compare worktree contents again. An independent passing local challenge is insufficient for approval. Only fresh Vortex and SonarQube Cloud evidence on the exact revision can clear their respective gates.

### Rehearsal setup

Use an unused worktree path and a fresh case ID. The example is for a trusted personal checkout with a running local Ollama service. Resolve any tracked changes before you start. Check the path and revision in both checkouts. Never run this in a shared or untrusted project.

```sh
npm ci --ignore-scripts
npm run build
git worktree add --detach ../firstlight-case-01 HEAD
npm --prefix ../firstlight-case-01 ci --ignore-scripts
node dist/rehearse.js case-01 ../firstlight-case-01
git -C ../firstlight-case-01 diff -- tests/fixtures/candidate.spec.ts
npm run report -- --id case-01
```

Select `case-01` in the viewer. Compare **Original** and **Patched** at the last step of seed 1. Open **Verification details** to inspect the digest, actual trial counts and distinct orders. To repeat the patched command, run it inside the retained candidate worktree. The main checkout still contains the failing fixture.

The worker gets a separate home directory under ignored state and a local, unauthenticated model profile. The supervisor disables environment inheritance. Its local sandbox sets the working directory and timeout. Tirion is restricted to reading and applying patches in the worktree. These controls depend on trusted installed programs and are insufficient isolation for arbitrary third-party code. Keep access credentials outside the checkout.

Inspect the saved diff and results. Do not transfer a local rehearsal to main. If a worker may have written a change but completion was not recorded, investigate the worktree and session before any new attempt. An interruption after a confirmed worker result can be handled by reopening the same case and worktree on the same commit.

## Intended workflow

Scout selects a case. Investigator replays it in isolated Vitest processes. The repair coordinator delegates setup or teardown changes to Tirion. An independent verifier challenges the patch with the original order, unseen seeds and revision-specific checks. A human decides whether to merge.

Use a trusted personal repository only. Running a test executes its code. The project targets Node 22.18 or newer, npm, Git, GitHub CLI, Omega and Tirion with SonarQube Cloud.

[Architecture](docs/ARCHITECTURE.md) · [Milestones](ROADMAP.md) · [Event requirements](docs/HACKATHON.md) · [Evidence checklist](docs/SUBMISSION.md)

## Attribution

Om Rohilla owns the project. Codex (OpenAI) coordinates research, design, implementation briefs, review, QA, documentation and GitHub operations. ChatGPT supplied the conversation interface. Tirion CLI using Qwen 3.5 9B via local Ollama wrote the application, configs and tests. The existing Sourcery integration appended an automatic PR summary. See [builder evidence](docs/BUILDER.md).

The report embeds local Latin subsets of [DM Sans](docs/licenses/DM-Sans-OFL.txt) and [Inter](docs/licenses/Inter-OFL.txt), distributed through Fontsource under the SIL Open Font License.

[MIT](LICENSE)

## Connect SonarQube Cloud

FirstLight is bound to [SonarQube Cloud](https://sonarcloud.io/project/overview?id=Om-Rohilla_firstlight) in the EU region. Inspect the [PR analysis](https://sonarcloud.io/summary/new_code?id=Om-Rohilla_firstlight&pullRequest=1) separately from main. Automatic analysis supplies initial findings while hosted CI is unavailable. It does not upload local LCOV. Switch to CI-based analysis before enabling the Actions scan and verify the exact revision and coverage import before review.

Import this public repository via GitHub and use CI-based analysis. Disable automatic analysis to avoid duplicate scans. Keep the event gate unchanged. In GitHub Actions add repository variables `SONAR_PROJECT_KEY` and `SONAR_ORGANIZATION` using the actual Cloud keys. Configure `SONAR_TOKEN` as a repository secret with analysis permission. This workflow targets the default EU region. It intentionally fails closed without configuration. Do not expose secrets to forks.

[Night Shift allows teams to skip Vortex](https://t.me/WeMakeDevs/2893). The local demo and replay work without it. FirstLight's own repair approval and unattended preflight still require that check. Where the organization has access, use `/config vortex` in Tirion, select the same region, organization and project, then verify `tirion vortex status` from this checkout. Keep the candidate Cloud analysis separate. See [setup references](docs/HACKATHON.md).

### Inspect a current GitHub workflow

Check out the exact head of an open FirstLight pull request with the HTTPS origin above. Authenticate GitHub CLI for read access. For the development PR, run these commands.

```sh
npm run build
node dist/review.js 1
```

The command reads the PR and its checks twice. It exits nonzero for BLOCKED or PENDING. A failed or missing job, a skipped gate, changed references or a changed workflow all block the check. See [the policy](docs/ARCHITECTURE.md#observing-a-pull-request) for the requirements. If a check is still running, repeat the same command later. If no workflow step started, inspect the job annotation.

This is a CI result for a published revision. An unpublished worktree has no corresponding PR check. The observer never publishes a candidate, approves it or merges it. Vortex, independent testing, a fresh Cloud result and human review are separate requirements.

## Configuration reference

The [example](.env.example) lists the intended operating limits. The Node commands do not automatically load an environment file. Keep secrets out of the worktree, logs and terminal history.

| Key | How it is used |
| --- | --- |
| `REPO` | The integration target is fixed to `Om-Rohilla/firstlight`. |
| `BASE_BRANCH` | CI targets `main`. |
| `TARGET_GLOB` | Reserved for discovery. Current experiments use explicit paths under `tests/fixtures`. |
| `OMEGA_MODEL` | Local Ollama model for the workflow. Leave unset for `qwen3.5:9b`. Use the same model when resuming. |
| `FIRSTLIGHT_PR` | Optional positive integer. Read the matching FirstLight PR during each shift cycle. The saved run identity includes this value. |
| `SONAR_PROJECT_KEY` | GitHub Actions variable from the bound Cloud project. |
| `SONAR_ORGANIZATION` | GitHub Actions variable for the Cloud organization key. |
| `SONAR_TOKEN` | GitHub Actions secret available only in the scan step. |
| `TIRION_VORTEX_TOKEN` | Reserved. Use the interactive Tirion sign-in for Vortex. |
| `TIRION_VORTEX_CLOUD` | Reserved. Select the Cloud region in Tirion. |
| `TIRION_VORTEX_ORGANIZATION` | Reserved. Select the same organization as CI. |
| `TIRION_VORTEX_PROJECT` | Reserved. Select the same project as CI. |
| `RUN_MINUTES` | Supply the duration with `--minutes`. The environment value alone does not start a run. |
| `FIRSTLIGHT_APPROVED_RUN` | Owner authorization for a single ID and frozen SHA. Leave unset for development. |
| `FIRSTLIGHT_HOST_READY` | Manual acknowledgement of power, wake settings and preflight. Leave unset for development. |
| `POLL_MINUTES` | The development scheduler uses a fixed ten-minute cadence. |
| `MAX_WRITERS` | The demo, scheduler and repair commands share one writer lock per checkout. Reserve each run ID for one command. |
| `MAX_PATCH_ATTEMPTS` | The worker loop permits at most two attempts. An unresolved intent stops it earlier. |
| `MAX_MODEL_CALLS` | Each run has 24 request slots. Omega reserves one per request. A Tirion attempt reserves six up front. Failed requests and unused reservations still count. |
| `PUBLISH_DRAFTS` | Defaults to false. Only the separate draft command with explicit opt-in can create a draft. |
