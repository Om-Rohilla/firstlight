import { spawnSync } from "node:child_process";
import { statfsSync } from "node:fs";

const [major, minor] = process.versions.node.split(".").map(Number);
check("Node >= 22.18", major > 22 || (major === 22 && minor >= 18));
check(
  "Disk space > 2GB",
  statfsSync(".").bavail * statfsSync(".").bsize > 2147483648,
);

function check(label: string, ok: boolean): void {
  console.log(`${label} ${ok ? "VERIFIED" : "BLOCKED"}`);
  if (!ok) process.exitCode = 1;
}

function probe(
  label: string,
  cmd: string,
  args: string[],
  need: string[] = [],
): void {
  const r = spawnSync(cmd, args, { encoding: "utf8", timeout: 12000 });
  return check(
    label,
    r.status === 0 && need.every((s) => r.stdout.includes(s)),
  );
}

probe("git rev-parse HEAD", "git", ["rev-parse", "HEAD"]);
probe("gh repo view Om-Rohilla/firstlight", "gh", [
  "repo",
  "view",
  "Om-Rohilla/firstlight",
]);
probe("ollama show qwen3.5:9b", "ollama", ["show", "qwen3.5:9b"]);
probe("tirion --version", "tirion", ["--version"]);
probe("tirion vortex status --json", "tirion", ["vortex", "status", "--json"]);
probe(
  "gh variable list --repo Om-Rohilla/firstlight --json name",
  "gh",
  ["variable", "list", "--repo", "Om-Rohilla/firstlight", "--json", "name"],
  ["SONAR_PROJECT_KEY", "SONAR_ORGANIZATION"],
);
probe(
  "gh secret list --repo Om-Rohilla/firstlight --json name",
  "gh",
  ["secret", "list", "--repo", "Om-Rohilla/firstlight", "--json", "name"],
  ["SONAR_TOKEN"],
);
