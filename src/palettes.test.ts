import { describe, it, expect } from "vitest";
import { PALETTES, DEFAULT_THEME } from "./palettes";

describe("palettes", () => {
  it("ships all four variants", () => {
    expect(PALETTES.map((p) => p.id).sort()).toEqual(
      ["cool-mono", "one-bit", "paper-terracotta", "retro-4"].sort()
    );
  });
  it("default is paper-terracotta", () => expect(DEFAULT_THEME).toBe("paper-terracotta"));
  it("every palette defines --bg, --ink, --accent", () => {
    for (const p of PALETTES) {
      expect(p.vars["--bg"]).toBeTruthy();
      expect(p.vars["--ink"]).toBeTruthy();
      expect(p.vars["--accent"]).toBeTruthy();
    }
  });
});
