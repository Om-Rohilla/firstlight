import assert from "node:assert/strict";
import { remote } from "./remote.js";
import type { Job, Run } from "./gate.js";

export function mainCheck(sha: string, get = remote): number {
  assert.strictEqual(typeof sha, "string");
  assert.match(sha, /^[0-9a-f]{40}$/);

  const mainCommit = get("commits/main") as { sha: string };
  assert.strictEqual(mainCommit.sha, sha);

  const checksYml = get(`contents/.github/workflows/checks.yml?ref=${sha}`) as {
    sha: string;
  };
  assert.strictEqual(checksYml.sha, "ee6fa55807774ccabc3eb9b5e5aac084170b59d8");

  const runs = get(
    "actions/workflows/checks.yml/runs?event=push&branch=main&per_page=1",
  ) as { workflow_runs: Run[] };
  const r = runs.workflow_runs[0];

  assert.strictEqual(r.head_repository.full_name, "Om-Rohilla/firstlight");

  assert.strictEqual(r.path, ".github/workflows/checks.yml");

  assert.strictEqual(r.event, "push");

  assert(Number.isSafeInteger(r.id) && r.id > 0);
  assert(Number.isSafeInteger(r.run_attempt) && r.run_attempt > 0);

  assert.strictEqual(r.head_sha, sha);

  assert.strictEqual(r.status, "completed");
  assert.strictEqual(r.conclusion, "success");

  const jobsData = get(`actions/runs/${r.id}/jobs?filter=latest`) as {
    jobs: Job[];
  };
  const jobs = jobsData.jobs;

  assert.strictEqual(jobs.length, 1);

  const j = jobs[0];
  assert.strictEqual(j.head_sha, sha);
  assert.strictEqual(j.name, "verify");
  assert.strictEqual(j.run_id, r.id);
  assert.strictEqual(j.run_attempt, r.run_attempt);
  assert.strictEqual(j.status, "completed");
  assert.strictEqual(j.conclusion, "success");

  const requiredSteps = [
    "Checkout",
    "Setup Node.js",
    "Install dependencies",
    "Type check",
    "Lint",
    "Build",
    "Test",
    "Coverage",
    "SonarQube Cloud gate",
  ];

  for (const stepName of requiredSteps) {
    const matches = j.steps.filter((s) => s.name === stepName);
    assert.equal(matches.length, 1);
    const step = matches[0];
    assert.ok(step !== undefined, `Missing step: ${stepName}`);
    assert.strictEqual(step.status, "completed");
    assert.strictEqual(step.conclusion, "success");
  }

  const mainCommitRecheck = get("commits/main") as { sha: string };
  assert.strictEqual(mainCommitRecheck.sha, sha);

  return r.id;
}
