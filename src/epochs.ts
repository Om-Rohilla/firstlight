import {
  planOmegaDurableTaskSchedule,
  omegaDurableTaskScheduleRunKey,
} from "@future-agi/omega-core";
import { setTimeout as sleep } from "node:timers/promises";
import { trial } from "./trial.js";
import type { Ledger } from "./ledger.js";
import { record, type Shift } from "./journal.js";

import { watch } from "./watch.js";

export async function epochs(db: Ledger, s: Shift) {
  watch(db, s);
  const deadline = s.started + s.minutes * 60000;
  while (Date.now() < deadline) {
    const plan = planOmegaDurableTaskSchedule({
      taskId: "seeds",
      scheduleId: s.id,
      cadence: "interval",
      lastRunAt: new Date(s.last).toISOString(),
      intervalMs: 600000,
    });

    if (!plan.due) {
      record(
        db,
        s,
        "scheduler",
        "idle",
        `Next observation ${new Date(Math.min(s.last + 600000, deadline)).toISOString()}`,
      );
      await sleep(
        Math.max(1, Math.min(s.last + 600000, deadline) - Date.now()),
      );
      continue;
    }

    const key = omegaDurableTaskScheduleRunKey(plan);
    const seed1 = 100 + s.epoch * 2;
    const seed2 = seed1 + 1;

    record(
      db,
      s,
      "investigator",
      key,
      JSON.stringify([
        { seed: seed1, sha: s.sha },
        { seed: seed2, sha: s.sha },
      ]),
    );

    const [result1, result2] = await Promise.all([
      db.once(key + ":" + seed1, () =>
        trial("tests/fixtures/order.spec.ts", seed1),
      ),
      db.once(key + ":" + seed2, () =>
        trial("tests/fixtures/order.spec.ts", seed2),
      ),
    ]);

    if (result1.sha !== s.sha || result2.sha !== s.sha) {
      throw new Error(
        `SHA mismatch: expected ${s.sha}, got ${result1.sha} and ${result2.sha}`,
      );
    }

    const observations = [
      {
        seed: seed1,
        exit: result1.exit,
        durationMs: result1.durationMs,
        observed: result1.steps.map((s) => s.name),
      },
      {
        seed: seed2,
        exit: result2.exit,
        durationMs: result2.durationMs,
        observed: result2.steps.map((s) => s.name),
      },
    ];

    record(db, s, "investigator", key, JSON.stringify(observations));

    s.epoch += 1;
    watch(db, s);
    s.last = Date.now();
    db.set("shift", s);
  }
}
