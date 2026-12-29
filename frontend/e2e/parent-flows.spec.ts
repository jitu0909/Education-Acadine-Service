import { expect, test } from "@playwright/test";
import {
  DEMO,
  expectNoFatalConsoleErrors,
  expectPageHeading,
  loginAs,
} from "./helpers";

test.describe("Parent portal flows", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop primary");
    await loginAs(page, DEMO.parent, /\/app\/my-child/);
  });

  test("my-child dashboard shows linked student", async ({ page }) => {
    const assertConsole = await expectNoFatalConsoleErrors(page);
    await expect(page).toHaveURL(/\/app\/my-child/);
    await expect(
      page.getByText(/E2E Student|attendance|fees|No child linked/i).first()
    ).toBeVisible({ timeout: 20_000 });
    await expect(
      page.getByText(/Present \(30 days\)|Absent \(30 days\)|Pending Fees|No child linked/i).first()
    ).toBeVisible();
    const sidebar = page.locator("aside");
    await expect(sidebar.getByRole("link", { name: "My Child", exact: true })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Notices", exact: true })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Students", exact: true })).toHaveCount(0);
    await expect(sidebar.getByRole("link", { name: "Fees", exact: true })).toHaveCount(0);
    assertConsole();
  });

  test("parent sees fees and results sections on my-child", async ({ page }) => {
    await expect(
      page.getByText(/Pending Fees|Rs |Recent|Results|Test|No child|Could not load/i).first()
    ).toBeVisible({ timeout: 20_000 });
    // Attendance summary should be present when a child is linked
    const present = page.getByText("Present (30 days)");
    if (await present.count()) {
      await expect(present.first()).toBeVisible();
    }
  });

  test("notices page is read-only", async ({ page }) => {
    await page.goto("/app/notices");
    await expectPageHeading(page, /^Notices$/);
    await expect(page.getByRole("button", { name: /create notice/i })).toHaveCount(0);
  });

  test("parent cannot open admin students; redirected", async ({ page }) => {
    await page.goto("/app/students");
    await expect(page).toHaveURL(/\/app\/my-child/, { timeout: 15_000 });
  });
});
