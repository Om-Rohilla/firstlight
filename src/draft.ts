import assert from "node:assert/strict";
import type { Pull } from "./gate.js";

export type Candidate = Pull & { draft: boolean; body: string | null };

export interface Target {
  caseId: string;
  branch: string;
  head: string;
  base: string;
}

export function validateTarget(t: Target): void {
  assert.match(t.caseId, /^[a-zA-Z0-9_-]{1,48}$/);
  assert.strictEqual(t.branch, "firstlight/" + t.caseId);
  assert.match(t.head, /^[a-f0-9]{40}$/);
  assert.match(t.base, /^[a-f0-9]{40}$/);
  assert.notStrictEqual(t.head, t.base);
}

export function confirmDraft(t: Target, found: Candidate[]): number {
  validateTarget(t);
  assert.strictEqual(found.length, 1);
  const pr = found[0];
  assert.ok(pr.number > 0 && Number.isSafeInteger(pr.number));
  assert.strictEqual(pr.state, "open");
  assert.strictEqual(pr.draft, true);
  assert.strictEqual(pr.head.repo.full_name, "Om-Rohilla/firstlight");
  assert.strictEqual(pr.base.repo.full_name, "Om-Rohilla/firstlight");
  assert.strictEqual(pr.base.ref, "main");
  assert.strictEqual(pr.head.ref, t.branch);
  assert.strictEqual(pr.head.sha, t.head);
  assert.strictEqual(pr.base.sha, t.base);
  const marker = "<!-- firstlight:" + t.caseId + " -->";
  assert.ok(typeof pr.body === "string");
  const lines = pr.body.split(/\r?\n/);
  const markerLines = lines.filter((line) => line.includes("<!-- firstlight:"));
  assert.deepEqual(markerLines, [marker]);
  return pr.number;
}
