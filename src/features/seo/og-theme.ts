// Colours and stage geometry for the Open Graph cards, read from tokens.css
// so no hex value lives outside it. The cards use the dark homepage theme.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseTokenThemes } from "@/styles/tokens";

export type OgTheme = {
  base: string;
  ink: string;
  inkMuted: string;
  hairline: string;
  /** The three stage fields as CSS radial-gradient layers, in stage order. */
  fields: string[];
};

export function ogTheme(css: string): OgTheme {
  const { dark } = parseTokenThemes(css);
  const need = (name: string) => {
    const value = dark[name];
    if (!value) throw new Error(`tokens.css needs --${name}`);
    return value;
  };
  const shape = (n: number) => {
    const match = css.match(new RegExp(`--stage-shape-${n}:\\s*([^;]+);`));
    if (!match) throw new Error(`tokens.css needs --stage-shape-${n}`);
    return match[1].trim();
  };
  return {
    base: need("stage-base"),
    ink: need("ink"),
    inkMuted: need("ink-muted"),
    hairline: need("hairline"),
    fields: [1, 2, 3].map(
      (n) =>
        `radial-gradient(ellipse ${shape(n)}, ${need(`field-${n}`)}, transparent)`,
    ),
  };
}

/** Reads src/styles/tokens.css at build time. */
export function ogThemeFromTokens(): OgTheme {
  return ogTheme(
    readFileSync(join(process.cwd(), "src/styles/tokens.css"), "utf8"),
  );
}
