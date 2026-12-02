import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { createMemoryStorage } from "../../tests/support/memory-storage";
import {
  APPEARANCE_STORAGE_KEY,
  PALETTE_IDS,
  PALETTE_LABELS,
  THEME_STORAGE_KEY,
} from "@/lib/appearance";
import { __resetAppearanceForTest } from "@/lib/appearance-context";
import { __resetThemeForTest } from "@/lib/theme-context";
import {
  AppearanceDialog,
  type AppearanceDialogProps,
} from "./appearance-dialog";

let storage = createMemoryStorage();

function resetEverything() {
  __resetThemeForTest();
  __resetAppearanceForTest();
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.palette;
}

beforeEach(() => {
  resetEverything();
  storage = createMemoryStorage();
  vi.stubGlobal("localStorage", storage);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  resetEverything();
  document.body.replaceChildren();
});

function renderDialog(props: Partial<AppearanceDialogProps> = {}) {
  const onOpenChange = vi.fn();
  // No TooltipProvider: the dialog must not depend on one (see the comment on its close button).
  const view = render(
    <AppearanceDialog open onOpenChange={onOpenChange} {...props} />,
  );
  return { onOpenChange, ...view };
}

const themeGroup = () => screen.getByRole("group", { name: "Theme" });
const paletteGroup = () =>
  screen.getByRole("group", { name: "Colour palette" });
const radio = (name: string) =>
  screen.getByRole("radio", { name }) as HTMLInputElement;

