import { Check, PackageCheck } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { formatPaise, orderToken } from '../api.js';
import { useApi } from '../hooks.js';
import { OrderTotals, StatePanel } from './ShopUI.jsx';

export default function OrderConfirmationPage() {
  const location = useLocation();
  const [search] = useSearchParams();
  const code = search.get('order');
  const token = code && orderToken(code);
  const { data: order, error, loading, reload } = useApi(token ? '/orders/' + encodeURIComponent(code) : null, token);
  const catalog = location.pathname.startsWith('/lifestyle') ? '/lifestyle/products/all' : '/categories/products/all';

  return (
    <div className="shop-container page-spacing receipt-page">
      {loading && <StatePanel kind="loading" title="Loading your order…" />}
      {(!token || error?.status === 404) && <StatePanel heading title="No order receipt is available in this browser." to={catalog} label="Continue shopping" />}
      {token && error && error.status !== 404 && <StatePanel heading kind="error" title="We couldn’t load your order" message={error.message} action={reload} />}
      {order && <section className="receipt-card" aria-labelledby="receipt-title">
        <header>
          <span className="receipt-icon"><Check size={26} aria-hidden="true" /></span>
          <h1 id="receipt-title">Order received</h1>
          <p><strong>Order #{order.order_code}</strong></p>
          <p className="receipt-date">Placed on {new Date(order.created_at).toLocaleString('en-IN')}</p>
          <p className="receipt-status">Status: <strong className="capitalize">{order.status.toLowerCase()}</strong></p>
        </header>
        <ul className="summary-items">
          {order.items.map((item) => (
            <li key={item.product_id}>
              <span>{item.name}{item.size && ' (' + item.size + ')'} x {item.quantity}</span>
              <strong>{formatPaise(item.line_total_paise)}</strong>
            </li>
          ))}
        </ul>
        <OrderTotals subtotal={order.subtotal_paise} delivery={order.delivery_paise} total={order.total_paise} />
        <div className="checkout-payment"><PackageCheck size={21} aria-hidden="true" />
          <p>Cash on Delivery: {order.payment_status === 'PAID' ? 'paid' : 'please pay ' + formatPaise(order.total_paise) + ' when your order arrives.'}</p>
        </div>
        <Link className="ui-button ui-primary full-width" to={catalog}>Continue shopping</Link>
      </section>}
    </div>
  );
}
