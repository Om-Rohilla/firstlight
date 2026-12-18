# Release checks

Use the [evidence register](SUBMISSION.md) for the latest observations. A passing local rehearsal covers only the local workflow. Keep publishing disabled and never change the event gate to make a run pass.

## Connect the public project

[WeMakeDevs has made Vortex optional for the event](https://t.me/WeMakeDevs/2893). A public project can use automatic SonarQube Cloud analysis to check the event gate on main. The steps below cover FirstLight's stricter repair policy, which also verifies the CI workflow and local Vortex access. A blocked preflight leaves local experiments and recorded playback available.

1. Confirm the GitHub owner and the HTTPS origin. Limit any GitHub App installation to `Om-Rohilla/firstlight`. Import the existing public repository into [SonarQube Cloud](https://docs.sonarsource.com/sonarqube-cloud/getting-started/github). Check that the organization offers pre-merge pull request analysis and Vortex. The [OSS plan](https://docs.sonarsource.com/sonarqube-cloud/administering-sonarcloud/managing-subscription/subscription-plans) covers public projects and PR analysis. Stop if a payment or trial is required.
2. Select CI-based analysis in the EU region for this workflow and turn off duplicate automatic analysis. Record the actual project and organization keys from the imported project. Set the two Actions variables and one repository secret listed in the [configuration reference](../README.md#configuration-reference). Keep the token out of chat, Git, command arguments and screenshots.
3. In Tirion, open [`/config vortex`](https://www.tirioncode.com/docs/vortex/) and select the same region, organization and project. Check that verification is available. Confirm the selected target before allowing analysis. The service receives the files it analyzes.
4. Run `npm run doctor` and read each result. A configured connection alone supplies no analysis of a specific change. Run Tirion's review on the actual change. Keep a redacted record with its revision, findings, corrections and final result.

## Verify the GitHub checks

Use `node dist/review.js 1` on the exact head of the development PR after building. Review the job, its step conclusions, Cloud analysis revision and event gate in the two services. Check the PR head and main again before review. A check on an older revision cannot approve a candidate.

If the job has zero steps, read its annotations before debugging the code. If an account lock affects a free public project and the account shows no issue to resolve, [GitHub recommends contacting Support](https://docs.github.com/en/billing/how-tos/troubleshooting/locked-account). Do not authorize paid usage to rerun a check.

After a human review and authorized merge, confirm that the public default branch contains the implementation. Match the main push workflow, analysis revision and unchanged gate to the same commit. Record links to all three. Check that required checks are enforced before relying on branch protections.

## Prepare the host

Use a clean checkout at the verified main SHA with the local model downloaded. Run the recovery tests first, check the model budget and disk, connect reliable power and verify that the host stays awake. Confirm that all prompts have been resolved and the network is stable. Make sure there is time for 390 minutes of work and final review before the deadline. Keep publishing off.

The owner must authorize the exact ID and full commit after these checks. Only then set `FIRSTLIGHT_APPROVED_RUN` to the ID joined to the lowercase full SHA with `@` and `FIRSTLIGHT_HOST_READY` to `yes` for that invocation. These are operator acknowledgements. They cannot measure physical power or authenticate the operator. Do not put them in an environment file.

The coordinator checks its origin, working tree, revision, local model choice, doctor, recovery suite and latest successful main push workflow before it opens the run ledger. If any check fails, keep the gate closed. Once the run starts, do not touch the coordinator, checkout, inputs or host. Keep the stop-and-restart demonstration entirely separate.

## Collect the entry

- Record the public repository, exact main revision and SonarQube project URL. Confirm anonymous visitors can open them.
- Keep the supervised crash demonstration separate from the unattended run. Include the initial PID, job identity, saved work, restart and reuse in the [recording](DEMO.md).
- Review the exported events against the saved trials. Check the actual duration, attempts, gaps, idle periods and current revision. Share only inspected, redacted copies. Exclude the private SQLite files and model transcripts.
- Check the video duration and playback from a signed-out session. Include the owner's Tirion and Omega feedback. Recheck the [event rules](https://www.wemakedevs.org/hackathons/nightshift/rules) before submission.
