"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Github, Linkedin } from "@/components/icons";
import { profile } from "@/lib/profile";
import {
  ARTICLES_ENABLED,
  NOTES_ENABLED,
  STATS_ENABLED,
  SEARCH_ENABLED,
} from "@/lib/writing-flags";
import { ViewSwitcher } from "@/components/view-switcher";
import { HeaderOrbTrigger } from "@/components/chat/header-orb-trigger";
import { MobileNav } from "@/components/mobile-nav";
import { Tooltip } from "@/components/ui/tooltip";
import { AppearanceTrigger } from "@/components/appearance-trigger";

type SiteNavProps = {
  /** Whether any published (non-draft) notes exist. Computed server-side from the
   *  Velite content collections and passed down as a plain boolean so this
   *  client component never needs to import `@/lib/content` (which would pull the
   *  full compiled-MDX JSON for every collection into the client bundle). */
  hasNotes: boolean;
  /** Whether any published (non-draft) articles exist. Same rationale as hasNotes. */
  hasArticles: boolean;
};

/** Returns true when the nav link should be considered "active" for the current path. */
function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  // Section anchors (/#work, /#contact) — active on the homepage
  if (href.startsWith("/#")) return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav({ hasNotes, hasArticles }: SiteNavProps) {
  const pathname = usePathname();

  // Content section links appear ONLY when both the feature flag AND content exist.
  const navLinks = [
    { href: "/work", label: "Work" },
    { href: "/projects", label: "Projects" },
    ...(ARTICLES_ENABLED && hasArticles
      ? [{ href: "/articles", label: "Articles" }]
      : []),
    ...(NOTES_ENABLED && hasNotes
      ? [{ href: "/notes", label: "Writing" }]
      : []),
    { href: "/about", label: "About" },
    { href: "/resume", label: "Résumé" },
    ...(STATS_ENABLED ? [{ href: "/stats", label: "Stats" }] : []),
    ...(SEARCH_ENABLED ? [{ href: "/search", label: "Search" }] : []),
  ];

  return (
    <header
      // h-14 here (not just on the inner <nav>) so the header's TOTAL rendered height —
      // border-box, including the 1px border-bottom — is exactly 3.5rem. Every "header is
      // 3.5rem" assumption site-wide (scroll-padding-top in globals.css, the exact-height
      // `h-[calc(100dvh-3.5rem)]` main on chat/developer views) was off by that 1px border,
      // which never showed as visible content but did leave a permanent 1px document
      // overflow — invisible on most setups, a permanent scrollbar track on macOS's
      // "always show scrollbars" preference (verified: dev mode's <main> was exactly
      // 1px taller than the viewport regardless of viewport size).
      className="sticky top-0 z-40 h-14 border-b border-border/60 bg-bg-base/70 backdrop-blur-md"
      style={{ viewTransitionName: "site-header" }}
    >
      <nav className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-6">
        <Link
          href="/"
          className="shrink-0 font-mono text-sm font-semibold tracking-tight"
        >
          <span className="text-accent">~/</span>sairam
        </Link>

        <div className="hidden items-center gap-4 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={[
                "text-sm transition-colors",
                isActive(l.href, pathname)
                  ? "text-accent"
                  : "text-fg-muted hover:text-fg",
              ].join(" ")}
              aria-current={isActive(l.href, pathname) ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* View switcher — full on desktop, compact icon pill for the sm-lg range. Below
            `sm` it moves into the MobileNav drawer (see mobile-nav.tsx) instead of sitting
            in this row — at a 320px viewport, logo + compact switcher (~164px) + the orb
            trigger + hamburger overflowed this non-wrapping row and pushed the hamburger
            off-screen. */}
        <div className="hidden lg:block">
          <ViewSwitcher />
        </div>
        <div className="hidden sm:block lg:hidden">
          <ViewSwitcher compact />
        </div>

        {/* Anvil voice orb — the click-to-talk door, visible on every viewport + route
            (build-flagged; renders nothing when disabled or where STT is unsupported). */}
        <HeaderOrbTrigger />

        {/* Desktop: social icons + Appearance. Mobile: these move into the drawer.
            Deliberately kept to GitHub + LinkedIn only — the persistent nav is
            wayfinding-first; the full profile set (npm/PyPI/Dev.to/Substack) lives
            in the footer, hero, contact section, résumé view, ⌘K palette, and
            terminal instead, matching the convention real dev portfolios use
            (Kent C. Dodds, Josh Comeau, Cassidy Williams) rather than bundling every
            profile icon into the nav bar itself. */}
        <div className="hidden items-center gap-2 lg:flex">
          <Tooltip content="GitHub">
            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="rounded text-fg-muted transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Github size={18} />
            </a>
          </Tooltip>
          <Tooltip content="LinkedIn">
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="rounded text-fg-muted transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Linkedin size={18} />
            </a>
          </Tooltip>
          {/* One Appearance button: it opens the dialog whose first group is Dark/Light, so there
              is no separate sun here, and the Résumé text link in the page links replaces the old
              Résumé icon. The nav is capped at max-w-5xl, so this row has only a few px to spare:
              measure it with production's Writing link after adding anything (CLAUDE.md,
              "Appearance"). */}
          <AppearanceTrigger variant="header" />
        </div>

        {/* Mobile: hamburger opens the drawer with the full nav + social links. */}
        <MobileNav links={navLinks} />
      </nav>
    </header>
  );
}
