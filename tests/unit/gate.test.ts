import { it, expect } from "vitest";
import { checkGate, type Observation } from "../../src/gate.js";

const sha = "a".repeat(40);
const main = "b".repeat(40);
const repo = { full_name: "Om-Rohilla/firstlight" };
const ok = { status: "completed", conclusion: "success" };
const obs: Observation = {
  number: 1,
  sha,
  main,
  workflowBlob: "91501f59f8d551bfee27b51d8d334caf18add9e1",
  pr: {
    state: "open",
    number: 1,
    head: { ref: "work", sha, repo },
    base: { ref: "main", sha: main, repo },
  },
  run: {
    ...ok,
    id: 5,
    run_attempt: 1,
    event: "pull_request",
    path: ".github/workflows/checks.yml",
    head_sha: sha,
    head_repository: repo,
    pull_requests: [{ number: 1, head: { sha }, base: { sha: main } }],
  },
  job: {
    ...ok,
    id: 6,
    run_id: 5,
    run_attempt: 1,
    name: "verify",
    head_sha: sha,
    steps: [
      "Checkout",
      "Setup Node.js",
      "Install dependencies",
      "Type check",
      "Lint",
      "Build",
      "Test",
      "Coverage",
      "SonarQube Cloud gate",
    ].map((name) => ({ ...ok, name })),
  },
};

it("VERIFIED when job exists with all steps completed", () => {
  const result = checkGate(obs);
  expect(result).toBe("VERIFIED");
  const changed = { ...obs, workflowBlob: main };
  expect(checkGate(changed)).toBe("BLOCKED");
});

it("BLOCKED when sha equals main (no PR)", () => {
  const o = { ...obs, sha: main };
  expect(checkGate(o)).toBe("BLOCKED");
});

it("BLOCKED when main equals sha (no PR)", () => {
  const o = { ...obs, main: sha };
  expect(checkGate(o)).toBe("BLOCKED");
});

it("BLOCKED when PR is closed", () => {
  const o = { ...obs, pr: { ...obs.pr, state: "closed" } };
  expect(checkGate(o)).toBe("BLOCKED");
});

it("BLOCKED when job steps skipped", () => {
  const o = { ...obs, job: structuredClone(obs.job!) };
  o.job.steps[8].conclusion = "skipped";
  expect(checkGate(o)).toBe("BLOCKED");
});

it("BLOCKED when job steps failure", () => {
  const o = { ...obs, job: structuredClone(obs.job!) };
  o.job.steps[8].conclusion = "failure";
  expect(checkGate(o)).toBe("BLOCKED");
});

it("BLOCKED when job steps timed_out", () => {
  const o = { ...obs, job: structuredClone(obs.job!) };
  o.job.steps[8].conclusion = "timed_out";
  expect(checkGate(o)).toBe("BLOCKED");
});

it("BLOCKED when job steps cancelled", () => {
  const o = { ...obs, job: structuredClone(obs.job!) };
  o.job.steps[8].conclusion = "cancelled";
  expect(checkGate(o)).toBe("BLOCKED");
});
