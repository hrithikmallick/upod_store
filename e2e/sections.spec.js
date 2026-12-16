// The two sides of the shop, the switch between them, sizes and order tracking. Real API, local database.
import { expect, test } from '@playwright/test';
import { addToCart, buyer, fillCheckout, placeOrder, savedCart, signIn } from './helpers.js';

const side = (page) => page.evaluate(() => document.documentElement.dataset.section);
const TEE = '/casual/products/all/117'; // sold in XL, M, L and XXL; XXL is sold out

for (const [device, viewport] of Object.entries({ desktop: { width: 1280, height: 800 }, phone: { width: 390, height: 844 } })) {
  test(`the section switch is visible and plays the black transition on a ${device}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/lifestyle');
    await expect(page.getByRole('heading', { name: 'Home & Garden' })).toBeVisible();
    const toggle = page.getByRole('navigation', { name: 'Shop section' });
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await expect(toggle.getByRole('link', { name: 'Lifestyle' })).toHaveAttribute('aria-current', 'true');

    // Watch every frame. The page may only change while the curtain covers it, and never by loading again.
    await page.evaluate(() => {
      window.frames_ = [];
      (function watch() {
        const curtain = document.querySelector('.curtain');
        const covered = curtain?.classList.contains('curtain-closing')
          && curtain.getAnimations({ subtree: true }).filter((a) => a.animationName === 'curtain-shut').every((a) => a.playState === 'finished');
        window.frames_.push([document.documentElement.dataset.section, Boolean(covered)]);
        requestAnimationFrame(watch);
      })();
    });
    await toggle.getByRole('link', { name: 'Casual Wear' }).click();
    await expect(page.getByTestId('curtain')).toBeVisible();
    await expect(page).toHaveURL(/\/casual$/);
    await expect(page.getByTestId('curtain')).toHaveCount(0);
    const frames = await page.evaluate(() => window.frames_);
    expect(frames[frames.findIndex(([section]) => section === 'casual')][1]).toBe(true);

    await expect(page.getByRole('heading', { name: 'Casual Wear', level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Footwear/ })).toBeVisible();
    await expect(page.getByText('Home & Garden')).toHaveCount(0);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(16, 16, 15)');

    await page.reload({ waitUntil: 'commit' });
    await expect.poll(() => side(page)).toBe('casual');
    await expect(toggle.getByRole('link', { name: 'Casual Wear' })).toHaveAttribute('aria-current', 'true');
    await page.goBack();
    await expect(page).toHaveURL(/\/lifestyle$/);
    expect(await side(page)).toBe('lifestyle');
  });
}

test('reduced motion switches at once, without the curtain', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lifestyle');
  await page.evaluate(() => {
    window.curtains = 0;
    new MutationObserver(() => { window.curtains += document.querySelectorAll('.curtain').length; }).observe(document.body, { childList: true, subtree: true });
  });
  await page.getByRole('navigation', { name: 'Shop section' }).getByRole('link', { name: 'Casual Wear' }).click();
  await expect(page.getByRole('heading', { name: 'Casual Wear', level: 1 })).toBeVisible();
  expect(await page.evaluate(() => window.curtains)).toBe(0);
});

test('old links and links to the wrong section still arrive', async ({ page }) => {
  for (const [from, to] of [
    ['/categories', /\/lifestyle$/],
    ['/categories/products/home-garden', /\/lifestyle\/products\/home-garden$/],
    ['/categories/products/jeans', /\/casual\/products\/jeans$/],
    ['/lifestyle/products/jeans', /\/casual\/products\/jeans$/],
    ['/lifestyle/products/all/117', /\/casual\/products\/all\/117$/],
    ['/cart/cart', /\/casual\/cart$/], // the section used last
  ]) {
    await page.goto(from);
    await expect(page, from).toHaveURL(to);
  }
  await page.goto('/nowhere');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('each size is its own cart line with its own stock', async ({ page }) => {
  await page.goto(TEE);
  await expect(page.getByRole('radio', { name: /XXL/ })).toBeDisabled();
  await page.getByRole('button', { name: 'Add to Cart' }).click();
  await expect(page.getByText('Choose a size first.')).toBeVisible();
  expect(await savedCart(page)).toEqual([]);

  const pick = (size) => page.getByRole('radio', { name: size, exact: true }).check({ force: true });
  for (const size of ['M', 'L', 'M']) {
    await pick(size);
    await page.getByRole('button', { name: 'Add to Cart' }).click();
  }
  await expect.poll(async () => (await savedCart(page)).map((item) => [item.size, item.quantity])).toEqual([['M', 2], ['L', 1]]);

  await page.goto('/casual/cart');
  await page.getByRole('button', { name: 'Remove Oversized T-Shirt, size L' }).click();
  await expect(page.locator('.cart-item')).toHaveCount(1);
  await page.getByRole('link', { name: 'Proceed to Checkout' }).click();
  const sent = page.waitForRequest((request) => request.method() === 'POST' && request.url().endsWith('/api/orders'));
  await fillCheckout(page, buyer());
  await placeOrder(page);
  expect((await sent).postDataJSON().items).toEqual([{ product_id: 117, size: 'M', quantity: 2 }]);
  await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();
  await expect(page.getByText('Oversized T-Shirt (M) x 2')).toBeVisible();

  // From the receipt to tracking, and rejecting gives the stock back.
  const code = new URL(page.url()).searchParams.get('order');
  await page.getByRole('link', { name: 'Track this order' }).click();
  await expect(page.getByRole('heading', { name: 'Pending Confirmation' })).toBeVisible();
  const stockOfM = async () => (await (await page.request.get('/api/products/117')).json()).data.sizes.find(({ size }) => size === 'M').stock;
  const before = await stockOfM();
  await signIn(page);
  const row = page.getByRole('row').filter({ hasText: code });
  await row.getByRole('button', { name: 'Reject' }).click();
  await page.getByLabel(/Reason/).fill('Test order');
  await page.getByRole('button', { name: 'Reject order' }).click();
  await expect(page.getByText(`Order ${code} is cancelled`)).toBeVisible();
  expect(await stockOfM()).toBe(before + 2);
  await page.goto(`/track?order=${code}`);
  await expect(page.getByRole('heading', { name: 'Cancelled' })).toBeVisible();
  await expect(page.getByText('Test order')).toHaveCount(0);
});

test('an unknown Order ID is explained and can be corrected', async ({ page }) => {
  await page.goto('/track');
  for (const wrong of ['UPOD-00000000', "' OR 1=1 --", '../products/117']) {
    await page.getByLabel('Order ID').fill(wrong);
    await page.getByRole('button', { name: 'Track order' }).click();
    await expect(page.getByRole('alert')).toContainText('We couldn’t find that order');
  }
});

test('saved products are still there after a reload', async ({ page }) => {
  await page.goto('/casual/products/footwear');
  await page.getByRole('button', { name: 'Wishlist: White Sneakers' }).click();
  await page.reload();
  await page.locator('aside').getByLabel(/Saved products \(1\)/).check();
  await expect(page.locator('.product-card')).toHaveCount(1);
  await expect(page.locator('.product-card')).toContainText('White Sneakers');
});

test('admin sells a hoodie by size in a new Casual Wear category, then moves and deletes it', async ({ page }) => {
  await signIn(page);
  const stamp = Date.now();
  const category = `E2E Casual ${stamp}`;
  await page.goto('/admin/categories');
  await page.getByRole('textbox', { name: 'Name' }).fill(category);
  await page.getByLabel('Shop section').selectOption({ label: 'Casual Wear' });
  await page.getByRole('button', { name: 'Save category' }).click();
  await expect(page.getByText('Category created.')).toBeVisible();

  const name = `E2E Hoodie ${stamp}`;
  await page.goto('/admin/products/create');
  await page.getByLabel('Product Name').fill(name);
  await page.getByLabel('Category', { exact: true }).selectOption({ label: category });
  await expect(page.getByLabel('Shop section')).toContainText('Same as its category (Casual Wear)');
  await page.getByLabel('Price', { exact: true }).fill('1200');
  await page.getByRole('button', { name: 'Add S, M, L and XL' }).click();
  await page.getByLabel('Stock of size M').fill('4');
  await page.getByRole('button', { name: 'Remove size XL' }).click();
  await page.getByRole('button', { name: 'Save Product' }).click();
  await expect(page.getByText('Product created successfully!')).toBeVisible();

  await page.goto('/casual');
  await page.getByRole('link', { name: new RegExp(`^${category}`) }).click();
  await page.getByRole('link', { name, exact: true }).click();
  await expect(page.getByRole('radio', { name: 'M', exact: true })).toBeEnabled();
  await expect(page.getByRole('radio', { name: /^S/ })).toBeDisabled();
  const id = page.url().split('/').pop();

  await page.goto(`/admin/products/update/${id}`);
  await page.getByLabel('Shop section').selectOption({ label: 'Lifestyle' });
  await page.getByLabel('Stock of size S').fill('2');
  await page.getByRole('button', { name: 'Update Product', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/products$/);
  await page.goto(`/casual/products/all/${id}`);
  await expect(page).toHaveURL(new RegExp(`/lifestyle/products/all/${id}$`));
  await expect(page.getByRole('radio', { name: 'S', exact: true })).toBeEnabled();

  await page.goto('/admin/products');
  await page.getByLabel('Search products').fill(name);
  const row = page.getByRole('row').filter({ hasText: name });
  await expect(row).toContainText('S: 2, M: 4, L: 0');
  await row.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Yes, delete it' }).click();
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(row).toHaveCount(0);
  expect((await page.request.get(`/api/products/${id}`)).status()).toBe(404);

  // A product somebody ordered stays, so old orders keep making sense.
  await page.getByLabel('Search products').fill('Oversized T-Shirt');
  await page.getByRole('row').filter({ hasText: 'SEED-017' }).getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Yes, delete it' }).click();
  await expect(page.getByText('Not deleted')).toBeVisible();

  await page.goto('/admin/categories');
  await page.getByLabel('Category to edit').selectOption({ label: category });
  await page.getByRole('button', { name: /^Deactivate/ }).click();
  await expect(page.getByText(/is now inactive/)).toBeVisible();
});

test('a cart saved before sizes existed asks for a size again', async ({ page }) => {
  await page.goto('/casual');
  await page.evaluate(() => localStorage.setItem('cart', JSON.stringify([
    { id: 117, name: 'Oversized T-Shirt', size: 'M, L', price_paise: 45000, stock: 5, quantity: 1 }])));
  await page.goto('/casual/cart');
  await expect(page.getByText('not available in the size you had')).toBeVisible();
  await expect(page.getByText('Your cart is empty')).toBeVisible();
  await addToCart(page, '/casual/products/footwear/131'); // one size only: nothing to choose
  expect((await savedCart(page))[0].size).toBe('S');
});
