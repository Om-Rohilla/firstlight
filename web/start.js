const runs = JSON.parse(el("data").textContent);
const select = el("history");
select.replaceChildren();
runs.forEach((run, i) => select.add(new Option(run.id, String(i))));
if (runs.length === 0) {
  el("summary").textContent = "No runs yet";
  el("updated").textContent = "Run npm run demo -- morning-01";
  document
    .querySelectorAll(".grid,.rail,details,#export,#history")
    .forEach((n) => (n.hidden = true));
} else {
  select.onchange = show;
  show();
}
el("export").onclick = () => {
  const blob = new Blob(
    ["<!DOCTYPE html>" + document.documentElement.outerHTML],
    { type: "text/html" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "firstlight.html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
