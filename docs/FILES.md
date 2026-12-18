# FirstLight file guide

[Back to the project](../README.md) · [Architecture](ARCHITECTURE.md) · [Verification status](SUBMISSION.md)

To follow one failure, start with the [booking service](../sample/booking.ts). Read the [tests that share it](../tests/fixtures/order.spec.ts) and the [five experiments](../src/investigate.ts). Then follow the [saved results](../src/snapshots.ts) into the [viewer](../web/report.js).

## Start here

| File | Responsibility |
| --- | --- |
| [`README.md`](../README.md) | What fails, how to run the example, report controls, commands, configuration and limits. |
| [`LICENSE`](../LICENSE) | MIT terms for the project. The embedded fonts have separate licenses. |
| [`ROADMAP.md`](../ROADMAP.md) | Delivery milestones and the evidence needed to close each one. |
| [`CHANGELOG.md`](../CHANGELOG.md) | Changes by development milestone. |
| [`sample/booking.ts`](../sample/booking.ts) | Holds time-limited seat reservations. Sharing this service between tests causes the example failure. |
| [`tests/fixtures/order.spec.ts`](../tests/fixtures/order.spec.ts) | Known failure used to check that detection still works. |
| [`tests/fixtures/candidate.spec.ts`](../tests/fixtures/candidate.spec.ts) | Separate copy that the repair worker may change in its own worktree. |

## Investigate a failure

| File | Responsibility |
| --- | --- |
| [`src/run.ts`](../src/run.ts) | Run one demo, take the writer lock and check the saved run identity before resuming. |
| [`src/workflow.ts`](../src/workflow.ts) | Build the Omega graph, register agents and the trial tool, and save workflow checkpoints. |
| [`src/budget.ts`](../src/budget.ts) | Count model requests and restrict the Omega provider to local inference. |
| [`src/history.ts`](../src/history.ts) | Store and retrieve recent case signatures for the same fixture. |
| [`src/ledger.ts`](../src/ledger.ts) | Store work in SQLite and look up completed operations by key. Verify record hashes when reading. |
| [`src/investigate.ts`](../src/investigate.ts) | Compare the first run, reverse order, repeat, single check and two-test case. |
| [`src/trial.ts`](../src/trial.ts) | Launch Vitest in a child process and record the command, observed results and file identity. |
| [`src/reporter.ts`](../src/reporter.ts) | Capture actual test order, name, state, assertion and duration from Vitest. |
| [`src/tools.ts`](../src/tools.ts) | Locate npm and GitHub CLI and construct the tool search path. |

## Schedule work and verify records

| File | Responsibility |
| --- | --- |
| [`src/input.ts`](../src/input.ts) | Parse shift commands and validate the run identifier, duration and environment. |
| [`src/shift.ts`](../src/shift.ts) | Start or reopen a timed investigation under a writer lock. Export the report on completion. |
| [`src/epochs.ts`](../src/epochs.ts) | Ask Omega when the next interval is due and try a pair of new seeds for each scheduled batch. |
| [`src/journal.ts`](../src/journal.ts) | Record ordered UTC events with elapsed time and export the shift log. |
| [`src/continuity.ts`](../src/continuity.ts) | Check night-run duration, gaps, attempts, scheduled pairs and matching trial records. |
| [`src/evidence.ts`](../src/evidence.ts) | Compare saved events and report output with the ledger. Distinguish rehearsals from qualification. |
| [`src/doctor.ts`](../src/doctor.ts) | Probe local dependencies, configuration and service access. |
| [`src/night.ts`](../src/night.ts) | Enforce the extra checks for an explicitly authorized 390-minute run. |
| [`src/maincheck.ts`](../src/maincheck.ts) | Require a successful verification workflow on the frozen main revision. |

## Review a proposed fix

| File | Responsibility |
| --- | --- |
| [`src/rehearse.ts`](../src/rehearse.ts) | Start a supervised candidate investigation with a separate checkout. |
| [`src/repair.ts`](../src/repair.ts) | Coordinate the worker attempt, saved result and independent checks. |
| [`src/worker.ts`](../src/worker.ts) | Invoke the local Tirion CLI in the designated worktree with scoped tools and a request limit. |
| [`src/guard.ts`](../src/guard.ts) | Check repository and worktree identity, permitted path and patch contents. |
| [`src/admit.ts`](../src/admit.ts) | Compare the changed test file with the allowed setup reset using the TypeScript scanner. |
| [`src/verify.ts`](../src/verify.ts) | Check test identity and outcomes over five repeats and 20 fresh seeds, then run project checks. |

