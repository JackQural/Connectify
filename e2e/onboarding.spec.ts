import { expect, test } from "@playwright/test";

test("a new member picks skills and interests once, sees them on the profile, and can change them", async ({ page }, testInfo) => {
  const name = `Newcomer ${testInfo.project.name}`;

  // First sign-in, heading for the Clans list: onboarding comes first.
  await page.goto("/sign-in?next=%2Fclans");
  await page.getByLabel("Test sign-in (development only)").fill(name);
  await page.getByRole("button", { name: "Test sign-in" }).click();
  await expect(page).toHaveURL(/\/welcome\?next=%2Fclans$/);
  await expect(page.getByRole("heading", { name: "Welcome to Connectify" })).toBeVisible();

  // Nothing picked: both groups complain and nothing is lost.
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Pick at least one skill.")).toBeVisible();
  await expect(page.getByText("Pick at least one interest.")).toBeVisible();

  const skills = page.getByRole("group", { name: "Your skills" });
  const interests = page.getByRole("group", { name: "Your interests" });
  await skills.getByText("Teaching").click();
  await skills.getByText("Writing").click();
  await interests.getByText("Education").click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/clans$/); // carried on to where they were heading

  // The profile shows the picks.
  await page.goto("/profile");
  await expect(page.getByRole("list", { name: "Skills" }).getByText("Teaching")).toBeVisible();
  await expect(page.getByRole("list", { name: "Skills" }).getByText("Writing")).toBeVisible();
  await expect(page.getByRole("list", { name: "Interests" }).getByText("Education")).toBeVisible();

  // Changing them later.
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page).toHaveURL(/\/profile\/edit$/);
  await expect(skills.getByRole("checkbox", { name: "Teaching" })).toBeChecked();
  await skills.getByText("Writing").click(); // untick
  await interests.getByText("Transport").click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole("list", { name: "Skills" }).getByText("Writing")).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Interests" }).getByText("Transport")).toBeVisible();

  // A later sign-in skips onboarding.
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.goto("/sign-in?next=%2Fprofile");
  await page.getByLabel("Test sign-in (development only)").fill(name);
  await page.getByRole("button", { name: "Test sign-in" }).click();
  await expect(page).toHaveURL(/\/profile$/);
});
