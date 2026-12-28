import { expect, test } from "@playwright/test";
import { DEMO, clearSession, loginAs } from "./helpers";

test.describe("Auth", () => {
  test("landing page loads", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("link", { name: /sign in|login|get started/i }).first()).toBeVisible();
  });

  test("login page validation", async ({ page }) => {
    await clearSession(page);
    await page.goto("/login");
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(page.getByText(/required|email|password/i).first()).toBeVisible();
  });

  test("invalid credentials show error", async ({ page }) => {
    await clearSession(page);
    await page.goto("/login");
    await page.locator("#email").fill("nobody@edvexa.com");
    await page.locator("#password").fill("wrong-password");
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(page.getByText(/invalid|failed|incorrect|credentials/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("admin login reaches dashboard", async ({ page }) => {
    await loginAs(page, DEMO.admin, /\/app$/);
    await expect(page.locator("main").getByText(/Dashboard|Students|Quick/i).first()).toBeVisible();
  });

  test("logged-in visit to /login redirects to dashboard", async ({ page }) => {
    await loginAs(page, DEMO.admin, /\/app$/);
    await page.goto("/login");
    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 });
    await expect(page.getByText("Loading your portal…")).toHaveCount(0);
  });

  test("teacher login", async ({ page }) => {
    await loginAs(page, DEMO.teacher, /\/app$/);
    await expect(page.locator("main").getByText(/Teacher Dashboard|My Batches|My Students/i).first()).toBeVisible();
  });

  test("student login", async ({ page }) => {
    await loginAs(page, DEMO.student, /\/app$/);
    await expect(page.getByText("Loading your portal…")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /My Dashboard|Dashboard/i }).filter({ visible: true })).toBeVisible();
    await expect(
      page.getByText("Present (30 days)").or(page.getByText("Absent (30 days)")).filter({ visible: true }).first()
    ).toBeVisible();
  });

  test("parent login lands on my-child", async ({ page }) => {
    await loginAs(page, DEMO.parent, /\/app\/my-child/);
    await expect(page.locator("main").getByText(/child|parent|dashboard|attendance/i).first()).toBeVisible();
  });

  test("super admin login", async ({ page }) => {
    await loginAs(page, DEMO.superAdmin, /\/super-admin/);
    await expect(page.locator("main").getByText(/Super Admin|Institutes|Plans|tenants/i).first()).toBeVisible();
  });
});
