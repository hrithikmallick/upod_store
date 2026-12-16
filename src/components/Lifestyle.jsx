import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks.js';
import ImageCarousel from './ImageCarousel.jsx';
import { CategoryCards } from './CategoriesPage.jsx';
import { PageHeading, StatePanel } from './ShopUI.jsx';
import lifestyle1 from '../assets/img/lifestyle1.webp';
import lifestyle2 from '../assets/img/life2.jpg';

const photos = [lifestyle1, lifestyle2];
const lifestyleCategories = [['tshirts', 'T-shirts'], ['shirts', 'Shirts'], ['jeans', 'Jeans'], ['footwear', 'Footwear']];

export default function Lifestyle() {
  const { data: categories = [], loading, error } = useApi('/categories');
  const collection = categories.flatMap((category) => [category, ...category.subcategories]);
  const entries = lifestyleCategories.map(([slug, name]) => collection.find((category) => category.slug === slug) || { slug, name });

  return (
    <div className="shop-container page-spacing lifestyle-collection">
      <div className="collection-heading">
        <PageHeading eyebrow="The shop" title="Lifestyle" description="Browse T-shirts, shirts, jeans and footwear in the Upodhoukon collection.">
          <Link className="ui-button ui-primary" to="/lifestyle/products/all">View all products <ArrowRight size={17} aria-hidden="true" /></Link>
        </PageHeading>
        <ImageCarousel images={photos} label="Lifestyle collection photographs" />
      </div>
      <CategoryCards categories={entries} prefix="lifestyle" />
      {loading && <p className="subtle-status" role="status">Loading collection details…</p>}
      {error && <StatePanel kind="error" title="Collection details couldn’t load" message="You can still open a category to try its product listing." />}
      <div className="directory-footer"><Link className="ui-link" to="/categories">Shop other categories <ArrowRight size={17} aria-hidden="true" /></Link></div>
    </div>
  );
}