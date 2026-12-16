# Architecture contract

A run belongs to one trusted repository, revision, lockfile hash, allowlist and workflow version. A case names one test and file. A trial records the actual order from the reporter, random seed, exit, signature, elapsed time and replay command. A handoff links a case, actor, step and evidence IDs. Treat input strings as data, including repository text and model output.

## Decision flow

1. Scout ranks cases from test results, prior findings and available Cloud issues. Memory informs prioritization. SQLite determines completion.
2. Investigator uses two isolated Vitest processes. Require a passing control and two matching failures on the same revision and order. Reduce predecessors and replay. Count distinct orders separately from seeds.
3. Repair coordinator leases a single worktree and supervises Tirion with a narrow file list, bounded time and no push access. Accept at most two attempts. Reject ambiguous diff, changed assertions, altered test inventory, retries, sleeps, suppressions or CI changes.
4. Verifier independently repeats the original order five times, uses 20 unseen seeds, runs the suite, types, lint and coverage, and checks Vortex and Cloud separately. Recheck head and base. A missing, stale or non-passing result blocks review. A human retains merge authority.

## Recovery

Persist the Omega checkpoint before advancing the workflow. Store checksummed state and input identity. Key each schedule epoch and operation. Record intent before an effect and a receipt after confirmation. On resume compare that ledger with the worktree, session, patch digest and remote refs, PR marker and check IDs. Reuse confirmed work. Block uncertain writes. A process may die between a side effect and its receipt.

## Presentation

One evidence model feeds a read-only loopback application and standalone Markdown and HTML. Escape untrusted strings and restrict links. Separate recorded playback from live progress. Retain private state outside Git. Publish only inspected, redacted evidence.

This is the design contract. See [current status](SUBMISSION.md) for actual coverage.
