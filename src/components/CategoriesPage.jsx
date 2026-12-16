import { ArrowRight, CookingPot, Leaf, Shirt, Sprout, PackageOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks.js';
import ImageCarousel from './ImageCarousel.jsx';
import { PageHeading, StatePanel } from './ShopUI.jsx';
import pottery from '../assets/img/hero.jpg';
import craft from '../assets/img/hero2.jpg';
import textiles from '../assets/img/hero3.jpg';

const photos = [pottery, craft, textiles];
const icons = { 'home-garden': Sprout, 'personal-care': Leaf, kitchen: CookingPot, clothing: Shirt };

export function CategoryCards({ categories, prefix }) {
  return (
    <div className="category-directory">
      {categories.map((category) => {
        const Icon = icons[category.slug] || (prefix === 'lifestyle' ? Shirt : PackageOpen);
        return (
          <Link key={category.slug} className="directory-card" to={'/' + prefix + '/products/' + category.slug}>
            <span className="directory-icon"><Icon size={23} strokeWidth={1.5} aria-hidden="true" /></span>
            <h2>{category.name}</h2>
            {category.description && <p>{category.description}</p>}
            <span className="directory-meta">
              {Number.isFinite(category.product_count) && <span>{category.product_count} {category.product_count === 1 ? 'Product' : 'Products'}</span>}
              <ArrowRight size={20} aria-hidden="true" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export default function CategoriesPage() {
  const { data: categories = [], error, loading, reload } = useApi('/categories');
  return (
    <div className="shop-container page-spacing">
      <div className="collection-heading">
        <PageHeading eyebrow="The shop" title="Shop by category" description="Find something for the way you live, cook and dress.">
          <Link className="ui-button ui-primary" to="/categories/products/all">View all products <ArrowRight size={17} aria-hidden="true" /></Link>
        </PageHeading>
        <ImageCarousel images={photos} label="Upodhoukon collection photographs" />
      </div>
      {loading && <StatePanel kind="loading" title="Loading categories…" />}
      {error && <StatePanel kind="error" title="Categories couldn’t load" message={error.message} action={reload} />}
      {!loading && !error && !categories.length && <StatePanel title="No categories available" to="/categories/products/all" label="Browse all products" />}
      <CategoryCards categories={categories} prefix="categories" />
      <div className="directory-footer"><Link className="ui-link" to="/lifestyle">Explore lifestyle <ArrowRight size={17} aria-hidden="true" /></Link></div>
    </div>
  );
}