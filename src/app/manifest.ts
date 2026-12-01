import type { MetadataRoute } from "next";
import { themeColorsFromTokens } from "@/features/seo/theme-color";

// A portfolio, not an installable app: display stays "browser". Each icon is
// listed once per purpose; Chrome warns on a combined "any maskable".
export default function manifest(): MetadataRoute.Manifest {
  const { dark } = themeColorsFromTokens();
  const sizes = [192, 512];
  return {
    name: "Stu Bolderson · Full-stack developer",
    short_name: "Stu",
    display: "browser",
    theme_color: dark,
    background_color: dark,
    icons: (["any", "maskable"] as const).flatMap((purpose) =>
      sizes.map((size) => ({
        src: `/icons/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose,
      })),
    ),
  };
}
