const el = id => document.getElementById(id);

function show() {
  const data = JSON.parse(el("data").textContent);
  const run = data[el("history").selectedIndex];
  const f = run.finding;
  const v = run.verification;

  el("repo").textContent = run.repo + " / " + run.branch;
  el("updated").textContent = "Recorded · " + new Date(run.updated).toUTCString();
  el("verdict").textContent = "Blocked";

  if (f.confirmed) {
    const summary = "One test fails after a prior booking.";
    const cause = "An earlier test reserves seat A. The availability check still expects it to be free.";
    el("summary").textContent = summary;
    el("cause").textContent = cause;
  } else {
    el("summary").textContent = "Test order could not explain the failure.";
    el("cause").textContent = "Compare the recorded runs to see what changed.";
  }

  el("action").textContent = run.patch ? "The repair needs Vortex and SonarQube checks on the same revision." : "No patch yet. Inspect the shared booking cache.";

  const link = document.createElement("a");
  link.href = "https://github.com/Om-Rohilla/firstlight/blob/" + f.original.sha + "/" + f.original.file;
  link.textContent = f.original.file + " ↗";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  el("file").replaceChildren(link);

  document.querySelector('[data-trial="patched"]').hidden = !f.patched;

  el("metrics").replaceChildren();
  if (v?.local) {
    el("metrics").hidden = false;
    const summaryText = el("summary");
    summaryText.textContent += " A repair passed local checks.";
    [[v.replayed, "Replays"], [v.heldOut, "New seeds"], [v.distinctOrders, "Orders"]].forEach(([count, label]) => {
      const div = document.createElement("div");
      const number = document.createElement("strong");
      const caption = document.createElement("span");
      number.textContent = count;
      caption.textContent = label;
      div.append(number, caption);
      el("metrics").appendChild(div);
    });
  } else {
    el("metrics").hidden = true;
  }

  detailsFor(run);
  setupReplay(f);
}