import { FileMemoryStore } from "@future-agi/omega-memory";
import { createHash } from "node:crypto";
import type { Finding } from "./investigate.js";

const WORKSPACE_ID = "Om-Rohilla/firstlight";

export async function prior(
  file: string,
  path: string = ".state/findings.json",
): Promise<string[]> {
  const store = new FileMemoryStore(path);
  const hits = await store.search({
    text: "Booking",
    scopes: ["workspace"],
    workspaceId: WORKSPACE_ID,
    limit: 1000,
  });
  const filtered = hits.filter((hit) => hit.record.tags.includes(file));
  return filtered
    .slice(0, 5)
    .map((hit) => hit.record.content)
    .filter((content) => /^Booking order [a-f0-9]{64}$/.test(content));
}

export async function remember(
  f: Finding,
  path: string = ".state/findings.json",
): Promise<void> {
  if (!f.confirmed) return;

  const file = f.original.file;
  const signature = createHash("sha256")
    .update(
      JSON.stringify([
        f.original.sha,
        file,
        f.original.steps.map((s) => [s.name, s.state, s.message]),
      ]),
    )
    .digest("hex");
  const content = "Booking order " + signature;

  const store = new FileMemoryStore(path);
  const existing = await store.search({
    text: signature,
    scopes: ["workspace"],
    workspaceId: WORKSPACE_ID,
    limit: 10,
  });

  if (existing.some((hit) => hit.record.content === content)) return;

  await store.put({
    scope: "workspace",
    workspaceId: WORKSPACE_ID,
    content,
    tags: [file],
    importance: 0.6,
  });
}
