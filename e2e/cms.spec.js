// Changing the websites from the admin panel. Set E2E_LANDING_URL to include the main website.
import { expect, test } from '@playwright/test';
import { addToCart, buyer, fillCheckout, placeOrder, signIn } from './helpers.js';

const landing = process.env.E2E_LANDING_URL;
const TOUCHED = ['store-home', 'landing-home'];
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

const admin = (page, path, method = 'GET', body) => page.evaluate(async ([url, options]) => (await fetch('/api/admin' + url, options)).json(), [
  path, { method, headers: { 'X-UPOD-Request': '1', 'Content-Type': 'application/json' }, ...(body && { body: JSON.stringify(body) }) },
]);

const section = (page, name) => page.locator('.content-sections > li').filter({ has: page.locator('strong', { hasText: new RegExp('^' + name + '$') }) });
const publish = async (page) => {
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByText('Published. Visitors now see this version.')).toBeVisible();
};
const pick = async (page, menu, name) => {
  await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Website content' }).click();
  await page.getByRole('region', { name: menu }).getByRole('link', { name }).click();
};

let before;
test.beforeEach(async ({ page }) => {
  await signIn(page);
  before = {};
  for (const name of TOUCHED) before[name] = (await admin(page, '/content/' + name)).data.body;
});
test.afterEach(async ({ page }) => {
  await page.goto('/admin');
  for (const name of TOUCHED) {
    await admin(page, '/content/' + name, 'PUT', before[name]);
    await admin(page, '/content/' + name + '/publish', 'POST');
  }
});

test('a text, a picture and a section go from draft to preview to the live shop, and back', async ({ page, browser, baseURL }) => {
  const visitor = await (await browser.newContext({ baseURL })).newPage();
  const look = async () => { await visitor.goto('/'); return visitor.locator('main'); };

  await pick(page, 'Shop', /Shop home page/);
  await section(page, 'Picture and text').getByRole('button', { name: /^Picture and text/ }).click();
  await page.getByLabel('Heading', { exact: true }).fill('Made by hand,\n*for you.*');

  await test.step('upload a picture and use it', async () => {
    await page.getByRole('button', { name: 'Change picture' }).click();
    await page.getByRole('dialog').locator('input[type=file]').setInputFiles({ name: `cms-${Date.now()}.png`, mimeType: 'image/png', buffer: PIXEL });
    await expect(page.locator('.image-field > div > img')).toHaveAttribute('src', /^\/api\/media\/\d+\?v=/);
  });

  await test.step('add a section, move it up and hide another', async () => {
    await page.getByLabel('Add a section').selectOption({ label: 'Service row' });
    await page.getByRole('button', { name: 'Add section' }).click();
    const added = section(page, 'Service row').nth(1);
    await added.getByRole('button', { name: 'Add service' }).click();
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Fill these in before you publish: Service row, Service 1, Text');
    await added.getByLabel('Text', { exact: true }).fill('Gift wrapping');
    await added.getByRole('button', { name: 'Move Service row up' }).click();
    await section(page, 'Categories').getByRole('button', { name: 'Hide Categories' }).click();
  });

  await test.step('a draft is only in the preview', async () => {
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.getByText('Draft saved, not published')).toBeVisible();
    const opening = page.waitForEvent('popup');
    await page.getByRole('button', { name: 'Preview' }).click();
    const preview = await opening;
    await expect(preview.getByRole('heading', { level: 1 })).toHaveText('Made by hand,for you.');
    await expect(preview.getByText('Gift wrapping')).toBeVisible();
    await preview.close();
    await expect((await look()).getByRole('heading', { level: 1 })).not.toContainText('Made by hand');
  });

  await test.step('publish', async () => {
    await publish(page);
    const main = await look();
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Made by hand,for you.');
    await expect(main.getByText('Gift wrapping')).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Shop by category' })).toHaveCount(0);
    expect(await main.locator('.store-hero-media img').evaluate((image) => image.decode().then(() => image.naturalWidth))).toBe(1);
  });

  await test.step('bring back the earlier version', async () => {
    await page.getByText('Earlier versions').click();
    await page.locator('.content-versions').getByRole('button', { name: /^Open/ }).first().click();
    await publish(page);
    const main = await look();
    await expect(main.getByRole('heading', { level: 1 })).not.toContainText('Made by hand');
    await expect(main.getByRole('heading', { name: 'Shop by category' })).toBeVisible();
  });
});

