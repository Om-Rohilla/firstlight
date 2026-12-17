import { it, expect } from "vitest";
import { reserve } from "../../src/budget.js";
import { Ledger } from "../../src/ledger.js";

it("blocks the 25th reservation", () => {
  const db = new Ledger(":memory:");
  for (let i = 0; i < 24; i++) {
    reserve(db, 1);
  }
  expect(db.get("modelSlots")).toBe(24);
  expect(() => reserve(db, 1)).toThrow();
  expect(() => reserve(db, 6)).toThrow();
  expect(db.get("modelSlots")).toBe(24);
  db.close();
});
