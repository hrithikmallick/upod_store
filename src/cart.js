import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { api, formatPaise } from './api.js';

// API limits: 50 distinct items per order, 100 of each.
const MAX_ITEMS = 50;
export const maxQuantity = (product) => Math.min(product.stock, 100);

// A product sold by size has one cart line, and one stock, for each size.
export const lineKey = ({ id, size }) => `${id}:${size ?? ''}`;
export const stockOf = (product, size) => product.sizes.length
  ? product.sizes.find((entry) => entry.size === size)?.stock ?? 0
  : product.stock;

const toCartItem = (product, size, quantity) => ({
  id: product.id, name: product.name, emoji: product.emoji, image_url: product.image_url, price_paise: product.price_paise,
  size, stock: stockOf(product, size), quantity,
});

// Carts saved by older versions had other product ids and rupee prices, so nothing in them can be matched.
function loadCart() {
  try {
    return JSON.parse(localStorage.getItem('cart')).filter((item) =>
      [item?.id, item?.price_paise, item?.stock].every(Number.isInteger)
      && Number.isInteger(item.quantity) && item.quantity > 0);
  } catch {
    return [];
  }
}

function reconcile(items, askedIds, products) {
  const current = new Map(products.map((product) => [product.id, product]));
  const notices = [];
  const updated = items.flatMap((item) => {
    if (!askedIds.includes(item.id)) return [item];
    const product = current.get(item.id);
    const sized = Boolean(product?.sizes.length);
    const size = sized ? item.size : null;
    if (sized && !product.sizes.some((entry) => entry.size === size)) {
      notices.push(`${item.name} is not available in the size you had. Open it again to choose another.`);
      return [];
    }
    const name = item.name + (size ? ` (${size})` : '');
    if (!product || stockOf(product, size) < 1) {
      notices.push(`${name} is ${product ? 'out of stock' : 'no longer available'} and was removed from your cart.`);
      return [];
    }
    const line = toCartItem(product, size, item.quantity);
    const quantity = Math.min(item.quantity, maxQuantity(line));
    if (quantity < item.quantity) notices.push(`Only ${quantity} of ${name} available. We updated your quantity.`);
    if (product.price_paise !== item.price_paise) {
      notices.push(`The price of ${product.name} changed from ${formatPaise(item.price_paise)} to ${formatPaise(product.price_paise)}.`);
    }
    return [{ ...line, quantity }];
  });
  return { items: updated, notices };
}

export function useCart() {
  const [{ items, notices }, setCart] = useState(() => ({ items: loadCart(), notices: [] }));
  const itemsRef = useRef(items);
  const latestRefresh = useRef(0);

  useEffect(() => {
    itemsRef.current = items;
    try {
      localStorage.setItem('cart', JSON.stringify(items));
    } catch {
      // Storage is blocked or full: the cart still works until the page closes.
    }
  }, [items]);

  const setItems = (update) => setCart((previous) => ({ ...previous, items: update(previous.items) }));

  const add = (product, size, quantity) => {
    const next = toCartItem(product, size, quantity);
    const existing = items.find((item) => lineKey(item) === lineKey(next));
    next.quantity += existing?.quantity ?? 0;
    if (next.quantity > maxQuantity(next)) {
      toast.error('There is not enough stock to add that quantity.');
      return false;
    }
    if (!existing && items.length >= MAX_ITEMS) {
      toast.error(`A cart can hold ${MAX_ITEMS} different products.`);
      return false;
    }
    setItems((previous) => existing
      ? previous.map((item) => (lineKey(item) === lineKey(next) ? next : item))
      : [...previous, next]);
    return true;
  };

  const changeQuantity = (key, change) => setItems((previous) => previous
    .map((item) => lineKey(item) === key
      ? { ...item, quantity: Math.min(maxQuantity(item), item.quantity + change) }
      : item)
    .filter((item) => item.quantity > 0));

  const remove = (key) => setItems((previous) => previous.filter((item) => lineKey(item) !== key));
  const clear = () => setCart({ items: [], notices: [] });

  const refresh = useCallback(async () => {
    const ids = [...new Set(itemsRef.current.map((item) => item.id))];
    if (!ids.length) return;
    const run = ++latestRefresh.current;
    try {
      const { data } = await api(`/products?ids=${ids.join(',')}&page_size=${MAX_ITEMS}`);
      if (run === latestRefresh.current) setCart((previous) => reconcile(previous.items, ids, data));
    } catch {
      if (run === latestRefresh.current) {
        setCart((previous) => ({ ...previous, notices: ['We could not check the latest prices and stock. They are checked again when you place the order.'] }));
      }
    }
  }, []);

  return {
    items, notices, add, changeQuantity, remove, clear, refresh,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    totalPaise: items.reduce((sum, item) => sum + item.price_paise * item.quantity, 0),
  };
}
