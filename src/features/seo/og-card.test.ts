import { describe, expect, it } from "vitest";
import { titleSize } from "./og-card";

describe("titleSize", () => {
  it("steps down as titles get longer", () => {
    const sizes = [
      "Stu Bolderson",
      "Sundet Basketball",
      "Content that fails the build",
      "Building this site with plans and an agent",
    ].map(titleSize);
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
    expect(new Set(sizes).size).toBe(sizes.length);
  });
});
