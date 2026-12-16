import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useCart } from "./cart.js";
import { SECTIONS, lastSection, rememberSection, themeOf } from "./sections.js";

// Customer Components
import Navigation, { ShopFooter } from "./components/Navigation.jsx";
import HomePage from "./components/HomePage.jsx";
import CategoriesPage from "./components/CategoriesPage.jsx";
import ProductsPage from "./components/ProductsPage.jsx";
import ProductDetailsPage from "./components/ProductDetailsPage.jsx";
import CartPage from "./components/CartPage.jsx";
import CheckoutPage from "./components/CheckoutPage.jsx";
import OrderConfirmationPage from "./components/OrderConfirmationPage.jsx";
import CasualPage from "./components/CasualPage.jsx";
import ShopPage from "./components/ShopPage.jsx";
import TrackOrderPage from "./components/TrackOrderPage.jsx";
import { SectionTransition } from "./components/SectionTransition.jsx";
import { StatePanel } from "./components/ShopUI.jsx";

// Admin Components (separate downloads, so shoppers never fetch them)
const AdminPanel = lazy(() => import("./components/admin/AdminPanel.jsx"));
const AdminProductForm = lazy(() => import("./components/admin/ProductForm.jsx"));
const AdminProductList = lazy(() => import("./components/admin/ProductList.jsx"));
const AdminOrderList = lazy(() => import("./components/admin/OrderList.jsx"));
const ContactMessages = lazy(() => import("./components/admin/ContactMessages.jsx"));
const CategoryManager = lazy(() => import("./components/admin/CategoryManager.jsx"));
const ContentList = lazy(() => import("./components/admin/ContentList.jsx"));
const ContentEditor = lazy(() => import("./components/admin/ContentEditor.jsx"));
const MediaLibrary = lazy(() => import("./components/admin/MediaLibrary.jsx"));

const NotFound = () => (
  <div className="shop-container page-spacing"><StatePanel heading title="Page not found" to="/shop" label="Go to the shop" /></div>
);

// Addresses used before the shop had two sections. They are in old links and bookmarks.
const OLD_PREFIXES = { categories: () => "lifestyle", cart: lastSection, checkout: lastSection, "order-confirmation": lastSection };

// Everything under /lifestyle or /casual.
function Section() {
  const { section } = useParams();
  const { pathname, search } = useLocation();
  const known = Object.hasOwn(SECTIONS, section);

  useEffect(() => { if (known) rememberSection(section); }, [known, section]);

  if (known) return <Outlet />;
  if (!Object.hasOwn(OLD_PREFIXES, section)) return <NotFound />;
  return <Navigate replace to={"/" + OLD_PREFIXES[section]() + pathname.slice(section.length + 1) + search} />;
}

function SectionHome() {
  return useParams().section === "casual" ? <CasualPage /> : <CategoriesPage />;
}

function StoreLayout({ cartCount }) {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const content = useRef(null);

  useLayoutEffect(() => {
    document.documentElement.dataset.section = themeOf(pathname);
    return () => { document.documentElement.dataset.section = "lifestyle"; };
  }, [pathname]);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo(0, 0);
    content.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <SectionTransition>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navigation cartCount={cartCount} />
      <main id="main-content" ref={content} tabIndex={-1}><Outlet /></main>
      <ShopFooter />
    </SectionTransition>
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
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/track" element={<TrackOrderPage />} />
          <Route path="/:section" element={<Section />}>
            <Route index element={<SectionHome />} />
            <Route path="products/:category" element={<ProductsPage />} />
            <Route path="products/:category/:productId" element={<ProductDetailsPage addToCart={cart.add} />} />
            <Route path="cart" element={<CartPage cart={cart} />} />
            <Route path="checkout" element={<CheckoutPage cart={cart} />} />
            <Route path="order-confirmation" element={<OrderConfirmationPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="*" element={<NotFound />} />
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
          <Route path="content" element={<ContentList />} />
          <Route path="content/:page" element={<ContentEditor />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="messages" element={<ContactMessages />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
