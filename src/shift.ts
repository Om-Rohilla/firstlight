import { inputs } from "./input.js";
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { Ledger } from "./ledger.js";
import { record, flush, type Shift } from "./journal.js";
import { runWorkflow } from "./workflow.js";
import { epochs } from "./epochs.js";

import { preflight } from "./night.js";
const { mode, id, minutes, sha, fingerprint } = inputs();
if (mode === "shift" && minutes === 390) preflight(id, sha);
mkdirSync(".state", { recursive: true });

const lock = new DatabaseSync(".state/writer.lock");
lock.exec("BEGIN EXCLUSIVE");

const db = new Ledger(".state/" + id + ".sqlite");
console.log(process.pid);

try {
  let s = db.get<Shift>("shift");

  if (mode === "shift") {
    if (
      s ||
      db.get("checkpoint") ||
      db.get("fingerprint") ||
      db.get("repairBase")
    )
      throw new Error("Already running");
    s = {
      id,
      minutes,
      sha,
      fingerprint,
      started: Date.now(),
      last: Date.now(),
      attempt: 0,
      epoch: 0,
      finished: false,
    };
  }

  if (
    !s ||
    s.fingerprint !== fingerprint ||
    (s.minutes >= 360 && (mode !== "shift" || minutes !== 390))
  )
    throw new Error("Invalid state");

  // ONE shared block for both modes
  if (s.finished) {
    flush(db, s);
  } else {
    s.attempt++;
    db.set("shift", s);
    record(
      db,
      s,
      "scheduler",
      mode,
      minutes === 390 ? "Authorized night run" : "Development run",
    );

    const checkpoint = db.get<{ phase: string }>("checkpoint");
    if (checkpoint?.phase !== "finished") {
      const result = await runWorkflow(db, "tests/fixtures/order.spec.ts", id);
      if (result.status !== "succeeded") throw new Error("Workflow failed");
      record(db, s, "omega", "checkpoint", "Investigation complete");
    }

    await epochs(db, s);
    record(
      db,
      s,
      "scheduler",
      "finish",
      minutes === 390 ? "Night run ended" : "Rehearsal ended",
    );
    s.finished = true;
    db.set("shift", s);
  }
} finally {
  db.close();
  lock.close();
}

execFileSync(process.execPath, ["dist/server.js", "report", "--id", id]);
