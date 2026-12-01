import { expect, test } from "@playwright/test";
import { routes } from "./routes";

const widths = [375, 768, 1440];
const reducedMotion = process.env.REDUCED_MOTION === "1";

test.use({ reducedMotion: reducedMotion ? "reduce" : "no-preference" });

for (const route of routes) {
  const slug = route === "/" ? "home" : route.slice(1).replace(/\//g, "-");

  for (const width of widths) {
    test(`screenshot: ${route} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      await page.screenshot({
        path: `test-results/screenshots/${slug}-${width}${reducedMotion ? "-reduced" : ""}.png`,
        fullPage: true,
      });
    });

    test(`screenshot: ${route} at ${width}px, menu open`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      await page
        .locator("header:visible")
        .getByRole("button", { name: "Menu", exact: true })
        .click();
      // Let the 200ms fade finish (instant under reduced motion).
      await page.waitForTimeout(400);
      await page.screenshot({
        path: `test-results/screenshots/${slug}-${width}-menu${reducedMotion ? "-reduced" : ""}.png`,
      });
    });
  }
}

// Project index (plan 04): row 2 centred on mobile.
for (const width of [375, 768]) {
  test(`screenshot: / at ${width}px, row 2 centred`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    const row = page.locator("[data-index-list]:visible [data-row]").nth(1);
    await row.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForFunction(
      (el) => el?.getAttribute("data-state") === "selected",
      await row.elementHandle(),
    );
    // Let the 400ms title fade and 200ms cross-fade finish.
    await page.waitForTimeout(600);
    await page.screenshot({
      path: `test-results/screenshots/home-${width}-row2${reducedMotion ? "-reduced" : ""}.png`,
    });
  });
}

// Project index (plan 04): split index at rest and with row 2 hovered.
for (const width of [1024, 1440]) {
  test(`screenshot: / at ${width}px, row 2 hovered`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const link = page
      .locator("[data-index-list]:visible [data-row]")
      .nth(1)
      .getByRole("link");
    await link.hover();
    // Let the 400ms title fade and 200ms cross-fade finish.
    await page.waitForTimeout(600);
    await page.screenshot({
      path: `test-results/screenshots/home-${width}-row2${reducedMotion ? "-reduced" : ""}.png`,
    });
  });

  test(`screenshot: / at ${width}px, at rest`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(300);
    await page.screenshot({
      path: `test-results/screenshots/home-${width}-rest${reducedMotion ? "-reduced" : ""}.png`,
    });
  });
}

// Contact form (plan 06): errors showing, and after sending (dry run).
for (const width of widths) {
  test(`screenshot: /contact at ${width}px, errors`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/contact");
    await expect(page.locator('input[name="startedAt"]')).not.toHaveValue("");
    const form = page.getByRole("form", { name: "Contact" });
    await form.getByLabel("Name", { exact: true }).fill("Maja Lind");
    await form.getByLabel("Email", { exact: true }).fill("maja@");
    await form.getByLabel("Message", { exact: true }).fill("Hi Stu");
    await page.getByRole("button", { name: /send message/i }).click();
    await expect(page.locator("[id$='-error']")).toHaveCount(2);
    await page.mouse.move(0, 0);
    await page.screenshot({
      path: `test-results/screenshots/contact-${width}-errors${reducedMotion ? "-reduced" : ""}.png`,
      fullPage: true,
    });
  });

  test(`screenshot: /contact at ${width}px, sent`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/contact");
    await expect(page.locator('input[name="startedAt"]')).not.toHaveValue("");
    const form = page.getByRole("form", { name: "Contact" });
    await form.getByLabel("Name", { exact: true }).fill("Maja Lind");
    await form.getByLabel("Email", { exact: true }).fill("maja@studio.se");
    await form
      .getByLabel("Message", { exact: true })
      .fill("Hi Stu, we're hiring a frontend developer in Malmö.");
    await page
      .locator('input[name="startedAt"]')
      .evaluate((el: HTMLInputElement) => {
        el.value = String(Date.now() - 60_000);
      });
    await page.getByRole("button", { name: /send message/i }).click();
    const panel = page.getByRole("status").filter({ hasText: "Message sent" });
    await expect(panel).toHaveAttribute("data-dry-run", "");
    // The action runs in a transition, so the page cross-fades (200ms).
    await page.waitForTimeout(400);
    await page.screenshot({
      path: `test-results/screenshots/contact-${width}-sent${reducedMotion ? "-reduced" : ""}.png`,
      fullPage: true,
    });
  });
}

// About (plan 07): 1024px is where the CV button gives way to the floating
// icon. And each CV link with keyboard focus: the button at 375px, the icon
// at 1440px.
test(`screenshot: /about at 1024px`, async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/about");
  await page.screenshot({
    path: `test-results/screenshots/about-1024${reducedMotion ? "-reduced" : ""}.png`,
    fullPage: true,
  });
});

for (const [width, before] of [
  [375, /Case study/],
  [1440, /Get in touch/],
] as const) {
  test(`screenshot: /about at ${width}px, CV link focused`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/about");
    const main = page.locator("main:visible");
    await main.getByRole("link", { name: before }).focus();
    await page.keyboard.press("Tab");
    const cv = main.getByRole("link", { name: /^Download CV/ });
    await expect(cv).toBeFocused();
    // Let the 150ms hover/focus transition finish.
    await page.waitForTimeout(300);
    await page.screenshot({
      path: `test-results/screenshots/about-${width}-cv-focus${reducedMotion ? "-reduced" : ""}.png`,
    });
  });
}
