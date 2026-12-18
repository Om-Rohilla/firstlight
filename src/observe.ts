import { execFileSync } from "node:child_process";
import { ghPath } from "./tools.js";
import type { Observation, Pull, Run, Job } from "./gate.js";
import type { Ledger } from "./ledger.js";

function api<T>(path: string): T {
  const result = execFileSync(
    ghPath(),
    ["api", "repos/Om-Rohilla/firstlight/" + path],
    { encoding: "utf8", timeout: 15000, stdio: ["ignore", "pipe", "ignore"] },
  );
  return JSON.parse(result);
}

export function observe(number: number, sha: string, db: Ledger): Observation {
  const pr = api<Pull>("pulls/" + number);
  db.set("pull", { number, head: pr.head.sha, base: pr.base.sha });
  console.log("Observed PR", number);

  const main = api<{ sha: string }>("commits/main").sha;
  const workflowBlob = api<{ sha: string }>(
    "contents/.github/workflows/checks.yml?ref=" + sha,
  ).sha;
  const runData = api<{ workflow_runs: Run[] }>(
    "actions/workflows/checks.yml/runs?event=pull_request&head_sha=" +
      sha +
      "&per_page=1",
  );
  const run = runData.workflow_runs[0];

  let job: Job | undefined;
  if (run) {
    const jobs = api<{ jobs: Job[] }>(
      "actions/runs/" + run.id + "/jobs?filter=latest",
    ).jobs;
    job =
      jobs.filter((j: Job) => j.name === "verify").length === 1
        ? jobs.find((j: Job) => j.name === "verify")
        : undefined;
  }

  return { number, sha, main, pr, workflowBlob, run, job };
}
