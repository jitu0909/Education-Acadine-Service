import { expect, test } from "@playwright/test";
import {
  DEMO,
  clearSession,
  confirmDialog,
  expectNoFatalConsoleErrors,
  expectToast,
  fillLabeledInput,
  loginAs,
  uniqueStamp,
} from "./helpers";

test.describe("SuperAdmin flows", () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
  });

  test("dashboard and navigation load", async ({ page }) => {
    const assertNoFatal = await expectNoFatalConsoleErrors(page);
    await loginAs(page, DEMO.superAdmin, /\/super-admin/);
    await expect(page.getByText(/Platform Overview|EDVEXA Super Admin|Total institutes/i).first()).toBeVisible();

    await page.goto("/super-admin/institutes");
    await expect(page.getByRole("heading", { name: /^Institutes$/i }).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Create Institute/i })).toBeVisible();

    await page.goto("/super-admin/plans");
    await expect(page.getByRole("heading", { name: /Subscription Plans|Plans/i }).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Add Plan/i })).toBeVisible();
    assertNoFatal();
  });

  test("RBAC: SuperAdmin cannot use institute /app routes", async ({ page }) => {
    await loginAs(page, DEMO.superAdmin, /\/super-admin/);
    await page.goto("/app");
    await expect(page).toHaveURL(/\/super-admin/, { timeout: 30_000 });
    await page.goto("/app/students");
    await expect(page).toHaveURL(/\/super-admin/, { timeout: 30_000 });
  });

  test("RBAC: institute admin cannot access /super-admin", async ({ page }) => {
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/super-admin");
    await expect(page).toHaveURL(/\/app/, { timeout: 30_000 });
    await page.goto("/super-admin/institutes");
    await expect(page).toHaveURL(/\/app/, { timeout: 30_000 });
  });

  test("create institute, deactivate, activate, and verify inactive login", async ({ page }) => {
    const stamp = uniqueStamp();
    const code = `E2E${stamp.slice(-4)}`;
    const name = `E2E Institute ${stamp}`;
    const adminEmail = `e2e.admin.${stamp}@edvexa.test`;
    const adminPassword = "Admin123!";

    await loginAs(page, DEMO.superAdmin, /\/super-admin/);
    await page.goto("/super-admin/institutes");
    await expect(page.getByRole("button", { name: /Create Institute/i })).toBeVisible();

    await page.getByRole("button", { name: /Create Institute/i }).click();
    const createDialog = page.getByRole("dialog");
    await expect(createDialog).toBeVisible();
    await fillLabeledInput(createDialog, /Institute Name/i, name);
    await fillLabeledInput(createDialog, /^Code$/i, code);
    // Plan select — pick first available option
    const planTrigger = createDialog.getByLabel(/^Plan$/i);
    await planTrigger.click();
    await page.getByRole("option").first().click();
    await fillLabeledInput(createDialog, /Admin Email/i, adminEmail);
    await fillLabeledInput(createDialog, /Admin Password/i, adminPassword);
    await fillLabeledInput(createDialog, /Admin First Name/i, "E2E");
    await createDialog.getByRole("button", { name: /Create Institute/i }).click();
    await expectToast(page, /Institute created/i, 60_000);
    await expect(page.getByText(name).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(code).first()).toBeVisible();

    // Deactivate
    const row = page.locator("tr", { hasText: code });
    await row.getByRole("button", { name: /Deactivate/i }).click();
    await confirmDialog(page, /Deactivate institute/i, /^Deactivate$/i);
    await expectToast(page, /deactivated/i, 45_000);
    await expect(row.getByText(/INACTIVE/i)).toBeVisible({ timeout: 30_000 });

    // Inactive admin cannot sign in
    await clearSession(page);
    await page.goto("/login");
    await page.locator("#email").fill(adminEmail);
    await page.locator("#password").fill(adminPassword);
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(
      page.getByRole("alert").filter({
        hasText: /institute is currently inactive|contact Edvexa Team/i,
      })
    ).toBeVisible({ timeout: 45_000 });

    // Reactivate via SuperAdmin
    await loginAs(page, DEMO.superAdmin, /\/super-admin/);
    await page.goto("/super-admin/institutes");
    const inactiveRow = page.locator("tr", { hasText: code });
    await inactiveRow.getByRole("button", { name: /Activate/i }).click();
    await confirmDialog(page, /Activate institute/i, /^Activate$/i);
    await expectToast(page, /activated/i, 45_000);
    await expect(inactiveRow.getByText(/ACTIVE/i)).toBeVisible({ timeout: 30_000 });

    // New admin can sign in
    await loginAs(page, { email: adminEmail, password: adminPassword }, /\/app$/);
    await expect(page.locator("main").getByText(/Dashboard|Students|Quick/i).first()).toBeVisible();
  });

  test("plans page create plan smoke", async ({ page }) => {
    const stamp = uniqueStamp();
    const planName = `E2E Plan ${stamp}`;

    await loginAs(page, DEMO.superAdmin, /\/super-admin/);
    await page.goto("/super-admin/plans");
    await page.getByRole("button", { name: /Add Plan/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await fillLabeledInput(dialog, /Plan Name/i, planName);
    await fillLabeledInput(dialog, /Price/i, "999");
    await fillLabeledInput(dialog, /Max Students/i, "50");
    await fillLabeledInput(dialog, /Max Teachers/i, "5");
    await dialog.getByRole("button", { name: /Create Plan/i }).click();
    await expectToast(page, /Plan created/i, 45_000);
    await expect(page.getByText(planName).first()).toBeVisible({ timeout: 30_000 });
  });

  test("ensure demo institutes remain ACTIVE after QA", async ({ page }) => {
    await loginAs(page, DEMO.superAdmin, /\/super-admin/);
    await page.goto("/super-admin/institutes");
    await expect(page.getByRole("heading", { name: /^Institutes$/i }).filter({ visible: true }).first()).toBeVisible();

    // Activate JITS / known demo rows if currently inactive so client handoff stays usable.
    for (const marker of ["JITS", "admin@edvexa.com", "HD Vision", "hdadmin@gmail.com"]) {
      const row = page.locator("tr", { hasText: marker }).first();
      if ((await row.count()) === 0) continue;
      const activate = row.getByRole("button", { name: /^Activate$/i });
      if (await activate.count()) {
        await activate.click();
        await confirmDialog(page, /Activate institute/i, /^Activate$/i);
        await expectToast(page, /activated/i, 45_000);
      }
    }

    // HD Vision must be ACTIVE
    const hd = page.locator("tr", { hasText: /hdadmin@gmail.com|HD Vision/i }).first();
    if (await hd.count()) {
      await expect(hd.getByText(/ACTIVE/i)).toBeVisible();
    }
  });
});
