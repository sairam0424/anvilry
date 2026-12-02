import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PALETTE_IDS, type PaletteId } from "./appearance";
import { contrastRatio, hexToRgb, oklabDistance } from "./color-math";

/**
 * The palette colours live in src/app/globals.css (one `[data-palette="…"]` rule per palette
 * and mode), not in TypeScript, so this test reads that file and checks the numbers the site
 * would actually ship. A retune that drops below a floor, a palette added without its CSS, or a
 * rule that sets more than the accent family fails here, before it reaches a visitor.
 */

type Mode = "dark" | "light";
type Declarations = Readonly<Record<string, string>>;

const MODES: readonly Mode[] = ["dark", "light"];
const SURFACES = ["--bg-base", "--bg-surface", "--bg-elevated"] as const;
const ACCENT_TOKENS = ["--accent", "--accent-strong"] as const;
const CATEGORICAL_TOKENS = ["--violet", "--green", "--amber", "--red"] as const;

/** WCAG 1.4.3: normal-size text. Both accent tokens are used as text and as hover fills. */
const MIN_TEXT_CONTRAST = 4.5;
/**
 * Distances are OKLab x100 (see color-math.ts). About 2 is the smallest difference a person can see
 * with two colours side by side, so the two floors below are 4 to 6 times that: clearly different
 * hues, not merely distinguishable. Measured minimums when these floors were set: 13.9 (light cyan
 * vs green) and 8.9 (cyan vs azure, light). They are deliberate design limits, not the tightest
 * pair rounded down: a new palette that fails one needs a different colour, or an owner decision
 * to lower the floor, not a quiet edit here. `--accent-strong` is not checked for distance: it is
 * the hover/pressed shade, always shown beside its own accent, never an identity colour on its own.
 */
/** Between an accent and each categorical colour (violet, green, amber, red). */
const MIN_CATEGORICAL_DISTANCE = 12;
/** Between two palettes' accents in one mode, so no two swatches look alike. */
const MIN_PALETTE_DISTANCE = 8;
const SIX_DIGIT_HEX = /^#[0-9a-fA-F]{6}$/;
/** bg-black/85 over a white page: the lightest the chat image viewer's backdrop ever gets. */
const IMAGE_VIEWER_BACKDROP = "#262626";

const css = stripComments(
  readFileSync(join(process.cwd(), "src/app/globals.css"), "utf-8"),
);
const blocks = parseBlocks(css);

type Block = {
  selector: string;
  declarations: Declarations;
  /** The at-rules this block sits inside, outermost first. Empty for a top-level rule. */
  ancestors: readonly string[];
};

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "");
}

function parseDeclarations(body: string): Declarations {
  const declarations: Record<string, string> = {};
  for (const declaration of body.split(";")) {
    const colon = declaration.indexOf(":");
    if (colon === -1) continue;
    declarations[declaration.slice(0, colon).trim()] = declaration
      .slice(colon + 1)
      .trim();
  }
  return declarations;
}

/**
 * Every `prelude { body }` in the source. A body that holds more blocks (`@media`, `@layer`,
 * `@supports`) is walked recursively and its blocks record the at-rules around them, so a rule that
 * moves inside one is visible instead of being flattened away.
 */
function parseBlocks(
  source: string,
  ancestors: readonly string[] = [],
): Block[] {
  const found: Block[] = [];
  let depth = 0;
  let preludeStart = 0;
  let bodyStart = 0;
  for (let i = 0; i < source.length; i += 1) {
    if (source[i] === "{") {
      if (depth === 0) bodyStart = i + 1;
      depth += 1;
    } else if (source[i] === "}") {
      depth -= 1;
      if (depth !== 0) continue;
      // A statement such as `@import "tailwindcss";` can precede the first selector.
      const selector = (
        source
          .slice(preludeStart, bodyStart - 1)
          .split(";")
          .pop() ?? ""
      )
        .trim()
        .replace(/\s+/g, " ");
      const body = source.slice(bodyStart, i);
      if (body.includes("{")) {
        found.push(...parseBlocks(body, [...ancestors, selector]));
      } else {
        found.push({
          selector,
          declarations: parseDeclarations(body),
          ancestors,
        });
      }
      preludeStart = i + 1;
    }
  }
  return found;
}

/** The declarations of the one TOP-LEVEL rule with this selector. */
function declarationsFor(selector: string): Declarations {
  const matching = blocks.filter(
    (block) => block.selector === selector && block.ancestors.length === 0,
  );
  expect(matching, `exactly one top-level "${selector}" rule`).toHaveLength(1);
  return matching[0].declarations;
}

