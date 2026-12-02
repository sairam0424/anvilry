"use client";

import type { MouseEvent } from "react";
import { Palette } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { openAppearanceDialog } from "@/lib/appearance-dialog-state";

const ICON_BUTTON_CLASS = {
  icon: "rounded-lg p-3 text-fg-muted transition-colors hover:bg-bg-elevated hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
  header:
    "rounded text-fg-muted transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
} as const;

/**
 * A button that opens the Appearance dialog. It imports only the open/closed store, never the
 * dialog, so it adds almost nothing to the page's first load.
 *
 * `icon` is the round icon button used next to the theme toggle in the mobile drawer; `header` is
 * the bare icon after GitHub and LinkedIn in the desktop header, where it is the only theme
 * control (same look as them); `link` is the quiet text button in the footer's bottom strip.
 * `onOpen` runs first (the drawer uses it to close itself) and `getOpener` names the element focus
 * should return to when the dialog closes, for a trigger that is about to leave the page (the
 * drawer's own button).
 */
export function AppearanceTrigger({
  variant,
  size = 18,
  onOpen,
  getOpener,
}: {
  variant: "icon" | "header" | "link";
  size?: number;
  onOpen?: () => void;
  getOpener?: () => HTMLElement | null;
}) {
  const open = (event: MouseEvent<HTMLButtonElement>) => {
    onOpen?.();
    openAppearanceDialog(getOpener?.() ?? event.currentTarget);
  };

  if (variant === "link") {
    return (
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-1 transition-colors hover:text-accent"
      >
        <Palette size={11} aria-hidden="true" /> Appearance
      </button>
    );
  }

  return (
    <Tooltip content="Appearance">
      <button
        type="button"
        onClick={open}
        aria-label="Appearance"
        aria-haspopup="dialog"
        className={ICON_BUTTON_CLASS[variant]}
      >
        <Palette size={size} aria-hidden="true" />
      </button>
    </Tooltip>
  );
}
