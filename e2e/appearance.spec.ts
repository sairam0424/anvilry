import { test, expect, type Locator, type Page } from "@playwright/test";

// Appearance dialog: light/dark and an accent palette, saved in this browser only.
// Source: src/components/appearance-dialog.tsx, src/lib/appearance-context.tsx and the inline
// no-flash script from src/lib/appearance-bootstrap.ts. The colours are the ones in globals.css.

const APPEARANCE_KEY = "anvilry:appearance";
const THEME_KEY = "anvilry:theme";

/** [palette, mode, --accent, --accent-strong], exactly as written in src/app/globals.css. */
const PALETTE_COLOURS = [
  ["cyan", "dark", "#38e1ff", "#0fb8db"],
  ["cyan", "light", "#0e7490", "#0b5b73"],
  ["azure", "dark", "#2ab8ff", "#0a9be0"],
  ["azure", "light", "#115fb0", "#0b4a8c"],
  ["orchid", "dark", "#fe9fe4", "#e07dc5"],
  ["orchid", "light", "#8e2a8a", "#6f1d6c"],
] as const;

const ACCENT = {
  cyanDark: "#38e1ff",
  azureDark: "#2ab8ff",
  azureLight: "#115fb0",
  orchidDark: "#fe9fe4",
} as const;

const readAccent = (page: Page) =>
  page.evaluate(() =>
    getComputedStyle(document.documentElement)
      .getPropertyValue("--accent")
      .trim(),
  );

const readPalette = (page: Page) =>
  page.evaluate(() => document.documentElement.dataset.palette ?? null);

const readSaved = (page: Page, key: string) =>
  page.evaluate((k) => window.localStorage.getItem(k), key);

const appearanceDialog = (page: Page) =>
  page.getByRole("dialog", { name: "Appearance", exact: true });

/** The header's right-hand icons are `hidden lg:flex`; below this width the mobile drawer has them. */
const HEADER_ICONS_MIN_WIDTH = 1024;

const skipBelowDesktop = (page: Page) =>
  test.skip(
    (page.viewportSize()?.width ?? 0) < HEADER_ICONS_MIN_WIDTH,
    "the header's right-hand icons are hidden below 1024px; the mobile drawer entry is covered by the DOM test",
  );

/**
 * Click the visible card, as a visitor does. The radio inside it is visually hidden and clipped to
 * nothing (`sr-only`), so it has no clickable point: Playwright cannot click it, even with force.
 */
const choose = (dialog: Locator, name: string) =>
  dialog.getByText(name, { exact: true }).click();

/** The footer's button. Retried because a click before React hydrates is lost. */
async function openDialog(page: Page) {
  const trigger = page
    .locator("footer")
    .getByRole("button", { name: "Appearance" });
  const dialog = appearanceDialog(page);
  await trigger.scrollIntoViewIfNeeded();
  await expect(async () => {
    // Click again only while the dialog is NOT showing: the lazy chunk can be slow on a loaded
    // runner, and a second click on a dialog that is merely late would land on Radix's overlay.
    if (!(await dialog.isVisible())) await trigger.click({ timeout: 2_000 });
    await expect(dialog).toBeVisible({ timeout: 1_500 });
  }).toPass({ timeout: 15_000 });
  return { trigger, dialog };
}

test("choosing a palette recolours the page and survives a reload", async ({
  page,
}) => {
  await page.goto("/");
  expect(await readPalette(page)).toBeNull();
  expect(await readAccent(page)).toBe(ACCENT.cyanDark);

  const { dialog } = await openDialog(page);
  await choose(dialog, "Azure");

  await expect(dialog.getByRole("radio", { name: "Azure" })).toBeChecked();
  expect(await readPalette(page)).toBe("azure");
  expect(await readAccent(page)).toBe(ACCENT.azureDark);
  expect(await readSaved(page, APPEARANCE_KEY)).toBe('{"palette":"azure"}');

  await page.reload();
  expect(await readPalette(page)).toBe("azure");
  expect(await readAccent(page)).toBe(ACCENT.azureDark);
});

test("a saved palette is on <html> by DOMContentLoaded, from the inline script and not from React", async ({
  page,
}) => {
  // domcontentloaded fires after the inline script ran and before the deferred app scripts, so
  // only the no-flash script can have written the attribute by then. (This does not measure
  // first paint; it fails if the script is missing, broken or moved after the app.)
  await page.addInitScript((key) => {
    window.localStorage.setItem(key, '{"palette":"orchid"}');
  }, APPEARANCE_KEY);

  await page.goto("/", { waitUntil: "domcontentloaded" });

  expect(await readPalette(page)).toBe("orchid");
  expect(await readAccent(page)).toBe(ACCENT.orchidDark);
});