## Read GitHub and handle a draft

| File | Responsibility |
| --- | --- |
| [`src/review.ts`](../src/review.ts) | Inspect a published development pull request from its exact head revision. |
| [`src/observe.ts`](../src/observe.ts) | Collect GitHub pull request, workflow and job observations. |
| [`src/gate.ts`](../src/gate.ts) | Compare the observed revisions, workflow, job and required step outcomes with policy. |
| [`src/watch.ts`](../src/watch.ts) | Record a read-only pull request check during a scheduled run. |
| [`src/bind.ts`](../src/bind.ts) | Match a proposed commit and its parent to the accepted local repair and candidate file. |
| [`src/draft.ts`](../src/draft.ts) | Validate the expected source, destination and identity of a draft pull request. |
| [`src/reconcile.ts`](../src/reconcile.ts) | Check for an existing draft before creation and recover a receipt after interruption. |
| [`src/connect.ts`](../src/connect.ts) | Look up matching requests and verify the remote branch tips. |
| [`src/remote.ts`](../src/remote.ts) | Restrict GitHub API requests to this repository and require explicit enablement for creation. |
| [`src/publish.ts`](../src/publish.ts) | Run the separate candidate lookup or authorized draft creation command. |

## Display the evidence

| File | Responsibility |
| --- | --- |
| [`src/activity.ts`](../src/activity.ts) | Read incomplete investigations and saved scheduler activity for the progress display. |
| [`src/snapshots.ts`](../src/snapshots.ts) | Open saved investigations read-only and associate verification with the correct patch and revision. |
| [`src/render.ts`](../src/render.ts) | Embed the viewer, fonts, styles and safely serialized recordings into a standalone HTML page. |
| [`src/server.ts`](../src/server.ts) | Serve the loopback viewer and activity data or export one HTML and Markdown report. |
| [`web/index.html`](../web/index.html) | Page structure, illustration, labels, explanations and controls. |
| [`web/report.css`](../web/report.css) | Fonts, color, page layout, timeline and focus indicators. |
| [`web/polish.css`](../web/polish.css) | Replay controls, outcome colors, evidence panels and small-screen layout. |
| [`web/start.js`](../web/start.js) | Populate the selection menu, refresh local data and save all loaded reports to HTML. |
| [`web/report.js`](../web/report.js) | Summarize the selected finding, link to the original test and populate the repair metrics. |
| [`web/replay.js`](../web/replay.js) | Select an experiment and step, inspect the assertion and copy a reproduction command. |
| [`web/details.js`](../web/details.js) | Render the investigation timeline, review checks, trial details and event history. |
| [`web/activity.js`](../web/activity.js) | Refresh the local progress panel and show connection problems. |

## Check the behaviour

| File | Responsibility |
| --- | --- |
| [`tests/unit/activity.test.ts`](../tests/unit/activity.test.ts) | Empty activity when there is no checkpoint. |
| [`tests/unit/admit.test.ts`](../tests/unit/admit.test.ts) | Exact setup repair and rejection of changed assertions or skipped tests. |
| [`tests/unit/booking.test.ts`](../tests/unit/booking.test.ts) | Booking service behaviour with an isolated clock. |
| [`tests/unit/budget.test.ts`](../tests/unit/budget.test.ts) | Enforce the local model request limit. |
| [`tests/unit/connect.test.ts`](../tests/unit/connect.test.ts) | Exercise the GitHub adapter through simulated responses. |
| [`tests/unit/draft.test.ts`](../tests/unit/draft.test.ts) | Recover a draft number after a local simulation of a lost acknowledgement. |
| [`tests/unit/gate.test.ts`](../tests/unit/gate.test.ts) | Reject wrong revisions, failed steps and incomplete jobs. |
| [`tests/unit/history.test.ts`](../tests/unit/history.test.ts) | Scope and deduplicate remembered failures. |
| [`tests/unit/journal.test.ts`](../tests/unit/journal.test.ts) | Persist scheduler events and exercise the interval loop. |
| [`tests/unit/night.test.ts`](../tests/unit/night.test.ts) | Exercise night-run checks with test inputs. |
| [`tests/unit/recovery.test.ts`](../tests/unit/recovery.test.ts) | Terminate a child process and check reuse of saved work. |
| [`tests/unit/report.test.ts`](../tests/unit/report.test.ts) | Escape embedded input and include offline assets. |
| [`tests/unit/trial.test.ts`](../tests/unit/trial.test.ts) | Run test orders concurrently, exercise filters and reject invalid inputs. |
| [`tests/unit/watch.test.ts`](../tests/unit/watch.test.ts) | Check the read-only observer during a shift. |

