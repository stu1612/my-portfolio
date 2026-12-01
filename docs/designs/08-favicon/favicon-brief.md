# Favicon — Implementation Brief

> For the agent. Design decision: **Option 1 — gradient "S"** (Archivo 900, glow-1 → glow-2 → glow-3 on stage-base). Signed off by Stu, Dec 2026.
> Files are final. Do **not** regenerate, re-colour or re-export them unless this brief is updated.

## 1. Files

| File | Size | Purpose |
|---|---|---|
| `icon.svg` | ~1.1 KB | Primary favicon for modern browsers. "S" is an outlined path — no font dependency. |
| `favicon.ico` | 16 + 32 px | Fallback for legacy browsers, RSS readers, tools that request `/favicon.ico` directly. |
| `apple-touch-icon.png` | 180×180 | iOS home screen. Square corners on purpose — iOS applies its own mask. Opaque, no transparency. |
| `icon-192.png` | 192×192 | Web manifest icon. Extra padding so it's safe as a maskable icon. |
| `icon-512.png` | 512×512 | Web manifest icon (install/splash). Same padding as 192. |

Colours come from `tokens.json` in the Stu Portfolio design system: `stage-base #15131a`, `glow-1 #e8a28f`, `glow-2 #cfa9d4`, `glow-3 #a7b8dd`.

## 2. Placement

Put all five files in the **site root of the public/static folder** (e.g. `/public` in Astro/Next/Vite) so they're served from `/`:

```
public/
├── favicon.ico
├── icon.svg
├── apple-touch-icon.png
├── icon-192.png
├── icon-512.png
└── site.webmanifest
```

`favicon.ico` **must** be at the root — browsers and crawlers request `/favicon.ico` without reading the HTML.

## 3. `<head>` markup

Add once, in the shared base layout (not per page):

```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#15131a">
```

Rules:
- Order matters: `.ico` first with `sizes="32x32"`, then the SVG. This stops Chrome from picking the ICO over the SVG.
- Do **not** add extra PNG `<link rel="icon">` sizes (16, 48, 96…). They add requests and bytes for no gain.
- Do **not** add `mask-icon`, `msapplication-*` or `browserconfig.xml`. Obsolete.

## 4. `site.webmanifest`

```json
{
  "name": "Stu — Web Developer",
  "short_name": "Stu",
  "icons": [
    { "src": "/icon-192.png", "type": "image/png", "sizes": "192x192", "purpose": "any maskable" },
    { "src": "/icon-512.png", "type": "image/png", "sizes": "512x512", "purpose": "any maskable" }
  ],
  "theme_color": "#15131a",
  "background_color": "#15131a",
  "display": "browser"
}
```

`display: "browser"` — this is a portfolio, not an installable app. Don't set `standalone`.

## 5. Optimisation rules

1. **No runtime generation.** No favicon plugins, no build-time image generation packages. The files are static and final.
2. **Keep the SVG as-is.** It's already minified with SVGO. Don't inline fonts, add `<style>`, or add a `prefers-color-scheme` media query — the icon carries its own dark background, so it works on light and dark tab bars without one.
3. **Caching.** Serve icons with long-lived cache headers (e.g. `Cache-Control: public, max-age=31536000, immutable` if the host supports it). If the icon ever changes, rename the files (e.g. `icon-v2.svg`) rather than relying on cache expiry — browsers cache favicons aggressively.
4. **Don't preload.** No `<link rel="preload">` for icons; they're not render-critical.
5. **Single source of truth.** If the icon must change, regenerate all five files from the same SVG source together. Never edit one in isolation.

## 6. Acceptance checks

- [ ] All five files present in the public root; `/favicon.ico` returns 200.
- [ ] `<head>` markup present once in the base layout; no duplicate or extra icon links.
- [ ] Chrome, Firefox, Safari tabs show the gradient S (check light and dark browser themes).
- [ ] DevTools → Application → Manifest shows both icons with no warnings.
- [ ] iOS "Add to Home Screen" (or Safari's simulator) shows the 180px icon with no white corners.
- [ ] Lighthouse: no favicon or manifest warnings.
- [ ] No new dependencies added to `package.json` for favicon handling.

Report back with: list of files added/changed, and a screenshot of a browser tab showing the icon.
