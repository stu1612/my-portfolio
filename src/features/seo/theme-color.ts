// Browser chrome colours (theme-color, the web manifest), read from the
// colour tokens so no hex value lives outside tokens.css.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseTokenThemes } from "@/styles/tokens";

export type ThemeColors = { dark: string; light: string };

/** The dark homepage uses the stage base; reading pages use the light surface. */
export function themeColors(css: string): ThemeColors {
  const { light } = parseTokenThemes(css);
  const dark = light["stage-base"];
  const surface = light["surface"];
  if (!dark || !surface) {
    throw new Error("tokens.css needs --stage-base and --surface");
  }
  return { dark, light: surface };
}

/** Reads src/styles/tokens.css at build time. */
export function themeColorsFromTokens(): ThemeColors {
  return themeColors(
    readFileSync(join(process.cwd(), "src/styles/tokens.css"), "utf8"),
  );
}
