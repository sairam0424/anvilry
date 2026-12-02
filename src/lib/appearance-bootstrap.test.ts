import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import {
  APPEARANCE_STORAGE_KEY,
  NON_DEFAULT_PALETTE_IDS,
  PALETTE_IDS,
  THEME_STORAGE_KEY,
} from "./appearance";
import { APPEARANCE_BOOTSTRAP_SCRIPT } from "./appearance-bootstrap";

type FakeStorage = { getItem(key: string): string | null };

/**
 * Run the real inline script in an isolated context whose only globals are a fake <html> and a
 * fake localStorage, the way a browser exposes them: `document` and `localStorage` are the
 * script's only free variables. The script is this repo's own constant, never user input.
 */
function runBootstrap(storage: FakeStorage): Record<string, string> {
  const dataset: Record<string, string> = {};
  runInNewContext(APPEARANCE_BOOTSTRAP_SCRIPT, {
    document: { documentElement: { dataset } },
    localStorage: storage,
  });
  return dataset;
}

function storageOf(entries: Record<string, string>): FakeStorage {
  return { getItem: (key) => (key in entries ? entries[key] : null) };
}

const throwingStorage: FakeStorage = {
  getItem() {
    throw new DOMException("denied", "SecurityError");
  },
};

describe("APPEARANCE_BOOTSTRAP_SCRIPT", () => {
  it("sets nothing for a first-time visitor", () => {
    expect(runBootstrap(storageOf({}))).toEqual({});
  });

  it.each(["light", "dark"])("applies a saved %s theme", (theme) => {
    expect(runBootstrap(storageOf({ [THEME_STORAGE_KEY]: theme }))).toEqual({
      theme,
    });
  });

  it.each(["", "blue", "LIGHT", "null"])(
    "ignores the invalid saved theme %j",
    (theme) => {
      expect(runBootstrap(storageOf({ [THEME_STORAGE_KEY]: theme }))).toEqual(
        {},
      );
    },
  );

  it.each(NON_DEFAULT_PALETTE_IDS)("applies a saved %s palette", (palette) => {
    const dataset = runBootstrap(
      storageOf({ [APPEARANCE_STORAGE_KEY]: JSON.stringify({ palette }) }),
    );
    expect(dataset).toEqual({ palette });
  });

  it("applies both a theme and a palette together", () => {
    const dataset = runBootstrap(
      storageOf({
        [THEME_STORAGE_KEY]: "light",
        [APPEARANCE_STORAGE_KEY]: JSON.stringify({ palette: "orchid" }),
      }),
    );
    expect(dataset).toEqual({ theme: "light", palette: "orchid" });
  });

  it("never writes the default palette to the page (the default is the absence of the attribute)", () => {
    const dataset = runBootstrap(
      storageOf({ [APPEARANCE_STORAGE_KEY]: '{"palette":"cyan"}' }),
    );
    expect(dataset).toEqual({});
  });

  it.each([
    ["an unknown palette", '{"palette":"magenta"}'],
    ["a different case", '{"palette":"Azure"}'],
    ["a non-string palette", '{"palette":7}'],
    ["a null palette", '{"palette":null}'],
    ["a script-shaped palette", '{"palette":"azure\\"><script>"}'],
    ["JSON null", "null"],
    ["a JSON string", '"azure"'],
    ["a JSON number", "5"],
    ["an array", '["azure"]'],
    ["an empty string", ""],
  ])("writes no palette for %s", (_name, raw) => {
    expect(runBootstrap(storageOf({ [APPEARANCE_STORAGE_KEY]: raw }))).toEqual(
      {},
    );
  });

  it("keeps the saved theme when the saved appearance is corrupt JSON", () => {
    const dataset = runBootstrap(
      storageOf({
        [THEME_STORAGE_KEY]: "light",
        [APPEARANCE_STORAGE_KEY]: "{not json",
      }),
    );
    expect(dataset).toEqual({ theme: "light" });
  });

  it("does not throw when storage is unavailable", () => {
    expect(() => runBootstrap(throwingStorage)).not.toThrow();
    expect(runBootstrap(throwingStorage)).toEqual({});
  });

  it("accepts every palette the app declares except the default, and nothing else", () => {
    const accepted = PALETTE_IDS.filter((palette) => {
      const dataset = runBootstrap(
        storageOf({ [APPEARANCE_STORAGE_KEY]: JSON.stringify({ palette }) }),
      );
      return dataset.palette === palette;
    });
    expect(accepted).toEqual([...NON_DEFAULT_PALETTE_IDS]);
  });

  it("stays small, because it ships inline in every HTML document", () => {
    expect(
      Buffer.byteLength(APPEARANCE_BOOTSTRAP_SCRIPT, "utf-8"),
    ).toBeLessThan(400);
  });

  it("contains nothing that closes an inline <script> element early", () => {
    expect(APPEARANCE_BOOTSTRAP_SCRIPT.toLowerCase()).not.toContain("</script");
    expect(APPEARANCE_BOOTSTRAP_SCRIPT).not.toContain("<!--");
  });
});

describe("wiring", () => {
  it("reads the theme key from the one definition theme-context also uses, not a second copy", () => {
    // theme-context.tsx writes the key and this script reads it. If theme-context grew its own
    // literal again, a rename in one place would silently orphan every saved theme.
    const themeContext = readFileSync(
      join(process.cwd(), "src/lib/theme-context.tsx"),
      "utf-8",
    );
    expect(themeContext).not.toContain(JSON.stringify(THEME_STORAGE_KEY));
    expect(themeContext).toMatch(/\bTHEME_STORAGE_KEY\b/);
    expect(APPEARANCE_BOOTSTRAP_SCRIPT).toContain(
      JSON.stringify(THEME_STORAGE_KEY),
    );
  });

  it("is what the root layout puts in the <head>", () => {
    const layout = readFileSync(
      join(process.cwd(), "src/app/layout.tsx"),
      "utf-8",
    );
    expect(layout).toMatch(/__html:\s*APPEARANCE_BOOTSTRAP_SCRIPT/);
  });
});
