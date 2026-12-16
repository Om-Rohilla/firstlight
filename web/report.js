const el = (id) => document.getElementById(id);
function show() {
  const runs = JSON.parse(el("data").textContent);
  const select = el("history");
  const run = runs[select.selectedIndex];
  const f = run.finding;
  el("repo").textContent = run.repo + " / " + run.branch;
  el("updated").textContent =
    "Updated " + run.updated.slice(0, 19).replace("T", " ") + " UTC";
  el("summary").textContent = f.confirmed
    ? "One failure reproduced. No patch applied."
    : "Inconclusive";
  el("file").textContent = f.original.file;
  el("cause").textContent = f.confirmed
    ? "The earlier booking holds seat A. The next test expects it to be free."
    : "Compare the controls before diagnosing a cause.";
  el("verdict").textContent = "Blocked";
  el("action").textContent =
    "Review the shared cache. No repair has been applied.";
  detailsFor(run);
  setupReplay(f);
}
