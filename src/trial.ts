import { execFile, execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

export interface Step {
  index: number;
  name: string;
  state: "passed" | "failed";
  message: string;
  durationMs: number;
}
export interface Trial {
  file: string;
  sha: string;
  lockHash: string;
  runtime: string;
  seed: number;
  steps: Step[];
  exit: number;
  command: string;
  started: string;
  durationMs: number;
}

function readOrThrow<T>(path: string): T {
  const data = readFileSync(path, "utf8");
  return data as T;
}

export async function trial(
  file: string,
  seed: number,
  pattern?: string,
  cwd = process.cwd(),
): Promise<Trial> {
  const validFiles = [
    "tests/fixtures/order.spec.ts",
    "tests/fixtures/candidate.spec.ts",
    "tests/unit/booking.test.ts",
  ];
  if (!validFiles.includes(file)) throw new Error(`Invalid file: ${file}`);
  if (!Number.isSafeInteger(seed) || seed < 0) throw new Error("Invalid seed");
  if (pattern && pattern.includes("'"))
    throw new Error("Pattern contains apostrophe");

  const sha = execFileSync("/usr/bin/git", ["rev-parse", "HEAD"], {
    cwd,
    encoding: "utf8",
  }).trim();
  const lockHash = createHash("sha256")
    .update(readOrThrow(join(cwd, "package-lock.json")))
    .digest("hex");
  const start = Date.now();
  const started = new Date(start).toISOString();

  const args = [
    "node_modules/vitest/vitest.mjs",
    "run",
    "--config",
    "trial.config.ts",
    file,
    "--sequence.shuffle.tests",
    `--sequence.seed=${seed}`,
  ];
  if (pattern) args.push(`--testNamePattern=${pattern}`);
  const command = "node " + args.map((arg) => "'" + arg + "'").join(" ");

  return new Promise((resolve, reject) => {
    execFile(
      process.execPath,
      args,
      {
        cwd,
        encoding: "utf8",
        env: { PATH: process.env.PATH, NO_COLOR: "1" },
        timeout: 30000,
      },
      (err, stdout) => {
        if (err && err.code !== 1) return reject(err);

        const exit = err ? 1 : 0;

        try {
          const lines = stdout
            .split("\n")
            .filter((line) => line.startsWith("FL_TRIAL "));
          const steps: Step[] = lines
            .map((line) => JSON.parse(line.slice(9)))
            .sort((a, b) => a.index - b.index);

          if (steps.length === 0) throw new Error("No trial output");
          if (steps.some((s) => s.index < 0)) throw new Error("Negative index");
          const indices = steps.map((s) => s.index);
          if (new Set(indices).size !== indices.length)
            throw new Error("Duplicate index");
          if (steps.some((s) => s.state === "failed") !== (exit === 1))
            throw new Error("State mismatch: failed steps with exit " + exit);

          resolve({
            file,
            sha,
            lockHash,
            runtime: process.version,
            seed,
            steps,
            exit,
            command,
            started,
            durationMs: Date.now() - start,
          });
        } catch (error) {
          reject(error);
        }
      },
    );
  });
}
