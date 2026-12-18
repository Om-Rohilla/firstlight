export interface Ref {
  ref: string;
  sha: string;
  repo: { full_name: string };
}

export interface Pull {
  number: number;
  state: string;
  head: Ref;
  base: Ref;
}

export interface Result {
  status: string;
  conclusion: string | null;
}

export interface Job extends Result {
  id: number;
  run_id: number;
  run_attempt: number;
  name: string;
  head_sha: string;
  steps: Array<Result & { name: string }>;
}

export interface Run extends Result {
  id: number;
  run_attempt: number;
  event: string;
  path: string;
  head_sha: string;
  head_repository: { full_name: string };
  pull_requests: Array<{
    number: number;
    head: { sha: string };
    base: { sha: string };
  }>;
}

export interface Observation {
  number: number;
  sha: string;
  main: string;
  pr: Pull;
  workflowBlob: string;
  run?: Run;
  job?: Job;
}

export function checkGate(o: Observation): "VERIFIED" | "PENDING" | "BLOCKED" {
  // Verify open PR matches
  if (
    o.pr.state !== "open" ||
    !Number.isSafeInteger(o.number) ||
    o.number <= 0 ||
    o.pr.number !== o.number
  ) {
    return "BLOCKED";
  }

  // Both repos must be exactly Om-Rohilla/firstlight
  if (
    o.pr.head.repo.full_name !== "Om-Rohilla/firstlight" ||
    o.pr.base.repo.full_name !== "Om-Rohilla/firstlight"
  ) {
    return "BLOCKED";
  }

  // Base ref must be main
  if (o.pr.base.ref !== "main") {
    return "BLOCKED";
  }

  // Both SHA must be lowercase 40 hex
  const shaRegex = /^[a-f0-9]{40}$/;
  if (!shaRegex.test(o.pr.head.sha) || !shaRegex.test(o.pr.base.sha)) {
    return "BLOCKED";
  }

  // Head must match o.sha, base must match o.main
  if (o.pr.head.sha !== o.sha || o.pr.base.sha !== o.main) {
    return "BLOCKED";
  }

  // Require trusted workflowBlob
  if (o.workflowBlob !== "91501f59f8d551bfee27b51d8d334caf18add9e1") {
    return "BLOCKED";
  }

  // Require run and job
  if (!o.run || !o.job) {
    return "BLOCKED";
  }

  // Trusted run head_repository.full_name
  if (o.run.head_repository.full_name !== "Om-Rohilla/firstlight") {
    return "BLOCKED";
  }

  // Run connects exact PR number and both SHAs via pull_requests.some
  const prMatch = o.run.pull_requests.some(
    (pr) =>
      pr.number === o.pr.number &&
      pr.head.sha === o.pr.head.sha &&
      pr.base.sha === o.pr.base.sha,
  );
  if (!prMatch) {
    return "BLOCKED";
  }

  // Run path ".github/workflows/checks.yml", event "pull_request"
  if (
    o.run.path !== ".github/workflows/checks.yml" ||
    o.run.event !== "pull_request"
  ) {
    return "BLOCKED";
  }

  // Both run and job head_sha match o.sha
  if (o.run.head_sha !== o.sha || o.job.head_sha !== o.sha) {
    return "BLOCKED";
  }

  // Job named "verify", positive job id, positive run.id equals job.run_id and matching run_attempt
  if (
    o.job.name !== "verify" ||
    ![o.job.id, o.run.id, o.job.run_attempt, o.run.run_attempt].every(
      (n) => Number.isSafeInteger(n) && n > 0,
    ) ||
    o.run.id !== o.job.run_id ||
    o.run.run_attempt !== o.job.run_attempt
  ) {
    return "BLOCKED";
  }

  // PENDING guard: both run and job status in ["queued","in_progress"] with null conclusions
  if (
    (o.run.status === "queued" || o.run.status === "in_progress") &&
    (o.job.status === "queued" || o.job.status === "in_progress") &&
    o.run.conclusion === null &&
    o.job.conclusion === null
  ) {
    return "PENDING";
  }

  // Both run and job must be completed with conclusion "success"
  if (o.run.status !== "completed" || o.run.conclusion !== "success") {
    return "BLOCKED";
  }

  if (o.job.status !== "completed" || o.job.conclusion !== "success") {
    return "BLOCKED";
  }

  // For VERIFIED require for each of the required steps exactly one step with that name, status completed and conclusion success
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

  const jobSteps = o.job.steps;

  for (const stepName of requiredSteps) {
    const matchingStep = jobSteps.find((step) => step.name === stepName);

    if (!matchingStep) {
      return "BLOCKED";
    }

    if (
      matchingStep.status !== "completed" ||
      matchingStep.conclusion !== "success"
    ) {
      return "BLOCKED";
    }

    // Check that exactly one step has this name
    const duplicateCount = jobSteps.filter(
      (step) => step.name === stepName,
    ).length;
    if (duplicateCount !== 1) {
      return "BLOCKED";
    }
  }

  return "VERIFIED";
}
