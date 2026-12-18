import { readFileSync } from "node:fs";

function text(path: string): string {
  return readFileSync(path, "utf8");
}

function font(name: string): string {
  return (
    "data:font/woff2;base64," +
    readFileSync(
      "node_modules/@fontsource-variable/" +
        name +
        "/files/" +
        name +
        "-latin-wght-normal.woff2",
    ).toString("base64")
  );
}

export function render(runs: unknown[]): string {
  const html = text("web/index.html");
  const css = (text("web/report.css") + "\n" + text("web/polish.css"))
    .replace("dm.woff2", font("dm-sans"))
    .replace("inter.woff2", font("inter"));
  const logic = [
    text("web/details.js"),
    text("web/replay.js"),
    text("web/report.js"),
    text("web/start.js"),
    text("web/activity.js"),
  ].join("\n;\n");
  const safeJson = JSON.stringify(runs).replaceAll("<", "\\u003c");

  return html
    .replace("/*STYLES*/", () => css)
    .replace("/*LOGIC*/", () => logic)
    .replace("__DATA__", () => safeJson);
}
