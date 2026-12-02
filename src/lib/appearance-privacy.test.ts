import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { APPEARANCE_STORAGE_KEY } from "./appearance";

/**
 * The /privacy page promises what the Appearance feature does and does not do: the choice is saved
 * in this browser only, no cookie, no request that carries it, nothing sent anywhere. These checks
 * read the source of every file in the feature, so adding a cookie or a network call to it fails
 * here until the page is reviewed.
 *
 * The files are found on disk (every non-test `appearance*.ts(x)` in src/lib and src/components),
 * so a new file in the feature is scanned without anyone remembering to list it. The source is
 * parsed with the TypeScript compiler, not matched with regular expressions: comments are not part
 * of the syntax tree, so they can say "cookie" and "fetch" while explaining what is absent, and a
 * `//` or `/*` inside a string cannot hide code after it. The inline script is a string, so string
 * contents are scanned for the same calls.
 */

const ROOT = process.cwd();
const FEATURE_DIRS = ["src/lib", "src/components"] as const;

/** The files that must be found, so a broken directory listing cannot make every check vacuous. */
const KNOWN_FILES = [
  "src/lib/appearance.ts",
  "src/lib/appearance-bootstrap.ts",
  "src/lib/appearance-context.tsx",
  "src/lib/appearance-dialog-state.ts",
  "src/components/appearance-dialog.tsx",
  "src/components/appearance-mount.tsx",
  "src/components/appearance-trigger.tsx",
] as const;

const FILES = FEATURE_DIRS.flatMap((dir) =>
  readdirSync(join(ROOT, dir))
    .filter((name) => /^appearance[\w-]*\.tsx?$/.test(name))
    .map((name) => `${dir}/${name}`),
).sort();

type Facts = {
  identifiers: ReadonlySet<string>;
  /** `document.cookie`, `window.open`, ...: the object and the property, as written. */
  propertyPaths: ReadonlySet<string>;
  /** What follows `new`: `Image`, `WebSocket`, ... */
  constructed: ReadonlySet<string>;
  importSpecifiers: readonly string[];
  /** The source text of each `import(...)` argument. */
  dynamicImports: readonly string[];
  /** String and template literal contents (the inline script lives in one). */
  strings: readonly string[];
};

function factsFromSource(path: string, text: string): Facts {
  const kind = path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const file = ts.createSourceFile(
    path,
    text,
    ts.ScriptTarget.Latest,
    true,
    kind,
  );
  const identifiers = new Set<string>();
  const propertyPaths = new Set<string>();
  const constructed = new Set<string>();
  const importSpecifiers: string[] = [];
  const dynamicImports: string[] = [];
  const strings: string[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node)) identifiers.add(node.text);
    if (ts.isPropertyAccessExpression(node)) {
      propertyPaths.add(`${node.expression.getText(file)}.${node.name.text}`);
    }
    if (ts.isNewExpression(node))
      constructed.add(node.expression.getText(file));
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      importSpecifiers.push(node.moduleSpecifier.text);
    }
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword
    ) {
      dynamicImports.push(node.arguments[0]?.getText(file) ?? "");
    }
    if (ts.isStringLiteralLike(node)) strings.push(node.text);
    if (ts.isTemplateExpression(node)) strings.push(node.getText(file));
    ts.forEachChild(node, visit);
  };
  visit(file);

  return {
    identifiers,
    propertyPaths,
    constructed,
    importSpecifiers,
    dynamicImports,
    strings,
  };
}

function factsOf(path: string): Facts {
  return factsFromSource(path, readFileSync(join(ROOT, path), "utf-8"));
}

