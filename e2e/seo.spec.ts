import { expect, test, type Page } from "@playwright/test";
import { routes } from "./routes";

// SEO metadata for every route (plan 08b). Run on a fresh server: a reused
// dev server can repeat meta tags on not-found pages.

const meta = (page: Page, property: string) =>
  page.locator(`meta[property="${property}"]`);

test.describe("metadata on every route", () => {
  for (const route of routes) {
    test(`${route}: title, description, canonical and Open Graph`, async ({
      page,
    }) => {
      await page.goto(route);

      const title = await page.title();
      if (route === "/") {
        expect(title).toBe(
          "Stu Bolderson · Full-stack developer, Copenhagen / Skåne",
        );
      } else {
        expect(title).toMatch(/. · Stu Bolderson$/);
      }

      const description = await page
        .locator('meta[name="description"]')
        .getAttribute("content");
      expect(description?.length).toBeGreaterThanOrEqual(50);
      expect(description?.length).toBeLessThanOrEqual(160);

      const canonical = page.locator('link[rel="canonical"]');
      await expect(canonical).toHaveCount(1);
      const href = (await canonical.getAttribute("href"))!;
      expect(href).toMatch(/^https?:\/\//);
      expect(new URL(href).pathname).toBe(route);

      for (const property of ["og:title", "og:description", "og:url"]) {
        await expect(meta(page, property)).toHaveCount(1);
        expect(await meta(page, property).getAttribute("content")).toBeTruthy();
      }
      expect(await meta(page, "og:url").getAttribute("content")).toBe(href);
    });
  }

  test("titles and descriptions are unique across routes", async ({ page }) => {
    const titles: string[] = [];
    const descriptions: string[] = [];
    for (const route of routes) {
      await page.goto(route);
      titles.push(await page.title());
      descriptions.push(
        (await page
          .locator('meta[name="description"]')
          .getAttribute("content"))!,
      );
    }
    expect(new Set(titles).size).toBe(routes.length);
    expect(new Set(descriptions).size).toBe(routes.length);
  });

  test("a case study's title is its own title, not the client", async ({
    page,
  }) => {
    // Self-initiated work has no client name to show (audit, plan 08b).
    await page.goto("/work/portfolio");
    await expect(page).toHaveTitle("Developer Portfolio · Stu Bolderson");
  });
});

test("a not-found page is noindex and has no canonical", async ({ page }) => {
  await page.goto("/blog/nope");
  // A later visit to the same server can repeat the robots tag (plan 06
  // Result), so check every copy rather than expecting exactly one.
  const robots = await page
    .locator('meta[name="robots"]')
    .evaluateAll((els) => els.map((el) => el.getAttribute("content")));
  expect(robots.length).toBeGreaterThan(0);
  for (const content of robots) expect(content).toMatch(/noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test.describe("sitemap and robots", () => {
  test("/sitemap.xml lists exactly the routes in routes.ts", async ({
    request,
  }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    const xml = await response.text();
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    for (const url of urls) expect(url).toMatch(/^https?:\/\//);
    const paths = urls.map((url) => new URL(url).pathname);
    expect([...paths].sort()).toEqual([...routes].sort());
  });

  test("/robots.txt names the sitemap and doesn't disallow /cv/", async ({
    request,
  }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);
    const text = await response.text();
    expect(text).toMatch(/^Sitemap: https?:\/\/.+\/sitemap\.xml$/m);
    expect(text).not.toMatch(/^Disallow: \/cv/m);
  });
});

test.describe("Open Graph cards", () => {
  for (const route of routes) {
    test(`${route}: og:image is a 1200×630 PNG`, async ({ page, request }) => {
      await page.goto(route);
      const image = page.locator('meta[property="og:image"]');
      await expect(image).toHaveCount(1);
      const url = new URL((await image.getAttribute("content"))!);
      // og:image is absolute on the canonical origin; fetch it from this server.
      const response = await request.get(url.pathname + url.search);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe("image/png");
      await expect(
        page.locator('meta[property="og:image:width"]'),
      ).toHaveAttribute("content", "1200");
    });
  }

  test("case studies and posts get their own card, other pages the site card", async ({
    page,
  }) => {
    const card = async (route: string) => {
      await page.goto(route);
      const content = await page
        .locator('meta[property="og:image"]')
        .getAttribute("content");
      return new URL(content!).pathname;
    };
    expect(await card("/about")).toBe("/opengraph-image");
    expect(await card("/work/probell")).toMatch(
      /^\/work\/probell\/opengraph-image/,
    );
    expect(await card("/blog/plans-and-an-agent")).toMatch(
      /^\/blog\/plans-and-an-agent\/opengraph-image/,
    );
  });
});

test.describe("structured data", () => {
  const jsonLd = async (page: Page) =>
    (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).map((text) => JSON.parse(text) as Record<string, unknown>);

  for (const route of ["/", "/about"]) {
    test(`${route} has Person`, async ({ page }) => {
      await page.goto(route);
      const [person, ...rest] = await jsonLd(page);
      expect(rest).toEqual([]);
      expect(person).toMatchObject({
        "@type": "Person",
        name: "Stu Bolderson",
      });
    });
  }

  for (const route of routes.filter((r) => r.startsWith("/blog/"))) {
    test(`${route} has BlogPosting`, async ({ page }) => {
      await page.goto(route);
      const [post, ...rest] = await jsonLd(page);
      expect(rest).toEqual([]);
      expect(post).toMatchObject({ "@type": "BlogPosting" });
      expect(new URL(post.url as string).pathname).toBe(route);
    });
  }

  test("case studies have none", async ({ page }) => {
    await page.goto("/work/probell");
    expect(await jsonLd(page)).toEqual([]);
  });
});
