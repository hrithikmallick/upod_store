// The whole customer journey across all three Workers, with nothing faked.
// Set E2E_LANDING_URL (for example http://127.0.0.1:8789) to run it.
import { expect, test } from '@playwright/test';
import { ADMIN_KEY, buyer, fillCheckout, placeOrder } from './helpers.js';

const landing = process.env.E2E_LANDING_URL;

test.skip(!landing, 'E2E_LANDING_URL is not set');

test('landing page to the order in the admin panel', async ({ page }) => {
  const visitor = `Visitor ${Date.now()}`;

  await test.step('contact form reaches the API across origins', async () => {
    await page.goto(landing);
    await page.locator('#contact-form #name').fill(visitor);
    await page.locator('#contact-form #email').fill(`visitor${Date.now()}@example.com`);
    await page.locator('#contact-form #message').fill('Do you deliver to Howrah?');
    await page.locator('#contact-form button[type=submit]').click();
    await expect(page.locator('#contact-status')).toContainText('Your message was received');
  });

  await test.step('Shop Now opens the catalogue', async () => {
    await page.goto(landing);
    await page.getByRole('link', { name: 'Shop Now' }).first().click();
    await expect(page).toHaveURL(/\/categories\/products\/all$/);
    await page.getByRole('searchbox').fill('cutting board');
    await page.getByRole('heading', { name: 'Bamboo Cutting Board' }).click();
  });

  let code;
  await test.step('Cash on Delivery order', async () => {
    await page.getByRole('button', { name: 'Buy Now' }).click();
    await page.getByRole('button', { name: 'Proceed to Checkout' }).click();
    await fillCheckout(page, { ...buyer(), 'Full Name': visitor });
    await placeOrder(page);
    await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();
    code = new URL(page.url()).searchParams.get('order');
    await page.reload();
    await expect(page.getByText(`Order #${code}`)).toBeVisible();
  });

  await test.step('the store owner sees the order and the message', async () => {
    await page.goto('/admin/orders');
    await page.getByLabel(/access key/i).fill(ADMIN_KEY);
    await page.keyboard.press('Enter');
    const row = page.getByRole('row').filter({ hasText: code });
    await expect(row).toContainText(visitor);
    await expect(row).toContainText('PLACED');
    await page.goto('/admin/messages');
    await expect(page.getByText(visitor)).toBeVisible();
  });
});
