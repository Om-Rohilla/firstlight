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
        let line = "Checking test order";
        line += "\nRun " + row.id;
        if (row.next) line += " · " + row.next;
        if (row.step !== undefined) line += "\nCheckpoint " + row.step;
        if (row.trials !== undefined)
          line += " · " + row.trials + " of 5 trials saved";
        if (row.at)
          line += "\nSaved " + row.at.slice(0, 19).replace("T", " ") + " UTC";
        if (row.attempts) line += "\nShift attempt " + row.attempts;
        if (row.slots !== undefined)
          line += "\nModel requests reserved · " + row.slots + " of 24";
        if (row.id) line += "\nIf interrupted, resume the same ID.";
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
