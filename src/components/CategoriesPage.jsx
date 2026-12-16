import { ArrowRight, CookingPot, Leaf, PackageOpen, ShoppingBag, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks.js';
import { SECTIONS, categoriesIn } from '../sections.js';
import ImageCarousel from './ImageCarousel.jsx';
import { PageHeading, StatePanel } from './ShopUI.jsx';
import pottery from '../assets/img/hero.jpg';
import craft from '../assets/img/hero2.jpg';
import textiles from '../assets/img/hero3.jpg';

const photos = [pottery, craft, textiles];
const icons = { 'home-garden': Sprout, 'personal-care': Leaf, kitchen: CookingPot, clothing: ShoppingBag };

// The light side of the shop.
export default function CategoriesPage() {
  const { data, error, loading, reload } = useApi('/categories');
  const categories = categoriesIn(data ?? [], 'lifestyle');
  return (
    <div className="shop-container page-spacing">
      <div className="collection-heading">
        <PageHeading eyebrow="Shop by category" title={SECTIONS.lifestyle.name} description={SECTIONS.lifestyle.line}>
          <Link className="ui-button ui-primary" to="/lifestyle/products/all">View all products <ArrowRight size={17} aria-hidden="true" /></Link>
        </PageHeading>
        <ImageCarousel images={photos} label="Upodhoukon collection photographs" />
      </div>
      {loading && <StatePanel kind="loading" title="Loading categories…" />}
      {error && <StatePanel kind="error" title="Categories couldn’t load" message={error.message} action={reload} />}
      {data && !categories.length && <StatePanel title="No categories available" to="/casual" label="Visit Casual Wear" />}
      <div className="category-directory">
        {categories.map((category) => {
          const Icon = icons[category.slug] || PackageOpen;
          return (
            <Link key={category.slug} className="directory-card" to={'/lifestyle/products/' + category.slug}>
              <span className="directory-icon"><Icon size={23} strokeWidth={1.5} aria-hidden="true" /></span>
              <h2>{category.name}</h2>
              {category.description && <p>{category.description}</p>}
              <span className="directory-meta">
                <span>{category.product_count} {category.product_count === 1 ? 'Product' : 'Products'}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
