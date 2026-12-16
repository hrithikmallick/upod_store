import { ArrowUpRight, PackageSearch, ShoppingBag } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { part } from '../content.js';
import { lastSection, sectionOf } from '../sections.js';
import { ContentLink, SectionSwitch } from './SectionTransition.jsx';

export default function Navigation({ cartCount }) {
  const section = sectionOf(useLocation().pathname) ?? lastSection();
  const { brand, track, cart } = part('store-menu', 'header');

  return (
    <header className="shop-header">
      <div className="shop-container header-layout">
        <Link className="brand-wordmark" to="/" aria-label="Upodhoukon home">{brand}<span aria-hidden="true">.</span></Link>
        <SectionSwitch />
        <div className="header-tools">
          <Link className="cart-nav" to="/track" aria-label={track}>
            <PackageSearch size={20} strokeWidth={1.65} aria-hidden="true" /><span>{track}</span>
          </Link>
          <Link className="cart-nav" to={'/' + section + '/cart'}
            aria-label={cart + ' ' + cartCount + (cartCount === 1 ? ' item' : ' items')}>
            <ShoppingBag size={20} strokeWidth={1.65} aria-hidden="true" />
            <span>{cart}</span><span className="cart-counter" aria-hidden="true">{cartCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function ShopFooter() {
  const { links, note } = part('store-menu', 'footer');
  return (
    <footer className="shop-footer">
      <div className="shop-container footer-layout">
        <Link to="/" className="brand-wordmark">{part('store-menu', 'header').brand}<span aria-hidden="true">.</span></Link>
        <nav aria-label="Footer">
          {links.map(({ label, link }, index) => (
            <ContentLink key={index} to={link}>{label}{!link.startsWith('/') && <> <ArrowUpRight size={14} aria-hidden="true" /></>}</ContentLink>
          ))}
        </nav>
        <p>{note}</p>
      </div>
    </footer>
  );
}
