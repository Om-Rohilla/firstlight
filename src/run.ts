import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { Ledger } from "./ledger.js";
import { runWorkflow } from "./workflow.js";

const id = process.argv[2];
if (!id || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
  throw new Error("Invalid id: " + id);
}

const stateDir = ".state";
mkdirSync(stateDir, { recursive: true });

const sqliteFilename = stateDir + "/" + id + ".sqlite";
const lock = new DatabaseSync(".state/writer.lock");
lock.exec("BEGIN EXCLUSIVE");
const db = new Ledger(sqliteFilename);
if (db.get("shift") || db.get("repairBase")) {
  throw new Error("BLOCKED. ID belongs to another command");
}

let fingerprint: string | undefined;
try {
  const head = execFileSync("/usr/bin/git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const lockContent = readFileSync("package-lock.json");
  fingerprint =
    head +
    ":" +
    createHash("sha256").update(lockContent).digest("hex") +
    ":" +
    (process.env.OMEGA_MODEL || "qwen3.5:9b");
} catch {
  throw new Error("Failed to compute fingerprint");
}

const savedFingerprint = db.get<string>("fingerprint");
if (savedFingerprint && savedFingerprint !== fingerprint) {
  throw new Error("Environment changed: fingerprint mismatch");
}
if (!savedFingerprint && !fingerprint) {
  throw new Error("Missing git or package-lock.json");
}

const checkpoint = db.get<{ phase?: string }>("checkpoint");
if (checkpoint?.phase === "finished") {
  console.log("Already finished");
  const finding = db.get("finding");
  if (finding) {
    console.log(JSON.stringify(finding, null, 2));
  }
  db.close();
  process.exit(0);
}

if (fingerprint) {
  db.set("fingerprint", fingerprint);
}

console.log("PID:", process.pid);
console.log("Run ID:", id);

await runWorkflow(db, "tests/fixtures/order.spec.ts", id)
  .then((result) => {
    if (result.status !== "succeeded") {
      throw new Error("Workflow status: " + result.status);
    }
    const finding = db.get("finding");
    console.log(JSON.stringify(finding, null, 2));
  })
  .finally(() => {
    db.close();
    lock.close();
  });
