# Engineering decisions

## 17 December · Omega boundaries

- [39](https://github.com/future-agi/omega/tree/main/examples/cookbook/39-crash-safe-workflow) checkpoints between supersteps. A partial parallel batch may re-enter a step. Each completed trial therefore needs its own durable receipt.
- [41](https://github.com/future-agi/omega/tree/main/examples/cookbook/41-nightly-scheduled-agent) deduplicates due epochs. Use the application runtime for real tools. The standalone recipe worker can use stub tools.
- [45](https://github.com/future-agi/omega/tree/main/examples/cookbook/45-triage-handoff-desk) restricts routing. [46](https://github.com/future-agi/omega/tree/main/examples/cookbook/46-planner-solver-verifier-team) separates the solver from verification. Validate case IDs across roles and enforce decisions outside model text.
- [52](https://github.com/future-agi/omega/tree/main/examples/cookbook/52-supervise-cli-subagents) persists supervised CLI sessions. [53](https://github.com/future-agi/omega/tree/main/examples/cookbook/53-delegated-worker-admission) highlights the limits of admission. A working directory alone cannot contain a process. Require restricted execution and independently check the resulting diff.

## 17 December · Checks

Keep the event gate unchanged. Generate LCOV before the CI scan, disable duplicate automatic analysis and wait for the actual gate. A Vortex connection check is only preflight. Record an analysis outcome for the changed files separately.

## Trial semantics

The booking sample holds a seat until a 60-second expiry. The deliberately coupled suite lives only in the test fixtures. A shuffled seed can repeat an order. Use Vitest's ready callbacks to observe that order and result callbacks to collect outcomes. A name filter can leave gaps in the observed indices. Sort by those indices, never infer a test order from the seed or from source order.

For the first slice, permit only the two bundled suites. A test child receives a minimal environment. Running code requires a trusted checkout, even with that restriction.

## Reusing stored evidence

FileMemoryStore was exercised separately with a real recorded summary. An Omega search with a workspace scope and matching ID returned one record. A different workspace returned none. Keep that context separate from the private SQLite ledger. The latter determines whether an experiment must run.

In a separate local probe, Omega's SubagentSupervisor launched the actual Tirion Vortex status command. It returned exit 1 and a disabled phase. The probe used an encrypted session store under an ignored directory. This proves only invocation and refusal. A writable worktree alone does not provide a security boundary.

The scheduler probe used the library's interval cadence. Two decisions one second apart with a common last completed time produced the same key for a due interval. Never derive an operation identity from a fresh wall-clock read alone.
