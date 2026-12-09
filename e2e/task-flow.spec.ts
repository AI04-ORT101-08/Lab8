import { test, expect } from "@playwright/test";

test("create a task, move it to Doing, then delete it", async ({ page }) => {
  const title = `E2E task ${Date.now()}`;
  await page.goto("/");

  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Assignee", { exact: true }).fill("Lan");
  await page.getByRole("button", { name: "Add" }).click();

  const todo = page.getByRole("region", { name: "To do" });
  await expect(todo.getByText(title)).toBeVisible();

  await todo.getByRole("article").filter({ hasText: title }).getByRole("button", { name: "Move to Doing" }).click();
  const doing = page.getByRole("region", { name: "Doing" });
  await expect(doing.getByText(title)).toBeVisible();
  await expect(todo.getByText(title)).toHaveCount(0);

  page.once("dialog", d => d.accept());
  await doing.getByRole("article").filter({ hasText: title }).getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText(title)).toHaveCount(0);
});


