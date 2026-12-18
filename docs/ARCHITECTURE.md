# How FirstLight works

[Run the example](../README.md#quick-start) · [Find a file](FILES.md) · [Check the evidence](SUBMISSION.md)

A **run** is one investigation. A **trial** is one execution of the tests within that investigation. A **seed** is the number used to shuffle them. The reporter records the order that actually ran. Different numbers can lead to the same order.

## Decision flow

1. The [demo](../src/run.ts) selects a fixed test file. The [Omega graph](../src/workflow.ts) supplies the case ID, file and relevant previous findings to the Scout. Current scope is the booking example. Case discovery across arbitrary repositories and Cloud issue ranking are outside this implementation.
2. The [trial tool](../src/investigate.ts) runs the original and reverse orders concurrently. It repeats the original, checks availability alone and tries just the booking and availability tests. Confirmation requires matching code and dependency versions, a stable failure, passing comparisons and the same assertion in the shorter sequence.
3. The Investigator interprets the results, the Coordinator drafts a setup-only request and the Verifier flags unchecked claims. These roles use a local model. Their responses cannot authorize a repair or override a test result.
4. A [separate supervisor](../src/rehearse.ts) can delegate a candidate edit to Tirion in another worktree. The [admission check](../src/admit.ts) expects a reset of the test clock and a new booking service before each test. A different token sequence is rejected.
5. [Independent checks](../src/verify.ts) run five repeats, 20 fresh shuffles, type checking, lint, unit tests and coverage. The result remains blocked for external checks and human review. Neither an agent nor the viewer merges a change.

### Where the evidence goes

| Input | Saved in | Read by |
| --- | --- | --- |
| Trial results and workflow checkpoints | Private SQLite ledger for the run | Resume logic, activity monitor and report reader |
| Scoped earlier findings | Local recall store | Scout input for another investigation |
| Scheduled work | Ledger and exported JSON Lines log | Evidence checker and technical details |
| Proposed repair | Separate worktree and digest in the ledger | Local verification, draft identity checks and report |
| Workflow observation | Revision-specific result and job identifiers | Review command and timed report |

## Recovery

Persist the Omega checkpoint before advancing the workflow. Store checksummed state and input identity. Key each schedule epoch and operation. Record intent before an effect and a receipt after confirmation. On resume compare that ledger with the worktree, session, patch digest and remote refs, PR marker and check IDs. Reuse confirmed work. Block uncertain writes. A process may die between a side effect and its receipt.

## Presentation

One evidence model feeds a read-only loopback application and standalone Markdown and HTML. Escape untrusted strings and restrict links. Separate recorded playback from live progress. Retain private state outside Git. Publish only inspected, redacted evidence.

The loopback viewer also requests `GET /activity` for unfinished graph checkpoints. A read transaction groups a case's checkpoint, trial receipts, scheduler attempt and model reservations. Only a checkpoint with a matching run ID contributes a row. The next node comes from Omega's saved schedule. Process liveness and remote check progress cannot be inferred from that record. The offline viewer removes the progress panel.

For a finished graph with an unfinished timed shift, the reader also checks the shift and last event identity. It shows the latest recorded task and optional CI status. An outstanding request appears as PENDING. If twelve minutes pass without an event, the panel asks the reader to check the coordinator. Time since the last event is a warning only.

The optional PR number participates in the run fingerprint. A new read starts after graph completion, on resuming unfinished work and after each scheduled pair. The checks record the request before contacting GitHub and a result after two matching observations. The workflow status refers to the published revision only. A failed request leaves the local trial evidence available and does not grant approval.

This is the design contract. See [current status](SUBMISSION.md) for actual coverage.

## Development schedule

The demo, shift and repair entry points share a single writer lock in the checkout. Each records its own run identity before calling Omega. The shift and repair commands also require a clean working tree. Use a fresh ID when switching entry points.

Each run has its own ledger counter for model reservations. The Omega provider reserves one slot before each POST to the loopback Ollama chat endpoint. It rejects other destinations and prevents redirects. Run Ollama in local-only mode with a downloaded model. The supervised Tirion CLI has its own six-request limit, so a new worker reserves six slots before saving intent. Reusing a confirmed result consumes no additional reservation. A crash or a failed request can leave unused reservations. The ceiling is 24 per run, including retries. The counter measures reservations and can exceed actual requests.

The shift coordinator holds an exclusive SQLite transaction on a separate lock file. It checks the Git head, tracked changes, lockfile, model name and Node version. Each recorded run has its own ledger. The timed loop asks Omega for the next ten-minute interval and uses the resulting epoch key plus the seed to look up trial receipts. The first pair uses seeds 100 and 101. A long sleep or a restart can miss an interval. Missed time does not count as work.

Each update replaces the exported event log from the ledger through a temporary file and a rename. A confirmation may be written again if the process dies before advancing the cursor. The trial rows are reused. The evidence command compares event bytes, sequence, identity, times, duration, revision, a reconstructed HTML export and the Markdown revision. It checks local consistency. It cannot authenticate the machine or prove unattended operation.

## Night run controls

The 390-minute path has a separate, revision-specific preflight and cannot resume. Main must have the reviewed workflow file and a successful push run on the frozen commit, with a single verification job and every required step present once. The head of main is read again after the steps. The mandatory human review of Cloud and Vortex evidence remains separate. An authorized night shift runs the investigation and scheduled seed experiments. It cannot publish a patch.

The night evidence checker requires the full 390 minutes, one attempt, a start and finish, at least 36 distinct scheduled pairs and a maximum gap of twelve minutes between records. It compares wall-clock and elapsed times, checks both trial receipts per pair against the file, seed, revision and run interval, and checks the reserved model slots. Failure blocks verification. Matching records still need review of the log, execution conditions and external quality results.

## Observing a pull request

This read-only command is independent of the local patch rehearsal. It reads the existing PR, current main commit, workflow file, latest PR [workflow run](https://docs.github.com/en/rest/actions/workflow-runs) and corresponding [jobs](https://docs.github.com/en/rest/actions/workflow-jobs). It requires the local commit to equal the PR head. The trusted workflow blob is pinned to the reviewed version in this repository. A changed workflow requires a fresh review.

The observer records intent in a private SQLite file, clears the previous result and records the observed PR number and revisions. It reads the remote data twice and checks the local revision again. An interrupted read can be repeated. On a failed query or disagreement it reports BLOCKED. A completed result captures run and job identifiers when available. A new invocation always queries GitHub again.

The policy verifies the open PR, repository, branch, base, head, event, workflow, run attempt, unique job and required step conclusions. Only queued or running jobs and runs with matching identities and no conclusions can be PENDING. This command measures the CI workflow's result, including the step that waits for the Cloud gate. It cannot verify a local unpublished file, a Vortex analysis, a later commit or human approval. No result initiates publication or merging.

## Recovering a draft number

The local recovery exercise covers the gap between a successful external operation and saving its result. Keep one writer and use a separate ledger for each immutable target. Before creation, persist the case ID, expected branch, head SHA and main SHA. Check existing drafts first. When an intent is already present, a missing draft blocks recovery. The caller must investigate an ambiguous write before any new attempt.

The lookup must return the complete set of candidates for the branch, including closed requests. Only one open draft in the same repository is acceptable. Its source branch must be `firstlight/<case-id>`, its destination must be `main` and both SHAs must match. The description must include one line containing only the case marker, for example `<!-- firstlight:sample -->`. Any prior receipt must refer to the same PR number.

The [GitHub adapter](../src/connect.ts) uses the [pull request API](https://docs.github.com/en/rest/pulls/pulls). It queries all states for the owner and branch. It refuses a full 100-item page because additional matches might exist. It reads both branch tips before and after lookup and again just before a requested write. GitHub can still change between reads. A post-write disagreement leaves the intent in place and blocks further creation.

The [command](../src/publish.ts) holds the checkout writer lock and uses the repair ledger. It requires a candidate commit with exactly one parent, the verified repair base. Only a modification of the fixture may appear in its diff. The raw Git blob must hash to the accepted patch and match the saved local verification. The remote main and candidate branch must match these commits. The worker never receives the publisher's credentials.

The tests use local functions for creation and lookup. Live candidate creation requires explicit owner opt-in. Recovering a number proves neither a quality gate result nor approval.
