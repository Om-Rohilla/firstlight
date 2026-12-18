import type { Ledger } from "./ledger.js";

export function reserve(db: Ledger, count: 1 | 6): void {
  const stored = db.get<number>("modelSlots");
  const used = stored === undefined ? 0 : stored;

  if (
    !Number.isSafeInteger(used) ||
    used < 0 ||
    (count !== 1 && count !== 6) ||
    used + count > 24
  ) {
    throw Error("BLOCKED. Model budget");
  }

  db.set("modelSlots", used + count);
}

export function localRequests(db: Ledger): typeof fetch {
  return async (input, init?: RequestInit) => {
    const inputStr = typeof input === "string" ? input : input.toString();

    if (inputStr !== "http://127.0.0.1:11434/api/chat") {
      throw Error("BLOCKED. Local chat required");
    }

    if (init?.method !== "POST") {
      throw Error("BLOCKED. Local chat required");
    }

    reserve(db, 1);

    return globalThis.fetch(inputStr, { ...init, redirect: "error" });
  };
}
