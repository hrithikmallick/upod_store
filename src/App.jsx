import { lazy, Suspense, useEffect, useRef } from "react";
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
import Navigation, { ShopFooter } from "./components/Navigation.jsx";
import HomePage from "./components/HomePage.jsx";
import CategoriesPage from "./components/CategoriesPage.jsx";
import ProductsPage from "./components/ProductsPage.jsx";
import ProductDetailsPage from "./components/ProductDetailsPage.jsx";
import CartPage from "./components/CartPage.jsx";
import CheckoutPage from "./components/CheckoutPage.jsx";
import OrderConfirmationPage from "./components/OrderConfirmationPage.jsx";
import LifestylePage from "./components/Lifestyle.jsx";
import { StatePanel } from "./components/ShopUI.jsx";

// Admin Components (separate downloads, so shoppers never fetch them)
const AdminPanel = lazy(() => import("./components/admin/AdminPanel.jsx"));
const AdminProductForm = lazy(() => import("./components/admin/ProductForm.jsx"));
const AdminProductList = lazy(() => import("./components/admin/ProductList.jsx"));
const AdminOrderList = lazy(() => import("./components/admin/OrderList.jsx"));
const ContactMessages = lazy(() => import("./components/admin/ContactMessages.jsx"));
const CategoryManager = lazy(() => import("./components/admin/CategoryManager.jsx"));

function StoreLayout({ cartCount }) {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const content = useRef(null);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo(0, 0);
    content.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="storefront">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navigation cartCount={cartCount} />
      <main id="main-content" ref={content} tabIndex={-1}><Outlet /></main>
      <ShopFooter />
    </div>
  );
}

const App = () => {
  const cart = useCart();

  return (
    <Router basename={import.meta.env.BASE_URL}>
      <Toaster position="top-right" toastOptions={{ className: "shop-toast" }} />

      <Routes>
        <Route element={<StoreLayout cartCount={cart.count} />}>
          <Route path="/" element={<HomePage />} />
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
          <Route path="*" element={<div className="shop-container page-spacing"><StatePanel heading title="Page not found" to="/categories" label="Browse categories" /></div>} />
        </Route>

        <Route path="/admin" element={<Suspense fallback={<StatePanel kind="loading" title="Loading admin…" />}><AdminPanel /></Suspense>}>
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