/** `#abc` and `#aabbcc` to `#aabbcc`; a `var(--token)` is looked up in `tokens`. */
function resolveColor(value: string | undefined, tokens: Declarations): string {
  expect(value, "a colour value").toBeDefined();
  const variable = /^var\((--[\w-]+)\)$/.exec(value!.trim());
  const resolved = (variable ? tokens[variable[1]] : value!).trim();
  const expanded = /^#[0-9a-fA-F]{3}$/.test(resolved)
    ? `#${[...resolved.slice(1)].map((digit) => digit + digit).join("")}`
    : resolved;
  expect(expanded, `${value} resolves to a 6-digit hex colour`).toMatch(
    SIX_DIGIT_HEX,
  );
  return expanded;
}

function paletteSelector(id: PaletteId, mode: Mode): string {
  return mode === "dark"
    ? `[data-palette="${id}"]:not([data-theme="light"])`
    : `[data-palette="${id}"][data-theme="light"]`;
}

/** Every token the page resolves in a mode: the light block re-declares the dark `:root` set. */
function baseTokens(mode: Mode): Declarations {
  const root = declarationsFor(":root");
  return mode === "dark"
    ? root
    : { ...root, ...declarationsFor('[data-theme="light"]') };
}

function paletteColors(id: PaletteId, mode: Mode): Declarations {
  return declarationsFor(paletteSelector(id, mode));
}

function hex(declarations: Declarations, token: string): string {
  const value = declarations[token];
  expect(value, `${token} is a 6-digit hex colour`).toMatch(SIX_DIGIT_HEX);
  return value;
}

/** `top` laid over `under` at `alpha`, in sRGB (an approximation of the browser's oklab mix). */
function blend(top: string, under: string, alpha: number): string {
  const [a, b] = [hexToRgb(top), hexToRgb(under)];
  const channel = (i: number) =>
    Math.round(a[i] * alpha + b[i] * (1 - alpha))
      .toString(16)
      .padStart(2, "0");
  return `#${channel(0)}${channel(1)}${channel(2)}`;
}

describe("globals.css palette rules", () => {
  it("has one rule per palette and mode, and no other [data-palette] selector", () => {
    const paletteSelectors = blocks
      .map((block) => block.selector)
      .filter((selector) => selector.includes("[data-palette"))
      .sort();
    const expected = PALETTE_IDS.flatMap((id) =>
      MODES.map((mode) => paletteSelector(id, mode)),
    ).sort();
    expect(paletteSelectors).toEqual(expected);
  });

  it("keeps every palette rule at the top level, outside @layer, @media and @supports", () => {
    // Layered rules lose to the unlayered :root tokens, so a palette moved into `@layer base`
    // would stop applying while every colour check below still passed.
    const paletteBlocks = blocks.filter((block) =>
      block.selector.includes("[data-palette"),
    );
    expect(paletteBlocks.length).toBeGreaterThan(0);
    for (const block of paletteBlocks) {
      expect(
        block.ancestors,
        `${block.selector} sits inside ${block.ancestors.join(" > ")}`,
      ).toEqual([]);
    }
  });

  it("never mentions a palette id the app does not declare", () => {
    const mentioned = [...css.matchAll(/\[data-palette="([^"]*)"\]/g)].map(
      (match) => match[1],
    );
    expect(mentioned.length).toBeGreaterThan(0);
    for (const id of mentioned) {
      expect(PALETTE_IDS as readonly string[]).toContain(id);
    }
  });

  it.each(
    PALETTE_IDS.flatMap((id) => MODES.map((mode) => [id, mode] as const)),
  )("%s (%s) sets the accent family and nothing else", (id, mode) => {
    const colors = paletteColors(id, mode);
    expect(Object.keys(colors).sort()).toEqual([...ACCENT_TOKENS].sort());
    for (const token of ACCENT_TOKENS) hex(colors, token);
  });

  it.each(MODES)(
    "the default palette repeats the base tokens exactly (%s), so its swatch matches the page default",
    (mode) => {
      const base = baseTokens(mode);
      const cyan = paletteColors("cyan", mode);
      for (const token of ACCENT_TOKENS) {
        expect(cyan[token].toLowerCase()).toBe(base[token].toLowerCase());
      }
    },
  );
});

describe("palette contrast", () => {
  const cases = PALETTE_IDS.flatMap((id) =>
    MODES.flatMap((mode) =>
      ACCENT_TOKENS.map((token) => [id, mode, token] as const),
    ),
  );

  it.each(cases)(
    "%s (%s) %s reaches 4.5:1 on every surface",
    (id, mode, token) => {
      const base = baseTokens(mode);
      const color = hex(paletteColors(id, mode), token);
      for (const surface of SURFACES) {
        const ratio = contrastRatio(color, hex(base, surface));
        expect(
          ratio,
          `${color} on ${surface} ${hex(base, surface)} is ${ratio.toFixed(2)}:1`,
        ).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
      }
    },
  );
});

