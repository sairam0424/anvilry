import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import React from "react";
import {
  __resetAppearanceDialogForTest,
  openAppearanceDialog,
} from "@/lib/appearance-dialog-state";
import { AppearanceMount } from "./appearance-mount";

// Counts how many times the lazy chunk is requested, so a test can prove that a visitor who never
// opens the dialog never downloads it. The real dialog is replaced by a probe that exposes its
// props; the dialog's own behaviour is covered by appearance-dialog.dom.test.tsx.
const loader = vi.hoisted(() => ({ requests: 0, failRender: false }));

vi.mock("next/dynamic", () => ({
  default: (
    fn: () => Promise<React.FC<object> | { default: React.FC<object> }>,
  ) => {
    const Lazy = (props: object) => {
      const [Loaded, setLoaded] = React.useState<React.FC<object> | null>(null);
      React.useEffect(() => {
        loader.requests += 1;
        Promise.resolve(fn()).then((loaded) =>
          setLoaded(() => ("default" in loaded ? loaded.default : loaded)),
        );
      }, []);
      return Loaded ? <Loaded {...props} /> : null;
    };
    return Lazy;
  },
}));

vi.mock("@/components/appearance-dialog", () => ({
  AppearanceDialog: ({
    open,
    onOpenChange,
    getOpener,
  }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    getOpener?: () => HTMLElement | null;
  }) => {
    // React reports a failed chunk load as an error thrown while the lazy component renders.
    if (loader.failRender) throw new Error("Loading chunk failed");
    return (
      <div data-testid="dialog" data-open={String(open)}>
        <span data-testid="opener">{getOpener?.()?.id ?? "none"}</span>
        <button onClick={() => onOpenChange(false)}>request-close</button>
        <button onClick={() => onOpenChange(true)}>request-open</button>
      </div>
    );
  },
}));

beforeEach(() => {
  loader.requests = 0;
  loader.failRender = false;
  __resetAppearanceDialogForTest();
});

afterEach(() => {
  cleanup();
  __resetAppearanceDialogForTest();
  document.body.replaceChildren();
});

const dialog = () => screen.findByTestId("dialog");

describe("AppearanceMount", () => {
  it("renders nothing and requests no code until the dialog has been opened", () => {
    const { container } = render(<AppearanceMount />);

    expect(container.firstChild).toBeNull();
    expect(screen.queryByTestId("dialog")).toBeNull();
    expect(loader.requests).toBe(0);
  });

  it("loads and shows the dialog, open, after the first open", async () => {
    render(<AppearanceMount />);

    act(() => openAppearanceDialog());

    expect((await dialog()).getAttribute("data-open")).toBe("true");
    expect(loader.requests).toBe(1);
  });

  it("closes the dialog when it asks to close, and keeps it mounted for the exit animation", async () => {
    render(<AppearanceMount />);
    act(() => openAppearanceDialog());
    await dialog();

    fireEvent.click(screen.getByText("request-close"));

    expect(screen.getByTestId("dialog").getAttribute("data-open")).toBe(
      "false",
    );
  });

  it("reopens instantly without loading the code a second time", async () => {
    render(<AppearanceMount />);
    act(() => openAppearanceDialog());
    await dialog();
    fireEvent.click(screen.getByText("request-close"));

    act(() => openAppearanceDialog());

    expect(screen.getByTestId("dialog").getAttribute("data-open")).toBe("true");
    expect(loader.requests).toBe(1);
  });

  it("ignores the dialog asking to open itself: only the store opens it", async () => {
    render(<AppearanceMount />);
    act(() => openAppearanceDialog());
    await dialog();
    fireEvent.click(screen.getByText("request-close"));

    fireEvent.click(screen.getByText("request-open"));

    expect(screen.getByTestId("dialog").getAttribute("data-open")).toBe(
      "false",
    );
  });

  it("keeps the page alive when the dialog fails to load, and says so in the console", async () => {
    // Without a boundary the error would reach the global error screen and replace the whole page.
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    loader.failRender = true;
    render(
      <>
        <p>the page</p>
        <AppearanceMount />
      </>,
    );

    act(() => openAppearanceDialog());

    await waitFor(() => expect(warn).toHaveBeenCalled());
    // Give a boundary that does NOT hold the failure time to show it: without the "render nothing
    // once failed" branch the dialog is requested and thrown again, warning on every round.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(loader.requests).toBe(1);
    expect(String(warn.mock.calls[0][0])).toMatch(/could not be loaded/);
    expect(screen.getByText("the page")).toBeTruthy();
    expect(screen.queryByTestId("dialog")).toBeNull();
    warn.mockRestore();
    error.mockRestore();
  });

  it("hands the dialog the element that opened it, for returning focus", async () => {
    const opener = document.createElement("button");
    opener.id = "footer-trigger";
    document.body.append(opener);
    render(<AppearanceMount />);

    act(() => openAppearanceDialog(opener));

    await dialog();
    expect(screen.getByTestId("opener").textContent).toBe("footer-trigger");
  });
});
