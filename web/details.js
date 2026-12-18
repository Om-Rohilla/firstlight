function detailsFor(run) {
  const id = (k) => document.getElementById(k);
  const f = run.finding;
  id("timeline").replaceChildren();

  for (const step of run.steps) {
    if (step.nodeId === "input" || step.nodeId === "final") continue;
    const li = document.createElement("li");
    const labels = { scout: "Find tests", experiment: "Try orders", diagnose: "Find cause", plan: "Plan fix", challenge: "Review plan" };
    const title = document.createElement("strong");
    title.textContent = labels[step.nodeId] || step.nodeId;
    const time = document.createElement("time");
    time.dateTime = step.startedAt;
    time.textContent = step.startedAt.slice(11, 19) + " UTC";
    li.title = step.nodeId + " · " + step.status;
    li.append(title, time);
    id("timeline").appendChild(li);
  }

  id("checks").replaceChildren();
  const github = run.events?.findLast(event => event.actor === "github");
  const word = github?.detail.split(" ")[0];
  let result = "Unverified";
  if (github?.task === "request") result = "PENDING";
  else if (["BLOCKED", "PENDING", "VERIFIED"].includes(word)) result = word;
  const checks = [
    ["Failure repeated", f.confirmed ? "Confirmed" : "Unverified"],
    ["Proposed fix", run.patch ? "Recorded" : "Not run"],
    ["Tests after fix", run.verification?.local ? "Passed" : "Unverified"],
    ["Vortex", "Unavailable"],
    ["SonarQube Cloud", "Unverified"],
    ["GitHub Actions", result],
    ["Human review", "Pending"],
  ];

  for (const [label, status] of checks) {
    const div = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = status || "Unverified";
    if (["Confirmed", "Recorded", "Passed", "VERIFIED"].includes(status)) dd.className = "ok";
    if (["Unavailable", "BLOCKED"].includes(status)) dd.className = "warn";
    div.append(dt, dd);
    id("checks").appendChild(div);
  }

  id("evidence").textContent =
    [f.original, f.repeat].filter((t) => t.exit === 1).length +
    " of 2 original runs failed. The isolated check " +
    (f.control.exit === 0 ? "passed." : "did not pass.");

  if (run.patch) {
    const p = document.createElement("p");
    p.textContent = "Patch SHA-256 · " + run.patch;
    id("evidence").appendChild(p);
  }

  if (run.verification?.local) {
    const p = document.createElement("p");
    p.textContent = "The repair preserved every assertion. The suite, type checks and lint passed. Local coverage was recorded.";
    id("evidence").appendChild(p);
  }

  const pVortex = document.createElement("p");
  pVortex.textContent = "Vortex and SonarQube check the code. This report only shows checks recorded for this investigation. A separate check on GitHub can cover a different version.";
  id("evidence").appendChild(pVortex);

  id("receipts").replaceChildren();
  const names = { original: "Book first", reverse: "Check first", repeat: "Repeat", control: "Check alone", reduced: "Just the pair", patched: "After fix" };
  for (const [key, name] of Object.entries(names)) {
    const trial = f[key];
    if (!trial) continue;
    const row = document.createElement("p");
    const outcome = trial.exit === 0 ? "Passed" : "Failed";
    row.textContent = [name, outcome, "seed " + trial.seed, "exit " + trial.exit, trial.durationMs + " ms"].join(" · ");
    id("receipts").appendChild(row);
  }

  const events = run.events ?? [];
  for (const e of events) {
    const p = document.createElement("p");
    p.textContent = e.utc + " · " + e.actor + " · " + e.task + " · " + e.detail;
    id("receipts").appendChild(p);
  }

  const pr = github?.detail.match(/PR (\d+)/)?.[1];
  if (pr) {
    const link = document.createElement("a");
    link.textContent = "Open PR #" + pr + " ↗";
    link.href = "https://github.com/Om-Rohilla/firstlight/pull/" + pr;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    id("evidence").appendChild(link);
  }
}
