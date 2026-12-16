import { Fragment, createElement } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPaise } from '../api.js';

// Text from the admin panel: a new line breaks the line, and *words* are emphasised.
export function Rich({ text, as = 'em' }) {
  return text.split('\n').map((line, row) => (
    <Fragment key={row}>
      {row > 0 && <br />}
      {line.split('*').map((words, index) => (index % 2 ? createElement(as, { key: index }, words) : words))}
    </Fragment>
  ));
}

export function PageHeading({ eyebrow, title, description, children }) {
  return (
    <header className="page-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {description && <p className="page-intro">{description}</p>}
      {children}
    </header>
  );
}

export function StatePanel({ title, message, action, to, label, kind = 'empty', heading = false }) {
  const Title = heading ? 'h1' : 'p';
  return (
    <div className={'state-panel state-' + kind} role={kind === 'error' ? 'alert' : kind === 'loading' ? 'status' : undefined}>
      <Title className="state-title">{title}</Title>
      {message && <p>{message}</p>}
      {action && <button className="ui-button ui-secondary" onClick={action}>{label || 'Try again'}</button>}
      {to && <Link className="ui-button ui-secondary" to={to}>{label}<ArrowRight size={17} aria-hidden="true" /></Link>}
    </div>
  );
}

export function OrderTotals({ subtotal, delivery = 0, total = subtotal }) {
  return (
    <dl className="order-totals">
      <div><dt>Subtotal</dt><dd>{formatPaise(subtotal)}</dd></div>
      <div><dt>Delivery Charges</dt><dd>{delivery ? formatPaise(delivery) : 'Free'}</dd></div>
      <div className="order-total"><dt>Total</dt><dd>{formatPaise(total)}</dd></div>
    </dl>
  );
}

export function Quantity({ value, decrease, increase, min = 1, max, name }) {
  return (
    <div className="quantity-control" role="group" aria-label={name ? 'Quantity for ' + name : 'Quantity'}>
      <button type="button" onClick={decrease} disabled={value <= min}
        aria-label={name ? 'Decrease quantity of ' + name : 'Decrease quantity'}>−</button>
      <span data-testid="quantity" aria-live="polite">{value}</span>
      <button type="button" onClick={increase} disabled={value >= max}
        aria-label={name ? 'Increase quantity of ' + name : 'Increase quantity'}>+</button>
    </div>
  );
}
