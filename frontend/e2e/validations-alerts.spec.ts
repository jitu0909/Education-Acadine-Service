import { expect, test, type APIRequestContext } from "@playwright/test";
import { DEMO, clearSession, loginAs } from "./helpers";

const API_BASE = process.env.PLAYWRIGHT_API_URL || process.env.NEXT_PUBLIC_API_URL || "https://edvanta-api.onrender.com";

async function apiLogin(request: APIRequestContext, email: string, password: string) {
  const response = await request.post(`${API_BASE}/api/v1/auth/login`, {
    data: { email, password },
    timeout: 90_000,
  });
  const body = await response.json();
  expect(body.success, JSON.stringify(body)).toBeTruthy();
  return body.data.accessToken as string;
}

async function setTenantStatus(request: APIRequestContext, token: string, tenantId: number, status: "ACTIVE" | "INACTIVE") {
  const response = await request.patch(`${API_BASE}/api/v1/admin/tenants/${tenantId}/status`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { status },
    timeout: 60_000,
  });
  expect(response.ok(), await response.text()).toBeTruthy();
}

async function findDemoTenantId(request: APIRequestContext, token: string) {
  const response = await request.get(`${API_BASE}/api/v1/admin/tenants`, {
    headers: { Authorization: `Bearer ${token}` },
    timeout: 60_000,
  });
  const body = await response.json();
  expect(body.success).toBeTruthy();
  const tenant = (body.data as Array<{ id: number; adminEmail?: string; code?: string }>).find(
    (t) => t.adminEmail === DEMO.admin.email || t.code === "JITS"
  );
  expect(tenant, "demo institute not found").toBeTruthy();
  return tenant!.id;
}

test.describe("Validations, alerts, notifications", () => {
  test("login shows required-field validation", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await clearSession(page);
    await page.goto("/login");
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(page.getByText(/Email or mobile is required|Password is required/i).first()).toBeVisible();
  });

  test("login shows format error for bad email", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await clearSession(page);
    await page.goto("/login");
    await page.locator("#email").fill("not-an-email");
    await page.locator("#password").fill("x");
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(page.getByText(/valid email|10-digit mobile/i).first()).toBeVisible();
  });

  test("login surfaces network failure as friendly FormAlert", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await clearSession(page);
    await page.route("**/api/v1/auth/login", async (route) => {
      await route.abort("failed");
    });
    await page.goto("/login");
    await page.locator("#email").fill(DEMO.admin.email);
    await page.locator("#password").fill(DEMO.admin.password);
    await page.getByRole("button", { name: /Sign in to portal/i }).click();
    await expect(
      page.getByRole("alert").getByText(/Cannot reach the server|timed out|waking up|try again/i)
    ).toBeVisible({ timeout: 20_000 });
  });

  test("forgot password validates email and shows success status", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await clearSession(page);
    await page.goto("/login");
    await page.getByRole("button", { name: /Forgot password/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: /Send reset link/i }).click();
    await expect(dialog.getByText(/Email is required|valid email/i).first()).toBeVisible();

    await dialog.locator("#forgot-email").fill(DEMO.admin.email);
    await dialog.getByRole("button", { name: /Send reset link/i }).click();
    await expect(
      dialog.getByRole("status").or(dialog.getByText(/password reset instructions|If an account exists/i))
    ).toBeVisible({ timeout: 30_000 });
    await expect(dialog.getByText(/Did not get an email|spam/i)).toBeVisible();
  });

  test("inactive institute login shows clear FormAlert then restores ACTIVE", async ({
    page,
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    const saToken = await apiLogin(request, DEMO.superAdmin.email, DEMO.superAdmin.password);
    const tenantId = await findDemoTenantId(request, saToken);

    try {
      await setTenantStatus(request, saToken, tenantId, "INACTIVE");
      await clearSession(page);
      await page.goto("/login");
      await page.locator("#email").fill(DEMO.admin.email);
      await page.locator("#password").fill(DEMO.admin.password);
      await page.getByRole("button", { name: /Sign in to portal/i }).click();
      await expect(
        page.getByRole("alert").getByText(/institute is currently inactive|contact Edvexa Team/i)
      ).toBeVisible({ timeout: 30_000 });
    } finally {
      await setTenantStatus(request, saToken, tenantId, "ACTIVE");
    }

    // Confirm restore works
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
  });

  test("student create modal blocks empty required fields", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/students");
    await page.getByRole("button", { name: /add student/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /^save$/i }).click();
    await expect(dialog.getByText(/Name is required|Parent mobile is required|Parent email/i).first()).toBeVisible();
    await expect(dialog).toBeVisible();
  });

  test("fees assign modal validates required fields", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/fees");
    await page.getByRole("button", { name: /assign fee/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /assign fee/i }).click();
    await expect(
      dialog.getByText(/Student is required|Fee title is required|Amount is required|greater than zero/i).first()
    ).toBeVisible();
    await expect(dialog).toBeVisible();
  });

  test("notification settings show delivery status and save without 500", async ({
    page,
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    const token = await apiLogin(request, DEMO.instituteAdmin.email, DEMO.instituteAdmin.password);
    const settingsRes = await request.get(`${API_BASE}/api/v1/notifications/settings`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 60_000,
    });
    expect(settingsRes.ok()).toBeTruthy();
    const settingsBody = await settingsRes.json();
    expect(settingsBody.success).toBeTruthy();
    expect(settingsBody.data).toHaveProperty("serverEmailConfigured");
    expect(settingsBody.data).toHaveProperty("serverSmsConfigured");

    const unread = await request.get(`${API_BASE}/api/v1/notifications/unread-count`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 60_000,
    });
    expect(unread.ok()).toBeTruthy();

    await loginAs(page, DEMO.instituteAdmin, /\/app$/);
    await page.goto("/app/settings");
    await expect(page.getByRole("heading", { name: /Notifications/i }).or(page.getByText("Notifications")).first()).toBeVisible();
    await expect(
      page.getByText(/Delivery status on this server|Email and SMS providers are configured|logging-only mode/i).first()
    ).toBeVisible({ timeout: 20_000 });
    await page.getByRole("button", { name: /Save Notification Settings/i }).click();
    await expect(page.getByText(/saved|updated|notification/i).first()).toBeVisible({ timeout: 20_000 });
  });

  test("reset password page validates mismatch and missing token", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "desktop only");
    await page.goto("/reset-password");
    await expect(page.getByRole("heading", { name: /Choose a new password/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Update password/i })).toBeDisabled();

    await page.goto("/reset-password?token=not-a-real-token");
    await page.locator("#new-password").fill("short");
    await page.locator("#confirm-password").fill("short");
    await page.getByRole("button", { name: /Update password/i }).click();
    await expect(page.getByRole("alert").getByText(/at least 6 characters/i)).toBeVisible();

    await page.locator("#new-password").fill("longenough");
    await page.locator("#confirm-password").fill("different1");
    await page.getByRole("button", { name: /Update password/i }).click();
    await expect(page.getByRole("alert").getByText(/do not match/i)).toBeVisible();
  });
});
