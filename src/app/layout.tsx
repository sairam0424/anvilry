import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { CommandPalette } from "@/components/command-palette";
import { AskPortfolio } from "@/components/ask-portfolio";
import { TalkModeMount } from "@/components/chat/talk-mode-mount";
import { AnvilInlinePanel } from "@/components/chat/anvil-inline-panel";
import { AnvilCoreSurface } from "@/components/chat/anvil-core-surface";
import { WakeWordController } from "@/components/chat/wake-word-controller";
import { ViewHint } from "@/components/view-hint";
import { EasterEggs } from "@/components/game/easter-eggs";
import {
  PersonJsonLd,
  OrganizationJsonLd,
  WebSiteJsonLd,
  FaqJsonLd,
} from "@/components/json-ld";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { profile } from "@/lib/profile";
import { APPEARANCE_BOOTSTRAP_SCRIPT } from "@/lib/appearance-bootstrap";
import { hasNotes, hasArticles } from "@/lib/content";
import { getDiscoveryBadgesEnabled } from "@/lib/flags";
import { OpenToWorkBanner } from "@/components/open-to-work-banner";
import { OPEN_TO_WORK } from "@/lib/writing-flags";

const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});
const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = "https://anvilry.vercel.app";

// Dark browser chrome (address bar / status bar) to match the site.
export const viewport: Viewport = {
  themeColor: "#07080d",
  // "dark light" (not just "dark"): a browser UI hint only, not per-request state, so
  // it can reflect that the site now supports both palettes even though metadata.ts's
  // static theme_color/background_color stay pinned to dark (see theme-context.tsx).
  colorScheme: "dark light",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} — ${profile.role}`,
    template: `%s — ${profile.name}`,
  },
  description: profile.headline,
  keywords: [
    "GenAI Engineer",
    "Backend Engineer",
    "LLM Agent Orchestration",
    "Multi-Agent Systems",
    "RAG",
    "Event-Driven Architecture",
    "Python",
    "Go",
    profile.name,
  ],
  authors: [{ name: profile.name, url: profile.links.github }],
  openGraph: {
    type: "website",
    url: siteUrl,
    title: `${profile.name} — ${profile.role}`,
    description: profile.headline,
    siteName: profile.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — ${profile.role}`,
    description: profile.headline,
    images: [siteUrl + "/opengraph-image"],
  },
  robots: { index: true, follow: true },
  // Google Search Console ownership (HTML-tag method): Next renders it as <meta name="google-site-verification">.
  verification: { google: "Ut4TGdySKH8adIfZZc46tCtoyPRMpXwPN7BOg_5omSA" },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const discoveryBadgesEnabled = await getDiscoveryBadgesEnabled();
  // data-scroll-behavior="smooth": Next 16 no longer overrides scroll-behavior on navigation
  // by default. We set `scroll-behavior: smooth` in globals.css and rely on it for in-page
  // anchor nav (/#work, /#contact), so opt back in explicitly. This also silences the Next 16
  // dev warning. (Reduced-motion still forces `auto` via the CSS media query — the attribute
  // only opts into the override, it doesn't defeat that.)
  //
  // suppressHydrationWarning on the three root tags: browser extensions (locator/inspector,
  // Grammarly, dark-mode, password managers, etc.) inject attributes onto <html>/<head>/<body>
  // BEFORE React hydrates, which otherwise throws a hydration-mismatch warning (e.g. the
  // `data-locator-hook-status-message` a DOM-locator extension adds to <head>). This is a
  // client-only artifact — the server HTML is clean and real visitors are unaffected — so we
  // suppress it ONLY on these three elements. The flag does NOT cascade to children, so any
  // genuine mismatch inside the app still surfaces normally.
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${mono.variable} h-full`}
      suppressHydrationWarning
    >
      <head suppressHydrationWarning>
        {/* No-flash theme script — first child, before any JSX-controlled content.
            Applies a persisted "light"/"dark" choice to document.documentElement
            BEFORE React hydrates, matching the technique next-themes uses internally.
            `<html>` never carries `data-theme` as a React prop, so this imperative
            write can never cause a hydration diff (same reasoning as
            commitViewChange() imperatively setting `data-view-dir` today). See
            src/lib/theme-context.tsx for the persisted store this mirrors. The same
            script also applies a saved accent palette (`data-palette`); it is built in
            src/lib/appearance-bootstrap.ts from the constants both stores use. */}
        <script
          dangerouslySetInnerHTML={{ __html: APPEARANCE_BOOTSTRAP_SCRIPT }}
        />
        <PersonJsonLd />
        <OrganizationJsonLd />
        <WebSiteJsonLd />
        <FaqJsonLd />
      </head>
      <body
        className="min-h-full flex flex-col antialiased"
        suppressHydrationWarning
      >
        {/* First focusable element — lets keyboard users skip the nav (WCAG 2.4.1). */}
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Providers discoveryBadgesEnabled={discoveryBadgesEnabled}>
          <SiteNav hasNotes={hasNotes} hasArticles={hasArticles} />
          {OPEN_TO_WORK && <OpenToWorkBanner />}
          <div
            id="main-content"
            tabIndex={-1}
            className="flex flex-1 flex-col outline-none"
          >
            {children}
          </div>
          <SiteFooter />
          <CommandPalette discoveryBadgesEnabled={discoveryBadgesEnabled} />
          <AskPortfolio />
          {/* Single global mount for the two-way talk-mode modal — opened from the
              Chat-view "Talk" button or the ⌘K command via a shared module store. */}
          <TalkModeMount />
          {/* Single global mount for the in-place "Anvil" voice panel — the Siri-style
              surface that expands from the header orb (desktop) instead of the modal.
              Self-gates on its store (renders null when closed). */}
          <AnvilInlinePanel />
          {/* The CORE minimal Siri surface — orb-only + result card, no panel chrome.
              Self-gates on its store; flag-gated at the trigger (ORB_EXPERIENCE=core). */}
          <AnvilCoreSurface />
          {/* Opt-in wake word (off by default). Renders its persistent "Listening"
              banner + kill switch only while active, and only on the voice views. */}
          <WakeWordController />
          <ViewHint />
          {/* Global "subtle delight" — the DevTools console greeting, every view. */}
          <EasterEggs />
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
