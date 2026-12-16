import { ArrowRight, CookingPot, Leaf, PackageOpen, ShoppingBag, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks.js';
import { SECTIONS, categoriesIn } from '../sections.js';
import ImageCarousel from './ImageCarousel.jsx';
import { ContentLink } from './SectionTransition.jsx';
import Sections from './Sections.jsx';
import { PageHeading, StatePanel } from './ShopUI.jsx';

const icons = { 'home-garden': Sprout, 'personal-care': Leaf, kitchen: CookingPot, clothing: ShoppingBag };

function Intro({ section: { eyebrow, button, link, photos } }) {
  return (
    <div className="collection-heading">
      <PageHeading eyebrow={eyebrow} title={SECTIONS.lifestyle.name} description={SECTIONS.lifestyle.line}>
        {button && <ContentLink className="ui-button ui-primary" to={link}>{button} <ArrowRight size={17} aria-hidden="true" /></ContentLink>}
      </PageHeading>
      {photos.length > 0 && <ImageCarousel images={photos.map(({ photo }) => photo)} label="Upodhoukon collection photographs" />}
    </div>
  );
}

function Categories() {
  const { data, error, loading, reload } = useApi('/categories');
  const categories = categoriesIn(data ?? [], 'lifestyle');
  return (
    <>
      {loading && <StatePanel kind="loading" title="Loading categories…" />}
      {error && <StatePanel kind="error" title="Categories couldn’t load" message={error.message} action={reload} />}
      {data && !categories.length && <StatePanel title="No categories available" to="/casual" label={'Visit ' + SECTIONS.casual.name} />}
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
    </>
  );
}

// The light side of the shop.
export default function CategoriesPage() {
  return <div className="shop-container page-spacing"><Sections page="store-lifestyle" own={{ intro: Intro, categories: Categories }} /></div>;
}
