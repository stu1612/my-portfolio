import { expect, test } from "@playwright/test";

// Skip link, menu focus trap and Escape are also covered in layout.spec.ts.
test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const route of ["/", "/about", "/contact"]) {
  test(`keyboard: every Tab stop on ${route} shows a focus ring`, async ({
    page,
  }) => {
    await page.goto(route);
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Skip to content" }),
    ).toBeFocused();

    const missing: string[] = [];
    let stops = 0;
    // Tab until focus leaves the page or comes back round to an element.
    for (; stops < 80; stops++) {
      const stop = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body || el.dataset.tabbed) return null;
        el.dataset.tabbed = "true";
        const s = getComputedStyle(el);
        return {
          name: `<${el.tagName.toLowerCase()}> ${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 40)} ${el.getAttribute("name") ?? ""}`,
          visible: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2,
        };
      });
      if (!stop) break;
      if (!stop.visible) missing.push(stop.name);
      await page.keyboard.press("Tab");
    }

    expect(stops).toBeGreaterThan(2);
    expect(missing).toEqual([]);
  });

  test(`keyboard: the menu on ${route} opens, traps focus and returns it`, async ({
    page,
  }) => {
    await page.goto(route);
    const button = page
      .locator("header:visible")
      .getByRole("button", { name: "Menu", exact: true });
    await button.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();

    for (let i = 0; i < 15; i++) {
      await page.keyboard.press("Tab");
      // <body> means focus is in the browser's own UI, which is allowed.
      const trapped = await page.evaluate(
        () =>
          document.activeElement === document.body ||
          !!document.activeElement?.closest("dialog[open]"),
      );
      expect(trapped, `Tab ${i + 1}`).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  });
}
