import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  hexToRgb,
  oklabDistance,
  relativeLuminance,
} from "./color-math";

describe("hexToRgb", () => {
  it("reads #rrggbb in either case", () => {
    expect(hexToRgb("#38e1ff")).toEqual([56, 225, 255]);
    expect(hexToRgb("#38E1FF")).toEqual([56, 225, 255]);
  });

  it.each(["38e1ff", "#fff", "#38e1f", "#38e1ffaa", "#gggggg", "", "cyan"])(
    "rejects %j rather than guessing",
    (value) => {
      expect(() => hexToRgb(value)).toThrow(/#rrggbb/);
    },
  );
});

describe("contrastRatio", () => {
  it("is 21:1 for black on white and 1:1 for a colour on itself", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#38e1ff", "#38e1ff")).toBeCloseTo(1, 10);
  });

  it("does not depend on argument order", () => {
    expect(contrastRatio("#38e1ff", "#07080d")).toBeCloseTo(
      contrastRatio("#07080d", "#38e1ff"),
      10,
    );
  });

  it("matches the ratios the site's own comments and the existing theme test document", () => {
    // globals.css documents the dark accent on bg-base well above 4.5:1, the light accent just over.
    expect(contrastRatio("#38e1ff", "#07080d")).toBeGreaterThan(12);
    expect(contrastRatio("#0e7490", "#f7f8fb")).toBeGreaterThan(5);
    expect(contrastRatio("#0e7490", "#f7f8fb")).toBeLessThan(5.1);
  });

  it("matches the published WCAG example of a mid grey on white", () => {
    // #767676 on white is the well-known smallest grey that passes AA for text: 4.54:1.
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
  });
});

describe("relativeLuminance", () => {
  it("runs from 0 for black to 1 for white", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBeCloseTo(1, 10);
  });
});

describe("oklabDistance", () => {
  it("is 0 for the same colour and symmetric", () => {
    expect(oklabDistance("#a78bfa", "#a78bfa")).toBeCloseTo(0, 10);
    expect(oklabDistance("#a78bfa", "#4ade80")).toBeCloseTo(
      oklabDistance("#4ade80", "#a78bfa"),
      10,
    );
  });

  it("is about 100 between black and white (the lightness axis spans 0 to 1)", () => {
    expect(oklabDistance("#000000", "#ffffff")).toBeCloseTo(100, 0);
  });

  it("matches reference distances computed from Björn Ottosson's published OKLab matrices", () => {
    // Pinned to one decimal, so a wrong sign or coefficient in any row of either matrix (a shift
    // of 0.2 to 0.5 in a palette distance) fails here, not only a gross error. The reference
    // values were computed independently of this module.
    expect(oklabDistance("#ff0000", "#00ff00")).toBeCloseTo(51.98, 1);
    expect(oklabDistance("#ff0000", "#0000ff")).toBeCloseTo(53.71, 1);
    expect(oklabDistance("#00ff00", "#0000ff")).toBeCloseTo(67.34, 1);
    expect(oklabDistance("#38e1ff", "#a78bfa")).toBeCloseTo(23.22, 1);
  });

  it("ranks a near-identical colour as close and unrelated hues as far", () => {
    expect(oklabDistance("#38e1ff", "#39e1ff")).toBeLessThan(1);
    expect(oklabDistance("#38e1ff", "#fbbf24")).toBeGreaterThan(20);
  });
});
