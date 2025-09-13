import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Customer Components
import Navigation from "./components/Navigation.jsx";
import HomePage from "./components/HomePage.jsx";
import CategoriesPage from "./components/CategoriesPage.jsx";
import ProductsPage from "./components/ProductsPage.jsx";
import ProductDetailsPage from "./components/ProductDetailsPage.jsx";
import CartPage from "./components/CartPage.jsx";
import CheckoutPage from "./components/CheckoutPage.jsx";
import OrderConfirmationPage from "./components/OrderConfirmationPage.jsx";
import LifestylePage from "./components/Lifestyle.jsx";

// Admin Components
import AdminPanel from "./components/admin/AdminPanel.jsx";
import AdminProductForm from "./components/admin/ProductForm.jsx";
import AdminProductList from "./components/admin/ProductList.jsx"; 
import AdminUpdateProduct from "./components/admin/UpdateProduct.jsx";

import AdminOrderList from "./components/admin/OrderList.jsx";

const App = () => {
  const [currentProduct, setCurrentProduct] = useState(null);

  // Cart state with persistence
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
        {/* ---------------- CUSTOMER ROUTES ---------------- */}
        <Route
          element={
            <>
              <Navigation cartCount={cartCount} />
              <Outlet />
            </>
          }
        >
          <Route
            path="/"
            element={<HomePage setCurrentCategory={setLastCategory} />}
          />
          <Route
            path="/categories"
            element={<CategoriesPage setCurrentCategory={setLastCategory} />}
          />
          <Route
            path="/lifestyle"
            element={<LifestylePage setCurrentCategory={setLastCategory} />}
          />
          <Route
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
        </Route>

        {/* ---------------- ADMIN ROUTES ---------------- */}
        <Route path="/admin" element={<AdminPanel />}>
          {/* Product Management */}
          <Route path="products" element={<AdminProductList />} /> {/* list */}
          <Route path="products/create" element={<AdminProductForm />} />{" "}
          {/* create */}
          <Route
            path="products/update/:id"
            element={<AdminUpdateProduct />}
          />{" "}
          {/* update */}
          <Route path="orders" element={<AdminOrderList />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
