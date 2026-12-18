import { test, expect, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { Ledger } from "../../src/ledger.js";
import { git } from "../../src/guard.js";
import { watch } from "../../src/watch.js";
import type { Receipt } from "../../src/journal.js";

test("watch blocks sensitive output when FIRSTLIGHT_PR is set", () => {
  const db = new Ledger(":memory:");
  const s = {
    id: randomUUID(),
    started: Date.now(),
    sha: git(".", "rev-parse", "HEAD"),
    fingerprint: "qa",
    minutes: 5,
    last: Date.now(),
    epoch: 0,
    attempt: 1,
    finished: false,
  };
  let calls = 0;
  const unavailable = (): never => {
    calls++;
    throw new Error("sensitive");
  };

  try {
    vi.stubEnv("FIRSTLIGHT_PR", "");
    watch(db, s, unavailable);
    expect(calls).toBe(0);

    vi.stubEnv("FIRSTLIGHT_PR", "1");
    watch(db, s, unavailable);
    expect(calls).toBe(1);

    const rows = db.get<Receipt[]>("events")!;
    expect(rows.map((e) => e.task)).toEqual(["request", "result"]);
    expect(rows[1].detail).toContain("BLOCKED");
    expect(rows[1].detail).not.toContain("sensitive");
  } finally {
    vi.unstubAllEnvs();
    db.close();
  }
});
