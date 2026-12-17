import { describe, it, expect } from "vitest";
import { admit } from "../../src/admit.js";
import { readFileSync } from "node:fs";

const base = readFileSync("tests/fixtures/order.spec.ts", "utf8");

describe("admit", () => {
  it("only admits the exact repair", () => {
    const fixed = base
      .replace("describe, it, expect", "describe, it, expect, beforeEach")
      .replace(
        "const sharedService = new BookingService(() => now);",
        "let sharedService = new BookingService(() => now); beforeEach(() => { now = 100; sharedService = new BookingService(() => now); });",
      );

    expect(admit(base, fixed)).toBe(true);
    expect(admit(base, base)).toBe(false);
    expect(admit(base, fixed.replace("it(", "it.skip("))).toBe(false);
    expect(admit(base, fixed.replace("toBe(true)", "toBe(false)"))).toBe(false);
    expect(admit(base, fixed + "// NOSONAR")).toBe(false);
    expect(admit(base, fixed + "setTimeout(()=>{},1000);")).toBe(false);
    expect(admit(base, fixed + "// retry")).toBe(false);
  });
});
