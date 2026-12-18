import { BookingService } from "../../sample/booking.js";
import { test, expect } from "vitest";

test("same seat reserved twice without time change returns true then false", () => {
  const service = new BookingService();

  const firstResult = service.reserve("A");
  expect(firstResult).toBe(true);

  const secondResult = service.reserve("A");
  expect(secondResult).toBe(false);
});

test("mutable now starting at zero, reserve A, advance now by exactly 60000, expect reserve A true", () => {
  let fakeNow = 0;
  const service = new BookingService(() => fakeNow);

  // Reserve seat A when time is 0
  const firstResult = service.reserve("A");
  expect(firstResult).toBe(true);

  // Advance time by exactly 60000ms (the expiry window)
  fakeNow = 60000;

  // Now reservation should succeed because current time equals expiry threshold
  const secondResult = service.reserve("A");
  expect(secondResult).toBe(true);
});
