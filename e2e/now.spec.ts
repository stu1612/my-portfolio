import { expect, test, type Page } from "@playwright/test";

// With cacheComponents, Next can keep the previous route in the DOM (hidden),
// so always target the visible shell.
const main = (page: Page) => page.locator("main:visible");

// content/now.mdx frontmatter.
const UPDATED = "2026-11-30";

test.beforeEach(async ({ page }) => {
  await page.goto("/now");
});

test("one h1, Now", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Now");
});

test("the kicker shows the updated date as a time element", async ({
  page,
}) => {
  const time = main(page).locator("header time");
  await expect(time).toHaveAttribute("datetime", UPDATED);
  await expect(time).toHaveText("30 Nov 2026");
  await expect(main(page).locator("header")).toContainText(
    "Now · Updated 30 Nov 2026",
    { ignoreCase: true },
  );
});

test("the MDX body renders", async ({ page }) => {
  await expect(main(page).locator("article")).toContainText(
    "building a restaurant costing app",
  );
});

test("the back link goes to the index", async ({ page }) => {
  const back = main(page).getByRole("link", { name: "Index" });
  await expect(back).toHaveAttribute("href", "/");
});
