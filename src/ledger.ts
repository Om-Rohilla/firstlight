import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";

export class Ledger {
  private readonly db: DatabaseSync;

  constructor(file: string) {
    this.db = new DatabaseSync(file);
    this.db.exec("PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;");
    this.db.exec(
      `CREATE TABLE IF NOT EXISTS entries (k TEXT PRIMARY KEY, body TEXT NOT NULL, digest TEXT NOT NULL)`,
    );
  }

  get<T>(key: string): T | undefined {
    const row = this.db
      .prepare("SELECT body, digest FROM entries WHERE k = ?")
      .get(key) as { body: string; digest: string } | undefined;
    if (!row) return undefined;
    if (row.digest !== createHash("sha256").update(row.body).digest("hex")) {
      throw new Error("Corruption");
    }
    return JSON.parse(row.body) as T;
  }

  set(key: string, value: unknown): void {
    const body = JSON.stringify(value);
    const digest = createHash("sha256").update(body).digest("hex");
    this.db
      .prepare(
        "INSERT OR REPLACE INTO entries (k, body, digest) VALUES (?, ?, ?)",
      )
      .run(key, body, digest);
  }

  async once<T>(key: string, work: () => Promise<T>): Promise<T> {
    const existing = this.get<T>(key);
    if (existing !== undefined) return existing;
    const result = await work();
    this.set(key, result);
    return result;
  }

  close(): void {
    this.db.close();
  }
}
