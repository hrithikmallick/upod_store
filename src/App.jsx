import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from "react-router-dom";
import Navigation from "./components/Navigation.jsx";
import HomePage from "./components/HomePage.jsx";
import CategoriesPage from "./components/CategoriesPage.jsx";
import ProductsPage from "./components/ProductsPage.jsx";
import ProductDetailsPage from "./components/ProductDetailsPage.jsx";
import CartPage from "./components/CartPage.jsx";
import CheckoutPage from "./components/CheckoutPage.jsx";
import OrderConfirmationPage from "./components/OrderConfirmationPage.jsx";
import LifestylePage from "./components/Lifestyle.jsx";
import { Toaster } from "react-hot-toast";

const App = () => {
  const [currentProduct, setCurrentProduct] = useState(null);

  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const [lastCategory, setLastCategory] = useState(
    localStorage.getItem("lastCategory") || ""
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (product, quantity) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prevCart, { ...product, quantity }];
      }
    });
  };

  const updateCartQuantity = (productId, change) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === productId) {
            const newQuantity = item.quantity + change;
            return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <Router>
      <Toaster position="top-right" reverseOrder={false} />

      <Routes>
        <Route
          path="/"
          element={<HomePage setCurrentCategory={setLastCategory} />}
        />
        <Route
          path="*"
          element={<Navigation cartCount={cartCount} />}
        />
      </Routes>

      <Routes>
        <Route
          path="/categories"
          element={<CategoriesPage setCurrentCategory={setLastCategory} />}
        />
        <Route
          path="/lifestyle"
          element={<LifestylePage setCurrentCategory={setLastCategory} />}
        />
        <Route
          // path="/products/:category"
           path="/:prefix/products/:category"
          element={
            <ProductsPage
              setCurrentProduct={setCurrentProduct}
              setCurrentCategory={(cat) => {
                setLastCategory(cat);
                localStorage.setItem("lastCategory", cat);
              }}
            />
          }
        />
        <Route
          path="/:prefix/products/:category/:productId"
          element={
            <ProductDetailsPage
              currentProduct={currentProduct}
              addToCart={addToCart}
            />
          }
        />
        <Route
          path="/:prefix/cart"
          element={
            <CartPage
              cart={cart}
              updateCartQuantity={updateCartQuantity}
              removeFromCart={removeFromCart}
              lastCategory={lastCategory}
            />
          }
        />
        <Route path="/checkout" element={<CheckoutPage cart={cart} />} />
        <Route
          path="/order-confirmation"
          element={<OrderConfirmationPage clearCart={clearCart} />}
        />
      </Routes>
    </Router>
  );
};

export default App;
