import { expect, test, type Locator, type Page } from "@playwright/test";

// With cacheComponents, Next can keep the previous route in the DOM (hidden),
// so always target the visible shell.
const main = (page: Page) => page.locator("main:visible");
const experience = (page: Page) =>
  main(page).getByRole("region", { name: "Experience" });
// Playwright's role queries skip display:none, so this finds the one CV link
// in the accessibility tree at the current width.
const cvLink = (page: Page) =>
  main(page).getByRole("link", { name: /^Download CV/ });
const getInTouch = (page: Page) =>
  main(page).getByRole("link", { name: /Get in touch/ });

const box = async (locator: Locator) => (await locator.boundingBox())!;

test.beforeEach(async ({ page }) => {
  await page.goto("/about");
});

test("one h1, About, with the intro as the deck", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("About");
  await expect(main(page).locator("header")).toContainText(
    "Web developer in Lund, building from the frontend down into the backend.",
  );
});

test("experience is an ordered list led by Sinolabs", async ({ page }) => {
  const items = experience(page).locator("ol > li");
  await expect(items).toHaveCount(4);
  await expect(items.first()).toContainText("Sinolabs");
});

test("the case study and blog links go to published pages", async ({
  page,
}) => {
  const caseStudy = experience(page).getByRole("link", { name: /Case study/ });
  await expect(caseStudy).toHaveAttribute("href", "/work/probell");
  const blog = main(page).locator("article").getByRole("link", {
    name: "written up the process",
  });
  await expect(blog).toHaveAttribute("href", "/blog/plans-and-an-agent");

  for (const href of ["/work/probell", "/blog/plans-and-an-agent"]) {
    expect((await page.request.get(href)).status(), href).toBe(200);
  }
});

test("no testimonial while the frontmatter has none", async ({ page }) => {
  await expect(main(page).locator("figure")).toHaveCount(0);
  await expect(main(page)).not.toContainText("Testimonial", {
    ignoreCase: true,
  });
});

test("the CV is a PDF, served with noindex", async ({ page }) => {
  const href = await cvLink(page).getAttribute("href");
  expect(href).toBe("/cv/Stuart_Bolderson_CV.pdf");
  const response = await page.request.get(href!);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect(response.headers()["x-robots-tag"]).toBe("noindex");
});

for (const width of [375, 768, 1024, 1440]) {
  test(`exactly one CV link, with download, at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await expect(cvLink(page)).toHaveCount(1);
    await expect(cvLink(page)).toHaveAttribute("download", "");
    await expect(getInTouch(page)).toBeVisible();
    await expect(getInTouch(page)).toHaveAttribute("href", "/contact");
  });
}

test.describe("below 1024px: the button", () => {
  test("at 375px it is full width, 44px+ tall, after Experience, and described by its meta line", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    const link = cvLink(page);
    await expect(link).toHaveText(/Download CV/);
    await expect(link).toHaveAccessibleDescription(
      /^PDF · \d+(\.\d)? (B|KB|MB) · Updated /,
    );

    const linkBox = await box(link);
    const listBox = await box(experience(page));
    expect(linkBox.height).toBeGreaterThanOrEqual(44);
    expect(Math.round(linkBox.width)).toBe(Math.round(listBox.width));
    expect(linkBox.y).toBeGreaterThan(listBox.y + listBox.height);
  });

  test("at 768px it sits beside Get in touch", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 });
    const linkBox = await box(cvLink(page));
    const touchBox = await box(getInTouch(page));
    expect(touchBox.x).toBeGreaterThan(linkBox.x + linkBox.width);
  });
});

test.describe("from 1024px: the floating icon", () => {
  for (const width of [1024, 1440]) {
    test(`at ${width}px it is icon only, 44px+ square, fixed, and clear of the text`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      const icon = cvLink(page);
      await expect(icon).toHaveAccessibleName(
        /^Download CV, PDF, \d+(\.\d)? (B|KB|MB)$/,
      );
      await expect(icon).toHaveText("");

      const before = await box(icon);
      expect(before.width).toBeGreaterThanOrEqual(44);
      expect(before.height).toBeGreaterThanOrEqual(44);

      // Clear of the reading column (Experience spans its full width).
      const column = await box(experience(page));
      expect(before.x).toBeGreaterThan(column.x + column.width);

      // Fixed: same viewport position at the bottom of the page.
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
      );
      await page.waitForTimeout(100);
      expect(await box(icon)).toEqual(before);
    });
  }
});

// Hover and :focus-visible look identical (design system Must).
const parity = async (
  page: Page,
  focusBefore: Locator,
  arrowSelector: string,
) => {
  const styles = () =>
    cvLink(page).evaluate((el, selector) => {
      const arrow = el.querySelector(selector)!;
      return {
        background: getComputedStyle(el).backgroundColor,
        color: getComputedStyle(el).color,
        arrow: getComputedStyle(arrow).translate,
      };
    }, arrowSelector);

  const rest = await styles();
  await cvLink(page).hover();
  await page.waitForTimeout(300);
  const hovered = await styles();
  expect(hovered).not.toEqual(rest);

  await page.mouse.move(0, 0);
  await focusBefore.focus();
  await page.keyboard.press("Tab");
  await expect(cvLink(page)).toBeFocused();
  await page.waitForTimeout(300);
  expect(await styles()).toEqual(hovered);
};

test("the button looks the same on hover and keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await parity(
    page,
    experience(page).getByRole("link", { name: /Case study/ }),
    "[aria-hidden]",
  );
});

test("the icon looks the same on hover and keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await parity(page, getInTouch(page), "g");
});
