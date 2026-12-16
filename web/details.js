function detailsFor(run) {
  const id = (k) => document.getElementById(k);
  const f = run.finding;
  id("timeline").replaceChildren();

  for (const step of run.steps) {
    if (step.nodeId === "input" || step.nodeId === "final") continue;
    const li = document.createElement("li");
    li.textContent = step.nodeId + " " + step.startedAt.slice(11, 19) + " UTC";
    id("timeline").appendChild(li);
  }

  id("checks").replaceChildren();
  const checks = [
    ["Reproduction", f.confirmed ? "Confirmed" : "Unverified"],
    ["Tirion repair", "Not run"],
    ["Vortex", "Unavailable"],
    ["SonarQube Cloud", "Unverified"],
    ["Human review", "Pending"],
  ];

  for (const [label, status] of checks) {
    const div = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = status;
    div.appendChild(dt);
    div.appendChild(dd);
    id("checks").appendChild(div);
  }

  id("evidence").textContent =
    [f.original, f.repeat].filter((t) => t.exit === 1).length +
    " of 2 failures. Isolated exit " +
    f.control.exit;

  id("receipts").replaceChildren();
  const keys = ["original", "reverse", "repeat", "control", "reduced"];
  for (const key of keys) {
    const t = f[key];
    const p = document.createElement("p");
    p.textContent =
      key +
      " seed " +
      t.seed +
      ", exit " +
      t.exit +
      ", " +
      t.durationMs +
      " ms";
    id("receipts").appendChild(p);
  }
}
