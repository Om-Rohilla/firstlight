# Night Shift 2026

Reviewed 18 December 2026 IST. Official [event and scorecard](https://www.wemakedevs.org/hackathons/nightshift), [rules](https://www.wemakedevs.org/hackathons/nightshift/rules), [schedule](https://www.wemakedevs.org/hackathons/nightshift/schedule) and [resources](https://www.wemakedevs.org/hackathons/nightshift/resources).

## What readers need to see

The [submission checklist](https://www.wemakedevs.org/hackathons/nightshift) calls for an explanation of agent responsibilities and working setup instructions in the public README. The [rules](https://www.wemakedevs.org/hackathons/nightshift/rules) also require an open license and a repository free of secrets. The checklist does not require separately hosted web infrastructure. Show the local viewer in the recording and include the public repository and Cloud links.

A useful handover explains what failed, what changed, whether it was tested and what still needs attention. [FirstLight's viewer](../README.md#read-the-morning-report) keeps failed tests visible and separates local outcomes from external review.

## SonarQube and Vortex

[WeMakeDevs clarified the access requirement](https://t.me/WeMakeDevs/2893). Teams can skip Vortex. Import the public GitHub repository into SonarQube Cloud and supply the project link with the unchanged quality gate passing on `main`. The [project](https://sonarcloud.io/project/overview?id=Om-Rohilla_firstlight) and [PR 1 analysis](https://sonarcloud.io/dashboard?id=Om-Rohilla_firstlight&pullRequest=1) cover different revisions.

FirstLight separately requires evidence for a repair before it can be approved. The internal preflight still checks Vortex and the exact hosted workflow. Neither a missing check nor a passing development branch counts as approval.

## Eligibility

The build window opens 17 December at 00:01 IST and closes **23 December 2026 at 23:59 IST** (18:29 UTC). Each person registers on one team of one to four. Respect the code of conduct. Start the repository, code, agents and Cloud project inside the event. Only personal or authorized material is eligible. Exclude employer material, recycled entries, staged footage and invented logs.

Tirion must be the principal builder. Disclose other AI tools. Run collaborating agents on Omega against a real authorized repository. A sample application is acceptable. Leave them untouched for at least six consecutive hours during the event. Answering a prompt interrupts that interval. Separately demonstrate mid-job termination and recovery without repeating finished work. Judges may test this themselves.

## How to substantiate the score

| Points | Category | Evidence to capture |
| ---: | --- | --- |
| 25 | Tirion and SonarQube | Real edits, analysis, finding and correction if observed, green event gate on substantive main |
| 25 | Omega | Role-specific tools, recorded handoffs, saved progress, resumed effects and sustained work |
| 20 | Integration | Trace a finding into supervised Tirion, then enforce quality on the exact change |
| 20 | Practical value and trust | Control, minimal replay, independent challenge, honest blockers and review decision |
| 10 | Video | Show the tools, live work and a real stop and restart within three minutes |

Integration breaks ties. The morning handover is also judged separately. Social posting and the star draw are optional and outside this project.

## Submission checklist

- [ ] Registered participants and original work in the event window
- [ ] Public GitHub project with open license, no secrets, setup, agent guide and AI disclosure
- [ ] Bound SonarQube Cloud link and passing unchanged main gate
- [ ] Timestamped unattended work log covering six hours or more
- [ ] Working video link, at most 180 seconds, including recovery
- [ ] Feedback on Tirion and Omega supplied by the owner

## Technical references

The event recommends Node 22.18+ and the published @future-agi packages. See [Omega](https://github.com/future-agi/omega), the [cookbook](https://github.com/future-agi/omega/blob/main/examples/cookbook/README.md), [Tirion](https://github.com/tirioncode/tirion), [setup](https://www.tirioncode.com/docs/), [automation](https://www.tirioncode.com/docs/automation/) and [Vortex](https://www.tirioncode.com/docs/vortex/).

Use [GitHub import](https://docs.sonarsource.com/sonarqube-cloud/getting-started/github), [project binding](https://docs.sonarsource.com/sonarqube-cloud/managing-your-projects/administering-your-projects/devops-platform-integration/github), [quality gates](https://docs.sonarsource.com/sonarqube-cloud/standards/quality-gates), [PR analysis](https://docs.sonarsource.com/sonarqube-cloud/analyzing-source-code/pull-request-analysis), [coverage](https://docs.sonarsource.com/sonarqube-cloud/analyzing-source-code/test-coverage/javascript-typescript-test-coverage), [Actions](https://docs.sonarsource.com/sonarqube-cloud/analyzing-source-code/ci-based-analysis/github-actions-for-sonarcloud), [tokens](https://docs.sonarsource.com/sonarqube-cloud/managing-your-account/managing-tokens) and [scanner parameters](https://docs.sonarsource.com/sonarqube-cloud/analyzing-source-code/analysis-parameters/parameters-not-settable-in-ui). Verify the account actually provides pre-merge analysis and Vortex. Missing capabilities block approval.
