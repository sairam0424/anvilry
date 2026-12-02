import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { createMemoryStorage } from "../../tests/support/memory-storage";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  __resetAppearanceDialogForTest,
  getAppearanceDialogOpener,
  useAppearanceDialogState,
} from "@/lib/appearance-dialog-state";
import { __resetThemeForTest } from "@/lib/theme-context";
import { CommandPaletteContent } from "./command-palette-content";
import { MobileNav } from "./mobile-nav";
import { SiteFooter } from "./site-footer";
import { SiteNav } from "./site-nav";

/**
 * The four places that open the Appearance dialog (desktop header, footer, mobile drawer, command palette) are
 * wired to the shared open/closed store. The dialog itself is never mounted here: these tests only
 * prove that each entry point opens it and names the right element for focus to return to.
 */

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
}));

vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));

vi.mock("@/components/view-context", () => ({
  useView: () => ({ view: "classic", setView: vi.fn() }),
  setPendingChatQuery: vi.fn(),
}));

vi.mock("@/lib/voice-settings-context", () => ({
  useVoiceSettings: () => ({
    settings: { voiceId: null, ttsEnabled: false, talkSurface: "modal" },
    set: vi.fn(),
    toggle: vi.fn(),
  }),
}));

vi.mock("@/components/chat/voice-picker", () => ({ VoicePicker: () => null }));
vi.mock("@/components/chat/voice-settings-dialog", () => ({
  VoiceSettingsDialog: () => null,
}));
vi.mock("@/components/chat/talk-overlay-store", () => ({
  openTalkMode: vi.fn(),
}));
// The drawer's view switcher is not under test and pulls in the whole view system.
vi.mock("@/components/view-switcher", () => ({ ViewSwitcher: () => null }));
// The header's voice orb is not under test and pulls in the voice and chat stack.
vi.mock("@/components/chat/header-orb-trigger", () => ({
  HeaderOrbTrigger: () => null,
}));

beforeEach(() => {
  __resetAppearanceDialogForTest();
  __resetThemeForTest();
  vi.stubGlobal("localStorage", createMemoryStorage());
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  __resetAppearanceDialogForTest();
  __resetThemeForTest();
  delete document.documentElement.dataset.theme;
  document.body.replaceChildren();
});

describe("desktop site header", () => {
  function renderHeader() {
    return render(
      <TooltipProvider>
        <SiteNav hasNotes={false} hasArticles={false} />
      </TooltipProvider>,
    );
  }

  it("has one Appearance button after the social icons, and no separate light/dark toggle", () => {
    renderHeader();

    const appearance = screen.getByRole("button", { name: "Appearance" });
    const linkedin = screen.getByRole("link", { name: "LinkedIn" });

    // The sun is gone from the header: Dark/Light is the first group inside the dialog.
    expect(
      screen.queryByRole("button", { name: /^Switch to (light|dark) theme$/ }),
    ).toBeNull();
    expect(appearance.parentElement).toBe(linkedin.parentElement);
    expect(appearance.previousElementSibling).toBe(linkedin);
  });

  it("links to the résumé once, as a text link, with no duplicate résumé icon", () => {
    renderHeader();

    const resumeLinks = screen.getAllByRole("link", { name: "Résumé" });

    expect(resumeLinks).toHaveLength(1);
    expect(resumeLinks[0].textContent).toBe("Résumé");
  });

  it("opens the dialog and returns focus to its own button", () => {
    const { result } = renderHook(() => useAppearanceDialogState());
    renderHeader();

    const button = screen.getByRole("button", { name: "Appearance" });
    fireEvent.click(button);

    expect(result.current.open).toBe(true);
    expect(getAppearanceDialogOpener()).toBe(button);
  });
});

describe("site footer", () => {
  it("has an Appearance button that opens the dialog and returns focus to itself", () => {
    const { result } = renderHook(() => useAppearanceDialogState());
    render(<SiteFooter />);

    const button = screen.getByRole("button", { name: /Appearance/ });
    fireEvent.click(button);

    expect(result.current.open).toBe(true);
    expect(getAppearanceDialogOpener()).toBe(button);
  });
});

describe("mobile navigation drawer", () => {
  function openDrawer() {
    render(
      <TooltipProvider>
        <MobileNav links={[{ href: "/about", label: "About" }]} />
      </TooltipProvider>,
    );
    const menuButton = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(menuButton);
    return menuButton;
  }

  it("keeps its own theme toggle and puts the Appearance button right after it", () => {
    openDrawer();

    const drawer = screen.getByRole("dialog", { name: "Site navigation" });
    // The icon row, in order: the two links, the drawer's own sun, then Appearance. The desktop
    // header dropped its sun; the drawer keeps one so a phone visitor still has a one-tap theme switch.
    const row = drawer.querySelector('a[aria-label="GitHub"]')?.parentElement;
    const labels = Array.from(row?.querySelectorAll("a, button") ?? []).map(
      (element) => element.getAttribute("aria-label"),
    );
    expect(labels).toEqual([
      "GitHub",
      "LinkedIn",
      "Switch to light theme",
      "Appearance",
    ]);
  });

  it("closes the drawer, opens the dialog, and sends focus back to the menu button rather than the vanished drawer button", () => {
    const { result } = renderHook(() => useAppearanceDialogState());
    const menuButton = openDrawer();

    fireEvent.click(screen.getByRole("button", { name: "Appearance" }));

    expect(
      screen.queryByRole("dialog", { name: "Site navigation" }),
    ).toBeNull();
    expect(result.current.open).toBe(true);
    expect(getAppearanceDialogOpener()).toBe(menuButton);
  });
});

describe("command palette", () => {
  function renderPalette() {
    const trigger = document.createElement("button");
    document.body.append(trigger);
    const onOpenChange = vi.fn();
    render(
      <CommandPaletteContent
        discoveryBadgesEnabled={false}
        open={true}
        onOpenChange={onOpenChange}
        triggerRef={{ current: trigger }}
      />,
    );
    return { trigger, onOpenChange };
  }

  const searchBox = () =>
    screen.getByPlaceholderText(
      /Jump to a page, run an action, or switch view/,
    );

  it("lists an Appearance action", () => {
    renderPalette();

    expect(screen.getByText("Appearance…")).toBeTruthy();
    expect(screen.getByText("theme and accent colour")).toBeTruthy();
  });

  it.each(["colour", "color", "palette", "accent", "dark", "theme"])(
    "finds the action when searching for %j",
    (query) => {
      renderPalette();

      fireEvent.change(searchBox(), { target: { value: query } });

      expect(screen.getByText("Appearance…")).toBeTruthy();
    },
  );

  it("does not offer the action for an unrelated search", () => {
    renderPalette();

    fireEvent.change(searchBox(), { target: { value: "zzz-no-such-thing" } });

    expect(screen.queryByText("Appearance…")).toBeNull();
  });

  it("closes the palette and opens the dialog, returning focus to the palette's trigger", () => {
    const { result } = renderHook(() => useAppearanceDialogState());
    const { trigger, onOpenChange } = renderPalette();

    fireEvent.click(screen.getByText("Appearance…"));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(result.current.open).toBe(true);
    expect(getAppearanceDialogOpener()).toBe(trigger);
  });
});
