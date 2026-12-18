import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { npmPath, toolPath } from "./tools.js";
import { git } from "./guard.js";
import { mainCheck } from "./maincheck.js";

export function preflight(id: string, sha: string): void {
  assert.equal(
    process.env.FIRSTLIGHT_APPROVED_RUN,
    id + "@" + sha,
    "BLOCKED. Qualification requires owner approval and host preflight",
  );
  assert.equal(
    process.env.FIRSTLIGHT_HOST_READY,
    "yes",
    "BLOCKED. Host not ready",
  );
  assert.ok(
    !process.env.PUBLISH_DRAFTS || process.env.PUBLISH_DRAFTS === "false",
    "BLOCKED. PUBLISH_DRAFTS must not be true",
  );
  assert.equal(
    process.env.OMEGA_MODEL || "qwen3.5:9b",
    "qwen3.5:9b",
    "BLOCKED. OMEGA_MODEL must be qwen3.5:9b",
  );
  assert.equal(
    git(".", "remote", "get-url", "origin"),
    "https://github.com/Om-Rohilla/firstlight.git",
    "BLOCKED. Origin remote URL mismatch",
  );
  assert.equal(
    git(".", "status", "--porcelain"),
    "",
    "BLOCKED. Working tree not clean",
  );
  assert.equal(
    git(".", "rev-parse", "HEAD"),
    sha,
    "BLOCKED. HEAD SHA mismatch",
  );
  execFileSync(process.execPath, ["dist/doctor.js"], {
    stdio: "inherit",
    timeout: 120000,
  });
  execFileSync(npmPath, ["run", "test:recovery"], {
    stdio: "inherit",
    timeout: 180000,
    env: { PATH: toolPath },
  });
  console.log("Verified main workflow", mainCheck(sha));
}
