import { test, expect, vi } from "vitest";
import { preflight } from "../../src/night.js";
import { mainCheck } from "../../src/maincheck.js";

test("preflight blocks a missing run authorization", () => {
  vi.stubEnv("FIRSTLIGHT_APPROVED_RUN", undefined);
  expect(() => preflight("blocked", "a".repeat(40))).toThrow(/BLOCKED/);
  vi.unstubAllEnvs();
});

test("mainCheck refuses a stale revision before reading the workflow", () => {
  const calls: string[] = [];
  const get = (path: string) => {
    calls.push(path);
    return { sha: "b".repeat(40) };
  };
  expect(() => mainCheck("a".repeat(40), get)).toThrow();
  expect(calls).toEqual(["commits/main"]);
});
