"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  APPEARANCE_STORAGE_KEY,
  DEFAULT_PALETTE,
  parseAppearance,
  serializeAppearance,
  type PaletteId,
} from "@/lib/appearance";

/**
 * The visitor's accent palette, saved in this browser. A module-level external store, the same
 * shape as theme-context.tsx and for the same reasons: the saved value is read synchronously on
 * the first client snapshot, the server and first-client snapshot agree (the default) so there is
 * no hydration mismatch, and any component subscribes without a provider or setState-in-effect.
 *
 * The inline script in the root layout (appearance-bootstrap.ts) has already put the saved
 * palette on <html data-palette="…"> before first paint; this store keeps that attribute and the
 * saved value in step with later changes. The default palette is represented by NO attribute and
 * NO saved key, so a visitor who never opens the dialog sees the same colours as before. (One
 * deliberate exception: selected text in light mode now uses the page text colour, because the
 * old white on the accent-tinted highlight was about 1.6:1; see `::selection` in globals.css.)
 *
 * Saving is best-effort, like the theme: if storage is blocked (private mode, quota) the palette
 * still applies for the rest of the page's life, it just does not survive a reload.
 *
 * No cross-tab sync: another tab's change shows on the next load. No cookie, no URL parameter,
 * no network request, nothing leaves the browser.
 */

let current: PaletteId = DEFAULT_PALETTE;
let hydrated = false;
const listeners = new Set<() => void>();

const emit = () => {
  for (const listener of listeners) listener();
};

/** Read from localStorage exactly once, lazily, on the first client snapshot. */
function ensureHydrated(): void {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    current = parseAppearance(
      window.localStorage.getItem(APPEARANCE_STORAGE_KEY),
    ).palette;
  } catch {
    /* storage disabled: stay on the default, as apply() does when it cannot write */
  }
}

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};

const getClientSnapshot = (): PaletteId => {
  ensureHydrated();
  return current;
};

// Server + first-client snapshot: the default. The saved palette is already painted by the inline
// script, so a returning visitor sees no flash, only an (invisible) store update once React is up.
const getServerSnapshot = (): PaletteId => DEFAULT_PALETTE;

/** Put the palette on <html>, the default being "no attribute". */
function reflect(palette: PaletteId): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (palette === DEFAULT_PALETTE) {
    delete root.dataset.palette;
  } else {
    root.dataset.palette = palette;
  }
}

/** Apply, save and broadcast a palette. The attribute is written before listeners run, so a
 *  subscriber that re-reads computed style (useThemeColors) already sees the new colours. */
function apply(next: PaletteId): void {
  current = next;
  hydrated = true;
  reflect(next);
  if (typeof window !== "undefined") {
    try {
      const raw = serializeAppearance({ palette: next });
      if (raw === null) {
        window.localStorage.removeItem(APPEARANCE_STORAGE_KEY);
      } else {
        window.localStorage.setItem(APPEARANCE_STORAGE_KEY, raw);
      }
    } catch {
      /* private mode / quota: the choice still applies for this page view */
    }
  }
  emit();
}

/** Current palette plus setters. No provider needed; the store is module-level. */
export function useAppearance(): {
  palette: PaletteId;
  setPalette: (next: PaletteId) => void;
  resetPalette: () => void;
} {
  const palette = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const setPalette = useCallback((next: PaletteId) => apply(next), []);
  const resetPalette = useCallback(() => apply(DEFAULT_PALETTE), []);
  return { palette, setPalette, resetPalette };
}

// Exported for tests: put the store back in its just-loaded state.
export function __resetAppearanceForTest(): void {
  current = DEFAULT_PALETTE;
  hydrated = false;
  listeners.clear();
}
