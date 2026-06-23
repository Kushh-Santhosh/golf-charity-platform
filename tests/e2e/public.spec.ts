import { expect, test } from "@playwright/test";

test("public journey exposes the product, charities, and auth", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /play with purpose/i })).toBeVisible();
  await page.getByRole("link", { name: /charities/i }).first().click();
  await expect(page).toHaveURL(/\/charities/);
  await expect(page.getByRole("heading", { name: /find the cause/i })).toBeVisible();
});

test("login page is usable on mobile", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});
