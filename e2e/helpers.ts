import { expect, type Page } from "@playwright/test";

/** Signs in with the test-only form and lands on `path`. */
export async function signInTo(page: Page, name: string, path = "/profile") {
  await page.goto(`/sign-in?next=${encodeURIComponent(path)}`);
  await page.getByLabel("Test sign-in (development only)").fill(name);
  await page.getByRole("button", { name: "Test sign-in" }).click();
  await expect(page).toHaveURL(new RegExp(`${path.replace(/[/]/g, "\\/")}$`));
}

export async function signOut(page: Page) {
  await page.goto("/profile");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
}

/** Posts a Problem as the signed-in user and returns its path (/problems/<id>). */
export async function postProblem(
  page: Page,
  title: string,
  fields: { description?: string; who?: string; frequency?: string; impact?: string; tags?: string } = {},
) {
  await page.goto("/problems/new");
  await page.getByLabel("Title").fill(title);
  await page
    .getByLabel("Description")
    .fill(fields.description ?? "The water tanker never comes on the day it is promised, so we buy cans.");
  await page.getByLabel("Who experiences it?").fill(fields.who ?? "Families in our street");
  await page.getByLabel("How often?").selectOption(fields.frequency ?? "weekly");
  await page.getByLabel("How big is the impact?").selectOption(fields.impact ?? "high");
  await page.getByRole("textbox", { name: "Tags", exact: true }).fill(fields.tags ?? "water");
  await page.getByRole("button", { name: "Post problem" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  return new URL(page.url()).pathname;
}
