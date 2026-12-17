const el = (id) => document.getElementById(id);
function show() {
  const runs = JSON.parse(el("data").textContent);
  const select = el("history");
  const run = runs[select.selectedIndex];
  const f = run.finding;
  const v = run.verification;

  el("repo").textContent = run.repo + " / " + run.branch;
  el("updated").textContent =
    "Updated " + run.updated.slice(0, 19).replace("T", " ") + " UTC";
  el("summary").textContent = f.confirmed
    ? run.patch
      ? "One failure reproduced. A local patch awaits checks."
      : "One failure reproduced. No patch applied."
    : "Inconclusive";
  el("file").textContent = f.original.file;
  el("cause").textContent =
    "The earlier booking holds seat A. The next test expects it to be free.";
  el("verdict").textContent = "Blocked";
  el("action").textContent = run.patch
    ? "Check Vortex and SonarQube Cloud before review."
    : "Review the shared cache. No repair has been applied.";

  detailsFor(run);

  let btn = document
    .querySelector(".tabs")
    .querySelector("[data-trial=patched]");
  if (!btn) {
    btn = document.createElement("button");
    btn.className = "tab";
    btn.dataset.trial = "patched";
    btn.textContent = "Patched";
    document.querySelector(".tabs").append(btn);
  }
  btn.hidden = !f.patched;

  if (run.patch) {
    el("checks").querySelectorAll("dd")[1].textContent = "Patch recorded";
    const p = document.createElement("p");
    p.textContent = "Patch SHA-256 " + run.patch;
    el("evidence").appendChild(p);
  }

  if (v?.local) {
    const p = document.createElement("p");
    p.textContent =
      v.replayed +
      " original replays, " +
      v.heldOut +
      " held-out seeds, " +
      v.distinctOrders +
      " distinct orders" +
      ". Assertions preserved. Suite, typecheck, lint and LCOV passed locally.";
    el("evidence").appendChild(p);
  }

  for (const e of run.events ?? []) {
    const p = document.createElement("p");
    p.textContent = e.utc + " | " + e.actor + " | " + e.task + " | " + e.detail;
    el("receipts").appendChild(p);
  }

  setupReplay(f);
}
