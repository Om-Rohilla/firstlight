import { test, expect } from "vitest";
import { Ledger } from "../../src/ledger.js";
import { connect } from "../../src/connect.js";

test("never retry uncertain draft", () => {
  const db = new Ledger(":memory:");
  const t = {
    caseId: "a",
    branch: "firstlight/a",
    base: "a".repeat(40),
    head: "b".repeat(40),
  };
  let writes = 0;

  const api = (path: string, payload?: object) => {
    if (payload) {
      writes++;
      expect(payload).toMatchObject({
        draft: true,
        base: "main",
        head: t.branch,
      });
      throw new Error("timeout");
    }
    if (path.startsWith("pulls?")) return [];
    return { sha: path === "commits/main" ? t.base : t.head };
  };

  expect(() => connect(db, t, false, api)).toThrow();
  expect(writes).toBe(0);

  expect(() => connect(db, t, true, api)).toThrow("timeout");
  expect(() => connect(db, t, true, api)).toThrow();
  expect(writes).toBe(1);

  db.close();
});
