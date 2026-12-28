import { expect, test } from "@playwright/test";
import { DEMO, loginAs } from "./helpers";

test.describe("Institute admin CRUD smoke", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await loginAs(page, DEMO.admin, /\/app$/);
  });

  test("create student then appear in list", async ({ page }) => {
    const stamp = Date.now().toString().slice(-6);
    const name = `E2E Student ${stamp}`;
    const parentEmail = `e2e.parent.${stamp}@edvexa.test`;
    const parentMobile = `98${stamp}00`.slice(0, 10);

    await page.goto("/app/students");
    await expect(page.locator("h1", { hasText: "Students" })).toBeVisible();
    await page.getByRole("button", { name: /add student/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByLabel(/name \*/i).fill(name);
    await dialog.getByLabel(/parent mobile \*/i).fill(parentMobile);
    await dialog.getByLabel(/parent email \*/i).fill(parentEmail);

    await dialog.getByRole("button", { name: /^save$/i }).click();
    await expect(dialog).toHaveCount(0, { timeout: 20_000 });
    await expect(page.getByText(name).first()).toBeVisible({ timeout: 20_000 });
  });

  test("create notice then appear in list", async ({ page }) => {
    const stamp = Date.now().toString().slice(-6);
    const title = `E2E Notice ${stamp}`;

    await page.goto("/app/notices");
    await expect(page.getByRole("heading", { name: /^Notices$/i }).or(page.locator("h1", { hasText: "Notices" })).first()).toBeVisible();
    await page.getByRole("button", { name: /create notice/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByLabel(/^title$/i).fill(title);
    const body = dialog.locator("textarea").first();
    if (await body.count()) {
      await body.fill("Playwright end-to-end notice body.");
    }

    const publish = dialog.getByRole("checkbox", { name: /publish immediately/i });
    if (await publish.count()) {
      if (!(await publish.isChecked())) {
        await publish.check();
      }
    }
    await dialog.getByRole("button", { name: /save/i }).click();
    await expect(dialog).toHaveCount(0, { timeout: 20_000 });
    await expect(page.getByText(title).first()).toBeVisible({ timeout: 20_000 });
  });
});
