import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_22_AA_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

const PUBLIC_ROUTES = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "Search", path: "/search" },
  { name: "Compare", path: "/compare" },
  { name: "Login", path: "/login" },
  { name: "Forgot Password", path: "/forgot-password" },
  { name: "Reset Password", path: "/reset-password" },
  { name: "Resources", path: "/resources" },
  { name: "Saved Colleges", path: "/saved" },
  { name: "My Reviews", path: "/my-reviews" },
  { name: "Thank You", path: "/thank-you" },
  { name: "Accessibility Statement", path: "/accessibility" },
  { name: "Privacy Policy", path: "/privacy" },
  { name: "Terms of Use", path: "/terms" },
  { name: "Not Found (404)", path: "/this-page-does-not-exist" },
];

test.describe("WCAG 2.2 AA full-browser accessibility scans", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`${route.name} (${route.path}) has no axe violations (including color contrast)`, async ({
      page,
    }) => {
      // Dismiss any first-visit welcome popup so we scan the main page content cleanly
      await page.addInitScript(() => {
        window.localStorage.setItem("hasSeenDataCollectionNotice", "true");
      });

      await page.goto(route.path, { waitUntil: "networkidle" });

      const results = await new AxeBuilder({ page })
        .withTags(WCAG_22_AA_TAGS)
        .analyze();

      expect(
        results.violations,
        results.violations
          .map(
            (v) =>
              `${v.id} (${v.impact}): ${v.help} -> ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
          )
          .join("\n"),
      ).toEqual([]);
    });
  }
});

test.describe("Keyboard and landmark smoke tests", () => {
  test("core landmarks exist and keyboard focus moves through header links", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("hasSeenDataCollectionNotice", "true");
    });

    await page.goto("/accessibility", { waitUntil: "networkidle" });

    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);

    await page.keyboard.press("Tab");
    const firstFocusedTag = await page.evaluate(
      () => document.activeElement?.tagName,
    );
    expect(["A", "BUTTON"]).toContain(firstFocusedTag);
  });

  test("mobile navigation drawer opens via keyboard and closes on Escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      window.localStorage.setItem("hasSeenDataCollectionNotice", "true");
    });

    await page.goto("/accessibility", { waitUntil: "networkidle" });

    const menuButton = page.getByRole("button", {
      name: "Open navigation menu",
    });
    await menuButton.focus();
    await page.keyboard.press("Enter");

    const closeButton = page.getByRole("button", {
      name: "Close navigation menu",
    });
    await expect(closeButton).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(closeButton).toBeHidden();
  });
});
