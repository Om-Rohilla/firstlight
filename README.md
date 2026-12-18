# FirstLight

**FirstLight finds software tests that pass alone and fail when another test runs first.** It saves the order that caused the failure, cuts out unrelated steps and shows whether a proposed fix worked.

Imagine an app that sells tickets. One automated test reserves seat A. Another checks that a customer can book seat A on an empty seating chart. Both tests make sense. When they share a seating chart, the second test sees the first test's reservation.

| What runs | What happens | What it tells us |
| --- | --- | --- |
| Check seat A alone | Pass | The check works with a fresh chart. |
| Book A, book B, then check A | Fail | A previous test changed the result. |
| Book A, then check A | Fail | The booking for B is irrelevant. |
| Give each test a fresh chart and repeat the first failing order | Pass | Clearing the shared bookings between tests fixes this example. |

The booking service is supposed to remember reservations. **The fix belongs in the test setup.** FirstLight leaves the booking rule and assertions intact.

[Try it locally](#quick-start) · [Read the report](#read-the-morning-report) · [Architecture](#how-it-works) · [File guide](docs/FILES.md) · [Evidence](docs/SUBMISSION.md) · [License](LICENSE)

![FirstLight showing why a booking changes the next test and which checks still need review](docs/morning-report.png)

## Quick start

The implementation is on [the development branch](https://github.com/Om-Rohilla/firstlight/tree/feat/investigation) in [draft PR 1](https://github.com/Om-Rohilla/firstlight/pull/1). The default branch currently contains the initial project only.

Use macOS or Linux, Git, Node.js 22.18 or later and npm. Run only trusted code. This example runs real tests on your computer. For the four agents, install [Ollama](https://ollama.com/) and start it locally. There is no paid API key or cloud account needed for the local example.

```sh
git clone --branch feat/investigation https://github.com/Om-Rohilla/firstlight.git
cd firstlight
npm ci --ignore-scripts
ollama pull qwen3.5:9b
npm run demo -- rehearsal-01
npm run report -- --id rehearsal-01
npm run dev
```

Open [the local viewer](http://127.0.0.1:4317/) or open `runs/rehearsal-01/report.html` offline. Choose **Check alone**, then **Book first**. The same seat check changes from green to red. The model download is only needed once. Stop the viewer with Ctrl+C.

- **Just want to see the failure?** Skip Ollama and follow [the three test commands](#reproduce-the-controlled-case) after installing dependencies.
- **Want to see the fix?** The regular demo investigates. The [separate repair rehearsal](#rehearsal-setup) uses the Tirion CLI in a disposable checkout. The screenshot above shows that second workflow.
- **Resuming after a crash?** Keep the same folder, code version, model and identifier. Repeat the demo command. Use a new identifier to start a different investigation. See [recovery instructions](docs/DEMO.md).

## How it works

FirstLight targets a controlled booking example in this repository. It does not accept arbitrary uploads or scan every test in an external project. The user interface is a read-only viewer. Commands start the work.

```mermaid
flowchart TD
  A["Demo or timed shift"] --> B["Scout considers the saved case"]
  B --> C["Vitest runs different orders in child processes"]
  C --> D["Investigator explains the failure"]
  D --> E["Coordinator proposes a setup change"]
  E --> F["Verifier identifies missing checks"]
  C --> G[("SQLite trial results")]
  F --> G
  G --> H["Morning report and offline HTML"]
  I["Separate repair rehearsal"] --> J["Tirion edits a test copy"]
  J --> K["Check the diff and run 25 trials"]
  K --> G
  K --> L["External checks and human review"]
```

[Omega](src/workflow.ts) coordinates four AI roles using a local model. A separate [test runner](src/trial.ts) executes the code. Only measured results determine whether the failure repeats.

| Report step | Who does it | What gets passed on |
| --- | --- | --- |
| Find tests | Scout | A hypothesis about the supplied booking case, informed by previous findings |
| Try orders | Vitest tool | Test names, order, assertion, command and outcome for each experiment |
| Find cause | Investigator | An explanation based on the observed failures and passing comparison |
| Plan fix | Coordinator | A proposed change restricted to test setup |
| Review plan | Verifier | Missing checks and risks that still need attention |

Each investigation has an ID, such as `rehearsal-01`. The [ledger](src/ledger.ts) stores completed work and the [workflow](src/workflow.ts) saves checkpoints. After interruption the same run can reuse completed trials. A timed shift also records UTC events and tries new orders on a schedule. The [architecture guide](docs/ARCHITECTURE.md) covers model limits, crash recovery and remote checks.

### What has been demonstrated

- **VERIFIED** · The [local fix](docs/rehearsal.json) passed five repeats of the failing order and 20 fresh shuffles. Those trials covered all six ways to arrange three tests. [Recovery exercises](docs/BUILDER.md) include real process termination.
- **VERIFIED** · [SonarQube PR analysis](https://sonarcloud.io/dashboard?id=Om-Rohilla_firstlight&pullRequest=1) passed on `f3c864d`. That automatic scan did not import local coverage.
- **BLOCKED** · The local fix has no approval. The implementation is awaiting review. Hosted verification, a passing [main gate](https://sonarcloud.io/project/overview?id=Om-Rohilla_firstlight) and an authorized uninterrupted run are outstanding.
- **PENDING** · [Video and feedback](docs/SUBMISSION.md). A development rehearsal cannot supply the six-hour event log.

### Find your way around the code

| Location | Purpose |
| --- | --- |
| [sample](sample) and [fixtures](tests/fixtures) | Seat reservation rules and two deliberately order-sensitive test files |
| [src](src) | Agent workflow, trial runner, saved work, supervised repair, GitHub review and report server |
| [web](web) | Report text, replay controls, live progress, offline download, fonts and layout |
| [tests/unit](tests/unit) | Behaviour, integrity, recovery and review-policy tests |
| [Workflow](.github/workflows/checks.yml) and [Sonar settings](sonar-project.properties) | Hosted checks and the coverage input |
| [docs](docs) | Design, builder evidence, event requirements, release checks and demo plan |

The [complete file guide](docs/FILES.md) explains each source file, test, configuration and document. For common problems, see [troubleshooting](#troubleshooting).

## Read the Morning Report

If you closed the local server, reopen the report using the ID from the demo above.

```sh
npm run report -- --id rehearsal-01
npm run dev
```

Open [the local report](http://127.0.0.1:4317/) and select a saved investigation. The menu groups recorded investigations by purpose and UTC time. **Test order** is a basic investigation, **Timed run** follows a schedule, **GitHub check** also observes a pull request and **Fix review** includes a proposed change. Open **Technical details and activity log** to find the original ID and code version. **Compare the test results** reads recorded outcomes. Selecting a scenario or a test never runs a command.

| Scenario | What to look for |
| --- | --- |
| **Book first** | Start at the failed availability check. Select the earlier booking to see what it did first. |
| **Check first** | Run the availability check before the booking and compare the result. |
| **Check alone** | See how the availability check behaves on its own. |
| **Just the pair** | Remove the unrelated seat and keep the two tests needed to show the failure. |
| **After fix** | Where a repair was verified locally, compare the same order after the change. |

Select a row or use **Previous** and **Next**. Expand **Run this test on your computer** to inspect the command. Run it in the checkout corresponding to the recording. The patched comparison requires the repaired file. The source link opens the original file at the recorded revision.

**Can we use the fix?** separates the evidence for the local repair from external checks. The counts describe original replays, previously unseen shuffle seeds and distinct test orders. Several seeds can produce the same order. A passing local comparison does not approve a patch.

The loopback page checks for unfinished Omega workflows every three seconds. **Investigation progress** lists the run ID, next scheduled step, last checkpoint time, saved trial count and model request reservations. When a timed investigation finishes its graph, the panel shows the saved batch count, task and latest CI state until the shift ends. After twelve minutes without a scheduler event, inspect the coordinator. A saved checkpoint can outlive the process. The panel cannot determine whether a separate repair worker is running.

The report history refreshes every ten seconds. A case appears after it has both a finding and a checkpoint. If a refresh fails, the last recording stays visible. **Technical details and activity log** includes the scheduler's UTC events when available. Reordering history preserves the run selection. A change to the recording reopens the original order and selects the first failure, or the first test when every step passed.

The report command writes a single investigation to `runs/rehearsal-01/report.html` and `report.md`. The HTML embeds both fonts, the recording and the viewer so it can be opened offline. **Save all reports** downloads a single HTML file. It includes all loaded recordings and reopens on the selected run. It omits the temporary connection warning and live progress panel. Review test names, paths, commands and assertion text before sharing any export.


## Troubleshooting

| What you see | How to interpret it |
| --- | --- |
| No runs yet | Leave the server open and run `npm run demo -- morning-01` from a second terminal in the same folder. Wait for a finding and a saved checkpoint. |
| The model cannot connect | Start the local Ollama service on port 11434. Check `ollama list` for the configured model. |
| The second example exits with code 1 | Look for the failed availability assertion. This is the expected reproduction. A missing dependency or a crashed process is a different problem. |
| No **After fix** choice | The selected report has no saved trial for a proposed fix. Choose a completed fix review. |
| A report says **Blocked** even after local tests pass | Look under **See all checks for this report**. A local test result and a cloud review can refer to different code versions. |
| A command refuses an ID | Check the checkout and original command. IDs are scoped to a single workflow. Preserve saved work when investigating a mismatch. |
| No new activity | Check the terminal. A saved checkpoint proves a step was recorded, but the process could have stopped. |

## Night Shift submission guide

The [event checklist](https://www.wemakedevs.org/hackathons/nightshift) asks for a public repository with instructions, a SonarQube Cloud link with a passing main gate, an unattended log of at least six consecutive hours, a demo of up to three minutes and feedback on both tools. The local viewer can be shown in the video. A separate hosted site is not listed.

| Evidence | Where to look |
| --- | --- |
| How Tirion built the project and how edits were checked | [Builder record](docs/BUILDER.md) and [sanitized edit index](docs/tirion.jsonl) |
| How the agents collaborate and restart | [Architecture](docs/ARCHITECTURE.md) and [real recovery procedure](docs/DEMO.md) |
| What a development run proved | [Rehearsal measurements](docs/rehearsal.json) |
| Main gate and exact commit | [Cloud project](https://sonarcloud.io/project/overview?id=Om-Rohilla_firstlight) and [release checks](docs/READINESS.md) |
| Remaining requirements | [Evidence register](docs/SUBMISSION.md), [rules summary](docs/HACKATHON.md) and [roadmap](ROADMAP.md) |

Only publish reviewed, redacted evidence. Keep raw model messages, local databases, credentials, machine details and personal data out of Git.

## Reproduce the controlled case

Use macOS or Linux with Node 22.18 or newer. Install npm alongside the Node executable and Git at `/usr/bin/git`. Remote checks use GitHub CLI from `/usr/bin`, `/opt/homebrew/bin` or `/usr/local/bin`. The verifier resolves these executables independently of the caller's search path. To try the current implementation from a new directory, start with the feature branch.

```sh
git clone --branch feat/investigation https://github.com/Om-Rohilla/firstlight.git
cd firstlight
```

Run these commands from the root. This section works without a model.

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

After the Omega investigation and each subsequent seed batch, the scheduler records a request and checks the published revision twice. A changed revision, inconsistent response or unavailable API blocks the check. The local experiments can still finish. Open **Technical details and activity log** for the UTC result and workflow URL when available. Leave `FIRSTLIGHT_PR` unset for a local-only rehearsal.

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

Choose the latest **Fix review** and confirm `case-01` under technical details. Compare **Book first** and **After fix** at the last step of seed 1. Open **See all checks for this report** to inspect the digest, actual trial counts and distinct orders. To repeat the patched command, run it inside the retained candidate worktree. The main checkout still contains the failing fixture.

The worker gets a separate home directory under ignored state and a local, unauthenticated model profile. The supervisor disables environment inheritance. Its local sandbox sets the working directory and timeout. Tirion is restricted to reading and applying patches in the worktree. These controls depend on trusted installed programs and are insufficient isolation for arbitrary third-party code. Keep access credentials outside the checkout.

Inspect the saved diff and results. Do not transfer a local rehearsal to main. If a worker may have written a change but completion was not recorded, investigate the worktree and session before any new attempt. An interruption after a confirmed worker result can be handled by reopening the same case and worktree on the same commit.

## Attribution

Om Rohilla owns the project. Codex (OpenAI) coordinates research, design, implementation briefs, review, QA, documentation and GitHub operations. ChatGPT supplied the conversation interface. Tirion CLI using Qwen 3.5 9B via local Ollama wrote the application, configs and tests. The existing Sourcery integration appended an automatic PR summary. See [builder evidence](docs/BUILDER.md).

The report embeds local Latin subsets of [DM Sans](docs/licenses/DM-Sans-OFL.txt) and [Inter](docs/licenses/Inter-OFL.txt), distributed through Fontsource under the SIL Open Font License.

[MIT](LICENSE)

## Connect SonarQube Cloud

FirstLight is bound to [SonarQube Cloud](https://sonarcloud.io/project/overview?id=Om-Rohilla_firstlight) in the EU region. Inspect the [PR analysis](https://sonarcloud.io/summary/new_code?id=Om-Rohilla_firstlight&pullRequest=1) separately from main. Automatic analysis supplies initial findings while hosted CI is unavailable. It does not upload local LCOV. Switch to CI-based analysis before enabling the Actions scan and verify the exact revision and coverage import before review.

For a new installation, import this public repository via GitHub. When Actions can run the scanner, select CI-based analysis and disable automatic analysis to avoid duplicate scans. Keep the event gate unchanged. In GitHub Actions add repository variables `SONAR_PROJECT_KEY` and `SONAR_ORGANIZATION` using the actual Cloud keys. Configure `SONAR_TOKEN` as a repository secret with analysis permission. This workflow targets the default EU region. It intentionally fails closed without configuration. Do not expose secrets to forks.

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
