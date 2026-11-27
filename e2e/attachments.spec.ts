import { expect, test, type Browser } from "@playwright/test";
import { postProblem, signInTo } from "./helpers";

// A 1x1 transparent PNG, enough for the browser to render an <img>.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

async function otherSession(browser: Browser, name: string, path: string) {
  const page = await (await browser.newContext()).newPage();
  await signInTo(page, name, path);
  return page;
}

test("the author attaches a screenshot, a document and a link; readers open them", async ({ page, browser }, testInfo) => {
  const run = testInfo.project.name;
  await signInTo(page, `Poster ${run}`);
  const problemPath = await postProblem(page, `Broken footbridge steps (${run})`);
  await expect(page.getByText("No screenshots, documents or links yet.")).toBeVisible();

  await page.getByRole("link", { name: "Add or remove attachments" }).click();
  await expect(page).toHaveURL(new RegExp(`${problemPath}/edit#attachments$`));

  // A link needs https.
  await page.getByLabel("Address (https://…)").fill("http://example.com/report");
  await page.getByRole("button", { name: "Add link" }).click();
  await expect(page.getByText("Links must start with https://.")).toBeVisible();
  await expect(page.getByLabel("Address (https://…)")).toHaveValue("http://example.com/report"); // kept
  await page.getByLabel("Address (https://…)").fill("https://example.com/report");
  await page.getByLabel("Label (optional)").fill("Council report");
  await page.getByRole("button", { name: "Add link" }).click();
  const list = page.getByRole("list", { name: "Attachments" });
  await expect(list.getByText("Council report")).toBeVisible();

  // A wrong file type is refused with a clear message; a screenshot and a document go up.
  await page.getByLabel(/Image, PDF, text, CSV or Office document/).setInputFiles({ name: "tool.exe", mimeType: "application/x-msdownload", buffer: Buffer.from("MZ") });
  await page.getByRole("button", { name: "Upload" }).click();
  await expect(page.getByText("Only images, PDFs, text, CSV and Office documents can be shared.")).toBeVisible();
  await page.getByLabel(/Image, PDF, text, CSV or Office document/).setInputFiles({ name: "steps.png", mimeType: "image/png", buffer: PNG });
  await page.getByRole("button", { name: "Upload" }).click();
  await expect(list.getByText("steps.png")).toBeVisible();
  await page.getByLabel(/Image, PDF, text, CSV or Office document/).setInputFiles({ name: "measurements.txt", mimeType: "text/plain", buffer: Buffer.from("Step 3: 12cm gap\n") });
  await page.getByRole("button", { name: "Upload" }).click();
  await expect(list.getByText("measurements.txt")).toBeVisible();

  // Readers see the screenshot, can download the document and follow the link; they cannot change anything.
  const reader = await otherSession(browser, `Reader ${run}`, problemPath);
  const shot = reader.getByRole("list", { name: "Screenshots" }).getByRole("img", { name: "steps.png" });
  await expect(shot).toBeVisible();
  expect((await reader.request.get((await shot.getAttribute("src"))!)).headers()["content-type"]).toBe("image/png");
  const docs = reader.getByRole("list", { name: "Documents and links" });
  const download = await reader.request.get((await docs.getByRole("link", { name: "measurements.txt" }).getAttribute("href"))!);
  expect(await download.text()).toBe("Step 3: 12cm gap\n");
  await expect(docs.getByRole("link", { name: "Council report" })).toHaveAttribute("href", "https://example.com/report");
  await expect(reader.getByRole("link", { name: "Add or remove attachments" })).toHaveCount(0);
  await reader.goto(`${problemPath}/edit`);
  await expect(reader.getByText("This page could not be found.")).toBeVisible();

  // The author removes the document.
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: 'Remove "measurements.txt"' }).click();
  await expect(list.getByText("measurements.txt")).toHaveCount(0);
  await expect(list.getByText("steps.png")).toBeVisible();
});
