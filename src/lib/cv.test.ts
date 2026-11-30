import { describe, expect, it } from "vitest";
import { cvFile, formatBytes } from "./cv";
import { site } from "./site";

describe("formatBytes", () => {
  it.each([
    [0, "0 B"],
    [812, "812 B"],
    [1023, "1023 B"],
    [1024, "1 KB"],
    [122_880, "120 KB"],
    [122_500, "120 KB"],
    [1_048_576, "1 MB"],
    [1_258_291, "1.2 MB"],
  ])("%i bytes is %s", (bytes, label) => {
    expect(formatBytes(bytes)).toBe(label);
  });
});

describe("cvFile", () => {
  it("returns the path, updated month and formatted size", () => {
    const seen: string[] = [];
    const cv = cvFile((file) => {
      seen.push(file);
      return { size: 122_880 };
    }, "/repo");
    expect(cv).toEqual({
      href: site.cv.href,
      updated: site.cv.updated,
      size: "120 KB",
    });
    expect(seen).toEqual([`/repo/public${site.cv.href}`]);
  });

  it("throws with the path named when the file is missing", () => {
    const missing = () => {
      throw Object.assign(new Error("ENOENT"), { code: "ENOENT" });
    };
    expect(() => cvFile(missing, "/repo")).toThrow(
      `CV file not found: public${site.cv.href}`,
    );
  });

  it("finds the committed PDF in this repo", () => {
    expect(cvFile().size).toMatch(/ (B|KB|MB)$/);
  });
});
