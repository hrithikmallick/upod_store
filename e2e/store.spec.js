// Runs against the real API Worker and its local D1 database.
import { expect, test } from '@playwright/test';
import { addToCart, buyer, fillCheckout, placeOrder, recordKeys, savedCart, signIn } from './helpers.js';

const POTS = '/lifestyle/products/home-garden/101';

test('shopper browses, orders with Cash on Delivery, and the admin confirms it', async ({ page, context }) => {
  const problems = [];
  page.on('console', (message) => { if (/content security policy/i.test(message.text())) problems.push(message.text()); });
  page.on('pageerror', (error) => problems.push(String(error)));

  await page.goto('/');
  await page.getByRole('link', { name: 'Shop now' }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await page.locator('main').getByRole('link', { name: /Lifestyle/ }).click();
  await expect(page).toHaveURL(/\/lifestyle$/);
  await expect(page.getByTestId('curtain')).toHaveCount(0);
  const card = page.getByRole('link', { name: /Home & Garden/ });
  await expect(card).toContainText('4 Products');
  await card.click();
  await expect(page).toHaveURL(/\/lifestyle\/products\/home-garden$/);
  await expect(page.getByRole('heading', { name: 'Home & Garden' })).toBeVisible();
  await expect(page.locator('.product-card')).toHaveCount(4);

  await page.getByLabel('Search products').fill('bamboo');
  await expect(page.locator('.product-card')).toHaveCount(1);
  await page.locator('.product-card').getByRole('button', { name: 'Details' }).click();
  await expect(page.getByRole('heading', { name: 'Bamboo Plant Pots' })).toBeVisible();
  await page.getByRole('button', { name: 'Add to Cart' }).click();

  await page.getByRole('link', { name: /^Cart/ }).click();
  await page.getByRole('button', { name: /Increase quantity/ }).click();
  await expect(page.getByTestId('quantity')).toHaveText('2');
  await page.reload();
  await expect(page.getByTestId('quantity')).toHaveText('2');
  await expect(page.getByText('₹49.98').first()).toBeVisible();

  await page.getByRole('link', { name: 'Proceed to Checkout' }).click();
  await expect(page.getByText('Cash on Delivery.')).toBeVisible();
  const customer = buyer();
  await fillCheckout(page, { ...customer, 'Phone Number': '12345' });
  await placeOrder(page);
  expect(await page.getByLabel('Phone Number').evaluate((input) => input.validity.patternMismatch)).toBe(true);
  await expect(page).toHaveURL(/\/checkout$/);

  await fillCheckout(page, customer);
  await placeOrder(page);
  await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();
  const code = new URL(page.url()).searchParams.get('order');
  expect(code).toMatch(/^UPOD-/);
  expect(await savedCart(page)).toEqual([]);

  // A reload and a new tab show the same stored order, and no personal details were kept in the browser.
  await page.reload();
  await expect(page.getByText(code)).toBeVisible();
  const tab = await context.newPage();
  await tab.goto(page.url());
  await expect(tab.getByText(code)).toBeVisible();
  await expect(tab.getByText('Bamboo Plant Pots x 2')).toBeVisible();
  await expect(tab.getByText(/Cash on Delivery: please pay ₹49\.98/)).toBeVisible();
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
  for (const detail of [customer['Phone Number'], 'Test Buyer', '1 Test Road']) expect(stored).not.toContain(detail);
  await tab.close();

  await signIn(page);
  const row = page.getByRole('row').filter({ hasText: code });
  await expect(row).toContainText('Pending Confirmation');
  await expect(row).toContainText('₹49.98');
  await row.getByRole('button', { name: 'View' }).click();
  await expect(page.locator('.swal2-popup')).toContainText('1 Test Road');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await row.getByRole('button', { name: 'Confirm' }).click();
  await page.getByRole('button', { name: 'Confirm order' }).click();
  await expect(page.getByText(`Order ${code} is confirmed`)).toBeVisible();
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(row).toContainText('Confirmed');
  await expect(row.getByRole('button', { name: 'Confirm' })).toHaveCount(0);

  expect(problems).toEqual([]);
});

test('a lost answer, a server error and a reload still give exactly one order', async ({ page }) => {
  const keys = recordKeys(page);
  const answers = [];
  let attempt = 0;
  await page.route('**/api/orders', async (route) => {
    attempt += 1;
    if (attempt === 1) return route.fulfill({ status: 500, json: { status: 'error', code: 'server_error', message: 'down' } });
    const response = await route.fetch();
    answers.push(await response.json());
    // The order is stored, but the shopper never hears about it.
    return attempt === 2 ? route.abort() : route.fulfill({ response });
  });

  await addToCart(page, '/categories/products/kitchen/109');
  await page.goto('/cart/checkout');
  const customer = buyer();
  await fillCheckout(page, customer);
  for (const expected of [1, 2]) {
    await placeOrder(page);
    await expect(page.getByRole('alert')).toContainText('safe to press Place Order again');
    expect(keys).toHaveLength(expected);
    expect(await savedCart(page)).toHaveLength(1);
  }

  await page.reload();
  await fillCheckout(page, customer);
  await placeOrder(page);
  await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();
  expect(new Set(keys).size).toBe(1);
  expect(answers[1].meta.replayed).toBe(true);
  expect(answers[1].data.order_code).toBe(answers[0].data.order_code);
  expect(await savedCart(page)).toEqual([]);

  await signIn(page);
  await expect(page.getByRole('row').filter({ hasText: customer['Phone Number'] })).toHaveCount(1);
});

test('a double click places one order', async ({ page }) => {
  const keys = recordKeys(page);
  await addToCart(page, POTS);
  await page.goto('/cart/checkout');
  await fillCheckout(page, buyer());
  await page.getByRole('button', { name: 'Place Order' }).dblclick();
  await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();
  expect(keys).toHaveLength(1);
});

test('admin creates a product with a photo, edits it, hides and restores it, and deletes it', async ({ page }) => {
  await signIn(page);
  const name = `E2E Mug ${Date.now()}`;
  await page.goto('/admin/products/create');
  await page.getByLabel('Product Name').fill(name);
  await page.getByLabel('Category', { exact: true }).selectOption({ label: 'Kitchen' });
  await page.getByLabel('Price', { exact: true }).fill('100.10');
  await page.getByLabel('Discount Percentage (%)').fill('10');
  await page.getByLabel('Stock', { exact: true }).fill('3');
  await page.getByLabel('Emoji').fill('☕');
  await page.getByLabel('Product Image').setInputFiles('src/assets/img/hero.jpg');
  const upload = page.waitForRequest((request) => request.url().endsWith('/image'));
  await page.getByRole('button', { name: 'Save Product' }).click();
  const image = await upload;
  expect(image.headers()['content-type']).toBe('image/jpeg');
  await expect(page.getByText('Product created successfully!')).toBeVisible();

  await page.goto('/admin/products');
  await page.getByLabel('Search products').fill(name);
  const row = page.getByRole('row').filter({ hasText: name });
  await expect(row).toContainText('₹90.09');
  await expect.poll(() => row.getByRole('img').evaluate((img) => img.naturalWidth)).toBe(1200);

  await row.getByRole('link', { name: 'Edit' }).click();
  await expect(page.getByLabel('Product Name')).toHaveValue(name);
  // Someone else changes the stock first: the edit is refused, then succeeds with the new number.
  const id = page.url().split('/').pop();
  await page.evaluate((path) => fetch(path, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json', 'X-UPOD-Request': '1' }, body: '{"stock":2,"expected_stock":3}',
  }), `/api/admin/products/${id}`);
  await page.getByLabel('Stock', { exact: true }).fill('9');
  await page.getByRole('button', { name: 'Update Product', exact: true }).click();
  await expect(page.getByText('The stock changed to 2')).toBeVisible();
  await page.getByRole('button', { name: 'OK' }).click();
  await page.getByLabel('Stock', { exact: true }).fill('7');
  await page.getByRole('button', { name: 'Update Product', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/products$/);

  await page.getByLabel('Search products').fill(name);
  await row.getByRole('button', { name: 'Hide' }).click();
  await page.getByRole('button', { name: 'Yes, hide it' }).click();
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(row).toContainText('hidden');
  expect((await page.request.get(`/api/products/${id}`)).status()).toBe(404);
  await row.getByRole('button', { name: 'Show' }).click();
  await page.getByRole('button', { name: 'Yes, show it' }).click();
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(row.getByRole('button', { name: 'Hide' })).toBeVisible();

  await row.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Yes, delete it' }).click();
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(row).toHaveCount(0);
});

test('admin manages categories and returns to sign-in when the session ends', async ({ page, context }) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Categories' }).click();
  const name = `E2E Category ${Date.now()}`;
  const sub = `E2E Sub ${Date.now()}`; // names are unique across the whole shop
  await page.getByRole('textbox', { name: 'Name' }).fill(name);
  await page.getByRole('button', { name: 'Save category' }).click();
  await expect(page.getByText('Category created.')).toBeVisible();
  await page.getByLabel('Category to edit').selectOption({ label: name });
  await page.getByRole('textbox', { name: 'Name' }).fill(`${name} renamed`);
  await page.getByRole('button', { name: 'Save category' }).click();
  await expect(page.getByText('Category saved.')).toBeVisible();
  await page.getByLabel('Parent category').selectOption({ label: `${name} renamed` });
  await page.getByRole('textbox', { name: 'Name' }).fill(sub);
  await page.getByRole('button', { name: 'Save category' }).click();
  await expect(page.getByText('Category created.')).toBeVisible();
  await page.getByLabel('Category to edit').selectOption({ label: sub });
  const rename = page.waitForRequest((request) => request.method() === 'PATCH');
  await page.getByRole('button', { name: 'Save category' }).click();
  expect((await rename).postDataJSON()).toEqual({ name: sub }); // an unseen description is not overwritten
  await expect(page.getByText('Category saved.')).toBeVisible();
  await page.getByLabel('Category to edit').selectOption({ label: sub });
  await page.getByRole('button', { name: `Deactivate ${sub}` }).click();
  await expect(page.getByText(`${sub} is now inactive.`)).toBeVisible();
  await expect(page.getByLabel('Category to edit').getByRole('option', { name: `${sub} (inactive)` })).toBeAttached();
  await page.getByLabel('Parent category').selectOption({ label: 'Top-level categories' });
  await page.getByLabel('Category to edit').selectOption({ label: `${name} renamed` });
  await page.getByRole('button', { name: /^Deactivate/ }).click();
  await expect(page.getByText(/is now inactive/)).toBeVisible();

  await page.getByRole('link', { name: 'Contact messages' }).click();
  await expect(page.getByRole('heading', { name: 'Contact messages' })).toBeVisible();
  await context.clearCookies();
  await page.getByRole('link', { name: 'Product List' }).click();
  await expect(page.getByText('Your session has ended. Please sign in again.')).toBeVisible();
  await page.getByLabel('Access key').fill('wrong');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByText('That access key is not correct.')).toBeVisible();
});
