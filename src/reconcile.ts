import assert from "node:assert/strict";
import {
  validateTarget,
  confirmDraft,
  type Target,
  type Candidate,
} from "./draft.js";
import { Ledger } from "./ledger.js";

export function reconcileDraft(
  db: Ledger,
  t: Target,
  list: () => Candidate[],
  create?: () => void,
): number {
  validateTarget(t);
  const intent = db.get<Target>("draft:intent");
  const number = db.get<number>("draft:number");

  if (intent !== undefined) {
    assert.deepEqual(intent, t);
  } else {
    assert.equal(number, undefined);
  }

  let found = list();

  if (found.length === 0 && intent === undefined && create) {
    db.set("draft:intent", t);
    create();
    found = list();
  }

  const id = confirmDraft(t, found);

  if (number !== undefined) {
    assert.equal(number, id);
  }

  if (intent === undefined) {
    db.set("draft:intent", t);
  }
  db.set("draft:number", id);

  return id;
}
