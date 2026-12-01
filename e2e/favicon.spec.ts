import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { themeColors } from "../src/features/seo/theme-color";

const colors = themeColors(readFileSync("src/styles/tokens.css", "utf8"));

const head = (page: Page) => page.locator("head");

test("every icon file and the manifest are served", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const href = async (selector: string) =>
    (await head(page).locator(selector).getAttribute("href"))!;

  const files: [string, string][] = [
    ["/favicon.ico", "image/x-icon"],
    [await href('link[rel="icon"][type="image/svg+xml"]'), "image/svg+xml"],
    [await href('link[rel="apple-touch-icon"]'), "image/png"],
    ["/icons/icon-192.png", "image/png"],
    ["/icons/icon-512.png", "image/png"],
    ["/manifest.webmanifest", "application/manifest+json"],
  ];
  for (const [url, type] of files) {
    const response = await request.get(url);
    expect(response.status(), url).toBe(200);
    expect(response.headers()["content-type"], url).toContain(type);
  }
});

for (const route of ["/", "/about"]) {
  test(`icon links appear once on ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(
      head(page).locator('link[rel="icon"][type="image/svg+xml"]'),
    ).toHaveCount(1);
    expect(
      await head(page).locator('link[rel="icon"][href*=".ico"]').count(),
    ).toBeLessThanOrEqual(1);
    await expect(head(page).locator('link[rel="apple-touch-icon"]')).toHaveCount(
      1,
    );
    await expect(head(page).locator('link[rel="manifest"]')).toHaveCount(1);
    await expect(
      head(page).locator('link[rel="mask-icon"], meta[name^="msapplication"]'),
    ).toHaveCount(0);
  });
}

test("the manifest lists both icons for any and maskable, in token colours", async ({
  request,
}) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.display).toBe("browser");
  expect(manifest.theme_color).toBe(colors.dark);
  expect(manifest.background_color).toBe(colors.dark);
  for (const purpose of ["any", "maskable"]) {
    for (const size of [192, 512]) {
      expect(manifest.icons).toContainEqual({
        src: `/icons/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose,
      });
    }
  }
});

test("theme-color is the stage on the homepage and the surface elsewhere", async ({
  page,
}) => {
  const themeColor = page.locator('head meta[name="theme-color"]');
  await page.goto("/");
  await expect(themeColor).toHaveAttribute("content", colors.dark);
  await page.goto("/about");
  await expect(themeColor).toHaveAttribute("content", colors.light);
});
