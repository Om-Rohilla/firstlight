import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/fixtures/**/*.spec.ts", "tests/unit/booking.test.ts"],
    fileParallelism: false,
    retry: 0,
    maxConcurrency: 1,
    reporters: ["./src/reporter.ts"],
  },
});
