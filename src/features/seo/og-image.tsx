// Renders an Open Graph card to PNG. The route files under src/app/ call it.
import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard } from "./og-card";
import { ogFonts } from "./og-fonts";
import { ogThemeFromTokens } from "./og-theme";

const theme = ogThemeFromTokens();

export function ogImage({ kicker, title }: { kicker: string; title: string }) {
  return new ImageResponse(
    <OgCard kicker={kicker} title={title} theme={theme} />,
    { ...OG_SIZE, fonts: [...ogFonts] },
  );
}
