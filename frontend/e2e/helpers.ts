import { expect, type Page } from "@playwright/test";

export const DEMO = {
  admin: { email: "admin@edvexa.com", password: "admin123" },
  teacher: { email: "teacher@edvexa.com", password: "teacher123" },
  student: { email: "student@edvexa.com", password: "student123" },
  parent: { email: "parent@edvexa.com", password: "parent123" },
  superAdmin: { email: "superadmin@edvexa.com", password: "admin123" },
} as const;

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
  await expect(page).toHaveURL(expectedPath, { timeout: 30_000 });
  await expect(page.getByText("Loading your portal…")).toHaveCount(0, { timeout: 30_000 });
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
