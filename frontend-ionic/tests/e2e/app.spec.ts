import { expect, test } from '@playwright/test';

test('visits the app root url', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/tabs\/teachers$/);
  await expect(page.locator('ion-title')).toContainText('Profesores');
});

test('login page renders the sign-in form', async ({ page }) => {
  await page.goto('/login');
  await expect(page.locator('ion-title')).toContainText('Iniciar sesión');
});
