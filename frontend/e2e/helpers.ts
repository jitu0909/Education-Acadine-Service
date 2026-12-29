import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Credentials for Playwright against production.
 * Demo JITS (`admin@edvexa.com`) may be INACTIVE — use for inactive-institute assertions.
 * Teacher/student/parent E2E accounts are provisioned under HD Vision (ACTIVE).
 */
export const DEMO = {
  /** JITS demo admin — often INACTIVE; use for inactive-institute assertions. */
  admin: { email: "admin@edvexa.com", password: "admin123" },
  /** HD Vision — known ACTIVE institute admin for CRUD flows. */
  instituteAdmin: { email: "hdadmin@gmail.com", password: "admin123" },
  /** Linked E2E teacher under HD Vision (ACTIVE). */
  teacher: {
    email: "e2e.teacher.20261229102848@edvexa.test",
    password: "E2ePass123!",
  },
  /** Linked E2E student under HD Vision (ACTIVE). */
  student: {
    email: "e2e.student.20261229102848@edvexa.test",
    password: "E2ePass123!",
  },
  /** Parent login linked to the E2E student. */
  parent: {
    email: "e2e.parent.20261229102848@edvexa.test",
    password: "E2ePass123!",
  },
  superAdmin: { email: "superadmin@edvexa.com", password: "admin123" },
  /** Pre-existing HD Vision accounts (fallback / manual QA) */
  hdVision: {
    teacher: { email: "Teacher@gmail.com", password: "Teacher123" },
    student: { email: "student@gmail.com", password: "student123" },
    parent: { email: "parent@gmail.com", password: "parent123" },
  },
} as const;

export function uniqueStamp() {
  return `${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`;
}

export async function clearSession(page: Page) {
  await page.goto("/login");
  await page.evaluate(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  });
}

export async function loginAs(
  page: Page,
  creds: { email: string; password: string },
  expectedPath: string | RegExp = "/app"
) {
  await clearSession(page);
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.locator("#email").fill(creds.email);
  await page.locator("#password").fill(creds.password);
  await page.getByRole("button", { name: /Sign in to portal/i }).click();
  await expect(page).toHaveURL(expectedPath, { timeout: 90_000 });
  await expect(page.getByText("Loading your portal…")).toHaveCount(0, { timeout: 60_000 });
}

export async function expectToast(page: Page, text: string | RegExp, timeout = 30_000) {
  await expect(page.getByRole("status").filter({ hasText: text }).first()).toBeVisible({
    timeout,
  });
}

export async function expectConfirmDialog(page: Page, title: string | RegExp) {
  const dialog = page.getByRole("dialog").filter({ hasText: title });
  await expect(dialog).toBeVisible();
  return dialog;
}

export async function confirmDialog(
  page: Page,
  title: string | RegExp,
  confirmLabel: string | RegExp = /confirm|deactivate|activate|delete|publish/i
) {
  const dialog = await expectConfirmDialog(page, title);
  await dialog.getByRole("button", { name: confirmLabel }).click();
}

function asPage(scope: Page | Locator): Page {
  return "goto" in scope ? scope : scope.page();
}

export async function selectByLabel(
  scope: Page | Locator,
  label: string | RegExp,
  option: string | RegExp
) {
  const page = asPage(scope);
  const trigger = scope.getByLabel(label).first();
  await expect(trigger).toBeVisible();
  await trigger.click();
  const opt = page.getByRole("option", { name: option });
  await expect(opt.first()).toBeVisible({ timeout: 15_000 });
  await opt.first().click();
  // Wait for the closed trigger to reflect the choice (Radix updates Value text).
  await expect(trigger).not.toHaveText(/Select|first/i, { timeout: 10_000 });
}

export async function fillLabeledInput(
  scope: Page | Locator,
  label: string | RegExp,
  value: string
) {
  await scope.getByLabel(label).fill(value);
}

export async function expectPageHeading(page: Page, text: string | RegExp) {
  await expect(page.getByText("Loading your portal…")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: text }).filter({ visible: true }).first()).toBeVisible();
}

/** Radix Select: click labeled trigger, then choose an option by visible text. */
export async function selectLabeledOption(page: Page, label: string | RegExp, option: string | RegExp) {
  await selectByLabel(page, label, option);
}

export async function expectNoFatalConsoleErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      // Ignore known noisy Next/image warnings and aborted fetches during nav.
      if (
        text.includes("Failed to load resource") ||
        text.includes("net::ERR_") ||
        text.includes("AbortError") ||
        text.includes("Image with src")
      ) {
        return;
      }
      errors.push(text);
    }
  });
  return () => {
    expect(errors, `Unexpected console/page errors:\n${errors.join("\n")}`).toEqual([]);
  };
}