test("a corrupt or unknown saved value is ignored", async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.setItem(key, '{"palette":"magenta"}');
  }, APPEARANCE_KEY);

  await page.goto("/");

  expect(await readPalette(page)).toBeNull();
  expect(await readAccent(page)).toBe(ACCENT.cyanDark);
});

test("light mode and a palette combine", async ({ page }) => {
  await page.goto("/");
  const { dialog } = await openDialog(page);

  await choose(dialog, "Azure");
  await choose(dialog, "Light");

  expect(
    await page.evaluate(() => document.documentElement.dataset.theme),
  ).toBe("light");
  expect(await readAccent(page)).toBe(ACCENT.azureLight);
});

test("every palette resolves to its own colours in the built CSS, in both modes", async ({
  page,
}) => {
  // The unit test reads globals.css; this reads what the browser computes from the shipped
  // stylesheet, so a rule that stops applying (wrong layer, a typo, a minifier) shows up here for
  // all six palette and mode pairs, not just the ones the other tests happen to use.
  await page.goto("/");

  const resolved = await page.evaluate(
    (pairs) => {
      const root = document.documentElement;
      const before = {
        palette: root.dataset.palette,
        theme: root.dataset.theme,
      };
      const read = (name: string) =>
        getComputedStyle(root).getPropertyValue(name).trim();
      const rows = pairs.map(([palette, mode]) => {
        root.dataset.palette = palette;
        root.dataset.theme = mode;
        return [palette, mode, read("--accent"), read("--accent-strong")];
      });
      for (const [key, value] of Object.entries(before)) {
        if (value === undefined) delete root.dataset[key];
        else root.dataset[key] = value;
      }
      return rows;
    },
    PALETTE_COLOURS.map(([palette, mode]) => [palette, mode]),
  );

  expect(resolved).toEqual(PALETTE_COLOURS.map((row) => [...row]));
});

test("Reset to defaults saves nothing for a visitor who never chose a theme", async ({
  page,
}) => {
  await page.goto("/");
  const { dialog } = await openDialog(page);
  await choose(dialog, "Orchid");
  expect(await readSaved(page, APPEARANCE_KEY)).not.toBeNull();

  await dialog.getByRole("button", { name: "Reset to defaults" }).click();

  expect(await readPalette(page)).toBeNull();
  expect(await readSaved(page, APPEARANCE_KEY)).toBeNull();
  // Pressing Reset must not create a saved theme either.
  expect(await readSaved(page, THEME_KEY)).toBeNull();
  expect(await readAccent(page)).toBe(ACCENT.cyanDark);
});

test("Escape closes the dialog on the first press and focus returns to the footer button", async ({
  page,
}) => {
  await page.goto("/");
  const { trigger, dialog } = await openDialog(page);

  await page.keyboard.press("Escape");

  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the desktop header has one Appearance button after the social icons and no separate sun, and it opens the dialog", async ({
  page,
}) => {
  skipBelowDesktop(page);
  await page.goto("/");
  const header = page.locator("header");
  const button = header.getByRole("button", { name: "Appearance" });
  const linkedin = header.getByRole("link", { name: "LinkedIn" });
  const dialog = appearanceDialog(page);

  await expect(button).toBeVisible();
  // Dark/Light lives inside the dialog now, and the résumé is one text link (no icon twin).
  await expect(
    header.getByRole("button", { name: /^Switch to (light|dark) theme$/ }),
  ).toHaveCount(0);
  await expect(header.getByRole("link", { name: "Résumé" })).toHaveCount(1);
  // After LinkedIn: immediately to its right, on the same line, within one icon gap.
  const buttonBox = await button.boundingBox();
  const linkedinBox = await linkedin.boundingBox();
  if (!buttonBox || !linkedinBox) throw new Error("header icons have no box");
  const gapToLinkedin = buttonBox.x - (linkedinBox.x + linkedinBox.width);
  expect(gapToLinkedin).toBeGreaterThanOrEqual(0);
  expect(gapToLinkedin).toBeLessThanOrEqual(16);
  const centreOffset = Math.abs(
    buttonBox.y +
      buttonBox.height / 2 -
      (linkedinBox.y + linkedinBox.height / 2),
  );
  expect(centreOffset).toBeLessThanOrEqual(2);

  // Hydration can swallow the first click: retry while the dialog is not showing.
  await expect(async () => {
    if (!(await dialog.isVisible())) await button.click({ timeout: 2_000 });
    await expect(dialog).toBeVisible({ timeout: 1_500 });
  }).toPass({ timeout: 15_000 });

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
});

