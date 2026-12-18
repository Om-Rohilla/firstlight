import { trial, type Trial } from "./trial.js";
import type { Ledger } from "./ledger.js";
import { execFileSync } from "node:child_process";
import { npmPath, toolPath } from "./tools.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

export async function verify(
  db: Ledger,
  cwd: string,
  patch: string,
  original: Trial,
): Promise<{
  patch: string;
  replayed: number;
  heldOut: number;
  distinctOrders: number;
  example: Trial;
  local: boolean;
  decision: "BLOCKED";
}> {
  const seeds = [
    original.seed,
    original.seed,
    original.seed,
    original.seed,
    original.seed,
    ...Array.from({ length: 20 }, (_, i) => 900 + i),
  ];

  const results: Trial[] = [];

  for (const [i, seed] of seeds.entries()) {
    const result = await db.once(`${patch}:seed:${i}`, () =>
      trial(original.file, seed, undefined, cwd),
    );
    console.log("recorded trial", i, seed);

    assert.strictEqual(result.exit, 0, `Seed ${i} exited non-zero`);
    assert.strictEqual(result.sha, original.sha, `Seed ${i} sha mismatch`);
    assert.strictEqual(
      result.lockHash,
      original.lockHash,
      `Seed ${i} lockHash mismatch`,
    );
    assert(
      result.steps.every((s) => s.state === "passed"),
      "Failed step",
    );
    const names = result.steps.map((s) => s.name);
    const baseline = original.steps.map((s) => s.name);
    if (i < 5) assert.deepEqual(names, baseline);
    assert.deepEqual(
      names.sort((a, b) => a.localeCompare(b)),
      baseline.sort((a, b) => a.localeCompare(b)),
    );

    results.push(result);
  }

  const distinctOrders = new Set(
    results.map((t) => JSON.stringify(t.steps.map((s) => s.name))),
  ).size;

  for (const name of ["typecheck", "lint", "test", "coverage"]) {
    await db.once(`${patch}:check:${name}`, async () => {
      execFileSync(npmPath, ["run", name], {
        cwd,
        stdio: "ignore",
        env: { PATH: toolPath },
        timeout: 180000,
      });
      return true;
    });
  }

  const lcovContent = readFileSync(join(cwd, "coverage/lcov.info"), "utf8");
  assert(lcovContent.includes("SF:"), "lcov missing SF:");
  assert(lcovContent.includes("DA:"), "lcov missing DA:");

  return {
    patch,
    replayed: 5,
    heldOut: 20,
    distinctOrders,
    example: results[0],
    local: true,
    decision: "BLOCKED",
  };
}
