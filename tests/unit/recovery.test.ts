import { test, expect } from "vitest";
import { Ledger } from "../../src/ledger.js";
import { investigate } from "../../src/investigate.js";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mkdtempSync } from "node:fs";

test("recovery", async () => {
  const file = "tests/fixtures/order.spec.ts";
  const path = join(mkdtempSync(join(tmpdir(), "firstlight-")), "case.sqlite");
  const db = new Ledger(path);
  const code =
    "import {Ledger} from './dist/ledger.js'; import {investigate} from './dist/investigate.js'; await investigate(new Ledger(process.argv[1]),process.argv[2])";
  const child = spawn(process.execPath, [
    "--input-type=module",
    "-e",
    code,
    path,
    file,
  ]);
  const done = once(child, "exit");
  for (let i = 0; i < 400; i++) {
    if (db.get("original")) break;
    await sleep(25);
  }
  child.kill("SIGKILL");
  await done;
  const original = db.get("original");
  expect(original).toBeDefined();
  expect(db.get("reduced")).toBeUndefined();
  const result = await investigate(db, file);
  expect(result.confirmed).toBe(true);
  expect(result.original).toEqual(original);
  expect(result.reduced.steps.length).toBe(2);
  db.close();
});
