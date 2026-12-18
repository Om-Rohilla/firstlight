import type { Reporter, TestCase } from "vitest/node";

export default class OrderReporter implements Reporter {
  private readonly ids: string[] = [];

  onTestCaseReady(test: TestCase): void {
    this.ids.push(test.id);
  }

  onTestCaseResult(test: TestCase): void {
    const result = test.result();

    if (result.state === "skipped" || result.state === "pending") {
      return;
    }

    console.log(
      "FL_TRIAL " +
        JSON.stringify({
          index: this.ids.indexOf(test.id),
          name: test.fullName,
          state: result.state,
          message: result.errors?.[0]?.message?.slice(0, 300) ?? "",
          durationMs: test.diagnostic()?.duration ?? 0,
        }),
    );
  }
}