test('deleting a section asks first, and leaving the page keeps a draft', async ({ page }) => {
  await pick(page, 'Shop', /Shop home page/);
  await page.getByRole('button', { name: 'Delete Service row' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(section(page, 'Service row')).toHaveCount(1);
  await page.getByRole('button', { name: 'Delete Service row' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(section(page, 'Service row')).toHaveCount(0);
  await page.getByRole('link', { name: 'All pages' }).click();
  await expect(page.getByRole('link', { name: /Shop home page/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('link', { name: /Shop home page/ })).toContainText('Draft, not published');
  await page.getByRole('link', { name: /Shop home page/ }).click();
  await page.getByRole('button', { name: 'Discard changes' }).click();
  await page.locator('.swal2-confirm').click();
  await expect(page.getByText('Your changes were discarded.')).toBeVisible();
  await expect(section(page, 'Service row')).toHaveCount(1);
});

test('the shop still opens when the content cannot be loaded', async ({ page }) => {
  await page.route('**/api/content', (route) => route.abort());
  await page.evaluate(() => localStorage.removeItem('upod:content'));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Everyday goods');
});

test('the main website follows the admin panel', async ({ page, browser }) => {
  test.skip(!landing, 'E2E_LANDING_URL is not set');
  const visitor = await browser.newPage();
  const sections = () => visitor.locator('body > [data-section]:not([data-fixed])').evaluateAll((all) => all.map(({ dataset }) => dataset.section));
  const look = async () => { await visitor.goto(landing); await visitor.evaluate(() => window.siteContent.ready); };
  await look();
  const start = await sections();

  await pick(page, 'Main website', /Home page/);
  await section(page, 'Opening picture').getByRole('button', { name: /^Opening picture/ }).click();
  await page.getByLabel('Heading', { exact: true }).fill('Celebrate <b>Bengal</b>');
  await section(page, 'Opening picture').getByRole('button', { name: /^Opening picture/ }).click();
  await section(page, 'Instagram').getByRole('button', { name: 'Move Instagram down' }).click();
  await section(page, 'What customers say').getByRole('button', { name: 'Hide What customers say' }).click();
  await page.getByLabel('Add a section').selectOption({ label: 'About us' });
  await page.getByRole('button', { name: 'Add section' }).click();
  const added = section(page, 'About us').nth(1);
  await added.getByLabel('Heading').fill('Our workshop');
  await added.getByLabel('Text', { exact: true }).fill('Open every day.');
  await added.getByRole('button', { name: 'Choose picture' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Use about.jpg' }).click();

  const opening = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Preview' }).click();
  const preview = await opening;
  await expect(preview.locator('#hero h1')).toHaveText('Celebrate <b>Bengal</b>');
  await preview.close();

  await publish(page);
  await look();
  await expect(visitor.locator('#hero h1')).toHaveText('Celebrate <b>Bengal</b>'); // shown as text, never run as HTML
  const expected = start.filter((type) => type !== 'testimonials');
  expected.splice(1, 2, expected[2], expected[1]);
  expect(await sections()).toEqual([...expected, 'about']);
  await expect(visitor.getByRole('heading', { name: 'Our workshop' })).toBeVisible();
});

test('categories can be reordered, and an order found and corrected', async ({ page }) => {
  await page.goto('/admin/categories');
  const names = () => page.locator('.category-order li > span:first-child').allTextContents();
  await expect(page.locator('.category-order li').first()).toBeVisible();
  const start = await names();
  await page.locator('.category-order li').first().getByRole('button', { name: /down$/ }).click();
  await expect.poll(names).toEqual([start[1], start[0], ...start.slice(2)]);
  await page.locator('.category-order li').nth(1).getByRole('button', { name: /up$/ }).click();
  await expect.poll(names).toEqual(start);

  const customer = { ...buyer(), 'Full Name': `Synthetic ${Date.now()}` };
  await addToCart(page, '/lifestyle/products/kitchen/109');
  await page.goto('/lifestyle/checkout');
  await fillCheckout(page, customer);
  await placeOrder(page);
  await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();
  const code = new URL(page.url()).searchParams.get('order');

  await page.goto('/admin/orders');
  await page.getByLabel('Search orders').fill(customer['Phone Number']);
  const row = page.getByRole('row').filter({ hasText: code });
  await expect(page.getByRole('row')).toHaveCount(2);
  await row.getByRole('button', { name: 'Edit details' }).click();
  await page.getByRole('dialog').getByLabel('City').fill('Howrah');
  await page.getByRole('dialog').getByLabel('Phone').fill('12');
  await page.getByRole('button', { name: 'Save details' }).click();
  await expect(page.locator('.swal2-validation-message')).toContainText('10-digit mobile number');
  await page.getByRole('dialog').getByLabel('Phone').fill(customer['Phone Number']);
  await page.getByRole('button', { name: 'Save details' }).click();
  await expect(page.getByText('Customer details saved')).toBeVisible();
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(row).toContainText('Howrah');
});
