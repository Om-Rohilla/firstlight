import { mkdirSync, writeFileSync, renameSync } from "node:fs";
import type { Ledger } from "./ledger.js";

export interface Shift {
  id: string;
  started: number;
  minutes: number;
  sha: string;
  fingerprint: string;
  last: number;
  epoch: number;
  attempt: number;
  finished: boolean;
}

export interface Receipt {
  seq: number;
  utc: string;
  id: string;
  attempt: number;
  actor: string;
  task: string;
  sha: string;
  detail: string;
  elapsedMs: number;
}

export function record(
  db: Ledger,
  s: Shift,
  actor: string,
  task: string,
  detail: string,
): void {
  const events = db.get<Receipt[]>("events") ?? [];
  const seq = events.length + 1;
  const utc = new Date().toISOString();
  const id = s.id;
  const elapsedMs = Date.now() - s.started;

  const receipt: Receipt = {
    seq,
    utc,
    id,
    attempt: s.attempt,
    actor,
    task,
    sha: s.sha,
    detail,
    elapsedMs,
  };

  events.push(receipt);
  db.set("events", events);
  flush(db, s);

  console.log(`Task: ${task}, Detail: ${detail}`);
}

export function flush(db: Ledger, s: Shift): void {
  const events = db.get<Receipt[]>("events") ?? [];
  const runDir = `runs/${s.id}`;
  mkdirSync(runDir, { recursive: true });

  const tmpPath = `${runDir}/events.tmp`;
  const jsonlPath = `${runDir}/events.jsonl`;

  let content = "";
  for (const event of events) {
    content += JSON.stringify(event) + "\n";
  }

  writeFileSync(tmpPath, content);
  renameSync(tmpPath, jsonlPath);
}
