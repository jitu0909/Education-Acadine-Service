import { expect, test } from "@playwright/test";
import {
  DEMO,
  expectNoFatalConsoleErrors,
  expectPageHeading,
  loginAs,
} from "./helpers";

test.describe("Student portal flows", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop primary");
    await loginAs(page, DEMO.student, /\/app$/);
  });

  test("dashboard shows student stats", async ({ page }) => {
    const assertConsole = await expectNoFatalConsoleErrors(page);
    await expect(
      page.getByRole("heading", { name: /My Dashboard|Dashboard/i }).filter({ visible: true })
    ).toBeVisible();
    await expect(
      page.getByText("Present (30 days)").or(page.getByText("Absent (30 days)")).filter({ visible: true }).first()
    ).toBeVisible();
    const sidebar = page.locator("aside");
    await expect(sidebar.getByRole("link", { name: "My Batch", exact: true })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "My Fees", exact: true })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Students", exact: true })).toHaveCount(0);
    assertConsole();
  });

  test("my-batch page loads", async ({ page }) => {
    await page.goto("/app/my-batch");
    await expectPageHeading(page, /My Batch|Batch/i);
    await expect(
      page.getByText(/7Pm Batch|JEE|No batch|batch|course/i).first()
    ).toBeVisible({ timeout: 15_000 });
  });

  test("attendance view is read-only for student", async ({ page }) => {
    await page.goto("/app/attendance");
    await expectPageHeading(page, /My Attendance|Attendance/i);
    await expect(page.getByRole("button", { name: /Save Attendance|Mark All Present/i })).toHaveCount(0);
    await expect(
      page.getByText(/Present|Absent|No attendance|Loading/i).first()
    ).toBeVisible({ timeout: 15_000 });
  });

  test("notices list loads", async ({ page }) => {
    await page.goto("/app/notices");
    await expectPageHeading(page, /^Notices$/);
    await expect(page.getByRole("button", { name: /create notice/i })).toHaveCount(0);
  });

  test("assignments page and submit when available", async ({ page }) => {
    await page.goto("/app/assignments");
    await expectPageHeading(page, /Assignments/i);
    const submitBtn = page.getByRole("button", { name: /submit/i }).first();
    if (await submitBtn.count()) {
      await submitBtn.click();
      const dialog = page.getByRole("dialog");
      if (await dialog.isVisible().catch(() => false)) {
        const content = dialog.locator("textarea").first();
        if (await content.count()) {
          await content.fill("E2E student submission");
        }
        const save = dialog.getByRole("button", { name: /submit|save/i });
        if (await save.count()) {
          await save.click();
          await expect(dialog).toHaveCount(0, { timeout: 20_000 });
        } else {
          await page.keyboard.press("Escape");
        }
      }
    }
  });

  test("results, fees, materials load", async ({ page }) => {
    await page.goto("/app/results");
    await expectPageHeading(page, /Results|My Results/i);

    await page.goto("/app/fees");
    await expectPageHeading(page, /Fees|My Fees|Payments/i);
    await expect(page.getByRole("button", { name: /assign fee|add fee|create/i })).toHaveCount(0);

    await page.goto("/app/materials");
    await expectPageHeading(page, /Materials|Study/i);
  });
});

test.describe("Student mobile smoke", () => {
  test("mobile bottom nav and fees", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-mobile", "mobile only");
    await loginAs(page, DEMO.student, /\/app$/);
    const bottomNav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(bottomNav).toBeVisible();
    await page.goto("/app/fees");
    await expectPageHeading(page, /Fees|My Fees/i);
  });
});
