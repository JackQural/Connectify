import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, name: string, next = "/profile") {
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Test sign-in (development only)").fill(name);
  await page.getByRole("button", { name: "Test sign-in" }).click();
  await expect(page).toHaveURL(new RegExp(`${next.replace(/[/]/g, "\\/")}$`));
}

async function signOut(page: Page) {
  await page.goto("/profile");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
}

test("another member says they face a Problem too, writes their experience, then undoes it", async ({ page }, testInfo) => {
  const run = testInfo.project.name;

  // The author posts a Problem and cannot contribute to it.
  await signIn(page, `Poster ${run}`, "/problems/new");
  await page.getByLabel("Title").fill(`Hostel water cuts every night (${run})`);
  await page.getByLabel("Description").fill("Water stops at 10pm in the hostel, so nobody can wash before exams.");
  await page.getByLabel("Who experiences it?").fill("Hostel students");
  await page.getByLabel("How often?").selectOption("daily");
  await page.getByLabel("How big is the impact?").selectOption("medium");
  await page.getByRole("textbox", { name: "Tags", exact: true }).fill("hostel, water");
  await page.getByRole("button", { name: "Post problem" }).click();
  await expect(page.getByRole("heading", { name: "0 people face this" })).toBeVisible();
  await expect(page.getByRole("button", { name: "I face this too" })).toHaveCount(0);
  const problemPath = new URL(page.url()).pathname;

  // Signed-out visitors are invited to sign in, and come back to the Problem.
  await signOut(page);
  await page.goto(problemPath);
  await page.getByRole("link", { name: "Sign in to say you face this too" }).click();
  await page.getByLabel("Test sign-in (development only)").fill(`Neighbour ${run}`);
  await page.getByRole("button", { name: "Test sign-in" }).click();
  await expect(page).toHaveURL(new RegExp(`${problemPath}$`));

  // One click counts them; written experience shows in the list.
  await page.getByLabel("Your experience (optional)").fill("Same in my block, it starts at 9:30pm.");
  await page.getByRole("button", { name: "I face this too" }).click();
  await expect(page.getByRole("heading", { name: "1 person faces this" })).toBeVisible();
  await expect(page.getByText("You face this too.")).toBeVisible();
  const list = page.getByRole("list", { name: "Written experiences" });
  await expect(list.getByText("Same in my block, it starts at 9:30pm.")).toBeVisible();

  // Editing keeps it to one Contribution.
  await page.getByLabel("Your experience (optional)").fill("Same in my block, from 9:30pm every night.");
  await page.getByRole("button", { name: "Save experience" }).click();
  await expect(list.getByText("Same in my block, from 9:30pm every night.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "1 person faces this" })).toBeVisible();

  // Undo removes it.
  await page.getByRole("button", { name: "Undo “I face this too”" }).click();
  await expect(page.getByRole("heading", { name: "0 people face this" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Written experiences" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "I face this too" })).toBeVisible();
});
