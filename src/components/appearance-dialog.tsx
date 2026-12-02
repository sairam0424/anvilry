"use client";

import { useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "motion/react";
import { Check, Moon, Sun, X } from "lucide-react";
import { PALETTE_IDS, PALETTE_LABELS, type PaletteId } from "@/lib/appearance";
import { useAppearance } from "@/lib/appearance-context";
import { useTheme, type Theme } from "@/lib/theme-context";

/**
 * The Appearance dialog: light or dark, and one of the accent palettes. Everything it changes is
 * saved in this browser only (see src/lib/appearance-context.tsx and theme-context.tsx) and is
 * explained on /privacy.
 *
 * Opened through the module store in src/lib/appearance-dialog-state.ts by the desktop header, the
 * command palette, the mobile drawer and the footer; mounted once by appearance-mount.tsx, which
 * loads this file only on first open. Because it is client-only and mounted after hydration, its selected states
 * read the real saved values, not the stores' server snapshots.
 *
 * Built on the same Radix Dialog shell as voice-settings-dialog.tsx. The two groups use native
 * radio inputs inside labels, so arrow keys, grouping and screen-reader semantics come from the
 * browser. The selected card is marked by a ring (box-shadow) and a check mark: coloured border
 * utilities are overridden by the unlayered `* { border-color }` reset in globals.css (so the
 * cards use the plain `.border-interactive` class instead), and colour alone must not carry
 * meaning (WCAG 1.4.1).
 *
 * Focus is drawn with an OUTLINE, not a ring: Windows High Contrast (forced colours) drops
 * box-shadows but keeps outlines. The visually hidden radio and the three buttons carry
 * `no-focus-ring` so the global unlayered `:focus-visible` rule (which also forces a 4px radius)
 * does not stack a second indicator on top of the one drawn here. The two palette swatch dots opt
 * out of forced colours so they still show the colours they stand for.
 */

export type AppearanceDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The element to return focus to on close (WCAG 2.4.3). */
  getOpener?: () => HTMLElement | null;
};

const THEME_OPTIONS: ReadonlyArray<{
  value: Theme;
  label: string;
  icon: ReactNode;
}> = [
  { value: "dark", label: "Dark", icon: <Moon size={16} aria-hidden="true" /> },
  {
    value: "light",
    label: "Light",
    icon: <Sun size={16} aria-hidden="true" />,
  },
];

function RadioCard({
  name,
  value,
  checked,
  onSelect,
  layout,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  layout: "row" | "stack";
  children: ReactNode;
}) {
  return (
    <label className="cursor-pointer">
      {/* no-focus-ring: this input is visually hidden; the card below draws the focus outline. */}
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        className="no-focus-ring peer sr-only"
      />
      <span
        className={`border-interactive relative flex rounded-lg border bg-bg-base px-3 py-2.5 transition-colors hover:bg-bg-elevated peer-checked:bg-accent/5 peer-checked:ring-2 peer-checked:ring-accent peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
          layout === "row"
            ? "items-center gap-2.5"
            : "flex-col items-center gap-2 py-3"
        }`}
      >
        {children}
        {checked && (
          <Check
            size={14}
            aria-hidden="true"
            className={`text-accent ${layout === "row" ? "ml-auto" : "absolute right-1.5 top-1.5"}`}
          />
        )}
      </span>
    </label>
  );
}

/**
 * Two dots in the palette's own accent and accent-strong. The wrapper carries the palette and the
 * current theme as attributes, so the CSS in globals.css resolves `--accent` for THIS element to
 * that palette's colour, whatever palette the page is using. One source for every colour.
 */
function PaletteSwatch({ id, theme }: { id: PaletteId; theme: Theme }) {
  return (
    <span
      data-palette={id}
      data-theme={theme}
      aria-hidden="true"
      className="flex shrink-0 items-center -space-x-1.5 [forced-color-adjust:none]"
    >
      <span className="h-6 w-6 rounded-full bg-accent ring-2 ring-bg-base" />
      <span className="h-6 w-6 rounded-full bg-accent-strong ring-2 ring-bg-base" />
    </span>
  );
}

