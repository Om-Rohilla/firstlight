import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { Ledger } from "./ledger.js";
import { bind } from "./bind.js";
import { connect } from "./connect.js";

const args = process.argv.slice(2);
const caseId = args[0];
const head = args[1];
const option = args[2];

assert(
  args.length === 2 ||
    (args.length === 3 &&
      option === "--create" &&
      process.env.PUBLISH_DRAFTS === "true"),
  "Invalid arguments or PUBLISH_DRAFTS not set",
);
assert(caseId && /^[a-zA-Z0-9_-]{1,48}$/.test(caseId), "Invalid caseId format");
assert(head && /^[a-f0-9]{40}$/.test(head), "Invalid head format");

if (!existsSync(".state/" + caseId + ".sqlite")) {
  throw new Error("State file not found: .state/" + caseId + ".sqlite");
}

const lock = new DatabaseSync(".state/writer.lock");
lock.exec("BEGIN EXCLUSIVE");

const db = new Ledger(".state/" + caseId + ".sqlite");
try {
  const t = bind(db, caseId, head);
  const id = connect(db, t, option === "--create");
  console.log("Draft https://github.com/Om-Rohilla/firstlight/pull/" + id);
  console.log("BLOCKED. Independent hosted checks and human review required.");
} finally {
  db.close();
  lock.close();
}
