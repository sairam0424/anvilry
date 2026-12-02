import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { createMemoryStorage } from "../../tests/support/memory-storage";
import { useAppearance, __resetAppearanceForTest } from "./appearance-context";
import { __resetThemeForTest, useTheme } from "./theme-context";
import { useThemeColors } from "./use-theme-colors";

/**
 * happy-dom does not load globals.css, so a stand-in for getComputedStyle answers the way the
 * stylesheet would for the attributes on <html>: the accent depends on palette and theme, and
 * the other tokens only on theme. The point of these tests is WHEN the hook re-reads, not the
 * colours themselves (appearance-palettes.test.ts covers those).
 */
const ACCENTS: Record<string, string> = {
  "dark/default": "#38e1ff",
  "dark/azure": "#2ab8ff",
  "light/default": "#0e7490",
  "light/azure": "#115fb0",
};

let emptyTokens = false;
const getComputedStyleSpy = vi.fn(() => ({
  getPropertyValue(name: string): string {
    if (emptyTokens) return "";
    const { theme = "dark", palette = "default" } =
      document.documentElement.dataset;
    if (name === "--accent") return ACCENTS[`${theme}/${palette}`] ?? "#000000";
    return `${name}-${theme}`;
  },
}));

function resetEverything() {
  __resetThemeForTest();
  __resetAppearanceForTest();
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.palette;
}

beforeEach(() => {
  resetEverything();
  emptyTokens = false;
  getComputedStyleSpy.mockClear();
  vi.stubGlobal("localStorage", createMemoryStorage());
  vi.stubGlobal("getComputedStyle", getComputedStyleSpy);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  resetEverything();
});

function renderColors() {
  return renderHook(() => ({
    colors: useThemeColors(),
    appearance: useAppearance(),
    theme: useTheme(),
  }));
}

describe("useThemeColors", () => {
  it("reads the page colours once on the first render", () => {
    const { result } = renderColors();

    expect(result.current.colors.accent).toBe("#38e1ff");
    expect(getComputedStyleSpy).toHaveBeenCalledTimes(1);
  });

  it("re-reads when the palette changes, so the 3D graph follows the choice", () => {
    const { result } = renderColors();

    act(() => result.current.appearance.setPalette("azure"));

    expect(result.current.colors.accent).toBe("#2ab8ff");
    expect(getComputedStyleSpy).toHaveBeenCalledTimes(2);
  });

  it("re-reads when the theme changes and keeps the palette", () => {
    const { result } = renderColors();
    act(() => result.current.appearance.setPalette("azure"));

    act(() => result.current.theme.setTheme("light"));

    expect(result.current.colors.accent).toBe("#115fb0");
    expect(getComputedStyleSpy).toHaveBeenCalledTimes(3);
  });

  it("does not re-read on a render that changed neither theme nor palette", () => {
    const { rerender } = renderColors();

    rerender();
    rerender();

    expect(getComputedStyleSpy).toHaveBeenCalledTimes(1);
  });

  it("goes back to the default accent after a reset", () => {
    const { result } = renderColors();
    act(() => result.current.appearance.setPalette("azure"));

    act(() => result.current.appearance.resetPalette());

    expect(result.current.colors.accent).toBe("#38e1ff");
  });

  it("never returns an empty colour: a token that resolves to nothing falls back to the default", () => {
    emptyTokens = true;

    const { result } = renderColors();

    expect(result.current.colors).toEqual({
      accent: "#38e1ff",
      violet: "#a78bfa",
      green: "#4ade80",
      amber: "#fbbf24",
      graphEdge: "#3a4258",
    });
  });
});
