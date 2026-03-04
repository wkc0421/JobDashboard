import { test, expect } from '@playwright/test';

test('login page loads correctly', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  await expect(page.locator('h1')).toContainText('登录');
  await expect(page.locator('input[type="text"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeVisible();
});

test('register page loads correctly', async ({ page }) => {
  await page.goto('http://localhost:3000/register');
  await expect(page.locator('h1')).toContainText('注册');
  await expect(page.locator('input[type="text"]').first()).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(page.locator('select')).toBeVisible();
});

test('can navigate to register from login', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  await page.click('text=注册');
  await expect(page).toHaveURL(/.*register/);
});

test('can navigate to login from register', async ({ page }) => {
  await page.goto('http://localhost:3000/register');
  await page.click('text=登录');
  await expect(page).toHaveURL(/.*login/);
});
