/**
 * Colour maths for checking the design tokens: WCAG contrast and a perceptual colour distance.
 * Pure functions on `#rrggbb` strings, no DOM and no dependencies.
 *
 * Used by src/lib/appearance-palettes.test.ts, which reads the palette colours out of
 * src/app/globals.css. (theme-contrast.test.ts and stack.test.ts each carry a private copy of the
 * WCAG half; they are left as they are, so this is the one place new checks should import from.)
 */

export type Rgb = readonly [number, number, number];

/** Parse `#rrggbb` into 0-255 channels. Throws on anything else so a typo cannot pass silently. */
export function hexToRgb(hex: string): Rgb {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new Error(`Expected a #rrggbb colour, got "${hex}"`);
  }
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

/** One sRGB channel (0-255) to linear light (0-1). */
function toLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** WCAG 2.x relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio, 1 to 21. Order of the two colours does not matter. */
export function contrastRatio(hexA: string, hexB: string): number {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** sRGB hex to OKLab (Björn Ottosson's matrices). */
function toOklab(hex: string): readonly [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/**
 * Perceptual distance between two colours: Euclidean distance in OKLab, times 100. About 2 is the
 * smallest difference most people can see side by side; from about 8 up is clearly a different
 * colour at a glance (the palette tests use floors of 8 and 12). Unlike a hue-angle gap it accounts for lightness and saturation, so a pale pink
 * and a deep red are not treated as neighbours just because their hue angles are close.
 */
export function oklabDistance(hexA: string, hexB: string): number {
  const [l1, a1, b1] = toOklab(hexA);
  const [l2, a2, b2] = toOklab(hexB);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2) * 100;
}
