import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { contrastRatio } from "../src/styles/contrast";

// The server Playwright starts has CONTACT_DRY_RUN=1, so nothing is sent.
// Every test that sends a valid message checks the panel says so.

const valid = {
  name: "Maja Lind",
  email: "maja@studio.se",
  message: "Hi Stu, we're hiring a frontend developer in Malmö.",
};

const form = (page: Page) => page.getByRole("form", { name: "Contact" });
const field = (page: Page, label: string) =>
  form(page).getByLabel(label, { exact: true });
const send = (page: Page) =>
  page.getByRole("button", { name: /send message/i });
const sentPanel = (page: Page) =>
  page.getByRole("status").filter({ hasText: "Message sent" });

async function fill(page: Page, values: Partial<typeof valid>) {
  for (const [label, key] of [
    ["Name", "name"],
    ["Email", "email"],
    ["Message", "message"],
  ] as const) {
    if (values[key] !== undefined) await field(page, label).fill(values[key]);
  }
}

/** Pretend the form was shown a minute ago, so the minimum fill time passes. */
async function backdateStart(page: Page) {
  await page
    .locator('input[name="startedAt"]')
    .evaluate((el: HTMLInputElement) => {
      el.value = String(Date.now() - 60_000);
    });
}

async function expectDryRunSent(page: Page) {
  await expect(sentPanel(page)).toBeVisible();
  await expect(
    sentPanel(page),
    "the server is not in dry-run mode: real email could be sent",
  ).toHaveAttribute("data-dry-run", "");
}

function hex(rgb: string) {
  const [r, g, b] = rgb.match(/\d+/g)!.map(Number);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

test.beforeEach(async ({ page, javaScriptEnabled }) => {
  await page.goto("/contact");
  // Hydrated: the start time is set in an effect.
  if (javaScriptEnabled) {
    await expect(page.locator('input[name="startedAt"]')).not.toHaveValue("");
  }
});

test("has one h1 and a label on every field", async ({ page }) => {
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText("Let's talk");
  for (const label of ["Name", "Email", "Message"]) {
    await expect(field(page, label)).toBeVisible();
  }
  await expect(field(page, "Email")).toHaveAttribute("type", "email");
});

test("the honeypot is out of the tab order and the accessibility tree", async ({
  page,
}) => {
  await expect(page.getByRole("textbox", { name: "Website" })).toHaveCount(0);
  await expect(page.locator('input[name="website"]')).toHaveAttribute(
    "tabindex",
    "-1",
  );

  await field(page, "Message").focus();
  await page.keyboard.press("Tab");
  await expect(send(page)).toBeFocused();
});

test("leaving the email field with a bad address explains it", async ({
  page,
}) => {
  const email = field(page, "Email");
  await email.fill("maja@");
  await email.blur();

  const error = page.locator("#contact-email-error");
  await expect(error).toHaveText(
    "Enter an email address like name@example.com.",
  );
  await expect(error.locator("svg")).toBeVisible();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAttribute(
    "aria-describedby",
    /contact-email-error/,
  );

  // Fixing it clears the error as you type.
  await email.fill("maja@studio.se");
  await expect(error).toHaveCount(0);
  await expect(email).not.toHaveAttribute("aria-invalid");
});

test("tabbing through empty fields doesn't show errors", async ({ page }) => {
  await field(page, "Name").focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.locator("[id$='-error']")).toHaveCount(0);
});

test("an empty submit shows three errors, posts nothing and focuses the name", async ({
  page,
}) => {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });

  await send(page).click();

  await expect(page.locator("[id$='-error']")).toHaveCount(3);
  await expect(field(page, "Name")).toBeFocused();
  await page.waitForTimeout(300);
  expect(posts).toEqual([]);
});

test("a valid message shows the sent panel, focused; SEND ANOTHER starts over", async ({
  page,
}) => {
  await fill(page, valid);
  await backdateStart(page);
  await send(page).click();

  await expectDryRunSent(page);
  await expect(sentPanel(page)).toContainText("Thanks, Maja.");
  await expect(sentPanel(page)).toContainText(valid.email);
  await expect(sentPanel(page)).toBeFocused();
  await expect(form(page)).toHaveCount(0);

  await page.getByRole("link", { name: "Send another" }).click();
  await expect(form(page)).toBeVisible();
  await expect(field(page, "Name")).toHaveValue("");
  await expect(field(page, "Message")).toHaveValue("");
  await expect(field(page, "Name")).toBeFocused();
});

test("a filled honeypot still looks like success", async ({ page }) => {
  await fill(page, valid);
  await backdateStart(page);
  await page
    .locator('input[name="website"]')
    .evaluate((el: HTMLInputElement) => {
      el.value = "https://spam.example";
    });
  await send(page).click();
  await expectDryRunSent(page);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("an invalid submit shows the server's errors and keeps the text", async ({
    page,
  }) => {
    await fill(page, { ...valid, email: "maja@" });
    await send(page).click();

    await expect(page.locator("#contact-email-error")).toHaveText(
      "Enter an email address like name@example.com.",
    );
    await expect(field(page, "Email")).toHaveAttribute("aria-invalid", "true");
    await expect(field(page, "Name")).toHaveValue(valid.name);
    await expect(field(page, "Email")).toHaveValue("maja@");
    await expect(field(page, "Message")).toHaveValue(valid.message);
  });

  test("a valid submit shows the sent panel", async ({ page }) => {
    await fill(page, valid);
    await send(page).click();
    await expectDryRunSent(page);
  });
});

test("field borders are at least 3:1 against the page", async ({ page }) => {
  const page_bg = await page
    .locator("body")
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  for (const label of ["Name", "Email", "Message"]) {
    const border = await field(page, label).evaluate(
      (el) => getComputedStyle(el).borderTopColor,
    );
    const ratio = contrastRatio(hex(border), hex(page_bg));
    expect(ratio, `${label}: ${border} on ${page_bg}`).toBeGreaterThanOrEqual(
      3,
    );
  }
});

test("hovering and focusing the button look identical", async ({ page }) => {
  const styles = () =>
    send(page).evaluate((el) => {
      const arrow = el.querySelector("[aria-hidden]")!;
      return {
        background: getComputedStyle(el).backgroundColor,
        color: getComputedStyle(el).color,
        arrow: getComputedStyle(arrow).translate,
      };
    });

  const rest = await styles();
  await send(page).hover();
  await page.waitForTimeout(300);
  const hovered = await styles();
  expect(hovered).not.toEqual(rest);

  await page.mouse.move(0, 0);
  await field(page, "Message").focus();
  await page.keyboard.press("Tab");
  await page.waitForTimeout(300);
  expect(await styles()).toEqual(hovered);
});

test("axe passes with errors showing", async ({ page }) => {
  await send(page).click();
  await expect(page.locator("[id$='-error']")).toHaveCount(3);

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("axe passes on the sent panel", async ({ page }) => {
  await fill(page, valid);
  await backdateStart(page);
  await send(page).click();
  await expectDryRunSent(page);

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("the CV link under the form matches the one on About", async ({
  page,
}) => {
  const contactCv = page
    .locator("main:visible")
    .getByRole("link", { name: "download my CV" });
  await expect(contactCv).toHaveAttribute("download", "");
  const contactHref = await contactCv.getAttribute("href");

  await page.goto("/about");
  const aboutHref = await page
    .locator("main:visible")
    .getByRole("link", { name: /^Download CV/ })
    .getAttribute("href");
  expect(contactHref).toBe(aboutHref);
});