const NETWORK_NAMES = [
  "fetch",
  "XMLHttpRequest",
  "sendBeacon",
  "WebSocket",
  "EventSource",
  "Worker",
  "SharedWorker",
  "track",
] as const;
const NETWORK_CONSTRUCTORS = [
  "Image",
  "WebSocket",
  "EventSource",
  "XMLHttpRequest",
];
const URL_PATHS = [
  "location.search",
  "location.hash",
  "location.href",
  "window.location",
  "window.open",
  "globalThis.open",
  "history.pushState",
  "history.replaceState",
];
const URL_IDENTIFIERS = ["searchParams", "useRouter", "useSearchParams"];
const REMOTE_IMPORT = /^["'`](@\/|\.\/|\.\.\/)/;

/** A call or use of `name` inside a string, such as the inline script. */
function stringCalls(facts: Facts, name: string): boolean {
  const call = new RegExp(`\\b${name}\\s*\\(`);
  return facts.strings.some((value) => call.test(value));
}

/** Everything in the facts that the privacy promise forbids, as short labels. */
function violationsIn(facts: Facts): string[] {
  const found: string[] = [];

  if (
    facts.propertyPaths.has("document.cookie") ||
    facts.identifiers.has("cookieStore") ||
    facts.strings.some((value) =>
      /^cookie$|set-cookie|document\.cookie/i.test(value),
    )
  ) {
    found.push("cookie");
  }

  for (const name of NETWORK_NAMES) {
    if (facts.identifiers.has(name) || stringCalls(facts, name)) {
      found.push(`network:${name}`);
    }
  }
  for (const name of NETWORK_CONSTRUCTORS) {
    if (facts.constructed.has(name)) found.push(`network:new ${name}`);
  }
  for (const value of facts.dynamicImports) {
    if (!REMOTE_IMPORT.test(value)) found.push(`network:import(${value})`);
  }
  for (const specifier of facts.importSpecifiers) {
    if (/analytics|telemetry|beacon/i.test(specifier)) {
      found.push(`analytics:${specifier}`);
    }
  }

  for (const path of URL_PATHS) {
    if (facts.propertyPaths.has(path)) found.push(`url:${path}`);
  }
  for (const name of URL_IDENTIFIERS) {
    if (facts.identifiers.has(name)) found.push(`url:${name}`);
  }

  return found;
}

describe("the Appearance feature and what /privacy says about it", () => {
  it("finds every file of the feature on disk", () => {
    expect(FILES).toEqual(expect.arrayContaining([...KNOWN_FILES]));
  });

  it.each(FILES)(
    "%s sets no cookie, makes no request, sends no analytics and keeps the choice out of the URL",
    (file) => {
      expect(violationsIn(factsOf(file))).toEqual([]);
    },
  );

  it("writes the saved palette from exactly one place", () => {
    const writers = FILES.filter((file) => {
      const facts = factsOf(file);
      return facts.identifiers.has("setItem") || stringCalls(facts, "setItem");
    });
    expect(writers).toEqual(["src/lib/appearance-context.tsx"]);
  });

  it("names its one storage key in a single definition", () => {
    const definitions = FILES.filter((file) =>
      factsOf(file).strings.includes(APPEARANCE_STORAGE_KEY),
    );
    expect(definitions).toEqual(["src/lib/appearance.ts"]);
  });

  it("tells visitors on /privacy that the accent palette is saved in their browser, and when", () => {
    const page = readFileSync(
      join(ROOT, "src/app/privacy/page.tsx"),
      "utf-8",
    ).replace(/\s+/g, " ");
    expect(page).toContain("your accent colour palette");
    expect(page).toContain("saved only if you pick one other than the default");
  });
});

describe("the detector itself", () => {
  // Each snippet is a way the old comment-stripping regexes let a violation through.
  it.each([
    ['"a//b"; fetch(u)', "network:fetch"],
    ['"/*"; fetch(u); "*/"', "network:fetch"],
    ['"//cdn.example"; navigator.sendBeacon(s)', "network:sendBeacon"],
    ["const f = fetch; f(u)", "network:fetch"],
    ["new Image().src = u", "network:new Image"],
    ["window.open(u)", "url:window.open"],
    [
      'import("https://cdn.example/x.js")',
      'network:import("https://cdn.example/x.js")',
    ],
    ['document.cookie = "a=b"', "cookie"],
    ['const script = "fetch(url)"', "network:fetch"],
    ["history.replaceState(null, '', u)", "url:history.replaceState"],
  ])("flags %s", (snippet, label) => {
    expect(violationsIn(factsFromSource("probe.ts", snippet))).toContain(label);
  });

  it.each([
    [
      "// fetch( and document.cookie are mentioned here only to say they are absent",
    ],
    ["/* new Image() window.open */ const ok = 1;"],
    ['import("@/components/appearance-dialog")'],
    ["const storageKey = 'anvilry:appearance';"],
  ])("does not flag %s", (snippet) => {
    expect(violationsIn(factsFromSource("probe.ts", snippet))).toEqual([]);
  });
});
