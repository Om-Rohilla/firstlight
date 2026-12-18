# Demo recording plan · 175 seconds

| Seconds | Capture |
| --- | --- |
| 0–15 | Start with the test that passed alone. Show the recorded failing order. |
| 15–48 | Show a real Tirion edit and the change from 16 SonarQube findings on `8eabc58` to zero on `854d762`. Identify both PR revisions. |
| 48–78 | Follow Scout into the test runner. Compare **Check alone** with **Book first**. Show the code version. |
| 78–111 | In a separate rehearsal, show a saved trial, terminate the coordinator mid-batch and resume. Compare operation IDs. |
| 111–141 | Follow the scoped Tirion patch and independent challenge. Open the actual revision and Cloud check. |
| 141–168 | Show the uninterrupted log span, gaps, **Book first**, **After fix** and the next review action. |
| 168–175 | Show main gate and links. |

Record as work happens. Hide secrets and unrelated windows. Keep the original capture. Never stage a finding or interrupt qualification. Cut missing claims and report limitations.

## Rehearse a local restart

Install the dependencies, start Ollama with the local model in the README and choose a fresh ID. Run `npm run demo -- rehearsal-01`. The application prints its own PID and the next checkpoint. For a repeatable trial-layer interruption use `npm run test:recovery`. For a live recording wait for the experiment checkpoint and the first saved order. From another terminal verify the printed PID belongs to this demo with `ps -p PID -o command=`, then run `kill -KILL PID` using only that numeric PID. Rerun `npm run demo -- rehearsal-01` in the unchanged checkout. Compare the saved receipts. If the run already finished, repeat with a new ID. This demonstration does not count toward the six-hour log.

### Inspecting a candidate after interruption

Use a spare development run only. The rehearsal prints a coordinator PID. Check that PID again before sending SIGKILL. Wait for the patch digest or a later trial line and terminate just that coordinator. A child that was already running may finish. Keep the same revision, case ID and worktree. After resuming, compare the original patch digest, the worker session identifier and the started times and recorded results for each completed trial. Inspect the re-opened worktree with Git. The current process can revisit cached trial indices. The journaled timestamps show which operations were reused.

An interrupted worker with an intent but no durable result remains blocked for inspection. A child process exit alone cannot satisfy the verification checks. A successful local challenge leaves the Cloud, Vortex and human review gates outstanding.

### Demonstrating a lost receipt

Run `npm run test:recovery -- --reporter=verbose`. Label the draft case **Local simulation** on screen. The child writes an exclusive local file and sends SIGKILL to itself. Show the assertions for a saved intent, a missing number, blocked retry, recovered number and zero additional creation calls. Keep this exercise separate from any live GitHub or SonarQube footage.
