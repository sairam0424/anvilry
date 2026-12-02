import {
  APPEARANCE_STORAGE_KEY,
  NON_DEFAULT_PALETTE_IDS,
  THEME_STORAGE_KEY,
} from "@/lib/appearance";

/**
 * The inline no-flash script in the root layout's <head>. It runs before first paint and,
 * before React hydrates, copies the visitor's saved choices onto <html>:
 *
 *   anvilry:theme       "light" | "dark"        ->  <html data-theme="…">
 *   anvilry:appearance  {"palette":"azure"}      ->  <html data-palette="azure">
 *
 * Built from the same constants the stores use (appearance.ts), so the keys and the list of
 * accepted palette ids cannot drift between this script and theme-context / appearance-context.
 * `<html>` never carries either attribute as a React-rendered prop, so these imperative writes
 * cannot cause a hydration diff (the root layout sets suppressHydrationWarning on it anyway).
 *
 * Failure handling: the whole body is one try/catch, because reading localStorage can throw
 * (storage disabled, a sandboxed frame). The theme is applied first, so a corrupt appearance
 * value costs only the palette. Only ids from the allowlist are ever written to the attribute.
 *
 * Roughly 300 bytes; it ships inline in every HTML document, which the enforced CSP already
 * allows (`script-src 'unsafe-inline'`, next.config.ts).
 */
export const APPEARANCE_BOOTSTRAP_SCRIPT = [
  "(function(){try{",
  "var d=document.documentElement,s=localStorage,",
  `t=s.getItem(${JSON.stringify(THEME_STORAGE_KEY)});`,
  'if(t==="light"||t==="dark")d.dataset.theme=t;',
  `var a=JSON.parse(s.getItem(${JSON.stringify(APPEARANCE_STORAGE_KEY)})||"null"),p=a&&a.palette;`,
  `if(${NON_DEFAULT_PALETTE_IDS.map((id) => `p===${JSON.stringify(id)}`).join("||")})d.dataset.palette=p;`,
  "}catch(e){}})();",
].join("");
