import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { git } from "./guard.js";
import { checkGate } from "./gate.js";
import { observe } from "./observe.js";
import { Ledger } from "./ledger.js";

const number = Number(process.argv[2]);
assert.strictEqual(process.argv.length, 3, "exactly 3 argv");
assert(
  Number.isFinite(number) && number > 0 && Number.isInteger(number),
  "positive safe integer",
);
assert.strictEqual(
  git(".", "remote", "get-url", "origin"),
  "https://github.com/Om-Rohilla/firstlight.git",
);

const sha = git(".", "rev-parse", "HEAD");
mkdirSync(".state/reviews", { recursive: true });

const db = new Ledger(".state/reviews/" + number + ".sqlite");
try {
  db.set("intent", { number, sha, utc: new Date().toISOString() });
  db.set("receipt", null);

  const a = observe(number, sha, db);
  const b = observe(number, sha, db);
  assert.deepEqual(a, b);
  assert.strictEqual(git(".", "rev-parse", "HEAD"), sha);

  const gate = checkGate(b);
  const receipt = {
    number,
    sha,
    main: b.main,
    runId: b.run?.id,
    jobId: b.job?.id,
    conclusion: b.job?.conclusion,
    gate,
    utc: new Date().toISOString(),
  };
  db.set("receipt", receipt);
  console.log(receipt);

  if (gate !== "VERIFIED") {
    process.exitCode = 1;
  }
} catch {
  db.set("receipt", { number, sha, gate: "BLOCKED" });
  console.log("BLOCKED");
  process.exitCode = 1;
} finally {
  db.close();
}
