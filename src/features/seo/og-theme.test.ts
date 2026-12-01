import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseTokenThemes } from "@/styles/tokens";
import { ogTheme, ogThemeFromTokens } from "./og-theme";

const css = readFileSync(
  new URL("../../styles/tokens.css", import.meta.url),
  "utf8",
);

describe("ogTheme", () => {
  it("uses the dark theme's colours", () => {
    const { dark } = parseTokenThemes(css);
    expect(ogTheme(css)).toMatchObject({
      base: dark["stage-base"],
      ink: dark["ink"],
      inkMuted: dark["ink-muted"],
      hairline: dark["hairline"],
    });
  });

  it("builds the three stage fields from the stage geometry", () => {
    const { fields } = ogTheme(css);
    const { dark } = parseTokenThemes(css);
    expect(fields).toHaveLength(3);
    fields.forEach((field, i) => {
      const shape = css.match(
        new RegExp(`--stage-shape-${i + 1}:\\s*([^;]+);`),
      )![1];
      expect(field).toBe(
        `radial-gradient(ellipse ${shape}, ${dark[`field-${i + 1}`]}, transparent)`,
      );
    });
  });

  it("fails loudly when a token is missing", () => {
    expect(() =>
      ogTheme(':root { --ink: #000000; }\n[data-theme="dark"] { }'),
    ).toThrow(/stage-base/);
  });

  it("reads the same values from the tokens file on disk", () => {
    expect(ogThemeFromTokens()).toEqual(ogTheme(css));
  });
});
