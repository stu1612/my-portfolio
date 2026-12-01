import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { themeColors, themeColorsFromTokens } from "./theme-color";

const css = readFileSync(
  new URL("../../styles/tokens.css", import.meta.url),
  "utf8",
);

describe("themeColors", () => {
  it("uses the stage base for dark and the light surface for light", () => {
    const tokens = (name: string) =>
      css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))![1];
    expect(themeColors(css)).toEqual({
      dark: tokens("stage-base"),
      light: tokens("surface"),
    });
  });

  it("reads the same values from the tokens file on disk", () => {
    expect(themeColorsFromTokens()).toEqual(themeColors(css));
  });

  it("fails loudly when a token is missing", () => {
    const noStage =
      ':root { --surface: #ffffff; } [data-theme="dark"] { --surface: #000000; }';
    expect(() => themeColors(noStage)).toThrow(
      /stage-base/,
    );
  });
});
