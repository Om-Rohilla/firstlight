import type { Ledger } from "./ledger.js";
import type { Finding } from "./investigate.js";
import { guard } from "./guard.js";
import { delegate } from "./worker.js";
import { verify } from "./verify.js";
import { reserve } from "./budget.js";
import assert from "node:assert/strict";

export async function repair(db: Ledger, id: string, root: string, f: Finding) {
  assert(f.confirmed);
  const sha = f.original.sha;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const prefixKey = "worker:" + attempt;
    let outcome = db.get<{ status: string; exit?: number }>(prefixKey);

    if (!outcome) {
      // First throw BLOCKED on db.get(key+":intent") because ambiguous effects must not repeat
      const intent = db.get<string>(prefixKey + ":intent");
      if (intent !== undefined) {
        throw new Error("BLOCKED");
      }

      guard(root, sha, false);
      reserve(db, 6);
      db.set(prefixKey + ":intent", { sha, utc: new Date().toISOString() });
      outcome = await delegate(db, root, id, f, attempt);
      db.set(prefixKey, outcome);
    }

    if (outcome.status !== "succeeded" || outcome.exit !== 0) {
      continue;
    }

    const patch = guard(root, sha, true);
    assert(patch.length > 0, "patch must be nonempty");

    const existingPatch = db.get<string>("patch");
    if (existingPatch !== undefined && existingPatch !== patch) {
      throw new Error("patch mismatch");
    }
    db.set("patch", patch);

    console.log("Checking patch" + patch);

    const result = await verify(db, root, patch, f.original);

    // Recheck guard(root,sha,true)===patch
    const recheckedPatch = guard(root, sha, true);
    if (recheckedPatch !== patch) {
      throw new Error("guard mismatch after verification");
    }

    db.set("verification", result);
    return result;
  }

  throw new Error("BLOCKED. Repair failed.");
}
