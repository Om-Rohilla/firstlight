# Delivery milestones

| State | Deliverable | Exit evidence |
| --- | --- | --- |
| VERIFIED | Repository and toolchain | Published plan, local headless result, pinned imports |
| VERIFIED | Investigation fixture | Actual order, passing control and repeated failure on one revision |
| VERIFIED | Local Omega workflow | Four model roles, bounded parallel reads, [timed run and restart tests](docs/BUILDER.md) |
| VERIFIED | Single writer | Demo, shift and repair refuse the same lock and reject IDs reserved by either other command |
| VERIFIED | Scoped recall and model limits | [Two independent runs, ten trial receipts and a persistent limit](docs/BUILDER.md#independent-investigations-with-memory) |
| VERIFIED | Local repair | Restricted Tirion patch, [independent trials](docs/rehearsal.json) and recovery |
| VERIFIED | Lost draft receipt simulation | [SIGKILL after a local write](docs/BUILDER.md#lost-draft-receipt-simulation), no repeat creation |
| VERIFIED | Draft identity and request guards | [Verified blob, CLI refusal and transport simulation](docs/BUILDER.md#candidate-identity-and-draft-request) |
| PENDING | Live candidate publishing | Authorized remote draft creation and live recovery test |
| VERIFIED | Cloud binding | [FirstLight on SonarQube Cloud](https://sonarcloud.io/project/overview?id=Om-Rohilla_firstlight), initial PR scan on `8eabc58` |
| BLOCKED | Review | FirstLight repair checks require Vortex and passing CI with LCOV. [Event rules](docs/HACKATHON.md#sonarqube-and-vortex) separately require a passing main gate. |
| VERIFIED | Recorded Morning Report | [Keyboard replay, offline run selection and seven viewport widths](docs/BUILDER.md#morning-report-redesign) |
| VERIFIED | Candidate comparison | Local challenge results, replay, export and loopback refresh |
| VERIFIED | Investigation progress | [Saved Omega checkpoints in the viewer](docs/BUILDER.md#unfinished-investigations) before a finding and through completion |
| VERIFIED | Shift monitoring | [Post-graph progress, read-only PR checks and stale warning](docs/BUILDER.md#following-checks-during-a-shift) |
| PENDING | Live Cloud recovery | Recheck an interrupted observation while a real analysis is pending |
| VERIFIED | Night run controls | [Authorization, main and duration checks](docs/BUILDER.md#night-run-controls) tested independently |
| BLOCKED | Qualification | Owner approval, frozen revision and at least six continuous hours |
| PENDING | Final review | Clean clone, verified links, short video and feedback |

Keep recovery demonstrations separate from unattended evidence. See [submission checks](docs/SUBMISSION.md).
