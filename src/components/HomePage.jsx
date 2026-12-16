import { ArrowRight, PackageCheck, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApi } from '../hooks.js';
import { StatePanel } from './ShopUI.jsx';
import pottery from '../assets/img/hero.jpg';
import craft from '../assets/img/hero2.jpg';
import textile from '../assets/img/lifestyle1.webp';

const images = { 'home-garden': pottery, kitchen: craft, clothing: textile };

export default function HomePage() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useApi('/categories');
  const categories = data?.slice(0, 4) ?? [];

  return (
    <div className="shop-container store-home">
      <section className="store-hero" aria-labelledby="store-title">
        <div className="store-hero-content">
          <p className="eyebrow">The Upodhoukon shop</p>
          <h1 id="store-title">Everyday goods,<br /><em>rooted in tradition.</em></h1>
          <p className="page-intro">Explore the Upodhoukon collection for your home, your kitchen and the things you wear.</p>
          <div className="hero-actions">
            <button type="button" className="ui-button ui-primary" onClick={() => navigate('/categories')}>
              Explore Now <ArrowRight size={19} aria-hidden="true" />
            </button>
            <Link className="ui-link" to="/lifestyle">Shop lifestyle <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="store-hero-media">
          <img src={pottery} alt="Hands shaping a clay pot on a pottery wheel" fetchPriority="high" />
        </div>
      </section>

      <section className="store-services" aria-label="Delivery and payment">
        <span><Truck size={21} aria-hidden="true" /> Free delivery</span>
        <span><PackageCheck size={21} aria-hidden="true" /> Cash on Delivery</span>
      </section>

      <section className="home-categories" aria-labelledby="home-categories-title">
        <div className="section-heading">
          <h2 id="home-categories-title">Shop by category</h2>
          <Link className="ui-link" to="/categories/products/all">View all products <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        {loading && <StatePanel kind="loading" title="Loading categories…" />}
        {error && <StatePanel kind="error" title="Categories couldn’t load" action={reload} />}
        {categories.length > 0 && <div className="home-category-grid">
          {categories.map((category) => (
            <Link key={category.id} to={'/categories/products/' + category.slug} className="home-category">
              <div className="home-category-media">
                {images[category.slug]
                  ? <img src={images[category.slug]} alt="" loading="lazy" decoding="async" />
                  : <PackageCheck size={38} strokeWidth={1} aria-hidden="true" />}
              </div>
              <span>{category.name}<ArrowRight size={17} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>}
        {!loading && !error && !categories.length && <StatePanel title="No categories are available" to="/categories/products/all" label="Browse all products" />}
      </section>
    </div>
  );
}