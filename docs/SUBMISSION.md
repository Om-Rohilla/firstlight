# Evidence register

VERIFIED requires a reproducible observation. BLOCKED means a dependency is missing. PENDING means the proof is outstanding.

| Status | Requirement | Evidence or remaining step |
| --- | --- | --- |
| VERIFIED | Rules and scoring | [Event review](HACKATHON.md) |
| VERIFIED | Open-source terms | [MIT](../LICENSE) |
| VERIFIED | Public feature history and local build | [Draft PR](https://github.com/Om-Rohilla/firstlight/pull/1), clean clone of `f3c864d` with 29 tests, two recovery cases and a separate local secret scan |
| VERIFIED | Primary builder and AI disclosure | [Local Tirion edit history](BUILDER.md) and README |
| VERIFIED | Local Omega and parallel trials | [Smoke run](omega-investigation.json) and isolated concurrent pair |
| VERIFIED | Local recall and bounded requests | [Independent trials with confirmed recall](BUILDER.md#independent-investigations-with-memory) and [limit checks](BUILDER.md#local-run-boundaries) |
| VERIFIED | Order reproduction | Controlled fixture, seed 1 fails repeatedly, isolated control and seed 3 pass |
| VERIFIED | Supervised local patch and independent challenge | [Five replays, 20 unseen seeds, six orders](rehearsal.json) and local checks |
| VERIFIED | Cloud binding and PR analysis | [Public OSS project](https://sonarcloud.io/project/overview?id=Om-Rohilla_firstlight). The initial 16 issues on `8eabc58` fell to zero on `854d762` in [automatic PR analysis](BUILDER.md#cloud-review). A subsequent CSS issue on `4b9202b` was fixed on [f3c864d](https://github.com/Om-Rohilla/firstlight/commit/f3c864daea9566260bab1e017a74b566c3e862ac) with five passing conditions and zero open issues. |
| VERIFIED | Event clarification | [WeMakeDevs allows teams to skip Vortex](https://t.me/WeMakeDevs/2893). The unchanged main gate remains mandatory. |
| BLOCKED | FirstLight repair approval | Tirion reported Vortex disabled for the organization. The unpublished repair has no Vortex or Cloud approval. |
| BLOCKED | Main gate and PR enforcement | Bootstrap main has zero analyzed lines. A successful Actions run, coverage import, reviewed implementation on main and unchanged passing gate are outstanding. |
| VERIFIED | Investigation recovery | [Actual SIGKILL rehearsal](BUILDER.md) |
| VERIFIED | Patch and verification recovery | [Two SIGKILLs and retained receipts](BUILDER.md#timed-run-and-interrupted-repair) |
| VERIFIED | Timed rehearsal | [15 minutes, one attempt, seven events](rehearsal.json) |
| VERIFIED | Read-only PR observation recovery | [Interrupted read and fresh check](BUILDER.md#interrupted-github-observation) |
| VERIFIED | Lost PR receipt simulation | [One local effect and zero additional writes after SIGKILL](BUILDER.md#lost-draft-receipt-simulation) |
| VERIFIED | Draft request and revision guards | [Local binding, simulated writes and real GitHub reads](BUILDER.md#candidate-identity-and-draft-request) |
| PENDING | Remote write and Cloud recovery | Live draft publishing and pending Cloud checks remain unverified |
| VERIFIED | Recorded report and playback | [Browser checks](BUILDER.md#morning-report-redesign) across seven widths, keyboard replay and offline export |
| VERIFIED | Patch comparison and refresh | [Five playback modes, four widths, offline export and reconnect](BUILDER.md#comparing-a-local-candidate) |
| VERIFIED | Investigation progress | [Checkpoint replay in Chromium](BUILDER.md#unfinished-investigations) and isolated reader tests |
| VERIFIED | Scheduler monitoring | [Read-only PR observation and browser checks](BUILDER.md#following-checks-during-a-shift). A stale timestamp prompts inspection, it cannot prove process death. |
| VERIFIED | Local rehearsal | Fresh clone of `f3c864d`, three README fixture commands, short PR observation, report, evidence check, reopen and changed-PR refusal |
| PENDING | External commands | Live draft creation and the authorized night run need separate evidence |
| VERIFIED | Night run controls | [Main and timing refusal cases](BUILDER.md#night-run-controls). See the [release checklist](READINESS.md). |
| BLOCKED | ≥6 hours of autonomous work | Passing hosted preflight, authorization and a real uninterrupted log are outstanding |
| PENDING | Video and sponsor feedback | [Shot list](DEMO.md) and owner form |

## Feedback notes to collect

For each of Tirion and Omega, note a feature that helped, one difficulty with version and reproduction steps, and a missing capability. Include evidence of Vortex connection and permission behavior and Omega resume behavior. Redact all examples. The owner registers, records and submits.

### Observations for the owner to check

| Tool | Useful behavior | Reproduction and limitation | Suggested improvement |
| --- | --- | --- | --- |
| Tirion 0.5.0.983 with local Qwen 3.5 9B | Headless local edits and per-operation JSONL made it possible to check what changed and keep rejected drafts out of the build. | Ask the local model to patch several non-adjacent lines with a low request limit. A file operation can succeed before the session ends at the limit. Some drafts duplicated statements or used the wrong property. Model output and tool execution require separate checks. | Include an end-of-run list of paths actually changed, even on interruption, alongside the run outcome. |
| Omega 1.4.2 | The workflow resumed from a recorded checkpoint and the CLI supervisor preserved a separate session identifier. | Stop the development coordinator after the first trial in an unfinished tool step. The step can run again. The trial ledger lets the application reuse its completed work. | Show a partial-batch example alongside the checkpoint recipe, including a crash between accepting an external effect and recording its receipt. |

These are development observations. The owner still needs to supply their own feedback. There is no verified Vortex finding to report.
