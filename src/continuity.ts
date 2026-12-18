import assert from "node:assert/strict";
import type { Shift, Receipt } from "./journal.js";
import type { Ledger } from "./ledger.js";
import type { Trial } from "./trial.js";

export function continuity(db: Ledger, s: Shift, data: Receipt[]): void {
  assert.strictEqual(s.finished, true);
  assert.strictEqual(s.minutes, 390);
  assert.strictEqual(s.attempt, 1);
  assert(s.epoch >= 36);
  assert(data[0].task === "shift" && data.at(-1)?.task === "finish");

  let previous = 0;
  const keys = new Set<string>();
  let seed = 100;

  for (const e of data) {
    assert.strictEqual(e.attempt, 1);
    assert(e.elapsedMs >= previous && e.elapsedMs - previous <= 720000);
    assert(Math.abs(Date.parse(e.utc) - s.started - e.elapsedMs) < 2000);

    previous = e.elapsedMs;

    if (e.actor === "investigator") {
      const key = e.task;
      if (!keys.has(key)) {
        keys.add(key);
        for (let i = 0; i < 2; i++) {
          const trial = db.get<Trial>(key + ":" + seed);
          assert.ok(trial !== undefined, "Trial must exist");
          assert.strictEqual(trial.seed, seed);
          assert.strictEqual(trial.sha, s.sha);
          assert.strictEqual(trial.steps.length, 3);
          assert.strictEqual(trial.file, "tests/fixtures/order.spec.ts");
          const tStarted = new Date(trial.started).getTime();
          assert(
            tStarted >= s.started &&
              tStarted <= s.started + data.at(-1)!.elapsedMs,
          );
          seed++;
        }
      }
    }
  }

  assert.strictEqual(keys.size, s.epoch);
  assert(previous >= 23400000);
  const modelSlots = db.get<number>("modelSlots");
  assert.ok(modelSlots !== undefined && modelSlots >= 4 && modelSlots <= 24);
}
