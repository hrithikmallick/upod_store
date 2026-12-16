// The API is faked here, to reach states a healthy API does not give.
import { expect, test } from '@playwright/test';
import { addToCart, buyer, fillCheckout, placeOrder, recordKeys, savedCart } from './helpers.js';

const product = (id, changes) => ({
  id, product_code: `T-${id}`, name: `Product ${id}`, description: 'Test', emoji: '🪴', sizes: [], section: 'lifestyle', own_section: null,
  category_id: 1, category_slug: 'home-garden', category_name: 'Home & Garden',
  subcategory_id: null, subcategory_slug: null, subcategory_name: null,
  list_price_paise: 1000, discount_paise: 0, price_paise: 1000, stock: 5, image_url: null, status: 'active', ...changes,
});
const categories = [{ id: 1, slug: 'home-garden', name: 'Home & Garden', description: '', section: 'lifestyle', product_count: 30,
  section_counts: { lifestyle: 30, casual: 0 }, subcategories: [] }];
const refuse = (status, code, extra) => ({ status, json: { status: 'error', code, message: `Refused: ${code}`, ...extra } });

// `shop.products` is the live catalog: tests change it to simulate a price or stock change.
async function fakeShop(page, products) {
  const shop = { products };
  await page.route('**/api/**', (route) => {
    const url = new URL(route.request().url());
    const reply = (data, meta) => route.fulfill({ json: { status: 'success', data, meta } });
    const id = url.pathname.match(/\/products\/(\d+)$/)?.[1];
    if (url.pathname === '/api/categories') return reply(categories);
    if (id) return reply(shop.products.find((item) => item.id === Number(id)));
    if (url.pathname === '/api/products') {
      const ids = url.searchParams.get('ids')?.split(',').map(Number);
      const found = shop.products.filter((item) => !ids || ids.includes(item.id));
      const page_ = Number(url.searchParams.get('page') ?? 1);
      const size = Number(url.searchParams.get('page_size') ?? 24);
      return reply(found.slice((page_ - 1) * size, page_ * size), { page: page_, page_size: size, total: found.length });
    }
    return route.fulfill({ status: 404, json: { status: 'error', code: 'not_found', message: 'Not Found' } });
  });
  return shop;
}

test('load more, size filter, and emoji in place of a broken image', async ({ page }) => {
  const products = Array.from({ length: 30 }, (_, index) => product(index + 1, { sizes: index === 0 ? [{ size: 'M', stock: 5 }] : [] }));
  products[0].image_url = '/api/images/1?v=2';
  await fakeShop(page, products);
  await page.goto('/categories/products/home-garden');
  const cards = page.locator('.product-card');
  await expect(cards).toHaveCount(24);
  await expect(page.getByText('Showing 24 of 30 results')).toBeVisible();
  await expect(cards.first()).toContainText('🪴');
  await expect(cards.first().getByRole('img')).toHaveCount(0);
  await page.getByRole('button', { name: 'Load more' }).click();
  await expect(cards).toHaveCount(30);
  await expect(page.getByRole('button', { name: 'Load more' })).toHaveCount(0);
  // Returning to an earlier search must not lose its first page.
  await page.getByLabel('Search products').fill('x');
  await expect(cards).toHaveCount(24);
  await page.getByLabel('Search products').fill('');
  await expect(cards).toHaveCount(30);
  await page.locator('aside').getByLabel('M', { exact: true }).check();
  await expect(cards).toHaveCount(1);
});

test('shows an error with retry while the API is down', async ({ page }) => {
  await page.route('**/api/**', (route) => route.abort());
  await page.goto('/categories/products/home-garden');
  await expect(page.getByRole('alert')).toContainText('could not reach the shop');
  await page.unroute('**/api/**');
  await fakeShop(page, [product(1)]);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.product-card')).toHaveCount(1);
});

