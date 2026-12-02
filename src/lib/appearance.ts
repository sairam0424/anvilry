/**
 * Appearance — the data side of the Appearance dialog (src/components/appearance-dialog.tsx):
 * which accent palettes exist, where the choice is saved and how a saved value is read back.
 *
 * Pure module: no React, no DOM, and deliberately NOT a "use client" file, so the root layout
 * (a server component) can read these values when it builds the inline no-flash script
 * (appearance-bootstrap.ts). A "use client" module's non-component exports reach a server
 * component as opaque references, not values.
 *
 * A palette changes only the accent family (`--accent` and `--accent-strong`). Surfaces, text,
 * and the four categorical tokens (violet, green, amber, red) stay as they are, so a palette
 * can never lower the contrast of body text and it combines freely with light/dark. The
 * colours themselves live in src/app/globals.css (one `[data-palette="…"]` block per palette
 * and mode), not here: the dialog's swatches and the 3D graph read them from the CSS, and
 * appearance-palettes.test.ts parses that file to prove every pair clears WCAG AA.
 */

/** Order is the order of the swatches in the dialog. The first entry is the default. */
export const PALETTE_IDS = ["cyan", "azure", "orchid"] as const;

export type PaletteId = (typeof PALETTE_IDS)[number];

/** Today's look. Choosing it removes `data-palette` from <html> and the saved key. */
export const DEFAULT_PALETTE: PaletteId = "cyan";

export const PALETTE_LABELS: Readonly<Record<PaletteId, string>> = {
  cyan: "Cyan",
  azure: "Azure",
  orchid: "Orchid",
};

/** The palettes that set `data-palette` on <html>. The default sets nothing. */
export const NON_DEFAULT_PALETTE_IDS: readonly PaletteId[] = PALETTE_IDS.filter(
  (id) => id !== DEFAULT_PALETTE,
);

/** Light/dark preference, written by theme-context.tsx. Unchanged by this feature. */
export const THEME_STORAGE_KEY = "anvilry:theme";

/** Palette choice, one JSON object: `{"palette":"azure"}`. Absent means the default palette. */
export const APPEARANCE_STORAGE_KEY = "anvilry:appearance";

export type Appearance = { palette: PaletteId };

/** Shared by every `parseAppearance` call that finds nothing usable, so it is frozen. */
export const DEFAULT_APPEARANCE: Appearance = Object.freeze({
  palette: DEFAULT_PALETTE,
});

export function isPaletteId(value: unknown): value is PaletteId {
  return (
    typeof value === "string" &&
    (PALETTE_IDS as readonly string[]).includes(value)
  );
}

/**
 * Read a raw localStorage value back into a valid Appearance. Never throws, never returns an
 * unknown id: anything that is not a JSON object with a known `palette` becomes the default.
 */
export function parseAppearance(raw: string | null): Appearance {
  if (raw === null) return DEFAULT_APPEARANCE;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return DEFAULT_APPEARANCE;
  }
  if (typeof value !== "object" || value === null) return DEFAULT_APPEARANCE;
  const { palette } = value as { palette?: unknown };
  return isPaletteId(palette) ? { palette } : DEFAULT_APPEARANCE;
}

/**
 * The value to store, or null when nothing should be stored (the default palette), so a visitor
 * who never picks a palette, or goes back to the default, has no saved appearance at all.
 */
export function serializeAppearance(appearance: Appearance): string | null {
  return appearance.palette === DEFAULT_PALETTE
    ? null
    : JSON.stringify({ palette: appearance.palette });
}
