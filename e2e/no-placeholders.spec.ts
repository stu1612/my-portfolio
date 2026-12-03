import { expect, test } from "@playwright/test";
import { routes } from "./routes";

// Unfinished text must not ship. TODO and FIXME are matched in capitals only,
// so prose such as "a todo app" is allowed.
for (const route of routes) {
  test(`no placeholder text on ${route}`, async ({ page }) => {
    await page.goto(route);
    const text = await page.locator("body").innerText();
    expect([
      ...(text.match(/\b(TODO|FIXME)\b.{0,60}/g) ?? []),
      ...(text.match(/\b(placeholder|lorem)\b.{0,60}/gi) ?? []),
    ]).toEqual([]);
  });
}
