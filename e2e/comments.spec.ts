import { expect, test } from "@playwright/test";
import { postProblem, signInTo } from "./helpers";

test("people discuss a Problem in comments; only the commenter edits or deletes", async ({ page }, testInfo) => {
  const run = testInfo.project.name;
  await signInTo(page, `Poster ${run}`);
  const problemPath = await postProblem(page, `Street lights off after 9pm (${run})`);
  await expect(page.getByRole("heading", { name: "0 comments" })).toBeVisible();

  // Another person asks a question.
  await signInTo(page, `Asha ${run}`, problemPath);
  await page.getByLabel("Add a comment").fill("Which streets exactly?");
  await page.getByRole("button", { name: "Post comment" }).click();
  const thread = page.getByRole("list", { name: "Comments" });
  await expect(thread.getByText("Which streets exactly?")).toBeVisible();
  await expect(page.getByRole("heading", { name: "1 comment" })).toBeVisible();

  // She fixes a typo; the thread shows it was edited.
  await page.getByRole("button", { name: /Edit comment/ }).click();
  await page.getByLabel("Edit comment").fill("Which streets exactly? Ours is Gandhi Road.");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(thread.getByText("Which streets exactly? Ours is Gandhi Road.")).toBeVisible();
  await expect(thread.getByText(/edited/)).toBeVisible();

  // The Problem's author can reply but cannot edit or delete her comment.
  await signInTo(page, `Poster ${run}`, problemPath);
  await expect(page.getByRole("button", { name: /Edit comment/ })).toHaveCount(0);
  await page.getByLabel("Add a comment").fill("Gandhi Road and the two lanes behind it.");
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(page.getByRole("heading", { name: "2 comments" })).toBeVisible();
  const items = await thread.getByRole("listitem").allTextContents();
  expect(items[0]).toContain("Which streets exactly?"); // oldest first
  expect(items[1]).toContain("Gandhi Road and the two lanes");

  // She deletes her own comment.
  await signInTo(page, `Asha ${run}`, problemPath);
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: /Delete comment/ }).click();
  await expect(page.getByRole("heading", { name: "1 comment" })).toBeVisible();
  await expect(thread.getByText("Which streets exactly?")).toHaveCount(0);
});
