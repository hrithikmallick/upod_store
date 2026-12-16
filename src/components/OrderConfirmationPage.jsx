import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { formatPaise, orderToken } from '../api.js';
import { useApi } from '../hooks.js';

export default function OrderConfirmationPage() {
  const location = useLocation();
  const [search] = useSearchParams();
  const code = search.get('order');
  const token = code && orderToken(code);
  const { data: order, error, loading, reload } = useApi(token ? `/orders/${encodeURIComponent(code)}` : null, token);
  const catalog = location.pathname.startsWith('/lifestyle') ? '/lifestyle/products/all' : '/categories/products/all';

  return (
    <main className="max-w-2xl mx-auto px-4 py-12 text-center">
      <div className="bg-white text-gray-900 rounded-xl shadow-lg p-8">
        {loading && <p role="status">Loading your order…</p>}
        {order && (
          <>
            <h1 className="text-3xl font-bold mb-4">Order received</h1>
            <p className="mb-2">Order #{order.order_code}</p>
            <p className="mb-2">Placed on {new Date(order.created_at).toLocaleString('en-IN')}</p>
            <p className="mb-4">Status: <strong className="capitalize">{order.status.toLowerCase()}</strong></p>
            <ul className="text-left border-t border-b py-3 mb-3 ps-0">
              {order.items.map((item) => (
                <li key={item.product_id} className="flex justify-between gap-4 py-1">
                  <span>{item.name}{item.size && ` (${item.size})`} x {item.quantity}</span>
                  <span>{formatPaise(item.line_total_paise)}</span>
                </li>
              ))}
            </ul>
            <p className="flex justify-between mb-1"><span>Subtotal</span><span>{formatPaise(order.subtotal_paise)}</span></p>
            <p className="flex justify-between mb-1">
              <span>Delivery Charges</span>
              <span>{order.delivery_paise ? formatPaise(order.delivery_paise) : 'Free'}</span>
            </p>
            <p className="flex justify-between font-bold mb-4"><span>Total</span><span>{formatPaise(order.total_paise)}</span></p>
            <p>Cash on Delivery: {order.payment_status === 'PAID' ? 'paid' : `please pay ${formatPaise(order.total_paise)} when your order arrives.`}</p>
          </>
        )}
        {!token || error?.status === 404 ? (
          <h1 className="text-3xl font-bold">No order receipt is available in this browser.</h1>
        ) : error && (
          <div role="alert">
            <p className="mb-3">We could not load your order just now. {error.message}</p>
            <button onClick={reload} className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold">
              Try again
            </button>
          </div>
        )}
        <Link className="inline-block mt-6 bg-green-700 text-white px-8 py-3 rounded-lg" to={catalog}>
          Continue shopping
        </Link>
      </div>
    </main>
  );
}