test('the cart follows price, stock and availability, and survives carts from older versions', async ({ page }) => {
  const shop = await fakeShop(page, [product(1), product(2), product(3)]);
  await page.goto('/categories/products/home-garden');
  await page.evaluate(() => localStorage.setItem('cart', JSON.stringify([{ id: 3, productCode: 'OLD', price: 24.99, quantity: 1 }, null, 7])));
  await page.goto('/cart/cart');
  await expect(page.getByText('Your cart is empty')).toBeVisible();

  await addToCart(page, '/categories/products/home-garden/1');
  await addToCart(page, '/categories/products/home-garden/2');
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await page.getByRole('button', { name: 'Add to Cart' }).click();
  await expect.poll(async () => (await savedCart(page))[1].quantity).toBe(4);
  shop.products = [product(2, { stock: 2, price_paise: 1250 })];
  await page.goto('/cart/cart');
  await expect(page.getByText('Product 1 is no longer available and was removed')).toBeVisible();
  await expect(page.getByText('Only 2 of Product 2 available')).toBeVisible();
  await expect(page.getByText('The price of Product 2 changed from ₹10.00 to ₹12.50')).toBeVisible();
  await expect(page.getByTestId('quantity')).toHaveText('2');
  await expect(page.getByText('₹25.00').first()).toBeVisible();
});

test('a refused order keeps the cart, explains, and uses a new key only when something changed', async ({ page }) => {
  const shop = await fakeShop(page, [product(1)]);
  const keys = recordKeys(page);
  const totals = [];
  const replies = [
    refuse(422, 'validation_error', { fields: [{ field: 'customer.pincode', message: 'Unknown PIN code' }] }),
    refuse(429, 'rate_limited'),
    refuse(409, 'out_of_stock', { details: { product_id: 1, available: 1 } }),
    refuse(409, 'price_changed'),
    refuse(409, 'product_unavailable', { details: { product_id: 1 } }),
  ];
  await page.route('**/api/orders', (route) => {
    totals.push(route.request().postDataJSON().expected_total_paise);
    return route.fulfill(replies[totals.length - 1]);
  });
  await addToCart(page, '/categories/products/home-garden/1');
  await page.getByRole('button', { name: 'Add to Cart' }).click();
  await page.goto('/cart/checkout');
  await fillCheckout(page, buyer());
  const error = page.getByRole('alert');

  await placeOrder(page);
  await expect(page.getByText('Unknown PIN code')).toBeVisible();
  await expect(page.getByLabel('ZIP Code')).toHaveAttribute('aria-invalid', 'true');

  await page.getByLabel('ZIP Code').fill('700002');
  await placeOrder(page);
  await expect(error).toContainText('Refused: rate_limited');

  shop.products = [product(1, { stock: 1 })];
  await placeOrder(page);
  await expect(error).toContainText('There is not enough stock');
  await expect(page.getByText('Only 1 of Product 1 available')).toBeVisible();
  await expect(page.getByText('Product 1 x 1')).toBeVisible();

  shop.products = [product(1, { stock: 1, price_paise: 2000 })];
  await placeOrder(page);
  await expect(error).toContainText('A price changed.');
  await expect(page.getByText('from ₹10.00 to ₹20.00')).toBeVisible();

  shop.products = [];
  await placeOrder(page);
  await expect(error).toContainText('no longer available');
  await expect(page.getByText('Your cart is empty.')).toBeVisible();

  expect(totals).toEqual([2000, 2000, 2000, 1000, 2000]);
  expect(keys[1]).not.toBe(keys[0]); // the PIN code changed
  expect(keys[2]).toBe(keys[1]); // nothing changed
  expect(keys[3]).not.toBe(keys[2]); // the quantity changed
});

test('no page scrolls sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await fakeShop(page, [product(1, { name: 'A product with quite a long name for a small screen', price_paise: 123456700 }), product(2)]);
  await addToCart(page, '/categories/products/home-garden/1');
  for (const path of ['/', '/categories', '/lifestyle', '/categories/products/all', '/lifestyle/products/all',
    '/categories/products/home-garden/1', '/cart/cart', '/cart/checkout', '/cart/order-confirmation', '/shop', '/casual', '/casual/products/all',
    '/track', '/track?order=UPOD-2222', '/admin']) {
    await page.goto(path);
    if (['/categories', '/lifestyle'].includes(path)) {
      await expect(page.getByRole('heading', { name: 'Lifestyle', exact: true })).toBeVisible();
    }
    await page.waitForTimeout(700);
    const [content, screen] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(content, path).toBeLessThanOrEqual(screen);
  }
});
