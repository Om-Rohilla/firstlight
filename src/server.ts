import { createServer } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { render } from "./render.js";
import { snapshots } from "./snapshots.js";

if (process.argv[2] === "report") {
  const id = process.argv[4];
  if (process.argv[3] !== "--id") {
    throw new Error("Missing --id argument");
  }
  if (!id || !/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
    throw new Error("Invalid id: must be 1-64 alphanumeric chars with _ or -");
  }

  const run = snapshots().find((r) => r.id === id);
  if (!run) {
    throw new Error("Run not found: " + id);
  }

  const reportDir = "runs/" + id;
  mkdirSync(reportDir, { recursive: true });

  const reportHtml = render([run]);
  writeFileSync(reportDir + "/report.html", reportHtml);

  const t = run.finding.original;
  const failure = t.steps.find((s) => s.state === "failed")?.message;

  const reportMd = [
    "# FirstLight · " + id,
    run.updated,
    run.phase,
    "Blocked. No patch approved.",
    ...(run.patch ? ["Candidate SHA-256 " + run.patch] : []),
    ...(run.verification?.local
      ? [
          "Replayed " +
            run.verification.replayed +
            " original replays, " +
            run.verification.heldOut +
            " held-out seeds, " +
            run.verification.distinctOrders +
            " distinct orders passed locally.",
        ]
      : []),
    "Vortex and SonarQube Cloud still required.",
    "Confirmed " + run.finding.confirmed,
    t.sha,
    "Seed " + t.seed,
    failure,
    ...run.events.map(
      (e) => e.utc + " " + e.actor + " " + e.task + " " + e.detail,
    ),
    t.command,
  ].join("\n\n");

  writeFileSync(reportDir + "/report.md", reportMd);

  process.exit(0);
}

import { activity } from "./activity.js";
createServer((req, res) => {
  if (
    req.method !== "GET" ||
    (req.url !== "/" && req.url !== "/activity") ||
    req.headers.host !== "127.0.0.1:4317"
  ) {
    res.statusCode = 404;
    res.end();
    return;
  }

  let page;
  try {
    if (req.url === "/activity") {
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(activity()));
      return;
    }
    page = render(snapshots());
  } catch {
    res.statusCode = 500;
    res.end("Internal Server Error");
    return;
  }

  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(page);
}).listen(4317, "127.0.0.1");
console.log("Report available at http://127.0.0.1:4317");
