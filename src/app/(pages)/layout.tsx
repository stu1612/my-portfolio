import type { Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import { themeColorsFromTokens } from "@/features/seo/theme-color";

// Browser toolbar colour matches the light reading pages.
export const viewport: Viewport = {
  themeColor: themeColorsFromTokens().light,
};

export default function PagesLayout({ children }: { children: ReactNode }) {
  return <Shell theme="light">{children}</Shell>;
}