test("the desktop header fits inside the nav padding and the voice orb keeps its full tap target", async ({
  page,
  browserName,
}) => {
  skipBelowDesktop(page);
  // The nav is capped at max-w-5xl and was nearly full before the Appearance button: adding it
  // once pushed the last icon 11px into the padding and squeezed the orb's 44px button to 28px.
  await page.goto("/");
  const nav = page.locator("header nav");
  await expect(nav.getByRole("button", { name: "Appearance" })).toBeVisible();
  // The orb is on unless the build sets NEXT_PUBLIC_ANVIL_ORB_MODE=off, and it needs speech
  // recognition, which Chromium has. Where it is expected, a missing orb must FAIL here and not
  // skip its width check. It mounts after hydration and changes the row's width, so wait for it
  // before measuring.
  const orb = nav.getByRole("button", { name: /^Ask Anvil/ });
  const orbExpected =
    browserName === "chromium" &&
    process.env.NEXT_PUBLIC_ANVIL_ORB_MODE !== "off";
  if (orbExpected) await expect(orb).toBeVisible({ timeout: 5_000 });

  const overflow = await nav.evaluate((el) => {
    const contentRight =
      el.getBoundingClientRect().right -
      parseFloat(getComputedStyle(el).paddingRight);
    const rights = [...el.children]
      .map((child) => child.getBoundingClientRect())
      .filter((box) => box.width > 0)
      .map((box) => box.right);
    return Math.max(...rights) - contentRight;
  });
  expect(overflow).toBeLessThanOrEqual(0.5);

  if (orbExpected) {
    const orbBox = await orb.boundingBox();
    expect(orbBox).not.toBeNull();
    expect(orbBox?.width).toBeGreaterThanOrEqual(43.5);
  }
});

test("below 1024px the header has no Appearance button, and the menu drawer has one that returns focus to the menu button", async ({
  page,
}) => {
  // Runs on every project: it sets its own width, so the phone project checks the drawer too.
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/");
  const dialog = appearanceDialog(page);
  const menuButton = page.getByRole("button", { name: "Open menu" });
  const drawer = page.getByRole("dialog", { name: "Site navigation" });
  const drawerButton = drawer.getByRole("button", { name: "Appearance" });

  // Hidden, not just absent from the accessibility tree: the header's right-hand icons are `hidden lg:flex`.
  await expect(
    page.locator("header nav").getByRole("button", { name: "Appearance" }),
  ).toHaveCount(0);

  // Hydration can swallow the first click, and the drawer opens client-side: retry until it shows.
  await expect(async () => {
    if (!(await drawer.isVisible())) await menuButton.click({ timeout: 2_000 });
    await expect(drawerButton).toBeVisible({ timeout: 1_500 });
  }).toPass({ timeout: 15_000 });
  await drawerButton.click();

  await expect(dialog).toBeVisible();
  await expect(drawer).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(menuButton).toBeFocused();
});

test("the command palette opens Appearance, and closing it returns focus to the palette button", async ({
  page,
}) => {
  await page.goto("/");
  const paletteButton = page.getByRole("button", {
    name: "Open command palette",
  });
  const dialog = appearanceDialog(page);
  const entry = page.getByRole("option", { name: /^Appearance/ });

  // Hydration can swallow the first click, and the palette loads lazily: retry until it shows.
  await expect(async () => {
    if (!(await entry.isVisible()))
      await paletteButton.click({ timeout: 2_000 });
    await expect(entry).toBeVisible({ timeout: 1_500 });
  }).toPass({ timeout: 15_000 });
  await entry.click();

  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(paletteButton).toBeFocused();
});

test("choosing a palette sets no cookie and sends nothing: no POST, no API call, no other origin", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const { dialog } = await openDialog(page);
  const origin = new URL(page.url()).origin;
  const cookiesBefore = await context.cookies();
  const requests: { method: string; url: string; body: string | null }[] = [];
  page.on("request", (request) =>
    requests.push({
      method: request.method(),
      url: request.url(),
      body: request.postData(),
    }),
  );

  await choose(dialog, "Azure");
  await choose(dialog, "Orchid");

  expect(await context.cookies()).toEqual(cookiesBefore);
  // A late same-origin GET (a link prefetch of a page the footer links to) is not the dialog
  // sending anything, so it is allowed; everything that could carry the choice is not.
  const carriesData = requests.filter(
    (request) =>
      request.method !== "GET" ||
      request.body !== null ||
      new URL(request.url).origin !== origin ||
      new URL(request.url).pathname.startsWith("/api/"),
  );
  expect(carriesData).toEqual([]);
});
