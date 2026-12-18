const el = id => document.getElementById(id);

function show() {
  const data = JSON.parse(el("data").textContent);
  const run = data[el("history").selectedIndex];
  const f = run.finding;
  const v = run.verification;

  el("identity").textContent = run.repo + " · Report " + run.id + " · Code version " + run.branch;
  el("updated").textContent = "Recorded · " + new Date(run.updated).toUTCString();
  el("verdict").textContent = run.patch ? "Blocked" : "No fix yet";

  if (f.confirmed) {
    document.querySelector("h1").textContent = "Why did the seat test fail?";
    const summary = "One test books seat A. A later test expects a free seat, but the booking is still there.";
    const cause = "Try Check alone. The seat is free. Switch back to Book first to see the failure. These controls replay saved results.";
    el("summary").textContent = summary;
    el("cause").textContent = cause;
  } else {
    document.querySelector("h1").textContent = "What changed between runs?";
    el("summary").textContent = "Test order could not explain the failure.";
    el("cause").textContent = "Compare the recorded runs to see what changed.";
  }

  el("action").textContent = run.patch ? "Wait for automated code checks and a person to review this change before merging it." : "No fix was tested in this report. Give each test a fresh set of bookings, then try the same order again.";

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
    summaryText.textContent += " The proposed fix passed on this computer.";
    [[v.replayed, "Repeat runs"], [v.heldOut, "New shuffles"], [v.distinctOrders, "Test orders"]].forEach(([count, label]) => {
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