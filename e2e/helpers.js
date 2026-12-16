import { expect } from '@playwright/test';

export const ADMIN_KEY = process.env.E2E_ADMIN_KEY || 'local-dev-admin-key-not-for-production-0000';

// Synthetic customer. The phone is random because the API limits orders per phone.
export const buyer = () => ({
  'Phone Number': `9${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`,
  'Full Name': 'Test Buyer',
  Email: 'buyer@example.com',
  Address: '1 Test Road',
  City: 'Kolkata',
  'ZIP Code': '700001',
  District: 'Kolkata',
});

export async function fillCheckout(page, customer) {
  for (const [label, value] of Object.entries(customer)) await page.getByLabel(label, { exact: true }).fill(value);
}

export const placeOrder = (page) => page.getByRole('button', { name: 'Place Order' }).click();

export const savedCart = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('cart')));

export async function signIn(page) {
  await page.goto('/admin/orders');
  await page.getByLabel('Access key').fill(ADMIN_KEY);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('heading', { name: 'Admin Panel' })).toBeVisible();
}

export async function addToCart(page, path) {
  await page.goto(path);
  await page.getByRole('button', { name: 'Add to Cart' }).click();
  await expect(page.getByText(/added to cart/)).toBeVisible();
}

// Playwright's fetch routes see every request, so collect the keys of the order attempts.
export function recordKeys(page) {
  const keys = [];
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().endsWith('/api/orders')) keys.push(request.headers()['idempotency-key']);
  });
  return keys;
}
