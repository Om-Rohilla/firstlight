import assert from "node:assert/strict";
import { Ledger } from "./ledger.js";
import { record, type Shift } from "./journal.js";
import { git } from "./guard.js";
import { observe } from "./observe.js";
import { checkGate } from "./gate.js";

export function watch(db: Ledger, s: Shift, read = observe): void {
  const raw = process.env.FIRSTLIGHT_PR;
  if (!raw) return;

  const number = Number(raw);
  assert(
    Number.isSafeInteger(number) && number > 0 && String(number) === raw,
    "PR number must be a safe positive integer",
  );

  record(db, s, "github", "request", `PR ${number}`);

  let detail = "BLOCKED";

  try {
    const head = git(".", "rev-parse", "HEAD");
    if (head !== s.sha) throw new Error("HEAD mismatch");

    const a = read(number, s.sha, db);
    const b = read(number, s.sha, db);
    assert.deepEqual(a, b, "PR state changed between reads");

    assert.equal(git(".", "rev-parse", "HEAD"), s.sha);

    detail = checkGate(b) + ` · PR ${number} · base ${b.main}`;
    if (b.run) {
      detail += ` · https://github.com/Om-Rohilla/firstlight/actions/runs/${b.run.id}`;
    }
    if (b.job) {
      detail += ` · job ${b.job.id}`;
    }
  } catch {
    detail = `BLOCKED · PR ${number} · unavailable or changed`;
  }

  record(db, s, "github", "result", detail);
}
