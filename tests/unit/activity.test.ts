import { expect, describe, it } from "vitest";
import { mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Ledger } from "../../src/ledger.js";
import { activity } from "../../src/activity.js";

describe("activity", () => {
  it("returns empty array when no checkpoint exists", () => {
    const cwd = process.cwd();
    const dir = mkdtempSync(join(tmpdir(), "activity-"));
    process.chdir(dir);
    try {
      expect(activity()).toEqual([]);
      mkdirSync(".state");
      const db = new Ledger(".state/example.sqlite");
      const cp = {
        phase: "after_superstep",
        createdAt: "now",
        nextNodeIds: ["scout"],
        superstep: 0,
        state: { input: { caseId: "example" } },
      };
      db.set("checkpoint", cp);
      expect(activity()).toMatchObject([
        { id: "example", next: "scout", trials: 0 },
      ]);
      db.set("checkpoint", { ...cp, phase: "finished" });
      db.close();
      expect(activity()).toEqual([]);
    } finally {
      process.chdir(cwd);
    }
  });
});
