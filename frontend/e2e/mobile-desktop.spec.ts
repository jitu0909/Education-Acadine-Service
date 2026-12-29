import { expect, test } from "@playwright/test";
import { DEMO, loginAs } from "./helpers";

test.describe("Viewport shells", () => {
  test("desktop shows sidebar after admin login", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    const sidebar = page.locator("aside").filter({ has: page.getByRole("link", { name: "Students" }) });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Students" })).toBeVisible();
  });

  test("mobile shows bottom nav after admin login", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-mobile", "mobile only");
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    const bottomNav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(bottomNav).toBeVisible();
    await expect(bottomNav.getByRole("link", { name: "Home" })).toBeVisible();
    await expect(bottomNav.getByRole("link", { name: "Students" })).toBeVisible();
  });
});
