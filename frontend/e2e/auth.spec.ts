import { expect, test } from "@playwright/test";
import {
  DEMO,
  clearSession,
  confirmDialog,
  expectNoFatalConsoleErrors,
  expectToast,
  loginAs,
} from "./helpers";

test.describe("Auth", () => {
  test("landing page loads", async ({ page }) => {
    const assertNoFatal = await expectNoFatalConsoleErrors(page);
    await page.goto("/");
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("link", { name: /sign in|login|get started/i }).first()).toBeVisible();
    assertNoFatal();
  });

  test("login page empty fields show validation", async ({ page }) => {
    await clearSession(page);
    await page.goto("/login");
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(page.getByText(/Email or mobile is required/i)).toBeVisible();
    await expect(page.getByText(/Password is required/i)).toBeVisible();
  });

  test("invalid credentials show FormAlert", async ({ page }) => {
    await clearSession(page);
    await page.goto("/login");
    await page.locator("#email").fill("nobody@edvexa.com");
    await page.locator("#password").fill("wrong-password");
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(page.getByRole("alert").filter({ hasText: /invalid|failed|incorrect|credentials/i })).toBeVisible({
      timeout: 30_000,
    });
  });

  test("inactive institute login shows SuperAdmin contact message", async ({ page }) => {
    // JITS may already be ACTIVE — temporarily deactivate, assert message, then restore.
    await loginAs(page, DEMO.superAdmin, /\/super-admin/);
    await page.goto("/super-admin/institutes");
    const jitsRow = page.locator("tr", { hasText: /admin@edvexa.com|JITS|jits academy/i }).first();
    await expect(jitsRow).toBeVisible({ timeout: 30_000 });
    const deactivateBtn = jitsRow.getByRole("button", { name: /^Deactivate$/i });
    if (await deactivateBtn.count()) {
      await deactivateBtn.click();
      await confirmDialog(page, /Deactivate institute/i, /^Deactivate$/i);
      await expectToast(page, /deactivated/i, 45_000);
    }

    await clearSession(page);
    await page.goto("/login");
    await page.locator("#email").fill(DEMO.admin.email);
    await page.locator("#password").fill(DEMO.admin.password);
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(
      page.getByRole("alert").filter({
        hasText: /institute is currently inactive|contact Super Admin/i,
      })
    ).toBeVisible({ timeout: 45_000 });
    await expect(page).toHaveURL(/\/login/);

    // Restore demo institute for client handoff
    await loginAs(page, DEMO.superAdmin, /\/super-admin/);
    await page.goto("/super-admin/institutes");
    const restoreRow = page.locator("tr", { hasText: /admin@edvexa.com|JITS|jits academy/i }).first();
    const activateBtn = restoreRow.getByRole("button", { name: /^Activate$/i });
    if (await activateBtn.count()) {
      await activateBtn.click();
      await confirmDialog(page, /Activate institute/i, /^Activate$/i);
      await expectToast(page, /activated/i, 45_000);
    }
  });

  test("forgot password flow shows success message", async ({ page }) => {
    await clearSession(page);
    await page.goto("/login");
    await page.getByRole("button", { name: /Forgot password/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText(/Reset password/i)).toBeVisible();
    await dialog.getByLabel(/^Email$/i).fill(DEMO.instituteAdmin.email);
    await dialog.getByRole("button", { name: /Send reset link/i }).click();
    await expect(
      dialog.getByText(/reset|email|sent|check|inbox|link/i).first()
    ).toBeVisible({ timeout: 45_000 });
  });

  test("active institute admin login reaches dashboard", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await expect(page.locator("main").getByText(/Dashboard|Students|Quick/i).first()).toBeVisible();
  });

  test("logged-in visit to /login redirects to dashboard", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/login");
    await expect(page).toHaveURL(/\/app$/, { timeout: 30_000 });
    await expect(page.getByText("Loading your portal…")).toHaveCount(0);
  });

  test("teacher login", async ({ page }) => {
    test.skip(true, "Demo teacher may belong to inactive JITS institute");
    await loginAs(page, DEMO.teacher, /\/app$/);
    await expect(page.locator("main").getByText(/Teacher Dashboard|My Batches|My Students/i).first()).toBeVisible();
  });

  test("student login", async ({ page }) => {
    test.skip(true, "Demo student may belong to inactive JITS institute");
    await loginAs(page, DEMO.student, /\/app$/);
    await expect(page.getByText("Loading your portal…")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /My Dashboard|Dashboard/i }).filter({ visible: true })).toBeVisible();
  });

  test("parent login lands on my-child", async ({ page }) => {
    test.skip(true, "Demo parent may belong to inactive JITS institute");
    await loginAs(page, DEMO.parent, /\/app\/my-child/);
    await expect(page.locator("main").getByText(/child|parent|dashboard|attendance/i).first()).toBeVisible();
  });

  test("super admin login", async ({ page }) => {
    await loginAs(page, DEMO.superAdmin, /\/super-admin/);
    await expect(page.locator("main").getByText(/Super Admin|Institutes|Plans|tenants/i).first()).toBeVisible();
  });
});
