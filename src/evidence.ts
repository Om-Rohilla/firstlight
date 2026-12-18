import { Ledger } from "./ledger.js";
import type { Shift, Receipt } from "./journal.js";
import { snapshots } from "./snapshots.js";
import { render } from "./render.js";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

import { continuity } from "./continuity.js";
const args = process.argv.slice(2);
if (args.length !== 2 || args[0] !== "--id") {
  throw new Error("Usage: node evidence.ts --id <id>");
}

const id = args[1];
const validId = /^[a-zA-Z0-9_-]{1,64}$/.test(id);
if (!validId) {
  throw new Error(`Invalid ID format: ${id}`);
}

const allSnapshots = snapshots();
const matchingSnapshot = allSnapshots.find((s) => s.id === id);
if (!matchingSnapshot) {
  throw new Error(`No snapshot found for ID: ${id}`);
}

const db = new Ledger(".state/" + id + ".sqlite");

try {
  const shift = db.get<Shift>("shift");
  if (!shift) {
    throw new Error("Shift not found");
  }
  if (
    !shift.finished ||
    shift.id !== id ||
    shift.sha !== matchingSnapshot.finding.original.sha
  ) {
    throw new Error("Invalid shift state or mismatched SHA");
  }

  const data = db.get<Receipt[]>("events");
  if (!data || data.length === 0) {
    throw new Error("No events found");
  }

  const fileContent = readFileSync("runs/" + id + "/events.jsonl", "utf8");
  assert.strictEqual(matchingSnapshot.phase, "finished");
  const dataStr = data.map((r) => JSON.stringify(r)).join("\n") + "\n";
  assert.strictEqual(dataStr, fileContent, "Event content mismatch");

  for (let i = 0; i < data.length; i++) {
    const receipt: Receipt = data[i];
    assert.strictEqual(
      receipt.seq,
      i + 1,
      `Receipt sequence mismatch at index ${i}`,
    );
    assert.strictEqual(receipt.id, id, `Receipt ID mismatch at index ${i}`);
    assert.strictEqual(
      receipt.sha,
      matchingSnapshot.finding.original.sha,
      `Receipt SHA mismatch at index ${i}`,
    );
    const utc = new Date(receipt.utc).getTime();
    assert(Number.isFinite(utc), `Invalid UTC date at index ${i}`);
    if (i > 0) {
      const prevUtc = new Date(data[i - 1].utc).getTime();
      assert(utc >= prevUtc, `Non-monotone UTC at index ${i}`);
    }
    assert(
      receipt.elapsedMs >= (data[i - 1]?.elapsedMs ?? 0),
      "Time moved backwards",
    );
  }

  const lastElapsed = data[data.length - 1].elapsedMs;
  const expectedDuration = shift.minutes * 60000;
  assert(
    lastElapsed >= expectedDuration,
    `Last elapsedMs ${lastElapsed} < expected ${expectedDuration}`,
  );

  const html = render([matchingSnapshot]);
  assert(
    readFileSync("runs/" + id + "/report.html", "utf8") === html,
    "HTML mismatch",
  );
  assert(
    readFileSync("runs/" + id + "/report.md", "utf8").includes(shift.sha),
    "Markdown SHA mismatch",
  );
  assert(
    html.includes(matchingSnapshot.finding.original.sha),
    "HTML must include original SHA",
  );

  if (shift.minutes >= 360) {
    continuity(db, shift, data);
    console.log(
      "VERIFIED schedule consistency. Unattended operation requires independent review.",
    );
  } else console.log("VERIFIED development evidence");
  console.log(`Event count: ${data.length}`);
  console.log(`Duration: ${(lastElapsed / 1000).toFixed(2)}s`);
  console.log(`Attempts: ${shift.attempt}`);
  console.log(
    shift.minutes === 390 ? "Qualification PENDING" : "Qualification BLOCKED",
  );
} finally {
  db.close();
}
