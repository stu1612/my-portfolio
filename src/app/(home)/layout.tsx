import type { Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import { themeColorsFromTokens } from "@/features/seo/theme-color";
import { Stage } from "@/features/project-index/stage";

// Browser toolbar colour matches the dark stage.
export const viewport: Viewport = { themeColor: themeColorsFromTokens().dark };

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <Shell theme="dark" frame stage={<Stage />}>
      {children}
    </Shell>
  );
}
