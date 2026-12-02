import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { renderHook } from "@testing-library/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  __resetAppearanceDialogForTest,
  getAppearanceDialogOpener,
  useAppearanceDialogState,
} from "@/lib/appearance-dialog-state";
import { AppearanceTrigger } from "./appearance-trigger";

beforeEach(() => {
  __resetAppearanceDialogForTest();
});

afterEach(() => {
  cleanup();
  __resetAppearanceDialogForTest();
  document.body.replaceChildren();
});

function renderTrigger(props: Parameters<typeof AppearanceTrigger>[0]) {
  return render(
    <TooltipProvider>
      <AppearanceTrigger {...props} />
    </TooltipProvider>,
  );
}

describe("AppearanceTrigger", () => {
  it("the link variant is a text button that announces a dialog", () => {
    renderTrigger({ variant: "link" });

    const button = screen.getByRole("button", { name: "Appearance" });
    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.textContent).toContain("Appearance");
  });

  it.each(["icon", "header"] as const)(
    "the %s variant is an icon button with an accessible name",
    (variant) => {
      renderTrigger({ variant, size: 20 });

      const button = screen.getByRole("button", { name: "Appearance" });
      expect(button.getAttribute("aria-haspopup")).toBe("dialog");
      expect(button.textContent).toBe("");
      expect(button.querySelector("svg")?.getAttribute("aria-hidden")).toBe(
        "true",
      );
    },
  );

  it("the header variant carries no padding, so it lines up with the bare icons beside it in the header (the drawer's icon variant is padded for touch)", () => {
    renderTrigger({ variant: "header" });
    const headerButton = screen.getByRole("button", { name: "Appearance" });
    // Any padding utility, with or without a variant prefix (p-, px-, pl-, md:p-2, hover:py-1, ...).
    expect(headerButton.className).not.toMatch(
      /(^|\s)([a-z0-9-]+:)*p[xytrblse]?-/,
    );
    cleanup();

    renderTrigger({ variant: "icon" });
    const drawerButton = screen.getByRole("button", { name: "Appearance" });
    expect(drawerButton.className).toMatch(/(^|\s)p-3(\s|$)/);
  });

  it.each(["link", "icon", "header"] as const)(
    "the %s variant opens the dialog and names itself as the place focus returns to",
    (variant) => {
      const { result } = renderHook(() => useAppearanceDialogState());
      renderTrigger({ variant });

      const button = screen.getByRole("button", { name: "Appearance" });
      fireEvent.click(button);

      expect(result.current).toEqual({ open: true, everOpened: true });
      expect(getAppearanceDialogOpener()).toBe(button);
    },
  );

  it("runs onOpen before the dialog opens (the drawer uses it to close itself)", () => {
    // `getAppearanceDialogOpener()` reads the store synchronously, so it can tell the order: it is
    // still null while onOpen runs only if the store has not been opened yet. (A hook's `.current`
    // cannot: React re-renders after the click handler returns, so it reads the old value either
    // way.)
    const openerSeenByOnOpen: Array<HTMLElement | null> = [];
    const onOpen = vi.fn(() => {
      openerSeenByOnOpen.push(getAppearanceDialogOpener());
    });
    const { result: state } = renderHook(() => useAppearanceDialogState());
    renderTrigger({ variant: "icon", onOpen });
    const button = screen.getByRole("button", { name: "Appearance" });

    fireEvent.click(button);

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(openerSeenByOnOpen).toEqual([null]);
    expect(getAppearanceDialogOpener()).toBe(button);
    expect(state.current.open).toBe(true);
  });

  it("prefers the opener the caller names over its own button, for a trigger that is about to leave the page", () => {
    const menuButton = document.createElement("button");
    document.body.append(menuButton);
    renderTrigger({ variant: "icon", getOpener: () => menuButton });

    fireEvent.click(screen.getByRole("button", { name: "Appearance" }));

    expect(getAppearanceDialogOpener()).toBe(menuButton);
  });

  it("falls back to its own button when the named opener is null", () => {
    renderTrigger({ variant: "link", getOpener: () => null });

    const button = screen.getByRole("button", { name: "Appearance" });
    act(() => {
      fireEvent.click(button);
    });

    expect(getAppearanceDialogOpener()).toBe(button);
  });
});