## Build and configure

| File | Responsibility |
| --- | --- |
| [`package.json`](../package.json) | Node version, npm commands and direct dependencies. |
| [`package-lock.json`](../package-lock.json) | Exact npm dependency graph. Its digest is part of run identity. |
| [`tsconfig.json`](../tsconfig.json) | TypeScript compiler settings. |
| [`eslint.config.js`](../eslint.config.js) | Lint configuration for application and test code. |
| [`vitest.config.ts`](../vitest.config.ts) | Default test selection and coverage configuration. |
| [`trial.config.ts`](../trial.config.ts) | Separate Vitest settings for controlled trials and the order reporter. |
| [`local-ollama.toml`](../local-ollama.toml) | Local model configuration for the Tirion worker. |
| [`.env.example`](../.env.example) | Configuration reference with no usable credentials. See the README for which settings are active. |
| [`.gitignore`](../.gitignore) | Keep local state, credentials, generated output and dependencies outside version control. |
| [`sonar-project.properties`](../sonar-project.properties) | Sonar analysis scope and coverage paths. |
| [`.github/workflows/checks.yml`](../.github/workflows/checks.yml) | Hosted build, checks, coverage and scan that waits for the quality gate. |

## Read the evidence

| File | Responsibility |
| --- | --- |
| [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) | Runtime contracts, recovery, timed work and draft identity. |
| [`docs/BUILDER.md`](../docs/BUILDER.md) | Dated builder notes and evidence from real rehearsals. |
| [`docs/DECISIONS.md`](../docs/DECISIONS.md) | Design choices and constraints. |
| [`docs/DEMO.md`](../docs/DEMO.md) | Recording plan and a separate recovery demonstration. |
| [`docs/FILES.md`](../docs/FILES.md) | This index of the published repository. |
| [`docs/HACKATHON.md`](../docs/HACKATHON.md) | Official requirements, dates, scoring and source links. |
| [`docs/READINESS.md`](../docs/READINESS.md) | Release checks and authorization prerequisites. |
| [`docs/SUBMISSION.md`](../docs/SUBMISSION.md) | Evidence register, pending items and feedback notes. |
| [`docs/licenses/DM-Sans-OFL.txt`](../docs/licenses/DM-Sans-OFL.txt) | License for the heading font. |
| [`docs/licenses/Inter-OFL.txt`](../docs/licenses/Inter-OFL.txt) | License for the body font. |
| [`docs/morning-report.png`](../docs/morning-report.png) | Browser capture of the reviewed local example with technical details collapsed. |
| [`docs/omega-investigation.json`](../docs/omega-investigation.json) | Sanitized evidence of the Omega investigation. |
| [`docs/rehearsal.json`](../docs/rehearsal.json) | Observed local repair and timed-run measurements. |
| [`docs/tirion.jsonl`](../docs/tirion.jsonl) | Sanitized edit receipts. An edit and the enclosing session have separate outcomes. |

## What stays on your machine

- `node_modules/`, `dist/` and `coverage/` hold installed libraries, compiled code and coverage output.
- `.state/` holds private SQLite ledgers, locks, local recall data, keys and agent journals. Keep it intact to resume a run.
- `runs/<id>/` holds exported reports. Timed runs also produce `events.jsonl`. Inspect exports for private data before sharing.
- A repair worktree holds the proposed file change separately from the baseline. Keep it until the review is complete.
