import { describe, it, expect } from "vitest";
import { Ledger } from "../../src/ledger.js";
import { record, flush, type Shift } from "../../src/journal.js";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

describe("journal", () => {
  it("records events and persists to file", () => {
    const db = new Ledger(":memory:");
    const s: Shift = {
      id: randomUUID(),
      started: Date.now(),
      minutes: 1,
      sha: "abcdef",
      fingerprint: "foo",
      last: Date.now(),
      epoch: 0,
      attempt: 1,
      finished: false,
    };

    record(db, s, "scout", "check", "ok");
    const fileContent = readFileSync(`runs/${s.id}/events.jsonl`, "utf8");
    expect(JSON.parse(fileContent.trim())).toMatchObject({
      seq: 1,
      id: s.id,
      sha: s.sha,
      actor: "scout",
    });

    flush(db, s);
    const fileContentAfter = readFileSync(`runs/${s.id}/events.jsonl`, "utf8");
    expect(fileContentAfter).toBe(fileContent);

    db.close();
  });

  it("epochs returns early when no events", async () => {
    const db = new Ledger(":memory:");
    const s: Shift = {
      id: randomUUID(),
      started: Date.now() - 61000,
      minutes: 1,
      sha: "abcdef",
      fingerprint: "foo",
      last: Date.now(),
      epoch: 0,
      attempt: 1,
      finished: false,
    };

    const { epochs } = await import("../../src/epochs.js");
    await epochs(db, s);
    expect(db.get("events")).toBeUndefined();
  });
});
