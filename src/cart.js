import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { api, formatPaise } from './api.js';

// API limits: 50 distinct items per order, 100 of each.
const MAX_ITEMS = 50;
export const maxQuantity = (product) => Math.min(product.stock, 100);

const toCartItem = ({ id, name, emoji, size, image_url, price_paise, stock }, quantity) =>
  ({ id, name, emoji, size, image_url, price_paise, stock, quantity });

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
    if (!product || product.stock < 1) {
      notices.push(`${item.name} is ${product ? 'out of stock' : 'no longer available'} and was removed from your cart.`);
      return [];
    }
    const quantity = Math.min(item.quantity, maxQuantity(product));
    if (quantity < item.quantity) notices.push(`Only ${quantity} of ${product.name} available. We updated your quantity.`);
    if (product.price_paise !== item.price_paise) {
      notices.push(`The price of ${product.name} changed from ${formatPaise(item.price_paise)} to ${formatPaise(product.price_paise)}.`);
    }
    return [toCartItem(product, quantity)];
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

  const add = (product, quantity) => {
    const existing = items.find((item) => item.id === product.id);
    const total = quantity + (existing?.quantity ?? 0);
    if (total > maxQuantity(product)) {
      toast.error('There is not enough stock to add that quantity.');
      return false;
    }
    if (!existing && items.length >= MAX_ITEMS) {
      toast.error(`A cart can hold ${MAX_ITEMS} different products.`);
      return false;
    }
    const next = toCartItem(product, total);
    setItems((previous) => existing
      ? previous.map((item) => (item.id === product.id ? next : item))
      : [...previous, next]);
    return true;
  };

  const changeQuantity = (id, change) => setItems((previous) => previous
    .map((item) => item.id === id
      ? { ...item, quantity: Math.min(maxQuantity(item), item.quantity + change) }
      : item)
    .filter((item) => item.quantity > 0));

  const remove = (id) => setItems((previous) => previous.filter((item) => item.id !== id));
  const clear = () => setCart({ items: [], notices: [] });

  const refresh = useCallback(async () => {
    const ids = itemsRef.current.map((item) => item.id);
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
