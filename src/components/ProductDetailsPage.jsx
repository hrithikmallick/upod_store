import { useState } from "react";
import toast from "react-hot-toast";
import { formatPaise } from "../api.js";
import { maxQuantity } from "../cart.js";
import { useApi } from "../hooks.js";
import ProductImage from "./ProductImage.jsx";
import { useParams, useNavigate, useLocation } from "react-router-dom";

const ProductDetailsPage = ({ addToCart }) => {
  const { category, productId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // check if came from lifestyle
  const isLifestyle = location.pathname.startsWith("/lifestyle/");

  const { data: currentProduct, error, loading, reload } = useApi(`/products/${encodeURIComponent(productId)}`);
  const { data: categoryProducts } = useApi(
    currentProduct ? `/products?category=${encodeURIComponent(currentProduct.category_slug)}&page_size=5` : null
  );
  const [quantity, setQuantity] = useState(1);
  const available = currentProduct ? maxQuantity(currentProduct) : 0;
  const selectedQuantity = Math.min(quantity, available);
  const increaseQuantity = () => setQuantity((previous) => Math.min(previous + 1, available));
  const decreaseQuantity = () =>
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  const handleAddToCart = () => {
    if (!currentProduct || !selectedQuantity) return;
    if (!addToCart(currentProduct, selectedQuantity)) return;
    toast.success(`${currentProduct.name} added to cart! 🎉`, {
      duration: 2500,
      style: {
        background: isLifestyle ? "#111" : "#fff",
        color: isLifestyle ? "#fff" : "orange",
        fontWeight: "600",
        borderRadius: "10px",
        padding: "12px 20px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
      },
      iconTheme: {
        primary: "#16a34a",
        secondary: "#ffffff",
      },
    });
  };

  const handleBuyNow = () => {
    if (!currentProduct || !selectedQuantity) return;
    if (!addToCart(currentProduct, selectedQuantity)) return;
    navigate(`/${isLifestyle ? "lifestyle" : "cart"}/cart`);
  };

  const goBackToProducts = () => {
    // navigate(`/products/${category}`, {
    //   // state: { from: location.state?.from || "/categories" }, // 👈 keep origin alive
    // });
    navigate(-1);
  };

  if (loading) {
    return <p role="status" className="p-8 text-center">Loading product…</p>;
  }

  if (error && error.status !== 404 && error.status !== 422) {
    return (
      <div role="alert" className="p-8 text-center">
        <p className="mb-3">{error.message}</p>
        <button onClick={reload} className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold">
          Try again
        </button>
      </div>
    );
  }

  if (!currentProduct) {
    return <p className="p-8 text-center text-red-600">❌ Product not found</p>;
  }

  return (
    <div
      className={`max-w-7xl mx-auto px-4 py-8 fade-in min-h-screen ${isLifestyle ? "bg-black text-white" : "bg-gray-50 text-gray-900"
        }`}
    >
      {/* Back Button */}
      <button
        onClick={goBackToProducts}
        className={`mb-6 ${isLifestyle
            ? "text-gray-300 hover:text-white"
            : "text-orange-700 hover:text-orange-800"
          }`}
      >
        ← Back to Products
      </button>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* LEFT: Product Image */}
        <div
          className={`relative rounded-xl shadow-lg flex items-center justify-center p-8 ${isLifestyle ? "bg-gray-900" : "bg-white"
            }`}
        >
          <div className="text-[8rem]">
            <ProductImage
              product={currentProduct}
              className="h-full absolute inset-0 rounded-xl w-full object-cover"
            />
          </div>
        </div>

        {/* RIGHT: Product Details */}
        <div
          className={`p-8 rounded-xl shadow-lg ${isLifestyle ? "bg-gray-900" : "bg-white"
            }`}
        >
          {/* Product Title */}
          <h1
            className={`text-3xl font-bold mb-2 ${isLifestyle ? "text-white" : "text-gray-900"
              }`}
          >
            {currentProduct.name}
          </h1>

          {/* Price */}
          <div className="text-2xl font-bold text-orange-600 opacity-85 mb-2">
            {formatPaise(currentProduct.price_paise)}
            {currentProduct.discount_paise > 0 && (
              <s className="ms-2 text-base font-normal">{formatPaise(currentProduct.list_price_paise)}</s>
            )}
          </div>
          {currentProduct.size && <p className="mb-2">Size: {currentProduct.size}</p>}
          <p className="mb-2">{currentProduct.description}</p>
          <p className="mb-4">{available > 0 ? "In stock" : "Out of stock"}</p>

          {/* Quantity Selector */}
          <div className="mb-6">
            <label
              className={`block text-sm font-medium mb-2 ${isLifestyle ? "text-gray-300" : "text-gray-700"
                }`}
            >
              Quantity:
            </label>
            <div className="flex items-center space-x-3">
              <button
                onClick={decreaseQuantity} aria-label="Decrease quantity"
                className={`px-3 py-1 rounded hover:bg-gray-300 ${isLifestyle
                    ? "bg-gray-700 text-white hover:bg-gray-600"
                    : "bg-gray-200 text-gray-700"
                  }`}
              >
                -
              </button>
              <span data-testid="quantity" className="text-lg font-semibold">{selectedQuantity}</span>
              <button
                onClick={increaseQuantity} aria-label="Increase quantity" disabled={selectedQuantity >= available}
                className={`px-3 py-1 rounded hover:bg-gray-300 ${isLifestyle
                    ? "bg-gray-700 text-white hover:bg-gray-600"
                    : "bg-gray-200 text-gray-700"
                  }`}
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <button
              onClick={handleAddToCart} disabled={!available}
              className={`flex-1 py-3 rounded-lg text-lg font-semibold transform hover:scale-105 transition-all ${isLifestyle
                  ? "bg-gray-700 hover:bg-gray-600 text-white"
                  : "bg-orange-500 hover:bg-orange-600 text-white"
                }`}
            >
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow} disabled={!available}
              className={`flex-1 py-3 rounded-lg text-lg font-semibold transform hover:scale-105 transition-all ${isLifestyle
                  ? "bg-green-700 hover:bg-green-600 text-white"
                  : "bg-green-600 hover:bg-green-700 text-white"
                }`}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* Similar Products Section */}
      <div className="mt-12">
        <h2
          className={`text-2xl font-bold mb-6 ${isLifestyle ? "text-white" : "text-gray-800"
            }`}
        >
          Similar Products
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categoryProducts
            ?.filter((p) => p.id !== currentProduct.id)
            .slice(0, 4)
            .map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  setQuantity(1);
                  navigate(`/${isLifestyle ? "lifestyle" : "categories"}/products/${category}/${p.id}`, {
                    state: { from: location.state?.from },
                  });
                }}
                className={`p-4 rounded-xl shadow hover:shadow-lg transform hover:scale-105 transition-all cursor-pointer ${isLifestyle ? "bg-gray-800 text-white" : "bg-white"
                  }`}
              >
                <div className="text-5xl text-center mb-3">
                  <ProductImage product={p} fallback="✨" className="h-20 w-full object-cover rounded-lg" />
                </div>
                <h3 className="text-md font-semibold mb-1">{p.name}</h3>
                <p className="text-green-600 font-bold">{formatPaise(p.price_paise)}</p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