export function AppearanceDialog({
  open,
  onOpenChange,
  getOpener,
}: AppearanceDialogProps) {
  const { theme, setTheme } = useTheme();
  const { palette, setPalette, resetPalette } = useAppearance();
  // Focus stays on the Reset button while the radios change, so say what happened. The text is
  // cleared whenever a radio changes: a live region only speaks when its text changes, so a second
  // Reset after a manual change would otherwise set the same string and stay silent.
  const [announcement, setAnnouncement] = useState("");

  const reset = () => {
    // Only touch the theme when it is not already the default: setTheme always writes
    // `anvilry:theme`, and a visitor who never chose a theme must not end up with a saved one
    // just because they pressed Reset.
    if (theme !== "dark") setTheme("dark");
    resetPalette();
    setAnnouncement("Reset to the dark theme and the Cyan palette.");
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) setAnnouncement("");
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-bg-base/85 backdrop-blur-sm" />
        <Dialog.Content
          onCloseAutoFocus={(event) => {
            const opener = getOpener?.();
            if (opener) {
              event.preventDefault();
              opener.focus();
            }
          }}
          className="fixed left-1/2 top-1/2 z-50 max-h-[88vh] w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border-strong bg-bg-surface p-5 shadow-2xl focus:outline-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              type: "spring",
              stiffness: 460,
              damping: 36,
              mass: 0.7,
            }}
            className="flex flex-col gap-5"
          >
            <header className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-base font-medium text-fg">
                  Appearance
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-fg-muted">
                  Pick light or dark and an accent colour. Your choice is saved
                  in this browser only.
                </Dialog.Description>
              </div>
              {/* No Tooltip around this button on purpose: Radix gives the dialog's first
                  focusable (this button) focus on open, which would open the tooltip, and a
                  tooltip is the topmost dismissable layer, so the FIRST Escape would only close
                  the tooltip and the dialog would need a second press. The aria-label and the
                  visible "Done" button already name the action. */}
              <Dialog.Close
                className="no-focus-ring -mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-fg-muted hover:bg-bg-elevated hover:text-fg focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
                aria-label="Close appearance settings"
              >
                <X size={16} aria-hidden="true" />
              </Dialog.Close>
            </header>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                Theme
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {THEME_OPTIONS.map((option) => (
                  <RadioCard
                    key={option.value}
                    name="appearance-theme"
                    value={option.value}
                    checked={theme === option.value}
                    onSelect={() => {
                      setAnnouncement("");
                      setTheme(option.value);
                    }}
                    layout="row"
                  >
                    <span className="text-fg-muted">{option.icon}</span>
                    <span className="text-xs font-medium text-fg">
                      {option.label}
                    </span>
                  </RadioCard>
                ))}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                Colour palette
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {PALETTE_IDS.map((id) => (
                  <RadioCard
                    key={id}
                    name="appearance-palette"
                    value={id}
                    checked={palette === id}
                    onSelect={() => {
                      setAnnouncement("");
                      setPalette(id);
                    }}
                    layout="stack"
                  >
                    <PaletteSwatch id={id} theme={theme} />
                    <span className="text-xs font-medium text-fg">
                      {PALETTE_LABELS[id]}
                    </span>
                  </RadioCard>
                ))}
              </div>
              <p className="text-[11px] text-fg-muted">
                A palette changes links, highlights and the 3D graph. Text and
                backgrounds stay the same.
              </p>
            </fieldset>

            <footer className="flex items-center justify-between border-t pt-4">
              <button
                type="button"
                onClick={reset}
                className="no-focus-ring rounded-sm text-xs text-fg-muted underline decoration-dotted underline-offset-4 hover:text-fg focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Reset to defaults
              </button>
              <Dialog.Close className="no-focus-ring border-interactive rounded-md border bg-bg-base px-3 py-1.5 text-xs text-fg hover:bg-bg-elevated focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent">
                Done
              </Dialog.Close>
            </footer>

            {/* Screen readers: the radios change under a button that keeps focus. */}
            <p role="status" aria-live="polite" className="sr-only">
              {announcement}
            </p>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
