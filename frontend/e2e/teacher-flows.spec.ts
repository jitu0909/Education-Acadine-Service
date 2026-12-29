import { expect, test } from "@playwright/test";
import {
  DEMO,
  expectNoFatalConsoleErrors,
  expectPageHeading,
  loginAs,
  selectLabeledOption,
} from "./helpers";

test.describe("Teacher portal flows", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop primary");
    await loginAs(page, DEMO.teacher, /\/app$/);
  });

  test("dashboard shows teacher stats and nav", async ({ page }) => {
    const assertConsole = await expectNoFatalConsoleErrors(page);
    await expectPageHeading(page, /Teacher Dashboard/i);
    await expect(page.getByText(/My Batches|My Students|Present Today/i).first()).toBeVisible();
    const sidebar = page.locator("aside");
    await expect(sidebar.getByRole("link", { name: "My Students", exact: true })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Attendance", exact: true })).toBeVisible();
    // Teachers get "My Students", not the admin "Students" CRUD link.
    await expect(sidebar.getByRole("link", { name: "Students", exact: true })).toHaveCount(0);
    assertConsole();
  });

  test("my-students lists linked batch students", async ({ page }) => {
    await page.goto("/app/my-students");
    await expectPageHeading(page, /My Students/i);
    await expect(page.getByText(/E2E Student|No students in your batches/i).first()).toBeVisible({
      timeout: 20_000,
    });
    // Filter by batch when options exist
    const batchTrigger = page.getByLabel(/Filter by batch/i);
    if (await batchTrigger.isVisible()) {
      await batchTrigger.click();
      const option = page.getByRole("option").first();
      if (await option.count()) {
        await option.click();
      } else {
        await page.keyboard.press("Escape");
      }
    }
  });

  test("attendance mark all present and save", async ({ page }) => {
    await page.goto("/app/attendance");
    await expectPageHeading(page, /^Attendance$/);

    await selectLabeledOption(page, /^Course$/i, /JEE|Science|Physics|Chemistry|./i);
    // After course, pick first available batch option
    await page.getByLabel(/^Batch$/i).click();
    const batchOpt = page.getByRole("option").first();
    await expect(batchOpt).toBeVisible({ timeout: 10_000 });
    await batchOpt.click();

    await page.getByLabel(/^Subject$/i).click();
    const subjectOpt = page.getByRole("option").first();
    await expect(subjectOpt).toBeVisible({ timeout: 10_000 });
    await subjectOpt.click();

    // Wait for student rows or empty state
    await expect(
      page.getByRole("button", { name: /Mark All Present/i }).or(page.getByText(/No students in this batch/i))
    ).toBeVisible({ timeout: 20_000 });

    if (await page.getByRole("button", { name: /Mark All Present/i }).isVisible()) {
      await page.getByRole("button", { name: /Mark All Present/i }).click();
      await page.getByRole("button", { name: /Save Attendance/i }).click();
      await expect(page.getByText(/Attendance saved|saved/i).first()).toBeVisible({ timeout: 20_000 });
    }
  });

  test("notices page loads and create modal works", async ({ page }) => {
    await page.goto("/app/notices");
    await expectPageHeading(page, /^Notices$/);
    const createBtn = page.getByRole("button", { name: /create notice/i });
    await expect(createBtn).toBeVisible();
    await createBtn.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const stamp = Date.now().toString().slice(-6);
    const title = `E2E Teacher Notice ${stamp}`;
    await dialog.getByLabel(/^title$/i).fill(title);
    const body = dialog.locator("textarea").first();
    if (await body.count()) {
      await body.fill("Teacher portal notice from Playwright.");
    }
    const publish = dialog.getByRole("checkbox", { name: /publish immediately/i });
    if (await publish.count()) {
      if (!(await publish.isChecked())) await publish.check();
    }
    await dialog.getByRole("button", { name: /save/i }).click();
    await expect(dialog).toHaveCount(0, { timeout: 20_000 });
    await expect(page.getByText(title).first()).toBeVisible({ timeout: 20_000 });
  });

  test("assignments create when available", async ({ page }) => {
    await page.goto("/app/assignments");
    await expectPageHeading(page, /Assignments/i);
    const createBtn = page.getByRole("button", { name: /new assignment/i });
    await expect(createBtn).toBeVisible();
    await createBtn.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const stamp = Date.now().toString().slice(-6);
    const title = `E2E HW ${stamp}`;
    await dialog.getByLabel(/batch/i).click();
    await page.getByRole("option").first().click();
    await dialog.getByLabel(/title/i).fill(title);
    const desc = dialog.locator("textarea").first();
    if (await desc.count()) {
      await desc.fill("Playwright homework body");
    }
    await dialog.getByRole("button", { name: /^create$/i }).click();
    await expect(dialog).toHaveCount(0, { timeout: 25_000 });
    await expect(page.getByText(title).first()).toBeVisible({ timeout: 20_000 });
  });

  test("tests and materials pages load", async ({ page }) => {
    await page.goto("/app/tests");
    await expectPageHeading(page, /Tests|Exams|Results/i);

    await page.goto("/app/materials");
    await expectPageHeading(page, /Materials|Study/i);
  });

  test("batches page loads for teacher", async ({ page }) => {
    await page.goto("/app/batches");
    await expectPageHeading(page, /Batches|My Batches/i);
    await expect(page.getByText(/7Pm Batch|No batches|batch/i).first()).toBeVisible({ timeout: 15_000 });
  });

  test("header shows identity and sign out", async ({ page }) => {
    await expect(page.getByRole("button", { name: /Sign out/i })).toBeVisible();
    await expect(page.getByText(/HD Vision|E2E Teacher|Teacher/i).first()).toBeVisible();
  });
});

test.describe("Teacher mobile smoke", () => {
  test("mobile bottom nav and dashboard", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-mobile", "mobile only");
    await loginAs(page, DEMO.teacher, /\/app$/);
    await expectPageHeading(page, /Teacher Dashboard/i);
    const bottomNav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(bottomNav).toBeVisible();
    await expect(bottomNav.getByRole("link", { name: /Home|Attendance|Tests/i }).first()).toBeVisible();
    await page.goto("/app/attendance");
    await expectPageHeading(page, /Attendance/i);
  });
});
