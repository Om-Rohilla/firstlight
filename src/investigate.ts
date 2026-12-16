import { trial, type Trial } from "./trial.js";
import type { Ledger } from "./ledger.js";

export interface Finding {
  original: Trial;
  reverse: Trial;
  repeat: Trial;
  control: Trial;
  reduced: Trial;
  confirmed: boolean;
}

function signature(t: Trial): string {
  return JSON.stringify(t.steps.map((s) => [s.name, s.state, s.message]));
}

export async function investigate(db: Ledger, file: string): Promise<Finding> {
  const [original, reverse] = await Promise.all([
    db.once("original", () => trial(file, 1)),
    db.once("reverse", () => trial(file, 3)),
  ]);

  const repeat = await db.once("repeat", () => trial(file, 1));
  const control = await db.once("control", () =>
    trial(file, 1, "available seat"),
  );
  const reduced = await db.once("reduced", () =>
    trial(file, 1, "prior booking|available seat"),
  );

  const allMatch = [reverse, repeat, control, reduced].every(
    (t) =>
      t.sha === original.sha &&
      t.lockHash === original.lockHash &&
      t.file === file,
  );

  const confirmed =
    allMatch &&
    original.exit === 1 &&
    repeat.exit === 1 &&
    reverse.exit === 0 &&
    control.exit === 0 &&
    control.steps.length === 1 &&
    reduced.exit === 1 &&
    reduced.steps.length === 2 &&
    signature(original) === signature(repeat) &&
    reduced.steps[1].state === "failed" &&
    reduced.steps[1].message !== "" &&
    reduced.steps[1].name ===
      original.steps.find((s) => s.state === "failed")?.name &&
    reduced.steps[1].name === control.steps[0].name &&
    reduced.steps[1].message ===
      original.steps.find((s) => s.state === "failed")?.message;

  return { original, reverse, repeat, control, reduced, confirmed };
}
