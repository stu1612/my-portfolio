// The Open Graph card: a still of the homepage stage with type only.
// Rendered by Satori (next/og): flexbox and inline styles, no Tailwind, no
// SVG filters (so no grain). 1200×630.
import { site } from "@/lib/site";
import type { OgTheme } from "./og-theme";

export const OG_SIZE = { width: 1200, height: 630 } as const;

const PAD = 72;

/** Steps the title size down for long titles so it fits in three lines. */
export function titleSize(title: string): number {
  const length = title.length;
  if (length <= 14) return 128;
  if (length <= 24) return 104;
  if (length <= 36) return 88;
  return 76;
}

type OgCardProps = { kicker: string; title: string; theme: OgTheme };

export function OgCard({ kicker, title, theme }: OgCardProps) {
  const mono = {
    fontFamily: "IBM Plex Mono",
    fontWeight: 500,
    fontSize: 24,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  } as const;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: PAD,
        backgroundColor: theme.base,
        backgroundImage: theme.fields.join(", "),
        color: theme.ink,
      }}
    >
      <div style={{ ...mono, color: theme.inkMuted }}>{kicker}</div>
      <div
        style={{
          display: "flex",
          fontFamily: "Archivo",
          fontWeight: 800,
          fontSize: titleSize(title),
          lineHeight: 0.95,
          textTransform: "uppercase",
          lineClamp: 3,
        }}
      >
        {title}
      </div>
      <div
        style={{
          ...mono,
          display: "flex",
          justifyContent: "space-between",
          paddingTop: 24,
          borderTop: `2px solid ${theme.hairline}`,
          color: theme.inkMuted,
        }}
      >
        <span>Full-stack developer · Copenhagen / Skåne</span>
        {/* The dot is drawn, not typed: neither card font has "●", and a
            missing glyph makes Satori fetch a font over the network. */}
        {site.availability.open && (
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              color: theme.ink,
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                backgroundColor: theme.ink,
              }}
            />
            {site.availability.label}
          </span>
        )}
      </div>
    </div>
  );
}
