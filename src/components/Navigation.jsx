import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';

export default function Navigation({ cartCount }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isLifestyle = location.pathname.startsWith('/lifestyle');
  const isShop = !isLifestyle && (location.pathname.startsWith('/categories') || location.pathname.includes('/products/'));

  return (
    <header className="shop-header">
      <div className="shop-container header-layout">
        <Link className="brand-wordmark" to="/" aria-label="Upodhoukon home">UPODHOUKON<span aria-hidden="true">.</span></Link>
        <nav className="shop-nav" aria-label="Shop">
          <NavLink to="/categories" className={isShop ? 'nav-current' : undefined} aria-current={isShop ? 'page' : undefined}>Categories</NavLink>
          <NavLink to="/lifestyle" className={isLifestyle ? 'nav-current' : undefined}>Lifestyle</NavLink>
        </nav>
        <button type="button" className="cart-nav" onClick={() => navigate(isLifestyle ? '/lifestyle/cart' : '/cart/cart')}
          aria-label={'Cart ' + cartCount + (cartCount === 1 ? ' item' : ' items')}>
          <ShoppingBag size={20} strokeWidth={1.65} aria-hidden="true" />
          <span>Cart</span><span className="cart-counter" aria-hidden="true">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}

export function ShopFooter() {
  return (
    <footer className="shop-footer">
      <div className="shop-container footer-layout">
        <Link to="/" className="brand-wordmark">UPODHOUKON<span aria-hidden="true">.</span></Link>
        <nav aria-label="Footer">
          <Link to="/categories">Shop by category <ArrowUpRight size={14} aria-hidden="true" /></Link>
          <Link to="/lifestyle">Lifestyle <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </nav>
        <p>Cash on Delivery</p>
      </div>
    </footer>
  );
}
