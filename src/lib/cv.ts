// The CV PDF: where it is, when it was updated and how big it is. Server
// only (it reads the file system). The size is read with a synchronous stat,
// which completes during prerender, so pages using it stay static.
// Shared by About and Contact.
import fs from "node:fs";
import path from "node:path";
import { site } from "./site";

export type CvFile = { href: string; updated: string; size: string };

/** 812 -> "812 B", 122_880 -> "120 KB", 1_258_291 -> "1.2 MB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1).replace(/\.0$/, "")} MB`;
}

type Stat = (file: string) => { size: number };

/**
 * The CV with its size. Throws if the file is missing, so the build fails
 * instead of shipping a broken download link.
 */
export function cvFile(
  stat: Stat = fs.statSync,
  root: string = process.cwd(),
): CvFile {
  const relative = path.join("public", site.cv.href);
  let size: number;
  try {
    size = stat(path.join(root, relative)).size;
  } catch {
    throw new Error(
      `CV file not found: ${relative}. Add the PDF there or change site.cv.href.`,
    );
  }
  return {
    href: site.cv.href,
    updated: site.cv.updated,
    size: formatBytes(size),
  };
}
