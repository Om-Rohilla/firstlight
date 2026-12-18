import { existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { Finding } from "./investigate.js";
import type { Trial } from "./trial.js";
import type { Receipt } from "./journal.js";

export function snapshots() {
  if (!existsSync(".state")) {
    return [];
  }

  const files = readdirSync(".state");
  const matching = files.filter((f) => /^[a-zA-Z0-9_-]{1,64}\.sqlite$/.test(f));

  const results = [];

  for (const filename of matching) {
    const db = new DatabaseSync(".state/" + filename, { readOnly: true });

    try {
      const entry = read<Finding>(db, "finding");
      if (entry === undefined) {
        continue;
      }

      const checkpoint = read<Checkpoint>(db, "checkpoint");
      if (checkpoint === undefined) {
        continue;
      }

      const lastStep =
        checkpoint.state.steps[checkpoint.state.steps.length - 1];

      const verification = read<Verification>(db, "verification");
      const patch = read<string>(db, "patch");
      const events = read<Receipt[]>(db, "events") ?? [];

      if (
        verification &&
        (!patch ||
          verification.patch !== patch ||
          verification.example.sha !== entry.original.sha)
      ) {
        throw Error("Verification mismatch");
      }

      const updated =
        events.at(-1)?.utc ??
        verification?.example.started ??
        lastStep?.endedAt ??
        entry.original.started;

      results.push({
        id: filename.slice(0, -7),
        repo: "FirstLight booking sample",
        branch: entry.original.sha.slice(0, 8),
        updated,
        phase: checkpoint.phase,
        steps: checkpoint.state.steps.map(({ nodeId, startedAt, status }) => ({
          nodeId,
          startedAt,
          status,
        })),
        finding: { ...entry, patched: verification?.example },
        patch,
        verification,
        events,
      });
    } finally {
      db.close();
    }
  }

  return results.sort((a, b) => (a.updated > b.updated ? -1 : 1));
}

interface Checkpoint {
  phase: string;
  state: {
    steps: Array<{
      nodeId: string;
      startedAt: string;
      endedAt: string;
      status: string;
    }>;
  };
}

interface Verification {
  patch: string;
  replayed: number;
  heldOut: number;
  distinctOrders: number;
  example: Trial;
  local: boolean;
}

export function read<T>(db: DatabaseSync, k: string): T | undefined {
  const row = db.prepare("SELECT body,digest FROM entries WHERE k=?").get(k) as
    | { body: string; digest: string }
    | undefined;
  if (row === undefined) {
    return undefined;
  }

  const hash = createHash("sha256").update(row.body).digest("hex");
  if (hash !== row.digest) {
    return undefined;
  }

  try {
    return JSON.parse(row.body) as T;
  } catch {
    return undefined;
  }
}
