import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { validateTarget, type Target } from "./draft.js";
import { git, target } from "./guard.js";
import type { Ledger } from "./ledger.js";

export function bind(db: Ledger, caseId: string, head: string): Target {
  const base = db.get<string>("repairBase");
  assert.ok(base);

  const t = {
    caseId,
    branch: "firstlight/" + caseId,
    base,
    head,
  };
  validateTarget(t);

  const remoteUrl = git(".", "remote", "get-url", "origin");
  assert.strictEqual(remoteUrl, "https://github.com/Om-Rohilla/firstlight.git");

  const revList = git(".", "rev-list", "--parents", "-n", "1", head);
  assert.strictEqual(revList, head + " " + base);

  const diffNameStatus = git(".", "diff", "--name-status", base, head);
  assert.strictEqual(diffNameStatus, "M\t" + target);

  const diffSummary = git(".", "diff", "--summary", base, head);
  assert.strictEqual(diffSummary, "");

  const patchHash = createHash("sha256")
    .update(execFileSync("/usr/bin/git", ["show", head + ":" + target]))
    .digest("hex");

  const patch = db.get<string>("patch");
  assert.strictEqual(patch, patchHash);

  const verification = db.get<{
    local: boolean;
    patch: string;
    replayed: number;
    heldOut: number;
    example: { sha: string; file: string };
  }>("verification");
  assert.ok(verification);
  assert.strictEqual(verification.local, true);
  assert.strictEqual(verification.patch, patchHash);
  assert.strictEqual(verification.example.sha, base);
  assert.strictEqual(verification.example.file, target);
  assert.strictEqual(verification.replayed, 5);
  assert.strictEqual(verification.heldOut, 20);

  return t;
}
