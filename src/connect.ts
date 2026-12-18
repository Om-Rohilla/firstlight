import assert from "node:assert/strict";
import { remote } from "./remote.js";
import { reconcileDraft } from "./reconcile.js";
import type { Ledger } from "./ledger.js";
import type { Candidate, Target } from "./draft.js";

function connect(
  db: Ledger,
  t: Target,
  publish: boolean,
  api = remote,
): number {
  const refs = () => {
    assert.equal((api("commits/main") as { sha: string }).sha, t.base);
    assert.equal(
      (api("commits/" + encodeURIComponent(t.branch)) as { sha: string }).sha,
      t.head,
    );
  };
  const list = () => {
    refs();
    const found = api(
      "pulls?state=all&per_page=100&head=" +
        encodeURIComponent("Om-Rohilla:" + t.branch),
    ) as Candidate[];
    assert(Array.isArray(found) && found.length < 100);
    refs();
    return found;
  };
  const create = () => {
    refs();
    api("pulls", {
      head: t.branch,
      base: "main",
      draft: true,
      title: "FirstLight isolation " + t.caseId,
      body: "<!-- firstlight:" + t.caseId + " -->",
    });
  };
  return reconcileDraft(db, t, list, publish ? create : undefined);
}

export { connect };
