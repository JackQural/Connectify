import { expect, test } from "@playwright/test";
import { postProblem, signInTo } from "./helpers";

// Ordering rules (recency, 7-day cut-off, weights) are covered in src/core/trending.test.ts.
test("the Trending tab ranks the Problem more people faced first", async ({ page }, testInfo) => {
  const run = testInfo.project.name;
  const quiet = `Quiet problem (${run})`;
  const mild = `Mild problem (${run})`;
  const busy = `Busy problem (${run})`;

  await signInTo(page, `Poster ${run}`);
  await postProblem(page, quiet);
  const mildPath = await postProblem(page, mild);
  const busyPath = await postProblem(page, busy);

  const face = async (who: string, path: string) => {
    await signInTo(page, `${who} ${run}`, path);
    await page.getByRole("button", { name: "I face this too" }).click();
    await expect(page.getByText("You face this too.")).toBeVisible();
  };
  await face("Asha", mildPath);
  await face("Bala", busyPath);
  await face("Chitra", busyPath);

  await page.goto("/");
  await page.getByRole("navigation", { name: "Feed" }).getByRole("link", { name: "Trending" }).click();
  await expect(page).toHaveURL(/\/trending$/);

  // Other tests' Problems share this database, so compare only this run's Problems with each other.
  const titles = await page.getByRole("article").getByRole("heading").getByRole("link").allTextContents();
  expect(titles).toContain(busy);
  expect(titles).toContain(mild);
  expect(titles.indexOf(busy)).toBeLessThan(titles.indexOf(mild));
  expect(titles).not.toContain(quiet); // nobody faced it: no activity
});
