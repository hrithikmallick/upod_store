const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

// Resolves to { data, meta }. Rejects with an Error carrying code, status, details and fields.
export async function api(path, { method = 'GET', body, headers } = {}) {
  const admin = path.startsWith('/admin/');
  const raw = body instanceof Blob;
  let response;
  let result;
  try {
    response = await fetch(API_BASE + path, {
      method,
      credentials: admin ? 'include' : 'same-origin',
      headers: {
        ...(body && { 'Content-Type': raw ? body.type : 'application/json' }),
        ...(admin && method !== 'GET' && { 'X-UPOD-Request': '1' }),
        ...headers,
      },
      body: body && !raw ? JSON.stringify(body) : body,
      signal: AbortSignal.timeout(30_000),
    });
    result = await response.text();
  } catch {
    throw Object.assign(new Error('We could not reach the shop. Check your connection and try again.'), {
      code: 'network_error', status: 0,
    });
  }
  try {
    result = JSON.parse(result);
  } catch {
    result = null;
  }
  if (response.ok && result?.status === 'success') return { data: result.data, meta: result.meta ?? {} };

  if (admin && response.status === 401) window.dispatchEvent(new Event('upod:signed-out'));
  throw Object.assign(new Error(result?.message || 'Something went wrong on our side. Please try again.'), {
    code: result?.code ?? 'server_error',
    status: response.status,
    details: result?.details,
    fields: result?.fields ?? [],
  });
}

// image_url is a path on the API origin, which differs from ours only when API_BASE is absolute.
export function imageUrl(path) {
  return path ? new URL(path, new URL(API_BASE, window.location.origin)).href : '';
}

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
export const formatPaise = (paise) => rupees.format(paise / 100);
export const toPaise = (value) => Math.round(Number(value) * 100);

// The key that lets this browser read an order back. The order itself is never stored here.
const tokenKey = (code) => `upod:order:${code}`;
export const orderToken = (code) => localStorage.getItem(tokenKey(code));
export const saveOrderToken = (code, token) => localStorage.setItem(tokenKey(code), token);

export function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);
}
