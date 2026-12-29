import { expect, test } from "@playwright/test";
import { DEMO, loginAs } from "./helpers";

test.describe("RBAC — teacher", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await loginAs(page, DEMO.teacher, /\/app$/);
  });

  test("cannot open SuperAdmin", async ({ page }) => {
    await page.goto("/super-admin");
    await expect(page).not.toHaveURL(/\/super-admin$/, { timeout: 15_000 });
    await expect(page).toHaveURL(/\/app/, { timeout: 15_000 });
  });

  test("cannot open institute settings", async ({ page }) => {
    await page.goto("/app/settings");
    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: /Teacher Dashboard/i }).filter({ visible: true })).toBeVisible();
  });

  test("cannot open full students admin screen", async ({ page }) => {
    await page.goto("/app/students");
    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 });
    await expect(page.getByRole("button", { name: /add student/i })).toHaveCount(0);
  });

  test("cannot open teachers admin screen", async ({ page }) => {
    await page.goto("/app/teachers");
    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 });
  });
});

test.describe("RBAC — student", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await loginAs(page, DEMO.student, /\/app$/);
  });

  test("cannot open SuperAdmin", async ({ page }) => {
    await page.goto("/super-admin");
    await expect(page).not.toHaveURL(/\/super-admin$/, { timeout: 15_000 });
    await expect(page).toHaveURL(/\/app/, { timeout: 15_000 });
  });

  test("cannot open students admin or mutate fees", async ({ page }) => {
    await page.goto("/app/students");
    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 });
    await expect(page.getByRole("button", { name: /add student/i })).toHaveCount(0);

    await page.goto("/app/fees");
    await expect(page.getByRole("button", { name: /assign fee|add fee|record payment/i })).toHaveCount(0);
  });

  test("tests admin redirects to results", async ({ page }) => {
    await page.goto("/app/tests");
    await expect(page).toHaveURL(/\/app\/results/, { timeout: 15_000 });
  });
});

test.describe("RBAC — parent", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await loginAs(page, DEMO.parent, /\/app\/my-child/);
  });

  test("lands on my-child only scope", async ({ page }) => {
    await page.goto("/app");
    await expect(page).toHaveURL(/\/app\/my-child/, { timeout: 15_000 });
  });

  test("cannot open SuperAdmin or admin screens", async ({ page }) => {
    await page.goto("/super-admin");
    await expect(page).not.toHaveURL(/\/super-admin$/, { timeout: 15_000 });

    await page.goto("/app/teachers");
    await expect(page).toHaveURL(/\/app\/my-child/, { timeout: 15_000 });

    await page.goto("/app/fees");
    // Parents are redirected to my-child (fees live on the child dashboard).
    await expect(page).toHaveURL(/\/app\/my-child/, { timeout: 15_000 });
    await expect(page.getByRole("button", { name: /assign fee|add fee/i })).toHaveCount(0);
  });
});

test.describe("Auth validation (roles suite)", () => {
  test("empty and wrong credentials", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await page.goto("/login");
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(page.getByText(/required|email|password/i).first()).toBeVisible();

    await page.locator("#email").fill("nobody@edvexa.com");
    await page.locator("#password").fill("wrong-password");
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(page.getByText(/invalid|failed|incorrect|credentials/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });
});
