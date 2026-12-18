import { execFileSync } from "node:child_process";
import { readFileSync, lstatSync, realpathSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { admit } from "./admit.js";

export const target = "tests/fixtures/candidate.spec.ts";

export function git(cwd: string, ...args: string[]): string {
  return execFileSync("/usr/bin/git", args, { cwd, encoding: "utf8" }).trimEnd();
}

export function guard(root: string, sha: string, patched: boolean): string {
  assert(
    realpathSync(root) !== realpathSync("."),
    "root must not be the workspace root",
  );

  const toplevel = git(root, "rev-parse", "--show-toplevel");
  assert(toplevel === realpathSync(root), "git toplevel must match root path");

  const commonDir = git(
    root,
    "rev-parse",
    "--path-format=absolute",
    "--git-common-dir",
  );
  const ownerDir = git(
    ".",
    "rev-parse",
    "--path-format=absolute",
    "--git-common-dir",
  );
  assert(commonDir === ownerDir, "Worktree must belong to this repository");

  const branch = git(root, "branch", "--show-current");
  assert(branch === "", "must be detached HEAD or no branch");

  const headSha = git(root, "rev-parse", "HEAD");
  assert(headSha === sha, "HEAD must match provided sha");

  const status = git(root, "status", "--porcelain", "--untracked-files=all");
  assert.equal(
    status,
    patched ? [" M", target].join(" ") : "",
    "Unexpected changes in worktree",
  );

  const diffSummary = git(root, "diff", "HEAD", "--summary");
  assert(diffSummary === "", "no mode changes allowed via diff summary");

  const targetPath = join(root, target);
  assert(lstatSync(targetPath).isFile(), `${target} must be a file`);

  if (!patched) {
    return "";
  }

  const base = git(root, "show", "HEAD:" + target);
  const changed = readFileSync(join(root, target), "utf8");

  assert(admit(base, changed), "Unauthorized patch");

  const hash = createHash("sha256").update(changed).digest("hex");
  return hash;
}
