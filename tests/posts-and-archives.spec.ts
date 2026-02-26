import { test, expect, type Page } from "@playwright/test";

async function firstNewsPostHref(page: Page): Promise<string> {
  await page.goto("/category/news/");
  const link = page
    .locator(".news-index-grid-items")
    .first()
    .getByRole("link")
    .first();
  const href = await link.getAttribute("href");
  expect(href).toBeTruthy();
  return href!;
}

test.describe("News archive", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/category/news/");
  });

  test("page loads with news heading", async ({ page }) => {
    await expect(
      page.getByRole("heading", { level: 1 })
    ).toContainText("News");
  });

  test("post grid displays multiple items", async ({ page }) => {
    const gridItems = page.locator(".news-index-grid-items");

    await expect(gridItems.first()).toBeVisible();
    await expect(gridItems).not.toHaveCount(0);
    await expect(gridItems).not.toHaveCount(1);
  });

  test("posts display author text with 'By' prefix", async ({ page }) => {
    const author = page.locator(".news-author").first();

    await expect(author).toBeVisible();
    await expect(author).toContainText(/By\s+\S/);
  });

  test("ride story CTA is present", async ({ page }) => {
    const cta = page.locator(".ride-cta");

    await expect(cta).toBeVisible();
    await expect(cta).toContainText("Have a ride story");
  });

  test("archives dropdown is present and custom-styled", async ({ page }) => {
    const dropdown = page.locator(".wp-block-archives-dropdown select");

    await expect(dropdown).toBeVisible();
    await expect(dropdown).toHaveCSS("appearance", "none");
  });
});

test.describe("Single post", () => {
  test("body has category-specific class", async ({ page }) => {
    const href = await firstNewsPostHref(page);

    await page.goto(href);

    await expect(page.locator("body")).toHaveClass(/\bcategory-/);
  });

  test("placeholder image is hidden on single posts", async ({ page }) => {
    const href = await firstNewsPostHref(page);
    await page.goto(href);

    const placeholder = page.locator(".wp-post-image.placeholder");
    if ((await placeholder.count()) > 0) {
      await expect(placeholder.first()).toBeHidden();
    }
  });

  test("post author and date line is displayed", async ({ page }) => {
    const href = await firstNewsPostHref(page);
    await page.goto(href);

    const authorDate = page.locator(".post-author-date");
    await expect(authorDate).toBeVisible();
    await expect(authorDate).toContainText(/By\s+.+/);
    await expect(authorDate).toContainText("Posted");
  });

  test("ride story CTA is present on single post", async ({ page }) => {
    const href = await firstNewsPostHref(page);
    await page.goto(href);

    const cta = page.locator(".ride-cta");

    await expect(cta).toBeVisible();
    await expect(cta).toContainText("Have a ride story");
  });
});

test.describe("Meeting minutes category", () => {
  test("meeting minutes page loads", async ({ page }) => {
    await page.goto("/category/meeting-minutes/");

    await expect(page.locator("body")).toHaveClass(/\bcategory\b/);
  });

  test("meeting minutes list uses inline headings", async ({ page }) => {
    await page.goto("/category/meeting-minutes/");

    const heading = page
      .locator("ul.meeting-minutes-list h6")
      .first();
    if ((await heading.count()) > 0) {
      await expect(heading).toHaveCSS("display", "inline");
    }
  });

  test("ride CTA is hidden on meeting minutes", async ({ page }) => {
    await page.goto("/category/meeting-minutes/");

    const firstLink = page.locator(".meeting-minutes-list a").first();
    if ((await firstLink.count()) === 0) return;

    const href = await firstLink.getAttribute("href");
    await page.goto(href!);

    const isMeetingMinutes = await page
      .locator("body")
      .evaluate((el) => el.classList.contains("category-meeting-minutes"));
    if (!isMeetingMinutes) return;

    const cta = page.locator(".ride-cta");
    if ((await cta.count()) > 0) {
      await expect(cta).toBeHidden();
    }
  });
});

test.describe("Date archive", () => {
  test("date archive page loads and displays posts", async ({ page }) => {
    await page.goto("/2025/");

    await expect(page.locator("body")).toHaveClass(/\bdate\b/);
    await expect(page.locator(".wp-block-post-title").first()).toBeVisible();
  });
});
