import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { ghPath } from "./tools.js";

export function remote(path: string, payload?: object): unknown {
  const post = payload !== undefined;
  if (post) {
    assert.equal(path, "pulls");
    assert.equal(process.env.PUBLISH_DRAFTS, "true");
  }
  const args = [
    "api",
    "--hostname",
    "github.com",
    "--method",
    post ? "POST" : "GET",
    "repos/Om-Rohilla/firstlight/" + path,
  ];
  if (post) {
    args.push("--input", "-");
  }
  try {
    return JSON.parse(
      execFileSync(ghPath(), args, {
        timeout: 15000,
        encoding: "utf8",
        stdio: "pipe",
        maxBuffer: 8388608,
        input: JSON.stringify(payload),
      }),
    );
  } catch {
    throw new Error("BLOCKED. GitHub request failed");
  }
}
