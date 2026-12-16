import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPaise } from '../api.js';
import { useApi } from '../hooks.js';
import { SECTIONS, categoriesIn } from '../sections.js';
import ProductImage from './ProductImage.jsx';
import { StatePanel } from './ShopUI.jsx';
import rack from '../assets/img/lifestyle1.webp';

// The dark side of the shop: one wide picture, a row of new products, and large type instead of cards.
export default function CasualPage() {
  const { data: categories, error, loading, reload } = useApi('/categories');
  const { data: newest = [] } = useApi('/products?section=casual&page_size=8');
  const entries = categoriesIn(categories ?? [], 'casual');

  return (
    <div className="casual-home">
      <section className="casual-hero" aria-labelledby="casual-title">
        <img src={rack} alt="" fetchPriority="high" />
        <div className="shop-container">
          <h1 id="casual-title">{SECTIONS.casual.name}</h1>
          <p>{SECTIONS.casual.line}</p>
          <Link className="ui-button ui-primary" to="/casual/products/all">View all casual wear <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>

      {!!newest.length && <section className="casual-new" aria-labelledby="casual-new-title">
        <h2 id="casual-new-title" className="shop-container">New in</h2>
        <ul className="casual-rail" tabIndex={0} aria-label="New casual wear">
          {newest.map((product) => (
            <li key={product.id}>
              <Link to={'/casual/products/' + product.category_slug + '/' + product.id}>
                <span className="product-media"><ProductImage product={product} decorative /></span>
                <strong>{product.name}</strong>
                <span>{formatPaise(product.price_paise)}{!product.stock && ' · Sold out'}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>}

      <section className="shop-container casual-index" aria-label="Casual wear categories">
        {loading && <StatePanel kind="loading" title="Loading categories…" />}
        {error && <StatePanel kind="error" title="Categories couldn’t load" message={error.message} action={reload} />}
        {categories && !entries.length && <StatePanel title="Casual wear is coming soon" to="/lifestyle" label="Visit Lifestyle" />}
        <ul>
          {entries.map((category) => (
            <li key={category.id}>
              <Link to={'/casual/products/' + category.slug}>
                <span>{category.name}</span>
                <small>{category.product_count} {category.product_count === 1 ? 'product' : 'products'}</small>
                <ArrowUpRight size={30} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
