import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Ledger } from "./ledger.js";
import { git, target, guard } from "./guard.js";
import { runWorkflow } from "./workflow.js";
import type { Finding } from "./investigate.js";
import { repair } from "./repair.js";
import assert from "node:assert/strict";

const main = async () => {
  const id = process.argv[2];
  const pathToPreparedWorktree = process.argv[3];

  if (process.argv.length !== 4 || !id || !pathToPreparedWorktree) {
    throw new Error(
      "Usage: node dist/rehearse.js CASE_ID PATH_TO_PREPARED_WORKTREE",
    );
  }

  if (!/^[a-zA-Z0-9_-]{1,48}$/.test(id)) {
    throw new Error(`Invalid case ID: ${id}`);
  }

  const root = resolve(process.argv[3]);

  const status = await git(".", "status", "--porcelain");
  if (status !== "") {
    throw new Error(
      "Dirty worktree. Run git status and clean before rehearsing.",
    );
  }

  const sha = await git(".", "rev-parse", "HEAD");

  mkdirSync(".state", { recursive: true });

  const lock = new DatabaseSync(".state/writer.lock");
  lock.exec("BEGIN EXCLUSIVE");

  const db = new Ledger(".state/" + id + ".sqlite");

  console.log(`PID ${process.pid}`);

  try {
    const repairBase = db.get<string>("repairBase");
    if (repairBase === undefined) {
      assert(
        !db.get("checkpoint") && !db.get("shift") && !db.get("fingerprint"),
        "Use a fresh repair ID",
      );
      guard(root, sha, false);
      db.set("repairBase", sha);
      db.set("root", root);
    } else {
      const savedRoot = db.get<string>("root");
      if (savedRoot !== root || repairBase !== sha) {
        throw new Error(
          "Mismatched repairBase or root. Re-run with clean state.",
        );
      }
    }

    const checkpoint = db.get<{ phase: string }>("checkpoint");
    if (checkpoint?.phase !== "finished") {
      const wf = await runWorkflow(db, target, id);
      if (wf.status !== "succeeded") {
        throw new Error(`Workflow failed: ${wf.status}`);
      }
    }

    const f = db.get<Finding>("finding");
    assert(
      f && f.confirmed && f.original.sha === sha && f.original.file === target,
      "Invalid finding state.",
    );

    const result = await repair(db, id, root, f);

    console.log("patch:", result.patch);
    console.log("replayed:", result.replayed);
    console.log("heldOut:", result.heldOut);
    console.log("distinctOrders:", result.distinctOrders);
    console.log("BLOCKED. No Vortex or Cloud approval.");
  } finally {
    db.close();
    lock.close();
  }
};

await main();
