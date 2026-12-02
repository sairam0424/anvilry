import { describe, expect, it } from "vitest";
import {
  APPEARANCE_STORAGE_KEY,
  DEFAULT_APPEARANCE,
  DEFAULT_PALETTE,
  NON_DEFAULT_PALETTE_IDS,
  PALETTE_IDS,
  PALETTE_LABELS,
  THEME_STORAGE_KEY,
  isPaletteId,
  parseAppearance,
  serializeAppearance,
} from "./appearance";

describe("palette catalogue", () => {
  it("lists the default palette first and every id once", () => {
    expect(PALETTE_IDS[0]).toBe(DEFAULT_PALETTE);
    expect(new Set(PALETTE_IDS).size).toBe(PALETTE_IDS.length);
  });

  it("has a non-empty label for every id and no extra labels", () => {
    expect(Object.keys(PALETTE_LABELS).sort()).toEqual([...PALETTE_IDS].sort());
    for (const id of PALETTE_IDS) {
      expect(PALETTE_LABELS[id].trim().length).toBeGreaterThan(0);
    }
  });

  it("splits the ids into the default and the non-default ones, with nothing lost or repeated", () => {
    expect(NON_DEFAULT_PALETTE_IDS).not.toContain(DEFAULT_PALETTE);
    expect([DEFAULT_PALETTE, ...NON_DEFAULT_PALETTE_IDS].sort()).toEqual(
      [...PALETTE_IDS].sort(),
    );
  });

  it("keeps the two storage keys distinct and namespaced", () => {
    expect(THEME_STORAGE_KEY).toBe("anvilry:theme");
    expect(APPEARANCE_STORAGE_KEY).toBe("anvilry:appearance");
    expect(THEME_STORAGE_KEY).not.toBe(APPEARANCE_STORAGE_KEY);
  });
});

describe("isPaletteId", () => {
  it.each(PALETTE_IDS)("accepts %s", (id) => {
    expect(isPaletteId(id)).toBe(true);
  });

  it.each([
    ["an unknown id", "magenta"],
    ["a different case", "Cyan"],
    ["an empty string", ""],
    ["a prototype name", "__proto__"],
    ["a number", 1],
    ["null", null],
    ["undefined", undefined],
    ["an object", { palette: "cyan" }],
  ])("rejects %s", (_name, value) => {
    expect(isPaletteId(value)).toBe(false);
  });
});

describe("parseAppearance", () => {
  it("returns the default when nothing is stored", () => {
    expect(parseAppearance(null)).toEqual(DEFAULT_APPEARANCE);
  });

  it.each(PALETTE_IDS)("reads a stored %s", (id) => {
    expect(parseAppearance(JSON.stringify({ palette: id }))).toEqual({
      palette: id,
    });
  });

  it.each([
    ["an empty string", ""],
    ["malformed JSON", "{palette:"],
    ["a bare word", "azure"],
    ["a JSON string", '"azure"'],
    ["a JSON number", "7"],
    ["JSON null", "null"],
    ["a JSON boolean", "true"],
    ["an array", '["azure"]'],
    ["an empty object", "{}"],
    ["an unknown palette", '{"palette":"magenta"}'],
    ["a non-string palette", '{"palette":3}'],
    ["a null palette", '{"palette":null}'],
    ["a nested palette", '{"palette":{"id":"azure"}}'],
  ])("falls back to the default for %s", (_name, raw) => {
    expect(parseAppearance(raw)).toEqual(DEFAULT_APPEARANCE);
  });

  it("ignores extra keys and returns only the palette", () => {
    expect(
      parseAppearance('{"palette":"orchid","theme":"light","extra":[1,2]}'),
    ).toEqual({ palette: "orchid" });
  });

  it("is not fooled by a __proto__ key", () => {
    expect(parseAppearance('{"__proto__":{"palette":"azure"}}')).toEqual(
      DEFAULT_APPEARANCE,
    );
  });

  it("hands out the shared default frozen, so no caller can change it for everyone else", () => {
    expect(Object.isFrozen(DEFAULT_APPEARANCE)).toBe(true);
    expect(Object.isFrozen(parseAppearance(null))).toBe(true);
    expect(Object.isFrozen(parseAppearance("not json"))).toBe(true);
  });
});

describe("serializeAppearance", () => {
  it("stores nothing for the default palette, so no key is ever written for it", () => {
    expect(serializeAppearance(DEFAULT_APPEARANCE)).toBeNull();
    expect(serializeAppearance({ palette: DEFAULT_PALETTE })).toBeNull();
  });

  it.each(NON_DEFAULT_PALETTE_IDS)(
    "stores %s as one small JSON object",
    (id) => {
      expect(serializeAppearance({ palette: id })).toBe(
        JSON.stringify({ palette: id }),
      );
    },
  );

  it.each(PALETTE_IDS)("round-trips %s through parse", (id) => {
    const raw = serializeAppearance({ palette: id });
    expect(parseAppearance(raw)).toEqual({ palette: id });
  });
});
