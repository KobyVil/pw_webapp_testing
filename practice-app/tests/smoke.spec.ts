import { test, expect, type Page } from '@playwright/test';

async function login(page: Page, username = 'admin', password = 'admin123') {
  await page.goto('/login.html');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test.beforeEach(async ({ request }) => {
  await request.post('/api/reset');
});

test('admin can sign in', async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByTestId('stat-total')).toContainText('12');
});

test('wrong password shows an error', async ({ page }) => {
  await login(page, 'admin', 'nope');
  await expect(page.getByRole('alert')).toHaveText('Invalid username or password');
});

test('admin can add a product', async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL(/dashboard/);
  await page.goto('/product-form.html');
  await page.getByLabel('Name').fill('Web Camera');
  await page.getByLabel('Category').selectOption('Electronics');
  await page.getByLabel('Price').fill('59.9');
  await page.getByLabel('Stock').fill('5');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByRole('status')).toHaveText('Product added');
  await page.getByLabel('Search').fill('Web Camera');
  await expect(page.getByRole('row', { name: /Web Camera/ })).toBeVisible();
});

test('viewer cannot modify products', async ({ page }) => {
  await login(page, 'viewer', 'viewer123');
  await expect(page).toHaveURL(/dashboard/);
  await page.goto('/products.html');
  await expect(page.getByRole('row', { name: /Wireless Mouse/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Add product' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
});
