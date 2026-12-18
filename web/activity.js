(function () {
  document.getElementById("activity")?.remove();
  if (location.origin !== "http://127.0.0.1:4317") return;

  const panel = document.createElement("section");
  panel.id = "activity";
  panel.className = "panel";
  panel.hidden = true;
  panel.role = "status";
  document.querySelector(".lead").after(panel);
  async function refresh() {
    const section = document.getElementById("activity");
    if (!section) return;

    try {
      const res = await fetch("/activity", { cache: "no-store" });
      if (!res.ok) throw new Error();

      const rows = await res.json();

      if (!Array.isArray(rows)) {
        section.hidden = false;
        section.textContent = "Progress offline. Reconnecting…";
        return;
      }

      document.querySelector(".lead").hidden =
        rows.length > 0 && !document.getElementById("history").options.length;
      if (rows.length === 0) {
        section.hidden = true;
        section.textContent = "";
        return;
      }

      section.hidden = false;
      section.style.whiteSpace = "pre-line";
      section.style.marginBottom = "24px";
      section.style.overflowWrap = "anywhere";

      const lines = rows.map((row) => {
        const steps = {
          scout: "Look for tests that share data",
          experiment: "Run the tests in different orders",
          diagnose: "Compare failures with passing checks",
          plan: "Suggest a change to the test setup",
          challenge: "Review the plan and missing checks",
          pending: "Wait for the next step",
          final: "Save the investigation"
        };
        let line = "Investigation progress · " + row.id;
        if (row.next) line += "\nNext step · " + (steps[row.next] || row.next);
        if (row.step !== undefined) line += "\nSaved step " + row.step;
        if (row.trials !== undefined)
          line += " · " + row.trials + " of 5 test runs saved";
        if (row.at)
          line += "\nSaved " + row.at.slice(0, 19).replace("T", " ") + " UTC";
        if (row.attempts) line += "\nShift attempt " + row.attempts;
        if (row.slots !== undefined)
          line += "\nModel requests reserved · " + row.slots + " of 24";
        if (row.id) line += "\nIf the process stopped, restart it with the same report ID. Saved results will be reused.";
        return line;
      });

      section.textContent = lines.join("\n");
    } catch (err) {
      const section = document.getElementById("activity");
      if (section) {
        section.hidden = false;
        section.style.whiteSpace = "pre-line";
        section.style.marginBottom = "24px";
        section.style.overflowWrap = "anywhere";
        section.textContent = "Progress offline. Reconnecting…";
      }
    } finally {
      setTimeout(refresh, 3000);
    }
  }

  void refresh();
})();