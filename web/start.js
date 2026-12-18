function reportOption(run, i) {
  let label = "Test order";
  if (run.patch) label = "Fix review";
  else if (run.events?.some(e => e.actor === "github")) label = "GitHub check";
  else if (run.events?.length) label = "Timed run";
  const date = new Date(run.updated).toUTCString();
  const option = new Option(label + " · " + date.slice(5, 11) + " " + date.slice(17, 22) + " UTC", String(i));
  option.dataset.id = run.id;
  option.title = run.id;
  return option;
}

const runs = JSON.parse(el("data").textContent);

// Poll root with no-store every 10s if origin is exactly http://127.0.0.1:4317
if (location.origin === "http://127.0.0.1:4317") {
  const status = document.createElement("div");
  status.id = "status";
  status.role = "status";
  status.hidden = true;
  el("updated").after(status);

  let lastData = el("data").textContent;
  const poll = async () => {
    try {
      const res = await fetch("/", { cache: "no-store" });
      if (!res.ok) throw Error();

      const text = await res.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, "text/html");
      const newData = doc.getElementById("data")?.textContent ?? "";

      status.hidden = true;
      status.textContent = "";
      if (newData !== lastData) {
        if (!JSON.parse(newData).length || !JSON.parse(lastData).length)
          return location.reload();
        lastData = newData;
        el("data").textContent = newData;

        // Refresh history options with parsed run.id and their indexes
        const newRuns = JSON.parse(newData);
        const select = el("history");
        const saved = select.selectedOptions[0]?.dataset.id;
        select.replaceChildren();
        newRuns.forEach((run, i) => select.add(reportOption(run, i)));

        // Retain selected id if it still exists
        const selectedIndex = Array.from(select.options).findIndex(
          (opt) => opt.dataset.id === saved,
        );
        if (selectedIndex !== -1 && newRuns[selectedIndex]) {
          select.selectedIndex = selectedIndex;
        }

        show();
      }
    } catch (e) {
      status.textContent = "Offline · Showing the last saved recording.";
      status.hidden = false;
    }
  };

  window.setInterval(poll, 10000);
}

const select = el("history");
select.replaceChildren();
runs.forEach((run, i) => select.add(reportOption(run, i)));
if (runs.length === 0) {
  el("summary").textContent = "No runs yet";
  document.querySelector("h1").textContent = "Find tests that break each other";
  el("updated").textContent = "FirstLight booking example";
  el("welcome").hidden = false;
  document
    .querySelectorAll(".grid,.rail,details,#export,#history")
    .forEach((n) => (n.hidden = true));
} else {
  select.onchange = show;
  const savedRun = Number(document.documentElement.dataset.run);
  if (Number.isInteger(savedRun) && savedRun >= 0 && savedRun < runs.length) {
    select.selectedIndex = savedRun;
  }
  show();
}

el("export").onclick = () => {
  const snapshot = document.documentElement.cloneNode(true);
  snapshot.querySelector("#activity")?.remove();
  snapshot.querySelector("#status")?.remove();
  snapshot.dataset.run = String(select.selectedIndex);
  const blob = new Blob(
    ["<!DOCTYPE html>" + snapshot.outerHTML],
    { type: "text/html" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "firstlight.html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
