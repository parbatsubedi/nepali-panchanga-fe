import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import fatal from "../../messages/fatal.json";
import ne from "../../messages/ne.json";

const keys = (node: object, prefix = ""): string[] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === "string" ? [prefix + key] : keys(value as object, `${prefix}${key}.`),
  );

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sources(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : [],
  );

// Data, not wording: nakshatra syllables, varga letters, and the default place’s own name.
const data = /(lib\/places|features\/documents\/china)\.ts$/;
const attributes = /^(aria-label|alt|hint|label|placeholder|title)$/;

/** Text a reader would see that is written into the code instead of the message files. */
function written(file: string) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    const jsx = ts.isJsxText(node) && /\p{L}/u.test(node.text);
    const attribute =
      ts.isJsxAttribute(node) &&
      attributes.test(node.name.getText()) &&
      !!node.initializer &&
      ts.isStringLiteral(node.initializer) &&
      /\p{L}/u.test(node.initializer.text);
    // Devanagari letters anywhere in a string; the danda and digits alone are punctuation.
    const nepali = (ts.isStringLiteral(node) || ts.isTemplateLiteralToken(node)) && /[\u0904-\u0939]/.test(node.text);
    if (jsx || attribute || nepali) found.push(`${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

// The china is written in Nepali in every language.
const nepaliOnly = /^(chinaSheet|gana|nadi|animals|lords|varna|ritu|ayana|tippanSheet)\.|^china\.(print|missing)$/;

describe("translations", () => {
  it("has the same keys in both languages", () => {
    expect(keys(en).sort()).toEqual(keys(ne).filter((key) => !nepaliOnly.test(key)).sort());
    expect(keys(fatal.en)).toEqual(keys(fatal.ne));
  });

  it("has no wording written directly into the code, in either language", () => {
    expect(sources("src").filter((file) => !data.test(file)).flatMap(written)).toEqual([]);
  });
});
