import { useEffect, useRef, useState } from "react";
import { api, formatPaise, saveOrderToken } from "../api.js";
import { useNavigate, useLocation } from "react-router-dom";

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
  const errorColor = isLifestyle ? "text-red-300" : "text-red-700";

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
        setError(`${CART_ERRORS[failure.code]} Your order was not placed. We have updated your cart, so please review it and press Place Order again.`);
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

  const field = (name, label, inputProps) => (
    <div>
      <label htmlFor={`checkout-${name}`} className="block text-sm font-medium mb-1">{label}</label>
      <input
        type="text"
        {...inputProps}
        id={`checkout-${name}`}
        name={name}
        value={customer[name]}
        onChange={handleInputChange}
        aria-invalid={Boolean(fieldErrors[name])}
        aria-describedby={fieldErrors[name] ? `checkout-${name}-error` : undefined}
        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
        ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
        required
      />
      {fieldErrors[name] && (
        <p id={`checkout-${name}-error`} className={`mt-1 mb-0 text-sm ${errorColor}`}>{fieldErrors[name]}</p>
      )}
    </div>
  );

  const goBackToProducts = () => {
    navigate(-1);
  };

  return (
    <>
      {/* Back Button */}
      <div className="px-4 sm:px-6 lg:px-8">
        <button
          onClick={goBackToProducts}
          className={`mb-3 mt-4 text-sm sm:text-base md:text-lg font-medium 
          ${isLifestyle ? "text-gray-300 hover:text-white" : "text-orange-700 hover:text-orange-800"}`}
        >
          ← Back
        </button>
      </div>

      {/* Main Container */}
      <div
        className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid gap-8 
        lg:grid-cols-2 ${isLifestyle ? "bg-black text-white" : "bg-gray-50 text-gray-800"}`}
      >
        {/* Shipping Info */}
        <div className={`rounded-xl shadow-lg p-4 sm:p-6 md:p-8 ${isLifestyle ? "bg-gray-800" : "bg-white"}`}>
          <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Checkout</h1>
          <h2 className="text-lg sm:text-2xl font-semibold mb-4 sm:mb-6">Shipping Information</h2>

          <form onSubmit={handlePlaceOrder} className="space-y-4">
            {field("phone", "Phone Number", {
              type: "tel", inputMode: "numeric", autoComplete: "tel-national",
              pattern: "[6-9][0-9]{9}", title: "10-digit mobile number starting with 6, 7, 8 or 9",
            })}
            {field("name", "Full Name", { autoComplete: "name" })}
            {field("email", "Email", {
              type: "email", inputMode: "email", autoComplete: "email",
              pattern: "[^@\\s]+@[^@\\s]+\\.[^@\\s]+", title: "An address like name@example.com",
            })}
            {field("address_line_1", "Address", { autoComplete: "street-address" })}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {field("city", "City", { autoComplete: "address-level2" })}
              {field("pincode", "ZIP Code", {
                inputMode: "numeric", autoComplete: "postal-code",
                pattern: "[1-9][0-9]{5}", title: "6-digit PIN code",
              })}
            </div>
            {field("district", "District", { autoComplete: "address-level3" })}

            <p className="text-sm"><strong>Cash on Delivery.</strong> You pay in cash when your order arrives.</p>
            {!cart.length && <p>Your cart is empty.</p>}
            {error && <p role="alert" className={errorColor}>{error}</p>}
            <button
              type="submit" disabled={busy || !cart.length}
              className="w-full bg-green-600 text-white py-3 rounded-lg text-base sm:text-lg font-semibold hover:bg-green-700 transform hover:scale-105 transition-all"
            >
              {busy ? "Submitting…" : "Place Order"}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className={`rounded-xl shadow-lg p-4 sm:p-6 md:p-8 ${isLifestyle ? "bg-gray-800 text-white" : "bg-white text-gray-800"}`}>
          <h2 className="text-lg sm:text-2xl font-semibold mb-4 sm:mb-6">Order Summary</h2>
          {notices.length > 0 && (
            <ul role="status" className="mb-4 p-3 rounded-lg bg-yellow-100 text-yellow-900 text-sm">
              {notices.map((notice) => <li key={notice}>{notice}</li>)}
            </ul>
          )}
          <div className="mb-4 sm:mb-6">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between items-center mb-2 text-sm sm:text-base">
                <span>
                  {item.name} x {item.quantity}
                </span>
                <span>{formatPaise(item.price_paise * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-4">
            <div className="flex justify-between items-center text-lg sm:text-xl font-semibold mb-4 sm:mb-6">
              <span>Total: </span>
              <span className="text-green-600">{formatPaise(totalPaise)}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CheckoutPage;
