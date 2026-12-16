// The whole customer journey across all three Workers, with nothing faked.
// Set E2E_LANDING_URL (for example http://127.0.0.1:8789) to run it.
import { expect, test } from '@playwright/test';
import { buyer, fillCheckout, placeOrder, signIn } from './helpers.js';

const landing = process.env.E2E_LANDING_URL;

test.skip(!landing, 'E2E_LANDING_URL is not set');

test('main website to a delivered order, through Casual Wear, the admin panel and Track order', async ({ page, browser, baseURL }) => {
  // js/config.js names the live shop. Send the page to the shop under test instead, and stop if that did not work.
  await page.route('**/js/config.js', (route) => route.fulfill({
    contentType: 'text/javascript', body: `window.UPOD_STORE_URL = ${JSON.stringify(baseURL)};`,
  }));
  await page.route('https://shop.upodhoukon.com/**', (route) => route.abort());
  const visitor = `Visitor ${Date.now()}`;

  await test.step('contact form reaches the API across origins', async () => {
    await page.goto(landing);
    expect(await page.evaluate(() => window.UPOD_STORE_URL)).toBe(baseURL);
    await page.locator('#contact-form #name').fill(visitor);
    await page.locator('#contact-form #email').fill(`visitor${Date.now()}@example.com`);
    await page.locator('#contact-form #message').fill('Do you deliver to Howrah?');
    await page.locator('#contact-form button[type=submit]').click();
    await expect(page.locator('#contact-status')).toContainText('Your message was received');
  });

  await test.step('Shop, Casual Wear, the black transition, a product', async () => {
    await page.goto(landing);
    await page.getByRole('link', { name: 'Shop', exact: true }).click();
    await expect(page).toHaveURL(/\/shop$/);
    await page.locator('main').getByRole('link', { name: /Casual Wear/ }).click();
    await expect(page.getByTestId('curtain')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Casual Wear', level: 1 })).toBeVisible();
    await expect(page.getByTestId('curtain')).toHaveCount(0);
    await page.getByRole('link', { name: 'View all casual wear' }).click();
    await page.getByRole('searchbox').fill('oversized');
    await page.getByRole('link', { name: 'Oversized T-Shirt' }).click();
    await page.getByRole('radio', { name: 'M', exact: true }).check({ force: true });
    await page.getByRole('button', { name: 'Increase quantity' }).click();
  });

  let code;
  await test.step('Cash on Delivery order', async () => {
    await page.getByRole('button', { name: 'Buy Now' }).click();
    await page.getByRole('link', { name: 'Proceed to Checkout' }).click();
    await fillCheckout(page, { ...buyer(), 'Full Name': visitor });
    await placeOrder(page);
    await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();
    code = new URL(page.url()).searchParams.get('order');
    await page.reload();
    await expect(page.getByText(code)).toBeVisible();
    await expect(page.getByText('Oversized T-Shirt (M) x 2')).toBeVisible();
  });

  // Someone else's browser: only the Order ID, no receipt token and no admin session.
  const stranger = await browser.newPage();
  const tracked = async (status) => {
    await stranger.goto('/track');
    await stranger.getByLabel('Order ID').fill(code.toLowerCase());
    await stranger.getByRole('button', { name: 'Track order' }).click();
    await expect(stranger.getByRole('heading', { name: status })).toBeVisible();
    const seen = await stranger.locator('body').innerText();
    for (const secret of [visitor, 'Test Road', 'Oversized', '₹']) expect(seen).not.toContain(secret);
  };
  await test.step('the order waits for the shop: nothing is confirmed by ordering', () => tracked('Pending Confirmation'));

  await test.step('the store owner sees the order and the message', async () => {
    await signIn(page);
    const row = page.getByRole('row').filter({ hasText: code });
    await expect(row).toContainText(visitor);
    await expect(row).toContainText('Pending Confirmation');
    await row.getByRole('button', { name: 'Confirm' }).click();
    await page.getByRole('button', { name: 'Confirm order' }).click();
    await page.getByRole('button', { name: 'OK' }).click();
    await expect(row).toContainText('Confirmed');
    await page.goto('/admin/messages');
    await expect(page.getByText(visitor)).toBeVisible();
  });
  await test.step('the customer sees Confirmed', () => tracked('Confirmed'));

  for (const status of ['Processing', 'Shipped', 'Delivered']) {
    await test.step(`${status} reaches the customer`, async () => {
      await page.goto('/admin/orders');
      const row = page.getByRole('row').filter({ hasText: code });
      await row.getByRole('button', { name: 'Update' }).click();
      await page.getByLabel('Status:', { exact: true }).selectOption({ label: status });
      await page.getByRole('button', { name: 'Update Status' }).click();
      await page.getByRole('button', { name: 'OK' }).click();
      await expect(row).toContainText(status);
      await tracked(status);
    });
  }
  await stranger.close();
});
