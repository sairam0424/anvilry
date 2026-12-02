import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { createMemoryStorage } from "../../tests/support/memory-storage";
import { APPEARANCE_STORAGE_KEY } from "./appearance";
import { __resetAppearanceForTest, useAppearance } from "./appearance-context";

function resetEverything() {
  __resetAppearanceForTest();
  delete document.documentElement.dataset.palette;
}

beforeEach(() => {
  resetEverything();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  resetEverything();
});

describe("useAppearance", () => {
  it("starts on the default palette with nothing on <html> and nothing saved", () => {
    const storage = createMemoryStorage();
    vi.stubGlobal("localStorage", storage);

    const { result } = renderHook(() => useAppearance());

    expect(result.current.palette).toBe("cyan");
    expect(document.documentElement.dataset.palette).toBeUndefined();
    expect(storage.snapshot()).toEqual({});
  });

  it("applies, shows and saves a chosen palette", () => {
    const storage = createMemoryStorage();
    vi.stubGlobal("localStorage", storage);
    const { result } = renderHook(() => useAppearance());

    act(() => result.current.setPalette("azure"));

    expect(result.current.palette).toBe("azure");
    expect(document.documentElement.dataset.palette).toBe("azure");
    expect(storage.snapshot()).toEqual({
      [APPEARANCE_STORAGE_KEY]: '{"palette":"azure"}',
    });
  });

  it("returning to the default removes the attribute and the saved key, leaving nothing behind", () => {
    const storage = createMemoryStorage();
    vi.stubGlobal("localStorage", storage);
    const { result } = renderHook(() => useAppearance());

    act(() => result.current.setPalette("orchid"));
    act(() => result.current.setPalette("cyan"));

    expect(result.current.palette).toBe("cyan");
    expect(document.documentElement.dataset.palette).toBeUndefined();
    expect(storage.snapshot()).toEqual({});
  });

  it("resetPalette goes back to the default from any palette", () => {
    const storage = createMemoryStorage();
    vi.stubGlobal("localStorage", storage);
    const { result } = renderHook(() => useAppearance());

    act(() => result.current.setPalette("azure"));
    act(() => result.current.resetPalette());

    expect(result.current.palette).toBe("cyan");
    expect(document.documentElement.dataset.palette).toBeUndefined();
    expect(storage.snapshot()).toEqual({});
  });

  it("choosing the default on a fresh visit writes nothing", () => {
    const storage = createMemoryStorage();
    vi.stubGlobal("localStorage", storage);
    const { result } = renderHook(() => useAppearance());

    act(() => result.current.setPalette("cyan"));

    expect(storage.snapshot()).toEqual({});
    expect(document.documentElement.dataset.palette).toBeUndefined();
  });

  it("reads a saved palette on the first render", () => {
    vi.stubGlobal(
      "localStorage",
      createMemoryStorage({
        initial: { [APPEARANCE_STORAGE_KEY]: '{"palette":"orchid"}' },
      }),
    );

    const { result } = renderHook(() => useAppearance());

    expect(result.current.palette).toBe("orchid");
  });

  it.each(["{not json", '{"palette":"magenta"}', "null", '"azure"', ""])(
    "falls back to the default for the saved value %j",
    (saved) => {
      vi.stubGlobal(
        "localStorage",
        createMemoryStorage({ initial: { [APPEARANCE_STORAGE_KEY]: saved } }),
      );

      const { result } = renderHook(() => useAppearance());

      expect(result.current.palette).toBe("cyan");
    },
  );

  it("uses the default when storage cannot be read", () => {
    vi.stubGlobal("localStorage", createMemoryStorage({ throwOnRead: true }));

    const { result } = renderHook(() => useAppearance());

    expect(result.current.palette).toBe("cyan");
  });

  it("still applies the choice for this page view when storage cannot be written", () => {
    vi.stubGlobal("localStorage", createMemoryStorage({ throwOnWrite: true }));
    const { result } = renderHook(() => useAppearance());

    expect(() => act(() => result.current.setPalette("azure"))).not.toThrow();

    expect(result.current.palette).toBe("azure");
    expect(document.documentElement.dataset.palette).toBe("azure");
  });

  it("keeps every mounted subscriber in step", () => {
    vi.stubGlobal("localStorage", createMemoryStorage());
    const first = renderHook(() => useAppearance());
    const second = renderHook(() => useAppearance());

    act(() => first.result.current.setPalette("orchid"));

    expect(first.result.current.palette).toBe("orchid");
    expect(second.result.current.palette).toBe("orchid");
  });

  it("has the new attribute on <html> by the render that follows a change, so a re-read of computed style sees the new colours", () => {
    // What this can prove: the render a change triggers already sees the new attribute. It cannot
    // prove the order of the write and the notification inside the store, because React defers
    // the re-render until the setter returns either way; that order is defensive only.
    vi.stubGlobal("localStorage", createMemoryStorage());
    const { result } = renderHook(() => ({
      appearance: useAppearance(),
      // Read at render time, the way useThemeColors reads computed style.
      attributeSeenDuringRender: document.documentElement.dataset.palette,
    }));

    act(() => result.current.appearance.setPalette("azure"));

    expect(result.current.appearance.palette).toBe("azure");
    expect(result.current.attributeSeenDuringRender).toBe("azure");
  });

  it("returns stable setters, so effects that depend on them do not re-run", () => {
    vi.stubGlobal("localStorage", createMemoryStorage());
    const { result, rerender } = renderHook(() => useAppearance());
    const { setPalette, resetPalette } = result.current;

    rerender();
    act(() => result.current.setPalette("azure"));

    expect(result.current.setPalette).toBe(setPalette);
    expect(result.current.resetPalette).toBe(resetPalette);
  });
});
