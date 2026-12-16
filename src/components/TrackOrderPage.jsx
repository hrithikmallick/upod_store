import { useState } from 'react';
import { Check, RotateCw, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { orderToken } from '../api.js';
import { useApi } from '../hooks.js';
import { lastSection } from '../sections.js';
import { STATUS_LABELS } from '../status.js';
import { PageHeading, StatePanel } from './ShopUI.jsx';

const STEPS = ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
const EXPLAIN = {
  PLACED: 'We have your order. The shop still has to confirm it.',
  CONFIRMED: 'The shop has confirmed your order.',
  PROCESSING: 'Your order is being prepared.',
  SHIPPED: 'Your order is on its way. Keep the cash ready.',
  DELIVERED: 'Your order was delivered.',
  CANCELLED: 'This order was cancelled. Nothing is due.',
};

const tidy = (value) => value.trim().replace(/^#/, '').toUpperCase();
const when = (value) => new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default function TrackOrderPage() {
  const [search, setSearch] = useSearchParams();
  const code = tidy(search.get('order') ?? '');
  const [typed, setTyped] = useState(code);
  const { data: order, error, loading, reload } = useApi(code ? '/orders/' + encodeURIComponent(code) + '/track' : null);
  const reached = order ? STEPS.indexOf(order.status) : -1;

  const submit = (event) => {
    event.preventDefault();
    const next = tidy(typed);
    if (!next) return;
    setTyped(next);
    if (next === code) reload();
    else setSearch({ order: next });
  };

  return (
    <div className="shop-container page-spacing track-page">
      <PageHeading title="Track your order" description="Enter the Order ID from your order confirmation." />
      <form className="track-form" onSubmit={submit}>
        <label htmlFor="track-code">Order ID</label>
        <div>
          <input id="track-code" value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="UPOD-XXXXXXXX"
            autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={50} required />
          <button className="ui-button ui-primary" disabled={loading}><Search size={18} aria-hidden="true" /> Track order</button>
        </div>
      </form>

      <div aria-live="polite">
        {loading && <StatePanel kind="loading" title="Looking up your order…" />}
        {error?.status === 404 && <StatePanel kind="error" title="We couldn’t find that order" message="Check the Order ID and try again. It looks like UPOD-7K2M9QXA." />}
        {error && error.status !== 404 && <StatePanel kind="error" title="We couldn’t check that order" message={error.message} action={reload} />}
        {order && <section className="receipt-card" aria-labelledby="track-status">
          <p className="track-code">Order {order.order_code}</p>
          <h2 id="track-status">{STATUS_LABELS[order.status]}</h2>
          <p>{EXPLAIN[order.status]}</p>
          {order.status !== 'CANCELLED' && <ol className="track-steps">
            {STEPS.map((step, index) => (
              <li key={step} className={index < reached ? 'done' : index === reached ? 'done now' : undefined}
                aria-current={index === reached ? 'step' : undefined}>
                <span aria-hidden="true">{index <= reached && <Check size={15} />}</span>
                {STATUS_LABELS[step]}
              </li>
            ))}
          </ol>}
          <p className="track-dates">Placed {when(order.created_at)}<br />Last updated {when(order.updated_at)}</p>
          <div className="track-actions">
            <button type="button" className="ui-button ui-secondary" onClick={reload}><RotateCw size={16} aria-hidden="true" /> Check again</button>
            {orderToken(order.order_code) && <Link className="ui-link"
              to={'/' + lastSection() + '/order-confirmation?order=' + encodeURIComponent(order.order_code)}>View receipt</Link>}
          </div>
        </section>}
      </div>
    </div>
  );
}
