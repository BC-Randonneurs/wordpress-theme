import { test, expect } from "@playwright/test";

test.describe("Theme stylesheet", () => {
  test("bcr-wp-styles.css is enqueued with a version param", async ({ page }) => {
    await page.goto("/");

    const link = page.locator('link#bcr-wp-styles-css');
    await expect(link).toHaveCount(1);
    const href = await link.getAttribute("href");

    expect(href).toMatch(/bcr-wp-styles\.css\?ver=/);
  });

  test("global theme styles are present with theme color variables", async ({ page }) => {
    await page.goto("/");

    const globalStyles = page.locator('style#global-styles-inline-css');
    await expect(globalStyles).toHaveCount(1);

    const content = await globalStyles.textContent();
    expect(content).toContain("--wp--preset--color--deepblue");
    expect(content).toContain("--wp--preset--color--midblue");
  });
});

test.describe("Theme colors", () => {
  test("CSS custom properties for theme palette are set", async ({ page }) => {
    await page.goto("/");

    // CSS custom property values aren't exposed via toHaveCSS, so evaluate is needed
    const colors = await page.evaluate(() => {
      const style = getComputedStyle(document.body);
      return {
        deepblue: style.getPropertyValue("--wp--preset--color--deepblue").trim(),
        midblue: style.getPropertyValue("--wp--preset--color--midblue").trim(),
        lightblue: style.getPropertyValue("--wp--preset--color--lightblue").trim(),
      };
    });

    expect(colors.deepblue).toBe("#17479D");
    expect(colors.midblue).toBe("#4372D0");
    expect(colors.lightblue).toBe("#E1EDF9");
  });
});

test.describe("Typography", () => {
  test("Outfit font is loaded via @font-face", async ({ page }) => {
    await page.goto("/");

    // Inspecting @font-face rules requires walking stylesheet objects
    const hasOutfit = await page.evaluate(() => {
      for (const sheet of document.styleSheets) {
        try {
          for (const rule of sheet.cssRules) {
            if (
              rule instanceof CSSFontFaceRule &&
              rule.style.fontFamily.includes("Outfit")
            ) {
              return true;
            }
          }
        } catch {
          // cross-origin sheets will throw
        }
      }
      return false;
    });

    expect(hasOutfit).toBe(true);
  });

  test("Public Sans font is loaded via @font-face", async ({ page }) => {
    await page.goto("/");

    const hasPublicSans = await page.evaluate(() => {
      for (const sheet of document.styleSheets) {
        try {
          for (const rule of sheet.cssRules) {
            if (
              rule instanceof CSSFontFaceRule &&
              rule.style.fontFamily.includes("Public Sans")
            ) {
              return true;
            }
          }
        } catch {
          // cross-origin sheets will throw
        }
      }
      return false;
    });

    expect(hasPublicSans).toBe(true);
  });

  test("headings use Outfit font family", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("h1, h2").first()).toHaveCSS(
      "font-family",
      /Outfit/i
    );
  });

  test("body text uses Public Sans font family", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("body")).toHaveCSS(
      "font-family",
      /Public Sans/i
    );
  });
});

test.describe("Footer", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/about/");
  });

  test("footer has deep blue background", async ({ page }) => {
    // #17479D -> rgb(23, 71, 157)
    await expect(
      page.locator("footer .has-deepblue-background-color").first()
    ).toHaveCSS("background-color", "rgb(23, 71, 157)");
  });

  test("footer contains contact email", async ({ page }) => {
    const footer = page.locator("footer");

    await expect(footer.getByText("info@randonneurs.bc.ca")).toBeVisible();
  });

  test("footer contains social links", async ({ page }) => {
    const footer = page.locator("footer");

    await expect(footer.getByText("Facebook")).toBeVisible();
    await expect(footer.getByText("Strava")).toBeVisible();
    await expect(footer.getByText("Ride with GPS")).toBeVisible();
  });

  test("footer contains designer credit", async ({ page }) => {
    const footer = page.locator("footer");

    await expect(footer.getByText("Erika Rathje")).toBeVisible();
  });

  test("footer SVG graphic is present", async ({ page }) => {
    // Lazy-loaded images use data-src; the src contains a placeholder
    const footerImg = page.locator(
      'img[src*="footer-graphic"], img[data-src*="footer-graphic"]'
    );

    await expect(footerImg).toBeVisible();
  });
});

test.describe("Layout", () => {
  test("site uses full-height grid layout", async ({ page }) => {
    await page.goto("/");

    const siteBlocks = page.locator(".wp-site-blocks");
    await expect(siteBlocks).toHaveCSS("display", "grid");

    // toHaveCSS resolves 100vh to pixels, so compare against viewport height
    const viewportHeight = page.viewportSize()!.height;
    const minHeight = await siteBlocks.evaluate(
      (el) => parseFloat(getComputedStyle(el).minHeight)
    );
    expect(minHeight).toBeGreaterThanOrEqual(viewportHeight);
  });

  test("footer is pushed to bottom via grid row", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("footer").first()).toHaveCSS(
      "grid-row-start",
      "3"
    );
  });
});

test.describe("Table styling", () => {
  test("table headers have blue background", async ({ page }) => {
    await page.goto("/category/news/");

    const firstPostLink = page
      .locator(".news-index-grid-items")
      .first()
      .getByRole("link")
      .first();
    const href = await firstPostLink.getAttribute("href");
    await page.goto(href!);

    const thead = page.locator(".wp-block-table thead").first();
    if ((await thead.count()) > 0) {
      // #4372D0 -> rgb(67, 114, 208)
      await expect(thead).toHaveCSS("background-color", "rgb(67, 114, 208)");
    }
  });
});

test.describe("Gallery captions", () => {
  test("gallery captions use solid blue background instead of blur", async ({
    page,
  }) => {
    await page.goto("/category/news/");

    const galleryCaption = page
      .locator(
        ".wp-block-gallery.has-nested-images figure.wp-block-image figcaption"
      )
      .first();

    if ((await galleryCaption.count()) > 0) {
      // #17479D -> rgb(23, 71, 157)
      await expect(galleryCaption).toHaveCSS(
        "background-color",
        "rgb(23, 71, 157)"
      );
    }
  });
});
