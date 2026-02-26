import { test, expect } from "@playwright/test";

test.describe("Navigation - desktop", () => {
  test("desktop nav is visible at 726px width", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 726, height: 800 },
    });
    const page = await context.newPage();
    await page.goto("/");

    await expect(page.getByRole("navigation").first()).toBeVisible();

    await context.close();
  });

  test("mobile hamburger appears at 724px width", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 724, height: 800 },
    });
    const page = await context.newPage();
    await page.goto("/");

    const hamburger = page
      .getByRole("button", { name: /menu/i })
      .first();

    await expect(hamburger).toBeVisible();

    await context.close();
  });

  test("mobile-menu is hidden at desktop widths", async ({ page }) => {
    await page.goto("/");

    // .mobile-menu is a theme-specific shortcut nav hidden above 725px
    await expect(page.locator(".mobile-menu").first()).toBeHidden();
  });

  test("current menu item link is bold", async ({ page }) => {
    await page.goto("/");

    const currentItem = page.locator("nav li.current-menu-item > a").first();
    if ((await currentItem.count()) > 0) {
      await expect(currentItem).toHaveCSS("font-weight", /^[789]00$/);
    }
  });
});

test.describe("Navigation - mobile menu overlay", () => {
  test("can open the mobile menu", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto("/");

    const hamburger = page.getByRole("button", { name: /menu/i }).first();
    await hamburger.click();

    const overlay = page.locator(
      ".wp-block-navigation__responsive-container.is-menu-open"
    );
    await expect(overlay).toBeVisible();

    // hide scrollbars for screenshots
    await page.addStyleTag({ content: "* { scrollbar-width: none !important; } ::-webkit-scrollbar { display: none !important; }" });

    await expect(overlay).toHaveScreenshot("mobile-menu-open.png");

    const submenuToggles = overlay.locator('button[aria-label*="submenu"]');
    const toggleCount = await submenuToggles.count();
    for (let i = 0; i < toggleCount; i++) {
      await submenuToggles.nth(i).scrollIntoViewIfNeeded();
      await submenuToggles.nth(i).evaluate((btn: HTMLButtonElement) =>
        btn.click()
      );
    }
    await page.waitForTimeout(500);

    const fullHeight = await overlay.evaluate(
      (el) => el.scrollHeight
    );
    await page.setViewportSize({ width: 390, height: fullHeight });

    await expect(overlay).toHaveScreenshot("mobile-menu-open-full.png");

    await context.close();
  });

  test("submenus are collapsed by default", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto("/");

    const hamburger = page.getByRole("button", { name: /menu/i }).first();
    await hamburger.click();

    const overlay = page.locator(
      ".wp-block-navigation__responsive-container.is-menu-open"
    );
    await expect(overlay).toBeVisible();

    const submenus = overlay.locator(
      ".has-child .wp-block-navigation__submenu-container"
    );
    const count = await submenus.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      await expect(submenus.nth(i)).toBeHidden();
    }

    await context.close();
  });
});

test.describe("Navigation - mobile", () => {
  test("mobile-menu is visible below 725px", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 600, height: 800 },
    });
    const page = await context.newPage();
    await page.goto("/");

    await expect(page.locator(".mobile-menu").first()).toBeVisible();

    await context.close();
  });

  test("4th mobile-menu item is hidden at 435px", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 435, height: 800 },
    });
    const page = await context.newPage();
    await page.goto("/");

    const fourthItem = page.locator(".mobile-menu li:nth-child(4)").first();
    if ((await fourthItem.count()) > 0) {
      await expect(fourthItem).toBeHidden();
    }

    await context.close();
  });

  test("4th mobile-menu item is visible at 500px", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 500, height: 800 },
    });
    const page = await context.newPage();
    await page.goto("/");

    const fourthItem = page.locator(".mobile-menu li:nth-child(4)").first();
    if ((await fourthItem.count()) > 0) {
      await expect(fourthItem).toBeVisible();
    }

    await context.close();
  });
});
