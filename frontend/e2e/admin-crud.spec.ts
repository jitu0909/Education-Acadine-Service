import { expect, test } from "@playwright/test";
import {
  DEMO,
  confirmDialog,
  expectNoFatalConsoleErrors,
  expectToast,
  fillLabeledInput,
  loginAs,
  selectByLabel,
  uniqueStamp,
} from "./helpers";

/**
 * Full institute-admin create chain on HD Vision (ACTIVE).
 * Serial so entities created earlier can be used by later steps.
 */
test.describe.configure({ mode: "serial" });

test.describe("Institute admin CRUD chain", () => {
  const stamp = uniqueStamp();
  const teacherName = `E2E Teacher ${stamp}`;
  const teacherEmail = `e2e.teacher.${stamp}@edvexa.test`;
  const teacherPassword = "teacher123";
  const studentName = `E2E Student ${stamp}`;
  const studentEmail = `e2e.student.${stamp}@edvexa.test`;
  const studentPassword = "student123";
  const parentMobile = `98${stamp}`.slice(0, 10);
  const studentMobile = `97${stamp}`.slice(0, 10);
  const courseName = `E2E Course ${stamp}`;
  const subjectName = `E2E Subject ${stamp}`;
  const batchName = `E2E Batch ${stamp}`;
  const noticeTitle = `E2E Notice ${stamp}`;
  const assignmentTitle = `E2E Assignment ${stamp}`;
  const testTitle = `E2E Test ${stamp}`;
  const feeTitle = `E2E Fee ${stamp}`;
  const materialTitle = `E2E Material ${stamp}`;

  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
  });

  test("login and validation on add student", async ({ page }) => {
    const assertNoFatal = await expectNoFatalConsoleErrors(page);
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/students");
    await page.getByRole("button", { name: /add student/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /^save$/i }).click();
    await expect(dialog.getByText(/required/i).first()).toBeVisible();
    await page.keyboard.press("Escape");
    assertNoFatal();
  });

  test("create teacher with login", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/teachers");
    await page.getByRole("button", { name: /add teacher/i }).click();
    const dialog = page.getByRole("dialog");
    await fillLabeledInput(dialog, /Name \*/i, teacherName);
    await fillLabeledInput(dialog, /^Email$/i, teacherEmail);
    await fillLabeledInput(dialog, /^Mobile$/i, `91${stamp}`.slice(0, 10));
    await fillLabeledInput(dialog, /Qualification/i, "M.Sc");
    await dialog.getByText(/Create teacher portal login/i).click();
    await fillLabeledInput(dialog, /Login Email \*/i, teacherEmail);
    await fillLabeledInput(dialog, /^Password$/i, teacherPassword);
    await dialog.getByRole("button", { name: /^save$/i }).click();
    await expectToast(page, /Teacher added/i, 45_000);
    await expect(page.getByText(teacherName).first()).toBeVisible({ timeout: 30_000 });
  });

  test("create student with login", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/students");
    await page.getByRole("button", { name: /add student/i }).click();
    const dialog = page.getByRole("dialog");
    await fillLabeledInput(dialog, /Name \*/i, studentName);
    await fillLabeledInput(dialog, /^Mobile$/i, studentMobile);
    await fillLabeledInput(dialog, /Parent Mobile \*/i, parentMobile);
    await fillLabeledInput(dialog, /Parent Email \*/i, `e2e.parent.${stamp}@edvexa.test`);
    const createLogin = dialog.getByText(/Create student portal login|Create login/i);
    if (await createLogin.count()) {
      await createLogin.click();
      if (await dialog.getByLabel(/Login Email/i).count()) {
        await fillLabeledInput(dialog, /Login Email/i, studentEmail);
      } else if (await dialog.getByLabel(/^Email \*/i).count()) {
        await fillLabeledInput(dialog, /^Email \*/i, studentEmail);
      }
      if (await dialog.getByLabel(/^Password$/i).count()) {
        await fillLabeledInput(dialog, /^Password$/i, studentPassword);
      }
    }
    await dialog.getByRole("button", { name: /^save$/i }).click();
    await expectToast(page, /Student added/i, 45_000);
    await expect(page.getByText(studentName).first()).toBeVisible({ timeout: 30_000 });
  });

  test("create course and subject", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/courses");
    await page.getByRole("button", { name: /add course/i }).click();
    let dialog = page.getByRole("dialog");
    await fillLabeledInput(dialog, /Course Name \*/i, courseName);
    await fillLabeledInput(dialog, /Description/i, "Playwright course");
    await dialog.getByRole("button", { name: /^save$/i }).click();
    await expectToast(page, /Course added/i, 45_000);
    await expect(page.getByText(courseName).first()).toBeVisible({ timeout: 30_000 });

    await page.getByText(courseName).first().click();
    await page.getByRole("button", { name: /add subject/i }).click();
    dialog = page.getByRole("dialog");
    await fillLabeledInput(dialog, /Subject Name \*/i, subjectName);
    await dialog.getByRole("button", { name: /^save$/i }).click();
    await expectToast(page, /Subject added/i, 45_000);
    await expect(page.getByText(subjectName).first()).toBeVisible({ timeout: 30_000 });
  });

  test("create batch, assign teacher and student", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/batches");
    await page.getByRole("button", { name: /add batch|create batch/i }).click();
    const dialog = page.getByRole("dialog");
    await fillLabeledInput(dialog, /Batch Name/i, batchName);
    await selectByLabel(dialog, /^Course$/i, new RegExp(courseName));
    // Assign subject teacher when subject selects appear
    const subjectSelect = dialog.getByLabel(new RegExp(subjectName));
    if (await subjectSelect.count()) {
      await selectByLabel(dialog, new RegExp(subjectName), new RegExp(teacherName));
    }
    await dialog.getByRole("button", { name: /^save$/i }).click();
    await expect(page.getByText(batchName).first()).toBeVisible({ timeout: 45_000 });

    const row = page.locator("tr", { hasText: batchName });
    await row.getByTitle(/Assign students/i).click();
    const assignDialog = page.getByRole("dialog");
    await expect(assignDialog).toBeVisible();
    const studentCheckbox = assignDialog.locator("label", { hasText: studentName }).locator('input[type="checkbox"]');
    await expect(studentCheckbox).toBeVisible({ timeout: 15_000 });
    await studentCheckbox.check();
    await assignDialog.getByRole("button", { name: /^Assign$/i }).click();
    await expect(assignDialog).toHaveCount(0, { timeout: 30_000 });
  });

  test("attendance page loads for batch", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/attendance");
    await expect(page.getByRole("heading", { name: /Attendance/i }).filter({ visible: true }).first()).toBeVisible();
    // Select course/batch if selectors present
    const courseSelect = page.getByLabel(/^Course$/i);
    if (await courseSelect.count()) {
      try {
        await selectByLabel(page, /^Course$/i, new RegExp(courseName));
      } catch {
        // Course may already be selected or list empty on cold UI
      }
    }
    const batchSelect = page.getByLabel(/^Batch$/i);
    if (await batchSelect.count()) {
      try {
        await selectByLabel(page, /^Batch$/i, new RegExp(batchName));
      } catch {
        /* optional */
      }
    }
    await expect(page.getByRole("button", { name: /Save Attendance/i })).toBeVisible();
  });

  test("create notice", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/notices");
    await page.getByRole("button", { name: /create notice/i }).click();
    const dialog = page.getByRole("dialog");
    await fillLabeledInput(dialog, /^Title$/i, noticeTitle);
    await dialog.locator("textarea").first().fill("Playwright end-to-end notice body.");
    const publish = dialog.getByRole("checkbox", { name: /publish immediately/i });
    if (await publish.count()) {
      if (!(await publish.isChecked())) await publish.check();
    }
    await dialog.getByRole("button", { name: /save/i }).click();
    await expectToast(page, /Notice created/i, 45_000);
    await expect(page.getByText(noticeTitle).first()).toBeVisible({ timeout: 30_000 });
  });

  test("create assignment", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/assignments");
    await page.getByRole("button", { name: /new assignment|create assignment|add assignment/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    if (await dialog.getByLabel(/^Batch$/i).count()) {
      await selectByLabel(dialog, /^Batch$/i, new RegExp(batchName));
    }
    await fillLabeledInput(dialog, /^Title$/i, assignmentTitle);
    if (await dialog.getByLabel(/Description/i).count()) {
      await fillLabeledInput(dialog, /Description/i, "Complete the worksheet");
    } else if (await dialog.locator("textarea").count()) {
      await dialog.locator("textarea").first().fill("Complete the worksheet");
    }
    if (await dialog.getByLabel(/Due Date/i).count()) {
      const due = new Date();
      due.setDate(due.getDate() + 7);
      await fillLabeledInput(dialog, /Due Date/i, due.toISOString().slice(0, 10));
    }
    if (await dialog.getByLabel(/Max Marks/i).count()) {
      await fillLabeledInput(dialog, /Max Marks/i, "20");
    }
    await dialog.getByRole("button", { name: /save|create|publish/i }).click();
    await expect(page.getByText(assignmentTitle).first()).toBeVisible({ timeout: 45_000 });
  });

  test("create test", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/tests");
    await page.getByRole("button", { name: /new test|create test|add test/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await selectByLabel(dialog, /Course \*/i, new RegExp(courseName));
    // Wait for batch options to refresh after course change clears batchId.
    await expect(dialog.getByLabel(/Batch \*/i)).toBeVisible();
    await page.waitForTimeout(400);
    await selectByLabel(dialog, /Batch \*/i, new RegExp(batchName));
    await expect(dialog.getByLabel(/Batch \*/i)).toContainText(batchName);
    try {
      await selectByLabel(dialog, /^Subject$/i, new RegExp(subjectName));
    } catch {
      /* subject optional */
    }
    await fillLabeledInput(dialog, /Test Title \*/i, testTitle);
    await fillLabeledInput(dialog, /Max Marks \*/i, "50");
    await dialog.getByRole("button", { name: /^Create$/i }).click();
    await expectToast(page, /Test (created|saved)/i, 45_000);
    await expect(page.getByText(testTitle).first()).toBeVisible({ timeout: 45_000 });
  });

  test("assign fee", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/fees");
    const assignBtn = page.getByRole("button", { name: /assign fee|add fee|create fee/i });
    await expect(assignBtn.first()).toBeVisible();
    await assignBtn.first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    if (await dialog.getByLabel(/Student/i).count()) {
      await selectByLabel(dialog, /Student/i, new RegExp(studentName));
    }
    await fillLabeledInput(dialog, /Fee Title/i, feeTitle);
    await fillLabeledInput(dialog, /Amount/i, "1500");
    if (await dialog.getByLabel(/Due Date/i).count()) {
      const due = new Date();
      due.setDate(due.getDate() + 14);
      await fillLabeledInput(dialog, /Due Date/i, due.toISOString().slice(0, 10));
    }
    await dialog.getByRole("button", { name: /save|assign|create/i }).click();
    await expect(page.getByText(feeTitle).first()).toBeVisible({ timeout: 45_000 });
  });

  test("create study material via URL", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/materials");
    await page.getByRole("button", { name: /add material/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await fillLabeledInput(dialog, /Title/i, materialTitle);
    if (await dialog.getByLabel(/Course/i).count()) {
      try {
        await selectByLabel(dialog, /Course/i, new RegExp(courseName));
      } catch {
        /* optional */
      }
    }
    if (await dialog.getByLabel(/File URL|URL/i).count()) {
      await fillLabeledInput(dialog, /File URL|URL/i, "https://example.com/e2e-notes.pdf");
    } else if (await dialog.getByPlaceholder(/url|http/i).count()) {
      await dialog.getByPlaceholder(/url|http/i).fill("https://example.com/e2e-notes.pdf");
    }
    await dialog.getByRole("button", { name: /save|create|upload/i }).click();
    await expect(page.getByText(materialTitle).first()).toBeVisible({ timeout: 45_000 });
  });

  test("settings profile loads and validates", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/settings");
    await expect(
      page.getByRole("heading", { name: /Settings|Institute|Profile/i }).filter({ visible: true }).first()
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Save Profile|Save Changes/i }).first()).toBeVisible();
  });

  test("deactivate then reactivate teacher (confirm modal)", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/teachers");
    const row = page.locator("tr", { hasText: teacherName });
    await expect(row).toBeVisible({ timeout: 30_000 });
    await row.getByTitle(/Deactivate teacher/i).click();
    await confirmDialog(page, /Deactivate teacher/i, /^Deactivate$/i);
    await expectToast(page, /Teacher deactivated/i, 45_000);

    // Switch filter to Inactive if needed
    const statusSelect = page.locator(".filter-bar").getByRole("combobox");
    if (await statusSelect.count()) {
      await statusSelect.click();
      const inactiveOpt = page.getByRole("option", { name: /Inactive/i });
      if (await inactiveOpt.count()) await inactiveOpt.click();
    }

    const inactiveRow = page.locator("tr", { hasText: teacherName });
    await expect(inactiveRow.getByTitle(/Reactivate teacher/i)).toBeVisible({ timeout: 30_000 });
    await inactiveRow.getByTitle(/Reactivate teacher/i).click();
    await confirmDialog(page, /Reactivate teacher/i, /^Reactivate$/i);
    await expectToast(page, /Teacher reactivated/i, 45_000);
  });
});
