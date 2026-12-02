"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import {
  closeAppearanceDialog,
  getAppearanceDialogOpener,
  useAppearanceDialogState,
} from "@/lib/appearance-dialog-state";

// The dialog (Radix Dialog, motion, its swatches) is a separate chunk that is fetched the first
// time someone opens it. ssr:false: it only ever renders after a click, never in the server HTML.
const AppearanceDialog = dynamic(
  () =>
    import("@/components/appearance-dialog").then((m) => m.AppearanceDialog),
  { ssr: false },
);

/**
 * Keeps a failed chunk load from taking the page down. The lazy import rejects during render when
 * the network drops or a tab left open across a deploy asks for a chunk that no longer exists; with
 * no boundary that error climbs to the global error screen, and this mount sits beside the page
 * content (in Providers), so the route's own error.tsx cannot catch it. Here the dialog just does
 * not open, the rest of the page keeps working, and a reload fetches the current chunk. A class
 * component is required: only class error boundaries catch errors thrown by descendants.
 */
class DialogLoadBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn(
      "[appearance] The Appearance dialog could not be loaded; reload the page to try again.",
      error,
    );
    this.props.onFail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The one global mount for the Appearance dialog (rendered by Providers). Until the dialog has been
 * opened once it renders nothing and downloads nothing. After that it stays mounted, closed, so
 * a second open is instant (the chunk is loaded, and Radix hands focus back to the opener).
 */
export function AppearanceMount() {
  const { open, everOpened } = useAppearanceDialogState();
  if (!everOpened) return null;
  return (
    <DialogLoadBoundary onFail={closeAppearanceDialog}>
      <AppearanceDialog
        open={open}
        onOpenChange={(next) => {
          if (!next) closeAppearanceDialog();
        }}
        getOpener={getAppearanceDialogOpener}
      />
    </DialogLoadBoundary>
  );
}
