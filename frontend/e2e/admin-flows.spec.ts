import { expect, test } from "@playwright/test";
import { DEMO, expectNoFatalConsoleErrors, loginAs } from "./helpers";

async function expectPageHeading(page: import("@playwright/test").Page, text: string | RegExp) {
  await expect(page.getByText("Loading your portal…")).toHaveCount(0);
  // Sticky header h1 is always shown; PageHeader h2 is desktop-only.
  await expect(page.getByRole("heading", { name: text }).filter({ visible: true }).first()).toBeVisible();
}

test.describe("Institute admin flows", () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
  });

  test("students page loads and opens add modal", async ({ page }) => {
    const assertNoFatal = await expectNoFatalConsoleErrors(page);
    await page.goto("/app/students");
    await expectPageHeading(page, /^Students$/);
    const addBtn = page.getByRole("button", { name: /add student/i });
    await expect(addBtn).toBeVisible();
    await addBtn.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    const teachersLink = page.locator(
      "aside a[href='/app/teachers']:visible, nav[aria-label='Mobile navigation'] a[href='/app/teachers']"
    );
    if (await teachersLink.count()) {
      await teachersLink.first().click();
      await expect(page).toHaveURL(/\/app\/teachers/);
    }
    assertNoFatal();
  });

  test("teachers page loads", async ({ page }) => {
    await page.goto("/app/teachers");
    await expectPageHeading(page, /Teachers/i);
  });

  test("courses page loads", async ({ page }) => {
    await page.goto("/app/courses");
    await expectPageHeading(page, /Courses|Subjects/i);
  });

  test("batches page loads and opens add modal", async ({ page }) => {
    await page.goto("/app/batches");
    await expectPageHeading(page, /Batches/i);
    const addBtn = page.getByRole("button", { name: /add batch|create batch/i });
    await expect(addBtn).toBeVisible();
    await addBtn.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("attendance page loads", async ({ page }) => {
    await page.goto("/app/attendance");
    await expectPageHeading(page, /Attendance/i);
  });

  test("fees page loads", async ({ page }) => {
    await page.goto("/app/fees");
    await expectPageHeading(page, /Fees|Payments/i);
  });

  test("tests page loads", async ({ page }) => {
    await page.goto("/app/tests");
    await expectPageHeading(page, /Tests|Exams|Results/i);
  });

  test("materials page loads", async ({ page }) => {
    await page.goto("/app/materials");
    await expectPageHeading(page, /Materials|Study/i);
  });

  test("notices page loads", async ({ page }) => {
    await page.goto("/app/notices");
    await expectPageHeading(page, /Notices/i);
  });

  test("assignments page loads", async ({ page }) => {
    await page.goto("/app/assignments");
    await expectPageHeading(page, /Assignments/i);
  });

  test("settings page loads", async ({ page }) => {
    await page.goto("/app/settings");
    await expectPageHeading(page, /Settings|Institute|Profile/i);
  });
});
