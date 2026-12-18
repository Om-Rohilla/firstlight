import { DatabaseSync } from "node:sqlite";
import { existsSync, readdirSync } from "node:fs";
import { read } from "./snapshots.js";

interface CP {
  phase: string;
  createdAt: string;
  nextNodeIds: string[];
  superstep: number;
  state: { input: { caseId: string } };
}

export function activity() {
  const rows = [];
  const directory = ".state";

  if (!existsSync(directory)) return [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.match(/^[a-zA-Z0-9_-]{1,64}\.sqlite$/))
      continue;

    const id = entry.name.slice(0, -7);
    const db = new DatabaseSync(".state/" + entry.name, { readOnly: true });

    try {
      db.exec("BEGIN");
      const cp = read<CP>(db, "checkpoint");

      if (!cp || cp.state.input.caseId !== id || cp.phase === "finished")
        continue;

      const trials = [
        "original",
        "reverse",
        "repeat",
        "control",
        "reduced",
      ].filter((k) => read(db, k) !== undefined).length;

      rows.push({
        id,
        at: cp.createdAt,
        step: cp.superstep,
        next: cp.nextNodeIds[0] ?? "pending",
        trials,
        slots: read<number>(db, "modelSlots"),
        attempts: read<{ attempt: number }>(db, "shift")?.attempt,
      });
    } finally {
      db.close();
    }
  }

  return rows;
}
