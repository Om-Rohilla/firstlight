import { describe, it, expect } from "vitest";
import { trial } from "../../src/trial.js";

describe("trial", () => {
  it("seed 1 captures a failing subprocess", async () => {
    const result = await trial("tests/fixtures/order.spec.ts", 1);
    expect(result.exit).toBe(1);
    expect(result.steps.map((s) => s.state)).toEqual([
      "passed",
      "passed",
      "failed",
    ]);
    expect(result.steps[2].message).toContain("expected false");
  });

  it("seed 3 on order.spec.ts exits 0", async () => {
    const result = await trial("tests/fixtures/order.spec.ts", 3);
    expect(result.exit).toBe(0);
  });

  it("available seat pattern on seed 1 exits 0 and steps length is 1", async () => {
    const result = await trial(
      "tests/fixtures/order.spec.ts",
      1,
      "available seat",
    );
    expect(result.exit).toBe(0);
    expect(result.steps.length).toBe(1);
  });

  it("rejects bad path", async () => {
    await expect(trial("nonexistent/path.spec.ts", 1)).rejects.toThrow();
  });

  it("rejects negative seed", async () => {
    await expect(trial("tests/fixtures/order.spec.ts", -1)).rejects.toThrow();
  });

  it("concurrent calls with seeds 1 and 3 produce ordered exit codes [1,0] and same git sha", async () => {
    const [result1, result3] = await Promise.all([
      trial("tests/fixtures/order.spec.ts", 1),
      trial("tests/fixtures/order.spec.ts", 3),
    ]);
    expect([result1.exit, result3.exit]).toEqual([1, 0]);
    expect(result1.sha).toHaveLength(40);
    expect(result1.sha).toBe(result3.sha);
  });
});
