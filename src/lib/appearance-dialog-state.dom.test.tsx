import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import {
  __resetAppearanceDialogForTest,
  closeAppearanceDialog,
  getAppearanceDialogOpener,
  openAppearanceDialog,
  useAppearanceDialogState,
} from "./appearance-dialog-state";

beforeEach(() => {
  __resetAppearanceDialogForTest();
});

afterEach(() => {
  cleanup();
  __resetAppearanceDialogForTest();
  document.body.replaceChildren();
});

function button(label: string): HTMLButtonElement {
  const element = document.createElement("button");
  element.textContent = label;
  document.body.append(element);
  return element;
}

describe("appearance dialog state", () => {
  it("starts closed and never opened", () => {
    const { result } = renderHook(() => useAppearanceDialogState());

    expect(result.current).toEqual({ open: false, everOpened: false });
  });

  it("opens, and remembers it has been opened", () => {
    const { result } = renderHook(() => useAppearanceDialogState());

    act(() => openAppearanceDialog());

    expect(result.current).toEqual({ open: true, everOpened: true });
  });

  it("closes but stays marked as opened, so the mounted dialog stays loaded for a second open", () => {
    const { result } = renderHook(() => useAppearanceDialogState());
    act(() => openAppearanceDialog());

    act(() => closeAppearanceDialog());

    expect(result.current).toEqual({ open: false, everOpened: true });
  });

  it("can be reopened after closing", () => {
    const { result } = renderHook(() => useAppearanceDialogState());
    act(() => openAppearanceDialog());
    act(() => closeAppearanceDialog());

    act(() => openAppearanceDialog());

    expect(result.current).toEqual({ open: true, everOpened: true });
  });

  it("does not notify subscribers when closing something that is already closed", () => {
    let renders = 0;
    renderHook(() => {
      renders += 1;
      return useAppearanceDialogState();
    });
    const before = renders;

    act(() => closeAppearanceDialog());

    expect(renders).toBe(before);
  });

  it("publishes a new state object on every change instead of mutating the old one", () => {
    const { result } = renderHook(() => useAppearanceDialogState());
    const closed = result.current;

    act(() => openAppearanceDialog());

    expect(result.current).not.toBe(closed);
    expect(closed).toEqual({ open: false, everOpened: false });
  });

  it("tells every subscriber", () => {
    const first = renderHook(() => useAppearanceDialogState());
    const second = renderHook(() => useAppearanceDialogState());

    act(() => openAppearanceDialog());

    expect(first.result.current.open).toBe(true);
    expect(second.result.current.open).toBe(true);
  });
});

describe("opener (where focus returns to)", () => {
  it("is null when nobody named one", () => {
    act(() => openAppearanceDialog());

    expect(getAppearanceDialogOpener()).toBeNull();
  });

  it("is the element that opened the dialog while it is on the page", () => {
    const trigger = button("Appearance");

    act(() => openAppearanceDialog(trigger));

    expect(getAppearanceDialogOpener()).toBe(trigger);
  });

  it("is null once that element has left the page, instead of focusing a detached node", () => {
    const trigger = button("Appearance");
    act(() => openAppearanceDialog(trigger));

    trigger.remove();

    expect(getAppearanceDialogOpener()).toBeNull();
  });

  it("follows the latest open", () => {
    const first = button("first");
    const second = button("second");
    act(() => openAppearanceDialog(first));

    act(() => openAppearanceDialog(second));

    expect(getAppearanceDialogOpener()).toBe(second);
  });
});
