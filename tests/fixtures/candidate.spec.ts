import { describe, it, expect } from "vitest";
import { BookingService } from "../../sample/booking.js";

describe("order fixture", () => {
  let now = 100;
  const sharedService = new BookingService(() => now);

  it("prior booking", () => {
    now += 60000;
    expect(sharedService.reserve("A")).toBe(true);
  });

  it("other seat", () => {
    expect(sharedService.reserve("B")).toBe(true);
  });

  it("available seat", () => {
    expect(sharedService.reserve("A")).toBe(true);
  });
});
