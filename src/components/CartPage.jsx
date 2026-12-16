import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { formatPaise } from '../api.js';
import { maxQuantity } from '../cart.js';
import ProductImage from './ProductImage.jsx';
import { OrderTotals, PageHeading, Quantity, StatePanel } from './ShopUI.jsx';

export default function CartPage({ cart: { items, notices, changeQuantity, remove, refresh, totalPaise } }) {
  const isLifestyle = useLocation().pathname.startsWith('/lifestyle');
  const prefix = isLifestyle ? 'lifestyle' : 'categories';
  const catalog = '/' + prefix + '/products/all';
  const checkout = '/' + (isLifestyle ? 'lifestyle' : 'checkout') + '/checkout';

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <div className="shop-container page-spacing">
      <Link to={catalog} className="ui-link breadcrumb"><ArrowLeft size={16} aria-hidden="true" /> Continue Shopping</Link>
      <PageHeading title="Your cart" />
      {!!notices.length && <ul className="shop-notice" role="status">{notices.map((notice) => <li key={notice}>{notice}</li>)}</ul>}
      {!items.length
        ? <StatePanel title="Your cart is empty" message="Add something from the shop to get started." to={catalog} label="Browse products" />
        : <div className="order-layout">
          <ul className="cart-items" aria-label="Cart items">
            {items.map((item) => (
              <li className="cart-item" key={item.id}>
                <div className="cart-item-media"><ProductImage product={item} decorative /></div>
                <div className="cart-item-description">
                  <h2>{item.name}</h2>
                  {item.size && <p>Size: {item.size}</p>}
                  <p>{formatPaise(item.price_paise)} each</p>
                </div>
                <div className="cart-item-controls">
                  <Quantity name={item.name} value={item.quantity} min={0} max={maxQuantity(item)}
                    decrease={() => changeQuantity(item.id, -1)} increase={() => changeQuantity(item.id, 1)} />
                  <button type="button" className="icon-button" aria-label={'Remove ' + item.name} onClick={() => remove(item.id)}>
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </div>
                <strong className="cart-line-total">{formatPaise(item.price_paise * item.quantity)}</strong>
              </li>
            ))}
          </ul>
          <aside className="summary-card" aria-labelledby="cart-summary">
            <h2 id="cart-summary">Order Summary</h2>
            <OrderTotals subtotal={totalPaise} />
            <Link className="ui-button ui-primary full-width" to={checkout}>Proceed to Checkout <ArrowRight size={17} aria-hidden="true" /></Link>
            <p className="summary-policy"><ShoppingBag size={17} aria-hidden="true" /> Cash on Delivery</p>
          </aside>
        </div>}
    </div>
  );
}