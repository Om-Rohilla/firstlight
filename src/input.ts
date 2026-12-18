import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

function inputs() {
  const [mode, flag, id, mflag, raw] = process.argv.slice(2);
  assert(
    ["shift", "resume"].includes(mode),
    "BLOCKED. mode must be shift or resume",
  );
  assert(
    flag === "--id" && !!id && /^[a-zA-Z0-9_-]{1,64}$/.test(id),
    "BLOCKED. --id flag and id required and valid",
  );
  const minutes = Number(raw);
  if (mode === "shift") {
    assert(mflag === "--minutes", "BLOCKED. shift requires --minutes flag");
    assert(
      process.argv.length === 7,
      "BLOCKED. shift requires exactly 6 arguments after command",
    );
    assert(
      Number.isInteger(minutes) && minutes > 0,
      "BLOCKED. minutes must be a positive integer",
    );
    assert(
      minutes < 360 || minutes === 390,
      "BLOCKED. Qualification requires owner approval, Vortex and Cloud checks",
    );
  } else {
    assert(
      process.argv.length === 5,
      "BLOCKED. resume requires exactly 4 arguments after command",
    );
  }
  const sha = execFileSync("/usr/bin/git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const diff = execFileSync("/usr/bin/git", ["diff", "HEAD", "--name-only"], {
    encoding: "utf8",
  });
  assert(diff === "", "BLOCKED. Uncommitted changes detected");
  const pr = process.env.FIRSTLIGHT_PR || "";
  assert(!pr || (/^[1-9][0-9]*$/.test(pr) && Number.isSafeInteger(Number(pr))));
  const fingerprint = createHash("sha256")
    .update(pr ? "PR=" + pr + "|" : "")
    .update(readFileSync("package-lock.json"))
    .update(sha + process.version + (process.env.OMEGA_MODEL || "qwen3.5:9b"))
    .digest("hex");
  return { mode, id, minutes, sha, fingerprint };
}

export { inputs };
