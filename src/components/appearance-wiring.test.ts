import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/**
 * Two structural facts the Appearance feature depends on and nothing else would notice breaking:
 *
 * 1. `Providers` renders `<AppearanceMount />`. Without it all three entry points (command
 *    palette, mobile drawer, footer) set the open flag and nothing ever appears.
 * 2. Only `appearance-mount.tsx` refers to `appearance-dialog.tsx`, and only through a dynamic
 *    `import()`. The dialog's Radix Dialog and motion code must stay a lazy chunk; the bundle
 *    budget gate cannot flag an eager import because those libraries may already be in the first
 *    load for other reasons.
 */

const ROOT = process.cwd();

function parse(path: string): ts.SourceFile {
  const kind = path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  return ts.createSourceFile(
    path,
    readFileSync(join(ROOT, path), "utf-8"),
    ts.ScriptTarget.Latest,
    true,
    kind,
  );
}

/** Every non-test source file under src/, as repo-relative paths. */
function sourceFiles(): string[] {
  return readdirSync(join(ROOT, "src"), { recursive: true })
    .map(String)
    .filter(
      (path) => /\.tsx?$/.test(path) && !/\.(test|spec|d)\.tsx?$/.test(path),
    )
    .map((path) => `src/${path}`)
    .sort();
}

type Reference = { specifier: string; dynamic: boolean };

function moduleReferences(file: ts.SourceFile): Reference[] {
  const found: Reference[] = [];
  const visit = (node: ts.Node): void => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      found.push({ specifier: node.moduleSpecifier.text, dynamic: false });
    }
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      found.push({ specifier: node.arguments[0].text, dynamic: true });
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

/** `./appearance-dialog` and `@/components/appearance-dialog`, but not `appearance-dialog-state`. */
const DIALOG_MODULE = /(^|\/)appearance-dialog$/;

describe("Appearance wiring", () => {
  it("Providers renders <AppearanceMount />, imported from appearance-mount", () => {
    const file = parse("src/components/providers.tsx");

    const importsMount = moduleReferences(file).some(
      (reference) =>
        !reference.dynamic &&
        reference.specifier === "@/components/appearance-mount",
    );
    let rendersMount = false;
    const visit = (node: ts.Node): void => {
      if (
        ts.isJsxSelfClosingElement(node) &&
        node.tagName.getText(file) === "AppearanceMount"
      ) {
        rendersMount = true;
      }
      ts.forEachChild(node, visit);
    };
    visit(file);

    expect(importsMount).toBe(true);
    expect(rendersMount).toBe(true);
  });

  it("only appearance-mount.tsx refers to the dialog module, and only with a dynamic import()", () => {
    const files = sourceFiles();
    expect(files).toContain("src/components/appearance-dialog.tsx");

    const referencing = files.flatMap((path) => {
      const references = moduleReferences(parse(path)).filter((reference) =>
        DIALOG_MODULE.test(reference.specifier),
      );
      return references.length > 0 ? [{ path, references }] : [];
    });

    expect(referencing.map((entry) => entry.path)).toEqual([
      "src/components/appearance-mount.tsx",
    ]);
    expect(referencing[0].references).toEqual([
      { specifier: "@/components/appearance-dialog", dynamic: true },
    ]);
  });

  it("the entry points and their shared trigger reach the dialog only through the state module", () => {
    for (const path of [
      "src/components/site-nav.tsx",
      "src/components/site-footer.tsx",
      "src/components/mobile-nav.tsx",
      "src/components/command-palette-content.tsx",
      "src/components/appearance-trigger.tsx",
    ]) {
      const specifiers = moduleReferences(parse(path)).map(
        (reference) => reference.specifier,
      );
      expect(
        specifiers.some((specifier) => DIALOG_MODULE.test(specifier)),
      ).toBe(false);
    }
  });
});