describe("AppearanceDialog content", () => {
  it("is a named, described dialog", () => {
    renderDialog();

    const dialog = screen.getByRole("dialog", { name: "Appearance" });
    expect(dialog.getAttribute("aria-describedby")).toBeTruthy();
    expect(
      screen.getByText(/Your choice is saved in this browser only/),
    ).toBeTruthy();
  });

  it("renders nothing when closed", () => {
    renderDialog({ open: false });

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("groups two theme choices and one card per palette", () => {
    renderDialog();

    expect(
      within(themeGroup())
        .getAllByRole("radio")
        .map((input) => (input as HTMLInputElement).value),
    ).toEqual(["dark", "light"]);
    expect(
      within(paletteGroup())
        .getAllByRole("radio")
        .map((input) => (input as HTMLInputElement).value),
    ).toEqual([...PALETTE_IDS]);
  });

  it("names every palette radio by its label", () => {
    renderDialog();

    for (const id of PALETTE_IDS) {
      expect(radio(PALETTE_LABELS[id]).value).toBe(id);
    }
  });

  it("starts on Dark and the default palette, as the page does", () => {
    renderDialog();

    expect(radio("Dark").checked).toBe(true);
    expect(radio("Light").checked).toBe(false);
    expect(radio("Cyan").checked).toBe(true);
    expect(radio("Azure").checked).toBe(false);
    expect(radio("Orchid").checked).toBe(false);
  });

  it("marks the selected card with a check mark, not only a colour", () => {
    renderDialog();

    const checkIn = (name: string) =>
      radio(name).closest("label")?.querySelector("svg.lucide-check") ?? null;
    expect(checkIn("Cyan")).not.toBeNull();
    expect(checkIn("Azure")).toBeNull();
    expect(checkIn("Dark")).not.toBeNull();
    expect(checkIn("Light")).toBeNull();

    fireEvent.click(radio("Azure"));

    expect(checkIn("Azure")).not.toBeNull();
    expect(checkIn("Cyan")).toBeNull();
  });

  it("gives each palette a swatch that carries that palette, hidden from assistive tech", () => {
    renderDialog();

    const swatches = within(paletteGroup())
      .getAllByRole("radio")
      .map((input) => input.closest("label")?.querySelector("[data-palette]"));
    expect(
      swatches.map((swatch) => swatch?.getAttribute("data-palette")),
    ).toEqual([...PALETTE_IDS]);
    for (const swatch of swatches) {
      expect(swatch?.getAttribute("aria-hidden")).toBe("true");
      expect(swatch?.getAttribute("data-theme")).toBe("dark");
    }
  });
});

describe("AppearanceDialog choices", () => {
  it("applies and saves a palette", () => {
    renderDialog();

    fireEvent.click(radio("Azure"));

    expect(radio("Azure").checked).toBe(true);
    expect(radio("Cyan").checked).toBe(false);
    expect(document.documentElement.dataset.palette).toBe("azure");
    expect(storage.snapshot()[APPEARANCE_STORAGE_KEY]).toBe(
      '{"palette":"azure"}',
    );
  });

  it("applies and saves a theme, and re-tints the swatches to match it", () => {
    renderDialog();

    fireEvent.click(radio("Light"));

    expect(radio("Light").checked).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(storage.snapshot()[THEME_STORAGE_KEY]).toBe("light");
    const themes = within(paletteGroup())
      .getAllByRole("radio")
      .map((input) =>
        input
          .closest("label")
          ?.querySelector("[data-palette]")
          ?.getAttribute("data-theme"),
      );
    expect(themes).toEqual(PALETTE_IDS.map(() => "light"));
  });

  it("keeps the theme and the palette independent of each other", () => {
    renderDialog();

    fireEvent.click(radio("Orchid"));
    fireEvent.click(radio("Light"));

    expect(document.documentElement.dataset.palette).toBe("orchid");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(radio("Orchid").checked).toBe(true);
    expect(radio("Light").checked).toBe(true);
  });

  it("choosing the default palette again clears the attribute and the saved key", () => {
    renderDialog();
    fireEvent.click(radio("Azure"));

    fireEvent.click(radio("Cyan"));

    expect(document.documentElement.dataset.palette).toBeUndefined();
    expect(storage.snapshot()[APPEARANCE_STORAGE_KEY]).toBeUndefined();
  });

  it("'Reset to defaults' restores dark and the default palette", () => {
    renderDialog();
    fireEvent.click(radio("Orchid"));
    fireEvent.click(radio("Light"));

    fireEvent.click(screen.getByRole("button", { name: "Reset to defaults" }));

    expect(radio("Dark").checked).toBe(true);
    expect(radio("Cyan").checked).toBe(true);
    expect(document.documentElement.dataset.palette).toBeUndefined();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(storage.snapshot()[APPEARANCE_STORAGE_KEY]).toBeUndefined();
  });

  it("'Reset to defaults' saves no theme for a visitor who never chose one", () => {
    // Pressing Reset must not create a saved `anvilry:theme`: only a real theme change may.
    renderDialog();
    fireEvent.click(radio("Orchid"));
    expect(storage.snapshot()[THEME_STORAGE_KEY]).toBeUndefined();

    fireEvent.click(screen.getByRole("button", { name: "Reset to defaults" }));

    expect(storage.snapshot()[THEME_STORAGE_KEY]).toBeUndefined();
    expect(storage.snapshot()[APPEARANCE_STORAGE_KEY]).toBeUndefined();
    expect(Object.keys(storage.snapshot())).toEqual([]);
  });

  it("'Reset to defaults' from light saves dark, the one theme change it makes", () => {
    renderDialog();
    fireEvent.click(radio("Light"));
    expect(storage.snapshot()[THEME_STORAGE_KEY]).toBe("light");

    fireEvent.click(screen.getByRole("button", { name: "Reset to defaults" }));

    expect(storage.snapshot()[THEME_STORAGE_KEY]).toBe("dark");
  });

  it("announces a reset to assistive technology, and clears the message when closed", () => {
    renderDialog();
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("");

    fireEvent.click(screen.getByRole("button", { name: "Reset to defaults" }));
    expect(status.textContent).toMatch(/reset/i);

    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(status.textContent).toBe("");
  });

  it("clears the reset message when a choice changes, so a second Reset is announced again", () => {
    // A live region only speaks when its text changes: if the message stayed after a manual change,
    // the second Reset would set the same string and a screen-reader user would hear nothing.
    renderDialog();
    const status = screen.getByRole("status");
    const reset = () =>
      fireEvent.click(
        screen.getByRole("button", { name: "Reset to defaults" }),
      );

    reset();
    expect(status.textContent).toMatch(/reset/i);

    fireEvent.click(radio("Orchid"));
    expect(status.textContent).toBe("");
    reset();
    expect(status.textContent).toMatch(/reset/i);

    fireEvent.click(radio("Light"));
    expect(status.textContent).toBe("");
  });

  it("opens on the visitor's saved choices", () => {
    storage = createMemoryStorage({
      initial: {
        [THEME_STORAGE_KEY]: "light",
        [APPEARANCE_STORAGE_KEY]: '{"palette":"orchid"}',
      },
    });
    vi.stubGlobal("localStorage", storage);

    renderDialog();

    expect(radio("Light").checked).toBe(true);
    expect(radio("Orchid").checked).toBe(true);
  });
});

describe("AppearanceDialog focus indicators", () => {
  // globals.css draws a 3px outline and forces a 4px radius on every `:focus-visible` element that
  // lacks `no-focus-ring`. Each control below draws its own indicator, so without the opt-out the
  // two would stack (and the round close button would turn square).
  it("lets every focusable control draw its own indicator instead of stacking on the global one", () => {
    renderDialog();

    const controls = [
      screen.getByRole("button", { name: "Close appearance settings" }),
      screen.getByRole("button", { name: "Reset to defaults" }),
      screen.getByRole("button", { name: "Done" }),
      ...screen.getAllByRole("radio"),
    ];
    expect(controls).toHaveLength(3 + 2 + PALETTE_IDS.length);
    for (const control of controls) {
      expect(
        control.classList.contains("no-focus-ring"),
        `${control.outerHTML.slice(0, 80)} opts out of the global focus rule`,
      ).toBe(true);
    }
  });

  it("draws the focus indicator with an outline, which survives forced-colours mode", () => {
    renderDialog();

    const card = radio("Azure").nextElementSibling;
    expect(card?.className).toMatch(/peer-focus-visible:outline-/);
    expect(card?.className).not.toMatch(/peer-focus-visible:ring-/);
  });
});

describe("AppearanceDialog closing", () => {
  it("closes from the labelled close button", () => {
    const { onOpenChange } = renderDialog();

    fireEvent.click(
      screen.getByRole("button", { name: "Close appearance settings" }),
    );

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes from Done", () => {
    const { onOpenChange } = renderDialog();

    fireEvent.click(screen.getByRole("button", { name: "Done" }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes on Escape", () => {
    const { onOpenChange } = renderDialog();

    // Radix listens for Escape on the document in the capture phase.
    fireEvent.keyDown(document, { key: "Escape" });

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("does not close just because a choice was made", () => {
    const { onOpenChange } = renderDialog();

    fireEvent.click(radio("Azure"));
    fireEvent.click(radio("Light"));

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("gives focus back to the element that opened it", async () => {
    const opener = document.createElement("button");
    opener.textContent = "opener";
    document.body.append(opener);
    const { rerender } = renderDialog({ getOpener: () => opener });

    rerender(
      <AppearanceDialog
        open={false}
        onOpenChange={vi.fn()}
        getOpener={() => opener}
      />,
    );

    await waitFor(() => expect(document.activeElement).toBe(opener));
  });
});
