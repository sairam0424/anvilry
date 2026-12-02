"use client";

import { useSyncExternalStore } from "react";

/**
 * Open/closed state of the Appearance dialog, as a module-level store (the same pattern as the
 * talk-mode modal's store). Four places open it: the desktop header, the command palette, the
 * mobile drawer and the footer. None imports the dialog; they import only this file, a few hundred
 * bytes. The one global mount (appearance-mount.tsx) reads the state and loads the dialog's code
 * on first use, so a visitor who never opens it never downloads it.
 *
 * `opener` is the element to give focus back to when the dialog closes (WCAG 2.4.3). Callers pass
 * the element they own (the event's currentTarget, never document.activeElement: Safari does not
 * focus a button on click).
 */

export type AppearanceDialogState = {
  readonly open: boolean;
  /** True from the first open on, so the loaded dialog stays mounted and a second open is instant. */
  readonly everOpened: boolean;
};

const INITIAL: AppearanceDialogState = { open: false, everOpened: false };

let state: AppearanceDialogState = INITIAL;
let opener: HTMLElement | null = null;
const listeners = new Set<() => void>();

const set = (next: AppearanceDialogState) => {
  state = next;
  for (const listener of listeners) listener();
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};

export function openAppearanceDialog(from: HTMLElement | null = null): void {
  opener = from;
  set({ open: true, everOpened: true });
}

export function closeAppearanceDialog(): void {
  if (!state.open) return;
  set({ open: false, everOpened: state.everOpened });
}

/** The element focus should return to, if it is still on the page. */
export function getAppearanceDialogOpener(): HTMLElement | null {
  return opener && opener.isConnected ? opener : null;
}

export function useAppearanceDialogState(): AppearanceDialogState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL,
  );
}

// Exported for tests: put the store back in its just-loaded state.
export function __resetAppearanceDialogForTest(): void {
  state = INITIAL;
  opener = null;
  listeners.clear();
}
