# FirstLight

Your overnight test reliability engineer.

A test passes alone. After a particular neighbour, it fails. FirstLight is being built to answer two questions in the morning. Which order triggered the failure? What evidence says the fix is safe to review?

**Project status** · Design and tool setup. There is no runnable release or qualifying log yet.

## Intended workflow

Scout selects a case. Investigator replays it in isolated Vitest processes. The repair coordinator delegates setup or teardown changes to Tirion. An independent verifier challenges the patch with the original order, unseen seeds and revision-specific checks. A local Morning Report will show the recording and gaps in evidence. A human decides whether to merge.

Use a trusted personal repository only. Running a test executes its code. The project targets Node 22.18 or newer, npm, Git, GitHub CLI, Omega and Tirion with SonarQube Cloud.

[Architecture](docs/ARCHITECTURE.md) · [Milestones](ROADMAP.md) · [Event requirements](docs/HACKATHON.md) · [Evidence checklist](docs/SUBMISSION.md)

## Attribution

Om Rohilla owns the project. Codex (OpenAI) coordinates research, design, implementation briefs, review, QA, documentation and GitHub operations. The brief was supplied through ChatGPT. Tirion is the designated implementation tool. Implementation evidence and models will be recorded as work lands.

[MIT](LICENSE)
