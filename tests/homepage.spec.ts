import { test, expect } from "@playwright/test";

test.describe("Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has the home body class", async ({ page }) => {
    await expect(page.locator("body")).toHaveClass(/\bhome\b/);
  });

  test("header contains site logo", async ({ page }) => {
    const header = page.getByRole("banner");

    await expect(header.getByRole("img").first()).toBeVisible();
  });

  test("header contains site title", async ({ page }) => {
    const header = page.getByRole("banner");
    const title = header.getByRole("heading", { level: 1 });

    await expect(title).toBeVisible();
    await expect(title).toContainText("BC Randonneurs");
  });

  test("header contains site tagline", async ({ page }) => {
    const header = page.getByRole("banner");

    await expect(header.locator(".wp-block-site-tagline")).toBeVisible();
  });

  test("no gap between header and content", async ({ page }) => {
    const main = page.getByRole("main");

    await expect(main).toHaveCSS("margin-block-start", "0px");
  });

  test("events section is present", async ({ page }) => {
    await expect(
      page.locator(".ics-calendar, .events, .wp-block-group.events").first()
    ).toBeVisible();
  });

  test("announcements section is present", async ({ page }) => {
    await expect(
      page.locator(".announcements-list, .announcements").first()
    ).toBeVisible();
  });

  test("announcements list uses disc markers", async ({ page }) => {
    const list = page
      .locator(".announcements-list ul, .announcements ul")
      .first();

    await expect(list).toHaveCSS("list-style-type", "disc");
  });

  test("footer has light blue background on homepage", async ({ page }) => {
    // --wp--preset--color--lightblue is #E1EDF9 -> rgb(225, 237, 249)
    await expect(page.locator("footer")).toHaveCSS(
      "background-color",
      "rgb(225, 237, 249)"
    );
  });
});
