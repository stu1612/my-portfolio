import { expect, test } from "@playwright/test";
import { routes } from "./routes";

// WCAG 1.4.10: no horizontal scroll at 320 CSS px (400% zoom on a desktop).
test.use({ viewport: { width: 320, height: 640 } });

for (const route of routes) {
  test(`reflow: ${route} at 320px`, async ({ page }) => {
    await page.goto(route);
    // <main> is checked too: on "/" it is the element that scrolls.
    for (const selector of ["html", "main:visible"]) {
      const overflow = await page
        .locator(selector)
        .evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(overflow, selector).toBeLessThanOrEqual(0);
    }
  });
}
