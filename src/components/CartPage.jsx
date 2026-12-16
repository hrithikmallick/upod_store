import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { formatPaise } from '../api.js';
import { lineKey, maxQuantity } from '../cart.js';
import { part } from '../content.js';
import ProductImage from './ProductImage.jsx';
import { OrderTotals, PageHeading, Quantity, StatePanel } from './ShopUI.jsx';

export default function CartPage({ cart: { items, notices, changeQuantity, remove, refresh, totalPaise } }) {
  const { section } = useParams();
  const texts = part('store-texts', 'cart');
  const catalog = '/' + section + '/products/all';

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <div className="shop-container page-spacing">
      <Link to={catalog} className="ui-link breadcrumb"><ArrowLeft size={16} aria-hidden="true" /> Continue Shopping</Link>
      <PageHeading title={texts.heading} />
      {!!notices.length && <ul className="shop-notice" role="status">{notices.map((notice) => <li key={notice}>{notice}</li>)}</ul>}
      {!items.length
        ? <StatePanel title={texts.emptyHeading} message={texts.emptyText} to={catalog} label="Browse products" />
        : <div className="order-layout">
          <ul className="cart-items" aria-label="Cart items">
            {items.map((item) => {
              const key = lineKey(item);
              const name = item.name + (item.size ? ', size ' + item.size : '');
              return <li className="cart-item" key={key}>
                <div className="cart-item-media"><ProductImage product={item} decorative /></div>
                <div className="cart-item-description">
                  <h2>{item.name}</h2>
                  {item.size && <p>Size: {item.size}</p>}
                  <p>{formatPaise(item.price_paise)} each</p>
                </div>
                <div className="cart-item-controls">
                  <Quantity name={name} value={item.quantity} min={0} max={maxQuantity(item)}
                    decrease={() => changeQuantity(key, -1)} increase={() => changeQuantity(key, 1)} />
                  <button type="button" className="icon-button" aria-label={'Remove ' + name} onClick={() => remove(key)}>
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </div>
                <strong className="cart-line-total">{formatPaise(item.price_paise * item.quantity)}</strong>
              </li>;
            })}
          </ul>
          <aside className="summary-card" aria-labelledby="cart-summary">
            <h2 id="cart-summary">Order Summary</h2>
            <OrderTotals subtotal={totalPaise} />
            <Link className="ui-button ui-primary full-width" to={'/' + section + '/checkout'}>Proceed to Checkout <ArrowRight size={17} aria-hidden="true" /></Link>
            <p className="summary-policy"><ShoppingBag size={17} aria-hidden="true" /> Cash on Delivery</p>
          </aside>
        </div>}
    </div>
  );
}