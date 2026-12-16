import { useEffect, useRef, useState } from "react";
import { api, formatPaise, saveOrderToken } from "../api.js";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, PackageCheck } from "lucide-react";
import { OrderTotals, PageHeading, StatePanel } from "./ShopUI.jsx";

const PENDING = "upod:checkout";

const CART_ERRORS = {
  price_changed: "A price changed.",
  out_of_stock: "There is not enough stock for an item in your cart.",
  product_unavailable: "An item in your cart is no longer available.",
};

// One key per distinct order, so pressing again after a failure or a reload cannot order twice.
// Only a hash of the order is stored, never the customer's details.
async function idempotencyKey(order) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(order)));
  const signature = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const pending = JSON.parse(sessionStorage.getItem(PENDING));
  if (pending?.signature === signature && pending.key) return pending.key;
  const key = crypto.randomUUID();
  sessionStorage.setItem(PENDING, JSON.stringify({ signature, key }));
  return key;
}

const CheckoutPage = ({ cart: { items: cart, notices, totalPaise, refresh, clear } }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // detect if under lifestyle path
  const isLifestyle = location.pathname.startsWith("/lifestyle");
  const cartLink = isLifestyle ? "/lifestyle/cart" : "/cart/cart";

  const [customer, setCustomer] = useState({
    phone: "",
    name: "",
    email: "",
    address_line_1: "",
    city: "",
    pincode: "",
    district: ""
  });
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const errorSummary = useRef(null);
  useEffect(() => { if (error && !busy) errorSummary.current?.focus(); }, [error, busy]);

  // An unanswered attempt must be retried exactly as it was sent, or it could become a second order,
  // so leave the cart alone then: the server still checks prices and stock.
  useEffect(() => {
    if (!sessionStorage.getItem(PENDING)) refresh();
  }, [refresh]);

  const handleInputChange = ({ target }) => {
    const { name, value } = target;
    setCustomer((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    if (submitting.current || !cart.length) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    setFieldErrors({});
    try {
      const order = {
        customer: {
          ...Object.fromEntries(Object.entries(customer).map(([name, value]) => [name, value.trim()])),
          address_line_2: "",
          landmark: "",
        },
        items: cart.map(({ id, quantity }) => ({ product_id: id, quantity })),
        payment_method: "COD",
      };
      const key = await idempotencyKey(order);
      const { data } = await api("/orders", {
        method: "POST",
        headers: { "Idempotency-Key": key },
        body: { ...order, expected_total_paise: totalPaise },
      });
      saveOrderToken(data.order_code, key);
      sessionStorage.removeItem(PENDING);
      clear();
      navigate(`/${isLifestyle ? "lifestyle" : "order-confirmation"}/order-confirmation?order=${encodeURIComponent(data.order_code)}`, { replace: true });
    } catch (failure) {
      if (["price_changed", "out_of_stock", "product_unavailable"].includes(failure.code)) {
        sessionStorage.removeItem(PENDING);
        await refresh();
        setError(`${CART_ERRORS[failure.code]} Review your updated cart before trying again.`);
      } else if (failure.code === "idempotency_conflict") {
        sessionStorage.removeItem(PENDING);
        setError("An earlier attempt with different details may already have been placed. Press Place Order again only if you want a new order.");
      } else if (failure.status === 0 || failure.status >= 500) {
        setError("We did not get an answer from the shop, so your order may not have gone through. Your cart is saved. It is safe to press Place Order again: you will not get two orders.");
      } else {
        const messages = Object.fromEntries((failure.fields ?? []).map(({ field, message }) => [field.replace(/^customer\./, ""), message]));
        const others = Object.entries(messages).filter(([name]) => !(name in customer)).map(([, message]) => message);
        setFieldErrors(messages);
        setError([failure.message, ...others].join(" "));
      }
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const field = (name, label, inputProps, hint) => {
    const id = 'checkout-' + name;
    const description = [hint && id + '-hint', fieldErrors[name] && id + '-error'].filter(Boolean).join(' ');
    return (
      <div className="checkout-field">
        <label htmlFor={id}>{label}</label>
        <input type="text" {...inputProps} id={id} name={name} value={customer[name]}
          onChange={handleInputChange} aria-invalid={Boolean(fieldErrors[name])}
          aria-describedby={description || undefined} required />
        {hint && <p id={id + '-hint'} className="field-hint">{hint}</p>}
        {fieldErrors[name] && <p id={id + '-error'} className="field-error">{fieldErrors[name]}</p>}
      </div>
    );
  };

  return (
    <div className="shop-container page-spacing">
      <Link to={cartLink} className="ui-link breadcrumb"><ArrowLeft size={16} aria-hidden="true" /> Back to cart</Link>
      <PageHeading title="Checkout" description="Enter your delivery details to place your order." />
      {!cart.length && <StatePanel title="Your cart is empty." message="Add an item to your cart before checking out."
        to={isLifestyle ? '/lifestyle/products/all' : '/categories/products/all'} label="Browse products" />}
      {error && <p className="shop-notice notice-error" role="alert" tabIndex={-1} ref={errorSummary}>{error}</p>}
      {!!cart.length && <div className="order-layout checkout-layout">
        <form className="checkout-form" onSubmit={handlePlaceOrder} aria-busy={busy}>
          <h2>Delivery details</h2>
          <div className="checkout-fields">
            {field("phone", "Phone Number", {
              type: "tel", inputMode: "numeric", autoComplete: "tel-national",
              pattern: "[6-9][0-9]{9}", maxLength: 10, title: "10-digit mobile number starting with 6, 7, 8 or 9",
            }, "Enter a 10-digit Indian mobile number.")}
            {field("name", "Full Name", { autoComplete: "name" })}
            {field("email", "Email", {
              type: "email", inputMode: "email", autoComplete: "email",
              pattern: "[^@\\s]+@[^@\\s]+\\.[^@\\s]+", title: "An address like name@example.com",
            })}
            {field("address_line_1", "Address", { autoComplete: "street-address" })}
            {field("city", "City", { autoComplete: "address-level2" })}
            {field("pincode", "ZIP Code", {
              inputMode: "numeric", autoComplete: "postal-code", maxLength: 6,
              pattern: "[1-9][0-9]{5}", title: "6-digit PIN code",
            }, "Enter your six-digit delivery PIN code.")}
            {field("district", "District", { autoComplete: "address-level3" })}
          </div>
          <div className="checkout-payment">
            <PackageCheck size={22} aria-hidden="true" />
            <div><p><strong>Cash on Delivery.</strong> You pay in cash when your order arrives.</p>
              <p>Amount due: <strong>{formatPaise(totalPaise)}</strong></p></div>
          </div>
          <button type="submit" disabled={busy} className="ui-button ui-primary">
            {busy ? "Placing order…" : "Place Order"} <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>
        <aside className="summary-card" aria-labelledby="checkout-summary">
          <h2 id="checkout-summary">Order Summary</h2>
          {!!notices.length && <ul className="shop-notice" role="status">{notices.map((notice) => <li key={notice}>{notice}</li>)}</ul>}
          <ul className="summary-items">
            {cart.map((item) => (
              <li key={item.id}><span>{item.name} x {item.quantity}</span><strong>{formatPaise(item.price_paise * item.quantity)}</strong></li>
            ))}
          </ul>
          <OrderTotals subtotal={totalPaise} />
        </aside>
      </div>}
    </div>
  );
};

export default CheckoutPage;
