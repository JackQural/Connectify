import { expect, test } from "@playwright/test";

test("signed-out visitors are sent to sign-in from their profile", async ({ page }) => {
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with GitHub" })).toBeVisible();
});

test("a person signs in, sees their profile, and signs out", async ({ page }, testInfo) => {
  const name = `Priya ${testInfo.project.name}`;
  await page.goto("/");
  await page.getByRole("link", { name: "Get started" }).click();

  await page.getByLabel("Test sign-in (development only)").fill(name);
  await page.getByRole("button", { name: "Test sign-in" }).click();

  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole("heading", { name })).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/profile");
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("a forged test cookie with a real-looking user id does not sign anyone in", async ({ page, context }) => {
  await context.addCookies([
    { name: "cx_test_auth", value: "3f1c9e2a-0000-4000-8000-000000000000", url: "http://localhost:3100" },
  ]);
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/sign-in$/);
});
