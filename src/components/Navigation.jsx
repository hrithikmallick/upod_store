import { ArrowUpRight, PackageSearch, ShoppingBag } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { SECTIONS, lastSection, sectionOf } from '../sections.js';
import { SectionLink, SectionSwitch } from './SectionTransition.jsx';

export default function Navigation({ cartCount }) {
  const section = sectionOf(useLocation().pathname) ?? lastSection();

  return (
    <header className="shop-header">
      <div className="shop-container header-layout">
        <Link className="brand-wordmark" to="/" aria-label="Upodhoukon home">UPODHOUKON<span aria-hidden="true">.</span></Link>
        <SectionSwitch />
        <div className="header-tools">
          <Link className="cart-nav" to="/track" aria-label="Track order">
            <PackageSearch size={20} strokeWidth={1.65} aria-hidden="true" /><span>Track order</span>
          </Link>
          <Link className="cart-nav" to={'/' + section + '/cart'}
            aria-label={'Cart ' + cartCount + (cartCount === 1 ? ' item' : ' items')}>
            <ShoppingBag size={20} strokeWidth={1.65} aria-hidden="true" />
            <span>Cart</span><span className="cart-counter" aria-hidden="true">{cartCount}</span>
          </Link>
        </div>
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
          {Object.entries(SECTIONS).map(([key, { name }]) => <SectionLink key={key} section={key}>{name}</SectionLink>)}
          <Link to="/track">Track order</Link>
          <a href="https://upodhoukon.com">About Upodhoukon <ArrowUpRight size={14} aria-hidden="true" /></a>
        </nav>
        <p>Cash on Delivery</p>
      </div>
    </footer>
  );
}
