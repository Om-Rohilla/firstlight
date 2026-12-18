import { test, expect } from "vitest";
import { mkdtempSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { Ledger } from "../../src/ledger.js";
import { reconcileDraft } from "../../src/reconcile.js";

test("recovers a lost draft receipt after SIGKILL", () => {
  const tmpDir = mkdtempSync(join(tmpdir(), "draft-"));
  const path = join(tmpDir, "local.sqlite");
  const t = {
    caseId: "sample",
    branch: "firstlight/sample",
    head: "a".repeat(40),
    base: "b".repeat(40),
  };

  const code = `
import { Ledger } from "./dist/ledger.js";
import { reconcileDraft } from "./dist/reconcile.js";
import { writeFileSync } from "node:fs";

const db = new Ledger(process.argv[1]);
reconcileDraft(db, JSON.parse(process.argv[2]), () => [], () => {
  writeFileSync(process.argv[1] + ".effect", "created", { flag: "wx" });
  process.kill(process.pid, "SIGKILL");
});
`;

  const result = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", code, path, JSON.stringify(t)],
    {
      encoding: "utf-8",
      timeout: 5000,
    },
  );

  expect(result.signal).toBe("SIGKILL");
  expect(existsSync(path + ".effect")).toBe(true);

  const db = new Ledger(path);
  expect(db.get("draft:intent")).toEqual(t);
  expect(db.get("draft:number")).toBeUndefined();

  const repo = { full_name: "Om-Rohilla/firstlight" };
  const pr = {
    state: "open",
    draft: true,
    body: "<!-- firstlight:sample -->",
    number: 7,
    head: { ref: t.branch, sha: t.head, repo },
    base: { ref: "main", sha: t.base, repo },
  };

  let calls = 0;
  const create = () => {
    calls++;
  };

  expect(() => reconcileDraft(db, t, () => [], create)).toThrow();
  expect(reconcileDraft(db, t, () => [pr], create)).toBe(7);
  expect(db.get("draft:number")).toBe(7);
  expect(calls).toBe(0);

  db.close();
});
