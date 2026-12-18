import { describe, it, expect } from "vitest";
import { render } from "../../src/render.js";

describe("report rendering", () => {
  it("sanitizes and renders report correctly", () => {
    const result = render(["</script><img>"]);
    expect(result).not.toContain("</script><img>");
    expect(result).toContain("Morning report");
    expect(result).toContain("data:font/woff2;base64,");
    expect(result).not.toContain("__DATA__");
  });
});
