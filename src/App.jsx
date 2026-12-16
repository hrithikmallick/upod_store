import { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
  useLocation,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useCart } from "./cart.js";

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

// Admin Components (separate downloads, so shoppers never fetch them)
const AdminPanel = lazy(() => import("./components/admin/AdminPanel.jsx"));
const AdminProductForm = lazy(() => import("./components/admin/ProductForm.jsx"));
const AdminProductList = lazy(() => import("./components/admin/ProductList.jsx"));
const AdminOrderList = lazy(() => import("./components/admin/OrderList.jsx"));
const ContactMessages = lazy(() => import("./components/admin/ContactMessages.jsx"));
const CategoryManager = lazy(() => import("./components/admin/CategoryManager.jsx"));

const BodyBackgroundHandler = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname.startsWith("/lifestyle")) {
      document.body.classList.add("bg-black");
      document.body.classList.remove(
        "bg-gradient-to-br",
        "from-orange-50",
        "to-yellow-50"
      );
    } else {
      document.body.classList.remove("bg-black");
      document.body.classList.add(
        "bg-gradient-to-br",
        "from-orange-50",
        "to-yellow-50"
      );
    }
  }, [location]);

  return null; // nothing to render
};

const App = () => {
  const cart = useCart();

  return (
    <Router basename={import.meta.env.BASE_URL}>
      {/* ✅ This handles body background automatically */}
      <BodyBackgroundHandler />

      <Toaster position="top-right" reverseOrder={false} />

      <Routes>
        <Route
          path="/"
          element={<HomePage />}
        />
        <Route
          element={
            <>
              <Navigation cartCount={cart.count} />
              <Outlet />
            </>
          }
        >
          <Route
            path="/categories"
            element={<CategoriesPage />}
          />
          <Route
            path="/lifestyle"
            element={<LifestylePage />}
          />
          <Route
            path="/:prefix/products/:category"
            element={<ProductsPage />}
          />
          <Route
            path="/:prefix/products/:category/:productId"
            element={<ProductDetailsPage addToCart={cart.add} />}
          />
          <Route
            path="/:prefix/cart"
            element={<CartPage cart={cart} />}
          />
          <Route path="/:prefix/checkout" element={<CheckoutPage cart={cart} />} />
          <Route
            path="/:prefix/order-confirmation"
            element={<OrderConfirmationPage />}
          />
          <Route path="*" element={<p className="p-8 text-center">Page not found</p>} />
        </Route>

        <Route path="/admin" element={<Suspense fallback={<p className="p-8 text-center">Loading…</p>}><AdminPanel /></Suspense>}>
          <Route path="products" element={<AdminProductList />} />
          <Route path="products/create" element={<AdminProductForm key="create" />} />
          <Route
            path="products/update/:id"
            element={<AdminProductForm />}
          />
          <Route path="orders" element={<AdminOrderList />} />
          <Route path="categories" element={<CategoryManager />} />
          <Route path="messages" element={<ContactMessages />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