/**
 * Selected text. The text colour and the tint are READ from the `::selection` rules in globals.css
 * (not assumed here), so deleting the light-mode override, changing the tint or changing a text
 * colour fails below. The page rule is `::selection` (white text on a tint of the accent); light
 * mode overrides the text colour, and the chat image viewer, dark in both modes, overrides it back.
 */
describe("selected text", () => {
  const PAGE_RULE = "::selection";
  const LIGHT_RULE = '[data-theme="light"] ::selection';
  const IMAGE_VIEWER_RULE = '[data-theme="light"] .on-dark-surface ::selection';

  /** The accent's share of the highlight, from `color-mix(in oklab, var(--accent) N%, transparent)`. */
  function tint(): number {
    const background = declarationsFor(PAGE_RULE).background ?? "";
    const match =
      /^color-mix\(in oklab, var\(--accent\) (\d+(?:\.\d+)?)%, transparent\)$/.exec(
        background,
      );
    expect(
      match,
      `::selection background "${background}" is a color-mix of --accent over transparent`,
    ).not.toBeNull();
    return Number(match![1]) / 100;
  }

  it("tints the highlight with the accent by a visible but modest share", () => {
    expect(tint()).toBeGreaterThanOrEqual(0.1);
    expect(tint()).toBeLessThanOrEqual(0.5);
  });

  it.each(
    PALETTE_IDS.flatMap((id) => MODES.map((mode) => [id, mode] as const)),
  )(
    "%s (%s): selected text stays readable on the accent-tinted highlight",
    (id, mode) => {
      const base = baseTokens(mode);
      const accent = hex(paletteColors(id, mode), "--accent");
      const pageColor = declarationsFor(PAGE_RULE).color;
      const text = resolveColor(
        mode === "light" ? declarationsFor(LIGHT_RULE).color : pageColor,
        base,
      );
      for (const surface of SURFACES) {
        const highlight = blend(accent, hex(base, surface), tint());
        const ratio = contrastRatio(text, highlight);
        expect(
          ratio,
          `${text} on ${highlight} over ${surface} is ${ratio.toFixed(2)}:1`,
        ).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
      }
    },
  );

  it.each(PALETTE_IDS)(
    "%s: the chat image viewer keeps readable selected text in light mode",
    (id) => {
      const base = baseTokens("light");
      const text = resolveColor(declarationsFor(IMAGE_VIEWER_RULE).color, base);
      const highlight = blend(
        hex(paletteColors(id, "light"), "--accent"),
        IMAGE_VIEWER_BACKDROP,
        tint(),
      );
      const ratio = contrastRatio(text, highlight);
      expect(
        ratio,
        `${text} on ${highlight} over the viewer backdrop is ${ratio.toFixed(2)}:1`,
      ).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
    },
  );

  it("puts the exemption class on the chat image viewer", () => {
    const viewer = readFileSync(
      join(process.cwd(), "src/components/chat/chat-messages.tsx"),
      "utf-8",
    );
    expect(viewer).toMatch(/className="on-dark-surface [^"]*bg-black\/85/);
  });
});

describe("palette distinctness", () => {
  it.each(
    PALETTE_IDS.flatMap((id) => MODES.map((mode) => [id, mode] as const)),
  )(
    "%s (%s) accent stays visibly apart from violet, green, amber and red",
    (id, mode) => {
      const base = baseTokens(mode);
      const accent = hex(paletteColors(id, mode), "--accent");
      for (const token of CATEGORICAL_TOKENS) {
        const distance = oklabDistance(accent, hex(base, token));
        expect(
          distance,
          `${accent} vs ${token} ${hex(base, token)} is ${distance.toFixed(1)}`,
        ).toBeGreaterThanOrEqual(MIN_CATEGORICAL_DISTANCE);
      }
    },
  );

  it.each(MODES)("no two palettes have look-alike accents (%s)", (mode) => {
    for (let i = 0; i < PALETTE_IDS.length; i += 1) {
      for (let j = i + 1; j < PALETTE_IDS.length; j += 1) {
        const [a, b] = [PALETTE_IDS[i], PALETTE_IDS[j]];
        const distance = oklabDistance(
          hex(paletteColors(a, mode), "--accent"),
          hex(paletteColors(b, mode), "--accent"),
        );
        expect(
          distance,
          `${a} vs ${b} (${mode}) is ${distance.toFixed(1)}`,
        ).toBeGreaterThanOrEqual(MIN_PALETTE_DISTANCE);
      }
    }
  });
});
