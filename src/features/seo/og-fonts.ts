// Static TTFs for the Open Graph cards: next/og can't use the next/font files.
// Read at build time only; never sent to visitors. Licences sit beside them.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(process.cwd(), "src/features/seo/fonts");

const [archivo, plexMono] = await Promise.all([
  readFile(join(dir, "Archivo-ExtraBold.ttf")),
  readFile(join(dir, "IBMPlexMono-Medium.ttf")),
]);

export const ogFonts = [
  { name: "Archivo", data: archivo, weight: 800, style: "normal" },
  { name: "IBM Plex Mono", data: plexMono, weight: 500, style: "normal" },
] as const;
