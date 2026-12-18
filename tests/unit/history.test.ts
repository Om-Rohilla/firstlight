import { it, expect } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Ledger } from "../../src/ledger.js";
import { investigate } from "../../src/investigate.js";
import { remember, prior } from "../../src/history.js";

it("reproduces, scopes and deduplicates a confirmed failure", async () => {
  const dir = mkdtempSync(join(tmpdir(), "firstlight-memory-"));
  const path = join(dir, "history.json");
  const db = new Ledger(":memory:");
  const file = "tests/fixtures/order.spec.ts";

  try {
    const f = await investigate(db, file);

    expect(f.confirmed).toBe(true);

    await remember({ ...f, confirmed: false }, path);
    expect(await prior(file, path)).toEqual([]);

    await remember(f, path);
    await remember(f, path);
    expect(await prior(file, path)).toEqual([
      expect.stringMatching(/^Booking order [a-f0-9]{64}$/),
    ]);

    const path2 = join(dir, "history.json");
    expect(await prior("tests/fixtures/candidate.spec.ts", path2)).toEqual([]);
  } finally {
    db.close();
    import("node:fs").then((fs) =>
      fs.rmSync(dir, { recursive: true, force: true }),
    );
  }
});
